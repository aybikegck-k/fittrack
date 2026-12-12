import { useState, useEffect, useRef, useCallback } from 'react';
import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors';
import {
  haversineMesafe,
  yerelTarih,
} from '../utils/calculations';

export function useWorkout() {
  const [status, setStatus] = useState('ready');
  const [seconds, setSeconds] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distance, setDistance] = useState(0);
  const [route, setRoute] = useState([]);
  const [gpsReady, setGpsReady] = useState(false);
  const [hasGPS, setHasGPS] = useState(false);
  const [stepSensor, setStepSensor] = useState(false);
  const [hasStepSensor, setHasStepSensor] = useState(false);
  const [starting, setStarting] = useState(false);
  const [date, setDate] = useState(() => yerelTarih());

  const locationSub = useRef(null);
  const pedometerSub = useRef(null);
  const lastCoord = useRef(null);
  const baseSteps = useRef(0);
  const segmentRef = useRef(0);

  const stopSensors = useCallback(() => {
    if (locationSub.current) {
      locationSub.current.remove();
      locationSub.current = null;
    }
    if (pedometerSub.current) {
      pedometerSub.current.remove();
      pedometerSub.current = null;
    }
    setGpsReady(false);
    setStepSensor(false);
  }, []);

  useEffect(() => {
    if (status !== 'running') return;
    const timer = setInterval(() => {
      setSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  useEffect(() => {
    return () => stopSensors();
  }, [stopSensors]);

  async function startSensors(type) {
    lastCoord.current = null;
    segmentRef.current += 1;
    const currentSegment = segmentRef.current;

    try {
      const locPerm =
        await Location.requestForegroundPermissionsAsync();
      if (locPerm.status === 'granted') {
        locationSub.current =
          await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.High,
              timeInterval: 3000,
              distanceInterval: 5,
            },
            loc => {
              if (
                loc.coords.accuracy &&
                loc.coords.accuracy > 50
              ) {
                return;
              }
              const coord = {
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude,
                segment: currentSegment,
              };

              if (lastCoord.current) {
                const delta = haversineMesafe(
                  lastCoord.current,
                  coord
                );
                if (delta > 0.002 && delta < 0.5) {
                  setDistance(prev => prev + delta);
                }
              }

              lastCoord.current = coord;
              setHasGPS(true);
              setRoute(prev => [...prev, coord]);
            }
          );
        setGpsReady(true);
      }
    } catch {
      setGpsReady(false);
    }

    if (type !== 'Bisiklet') {
      try {
        const available =
          await Pedometer.isAvailableAsync();
        if (available) {
          const perm =
            await Pedometer.requestPermissionsAsync();
          if (perm.status === 'granted') {
            pedometerSub.current =
              Pedometer.watchStepCount(result => {
                setHasStepSensor(true);
                setSteps(
                  baseSteps.current + result.steps
                );
              });
            setStepSensor(true);
          }
        }
      } catch {
        setStepSensor(false);
      }
    }
  }

  async function start(type = 'Yürüyüş') {
    if (starting) return;
    setStarting(true);

    if (status === 'ready') {
      setSeconds(0);
      setSteps(0);
      setDistance(0);
      setRoute([]);
      setHasGPS(false);
      setHasStepSensor(false);
      baseSteps.current = 0;
      segmentRef.current = 0;
      setDate(yerelTarih());
    }

    setStatus('running');
    await startSensors(type);
    setStarting(false);
  }

  const pause = useCallback(() => {
    setStatus(prev => {
      if (prev !== 'running') return prev;
      stopSensors();
      return 'paused';
    });
    setSteps(current => {
      baseSteps.current = current;
      return current;
    });
  }, [stopSensors]);

  function finish() {
    stopSensors();
    setStatus('finished');
  }

  function reset() {
    stopSensors();
    setStatus('ready');
    setSeconds(0);
    setSteps(0);
    setDistance(0);
    setRoute([]);
    setHasGPS(false);
    setHasStepSensor(false);
    baseSteps.current = 0;
    segmentRef.current = 0;
    lastCoord.current = null;
    setDate(yerelTarih());
  }

  function manual() {
    stopSensors();
    setStatus('manual');
    setDate(yerelTarih());
  }

  return {
    status,
    seconds,
    steps,
    distance,
    route,
    gpsReady,
    hasGPS,
    stepSensor,
    hasStepSensor,
    starting,
    date,
    start,
    pause,
    finish,
    reset,
    manual,
  };
}