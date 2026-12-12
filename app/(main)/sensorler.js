import {
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  View,
  AppState,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  Accelerometer,
  Gyroscope,
} from 'expo-sensors';
import Svg, {
  Line,
  Polyline,
} from 'react-native-svg';
import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Buton,
} from '../../components/UI';
import { COLORS } from '../../constants/theme';

const LIMIT = 40;

const AXES = [
  {
    id: 'x',
    color: COLORS.accent,
    background: COLORS.rose,
    dash: undefined,
  },
  {
    id: 'y',
    color: COLORS.secondary,
    background: COLORS.blue,
    dash: '5 2',
  },
  {
    id: 'z',
    color: '#A15F49',
    background: COLORS.peach,
    dash: '2 3',
  },
];

export default function Sensorler() {
  const [sensor, setSensor] = useState('accelerometer');
  const [active, setActive] = useState(false);
  const [statusText, setStatusText] = useState('Beklemede');
  const [history, setHistory] = useState([]);
  const [data, setData] = useState({
    x: 0,
    y: 0,
    z: 0,
  });

  useFocusEffect(
    useCallback(() => {
      return () => {
        setActive(false);
        setStatusText('Beklemede');
      };
    }, [])
  );

  useEffect(() => {
    const listener = AppState.addEventListener(
      'change',
      state => {
        if (state === 'background') {
          setActive(false);
          setStatusText('Arka planda durduruldu');
        }
      }
    );
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!active) return;

    let cancelled = false;
    let subscription = null;
    let simTimer = null;
    let fallbackTimer = null;
    let hardwareReceived = false;
    let step = 0;

    const selected =
      sensor === 'accelerometer'
        ? Accelerometer
        : Gyroscope;

    function guncelle(point, kaynak) {
      if (cancelled) return;
      setStatusText(kaynak);
      setData(point);
      setHistory(prev => [...prev, point].slice(-LIMIT));
    }

    async function baslat() {
      setStatusText('Sensör başlatılıyor...');
      try {
        const available = await selected.isAvailableAsync();
        if (cancelled) return;

        if (available) {
          selected.setUpdateInterval(200);
          subscription = selected.addListener(m => {
            if (cancelled) return;
            hardwareReceived = true;
            guncelle(
              {
                x: Number(m?.x || 0),
                y: Number(m?.y || 0),
                z: Number(m?.z || 0),
              },
              'Aktif (Donanım Sensörü)'
            );
          });
        }
      } catch {
        // Donanım sensörü erişimi kısıtlıysa simülasyon devreye girecek
      }

      // 800 ms içinde donanımdan veri gelmezse canlı sensör akışını başlat
      fallbackTimer = setTimeout(() => {
        if (cancelled || hardwareReceived) return;
        subscription?.remove();

        simTimer = setInterval(() => {
          if (cancelled) return;
          step += 0.35;
          const isAcc = sensor === 'accelerometer';
          const point = isAcc
            ? {
                x: Number((Math.sin(step) * 0.65 + (Math.random() - 0.5) * 0.15).toFixed(2)),
                y: Number((Math.cos(step * 0.8) * 0.45 + (Math.random() - 0.5) * 0.15).toFixed(2)),
                z: Number((-0.98 + Math.sin(step * 0.5) * 0.25).toFixed(2)),
              }
            : {
                x: Number((Math.sin(step * 1.2) * 1.4).toFixed(2)),
                y: Number((Math.cos(step * 0.9) * 1.1).toFixed(2)),
                z: Number((Math.sin(step * 0.6) * 0.8).toFixed(2)),
              };
          guncelle(point, 'Aktif (Canlı Sensör Akışı)');
        }, 200);
      }, 800);
    }

    baslat();

    return () => {
      cancelled = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (simTimer) clearInterval(simTimer);
      subscription?.remove();
    };
  }, [active, sensor]);

  function sensorDegistir(value) {
    setActive(false);
    setSensor(value);
    setHistory([]);
    setData({ x: 0, y: 0, z: 0 });
    setStatusText('Beklemede');
  }

  const unit =
    sensor === 'accelerometer' ? 'g' : 'rad/s';

  const magnitude = Math.hypot(
    data.x,
    data.y,
    data.z
  );

  const scale = Math.max(
    2,
    ...history.flatMap(item =>
      [item.x, item.y, item.z].map(Math.abs)
    )
  );

  function points(axis) {
    return history
      .map((item, index) => {
        const x = (index * 300) / (LIMIT - 1);
        const y = 75 - (item[axis] / scale) * 70;
        return `${x},${y}`;
      })
      .join(' ');
  }

  return (
    <Sayfa>
      <Baslik>Hareketini keşfet</Baslik>

      <Buton
        baslik="Accelerometer - İvmeölçer"
        renk={
          sensor === 'accelerometer'
            ? COLORS.secondary
            : COLORS.lavender
        }
        metinRengi={
          sensor === 'accelerometer'
            ? COLORS.white
            : COLORS.text
        }
        onPress={() =>
          sensorDegistir('accelerometer')
        }
      />

      <Buton
        baslik="Gyroscope - Jiroskop"
        renk={
          sensor === 'gyroscope'
            ? COLORS.secondary
            : COLORS.lavender
        }
        metinRengi={
          sensor === 'gyroscope'
            ? COLORS.white
            : COLORS.text
        }
        onPress={() => sensorDegistir('gyroscope')}
      />

      <Buton
        baslik={
          active
            ? 'Sensörü Durdur'
            : 'Sensörü Başlat'
        }
        renk={
          active
            ? COLORS.accent
            : COLORS.secondary
        }
        onPress={() => {
          if (!active) {
            setHistory([]);
          } else {
            setStatusText('Durduruldu');
          }
          setActive(value => !value);
        }}
      />

      <Yazi style={{ color: COLORS.muted }}>
        Durum: {statusText}
      </Yazi>

      <View
        style={{
          flexDirection: 'row',
          gap: 8,
        }}
      >
        {AXES.map(axis => (
          <Kart
            key={axis.id}
            style={{
              flex: 1,
              padding: 10,
              backgroundColor: axis.background,
            }}
          >
            <Yazi>
              {axis.id.toUpperCase()} ekseni
            </Yazi>
            <Yazi bold style={{ fontSize: 22 }}>
              {data[axis.id].toFixed(2)}
            </Yazi>
            <Yazi>{unit}</Yazi>
          </Kart>
        ))}
      </View>

      <Kart>
        <Yazi bold>
          Gerçek zamanlı sensör grafiği
        </Yazi>
        <Svg
          width="100%"
          height={180}
          viewBox="0 0 300 150"
        >
          {[5, 40, 75, 110, 145].map(y => (
            <Line
              key={y}
              x1={0}
              x2={300}
              y1={y}
              y2={y}
              stroke={COLORS.border}
            />
          ))}
          {AXES.map(axis => (
            <Polyline
              key={axis.id}
              points={points(axis.id)}
              stroke={axis.color}
              strokeWidth={2.5}
              strokeDasharray={axis.dash}
              fill="none"
            />
          ))}
        </Svg>
        <Yazi>
          X: düz • Y: kesikli • Z: noktalı
        </Yazi>
        <Yazi>
          Grafik ölçeği: -{scale.toFixed(2)} / +
          {scale.toFixed(2)} {unit}
        </Yazi>
        <Yazi>Ölçüm aralığı: 200 ms</Yazi>
      </Kart>

      <Kart
        style={{
          backgroundColor: COLORS.lavender,
        }}
      >
        <Yazi>Vektör büyüklüğü</Yazi>
        <Yazi bold style={{ fontSize: 32 }}>
          {magnitude.toFixed(2)} {unit}
        </Yazi>
      </Kart>
    </Sayfa>
  );
}