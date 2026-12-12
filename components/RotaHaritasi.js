import { View, StyleSheet } from 'react-native';
import MapView, { Polyline, Marker } from 'react-native-maps';
import { COLORS } from '../constants/theme';
import { Yazi } from './UI';

export default function RotaHaritasi({ route = [] }) {
  if (!route || route.length === 0) {
    return (
      <View style={styles.empty}>
        <Yazi>Harita için konum verisi bekleniyor...</Yazi>
      </View>
    );
  }

  const segments = [];
  let current = [];
  for (const point of route) {
    if (
      current.length > 0 &&
      point.segment !== current[current.length - 1].segment
    ) {
      segments.push(current);
      current = [];
    }
    current.push(point);
  }
  if (current.length > 0) segments.push(current);

  const start = route[0];
  const end = route[route.length - 1];

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: end.latitude,
          longitude: end.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
        region={{
          latitude: end.latitude,
          longitude: end.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
      >
        {segments.map((seg, idx) => (
          <Polyline
            key={idx}
            coordinates={seg}
            strokeColor={COLORS.secondary}
            strokeWidth={4}
          />
        ))}
        <Marker coordinate={start} title="Başlangıç" pinColor={COLORS.secondary} />
        {route.length > 1 && (
          <Marker coordinate={end} title="Son Konum" pinColor={COLORS.accent} />
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 210,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  map: {
    flex: 1,
  },
  empty: {
    height: 110,
    borderRadius: 16,
    backgroundColor: COLORS.blue,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
});