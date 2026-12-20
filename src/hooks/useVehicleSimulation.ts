import { useCallback, useEffect, useRef, useState } from 'react';
import { distanceMeters, RISKY_ZONES, SIMULATED_ROUTE } from '../data/mockRoute';
import {
  HazardAlert,
  RiskyZone,
  SafetyStatus,
  SimMultiplier,
  SpeedSample,
} from '../types/roadguard';

const MAX_HISTORY = 24;
const MAX_ALERTS = 30;

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function getSafetyStatus(speed: number, speedLimit: number): SafetyStatus {
  if (speed > speedLimit) return 'Overspeeding';
  if (speed >= speedLimit - 5) return 'Caution';
  return 'Safe';
}

export function useVehicleSimulation() {
  const [waypointIndex, setWaypointIndex] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(SIMULATED_ROUTE[0].targetSpeed);
  const [isRunning, setIsRunning] = useState(true);
  const [simMultiplier, setSimMultiplier] = useState<SimMultiplier>(1);
  const [alerts, setAlerts] = useState<HazardAlert[]>([]);
  const [speedHistory, setSpeedHistory] = useState<SpeedSample[]>([
    {
      tick: 0,
      speed: SIMULATED_ROUTE[0].targetSpeed,
      speedLimit: SIMULATED_ROUTE[0].speedLimit,
    },
  ]);
  const [overspeedEvents, setOverspeedEvents] = useState(0);

  const tickRef = useRef(0);
  const lastZoneIdRef = useRef<string | null>(null);
  const manualOverspeedTicksRef = useRef(0);

  const waypoint = SIMULATED_ROUTE[waypointIndex];
  const speedLimit = waypoint.speedLimit;
  const status = getSafetyStatus(currentSpeed, speedLimit);

  // Find if vehicle is currently inside any risky zone
  const activeRiskyZone: RiskyZone | null =
    RISKY_ZONES.find(
      (zone) =>
        distanceMeters(waypoint.lat, waypoint.lng, zone.lat, zone.lng) <=
        zone.radiusMeters
    ) ?? null;

  const pushAlert = useCallback((alert: Omit<HazardAlert, 'id' | 'timestamp'>) => {
    const newAlert: HazardAlert = {
      ...alert,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: formatTime(new Date()),
    };
    setAlerts((prev) => [newAlert, ...prev].slice(0, MAX_ALERTS));
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const intervalMs = Math.round(1500 / simMultiplier);
    const timer = setInterval(() => {
      tickRef.current += 1;
      const nextIndex = (waypointIndex + 1) % SIMULATED_ROUTE.length;
      const nextWp = SIMULATED_ROUTE[nextIndex];

      // Add slight realistic jitter (-2 to +2 km/h), or boost if manual overspeed triggered
      const jitter = Math.floor(Math.random() * 5) - 2;
      let nextSpeed = Math.max(15, nextWp.targetSpeed + jitter);

      if (manualOverspeedTicksRef.current > 0) {
        nextSpeed = nextWp.speedLimit + 18;
        manualOverspeedTicksRef.current -= 1;
      }

      setWaypointIndex(nextIndex);
      setCurrentSpeed(nextSpeed);

      setSpeedHistory((prev) =>
        [
          ...prev,
          {
            tick: tickRef.current,
            speed: nextSpeed,
            speedLimit: nextWp.speedLimit,
          },
        ].slice(-MAX_HISTORY)
      );

      // Automatic overspeed alert
      if (nextSpeed > nextWp.speedLimit) {
        const excess = nextSpeed - nextWp.speedLimit;
        setOverspeedEvents((c) => c + 1);
        pushAlert({
          type: 'overspeed',
          severity: excess >= 12 ? 'high' : 'medium',
          title: 'Speed Limit Exceeded',
          message: `Simulated speed ${nextSpeed} km/h exceeds ${nextWp.speedLimit} km/h limit (+${excess} km/h).`,
          location: nextWp.roadName,
        });
      }

      // Automatic risky-zone entry alert
      const enteredZone = RISKY_ZONES.find(
        (z) => distanceMeters(nextWp.lat, nextWp.lng, z.lat, z.lng) <= z.radiusMeters
      );
      if (enteredZone && enteredZone.id !== lastZoneIdRef.current) {
        lastZoneIdRef.current = enteredZone.id;
        pushAlert({
          type: 'risky_zone',
          severity: nextSpeed > enteredZone.recommendedSpeed ? 'high' : 'medium',
          title: `Entered ${enteredZone.type}`,
          message: `${enteredZone.name}: recommended speed ${enteredZone.recommendedSpeed} km/h.`,
          location: nextWp.roadName,
        });
      } else if (!enteredZone) {
        lastZoneIdRef.current = null;
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isRunning, simMultiplier, waypointIndex, pushAlert]);

  const resetSimulation = useCallback(() => {
    tickRef.current = 0;
    lastZoneIdRef.current = null;
    manualOverspeedTicksRef.current = 0;
    setWaypointIndex(0);
    setCurrentSpeed(SIMULATED_ROUTE[0].targetSpeed);
    setAlerts([]);
    setOverspeedEvents(0);
    setSpeedHistory([
      {
        tick: 0,
        speed: SIMULATED_ROUTE[0].targetSpeed,
        speedLimit: SIMULATED_ROUTE[0].speedLimit,
      },
    ]);
  }, []);

  const triggerOverspeed = useCallback(() => {
    manualOverspeedTicksRef.current = 2;
    const boostedSpeed = speedLimit + 20;
    setCurrentSpeed(boostedSpeed);
    setOverspeedEvents((c) => c + 1);
    pushAlert({
      type: 'overspeed',
      severity: 'high',
      title: 'Manual Overspeed Triggered',
      message: `Demo spike: ${boostedSpeed} km/h in a ${speedLimit} km/h zone.`,
      location: waypoint.roadName,
    });
  }, [speedLimit, waypoint.roadName, pushAlert]);

  const triggerHazard = useCallback(() => {
    pushAlert({
      type: 'manual_hazard',
      severity: 'high',
      title: 'Sudden Road Hazard',
      message: 'Simulated obstacle / sudden braking detected ahead.',
      location: waypoint.roadName,
    });
  }, [waypoint.roadName, pushAlert]);

  const averageSpeed =
    speedHistory.length > 0
      ? Math.round(
          speedHistory.reduce((sum, s) => sum + s.speed, 0) / speedHistory.length
        )
      : currentSpeed;

  const safetyScore = Math.max(
    25,
    Math.min(100, 100 - overspeedEvents * 6 - (activeRiskyZone && status === 'Overspeeding' ? 8 : 0))
  );

  return {
    waypoint,
    waypointIndex,
    currentSpeed,
    speedLimit,
    status,
    activeRiskyZone,
    isRunning,
    setIsRunning,
    simMultiplier,
    setSimMultiplier,
    alerts,
    speedHistory,
    overspeedEvents,
    averageSpeed,
    safetyScore,
    resetSimulation,
    triggerOverspeed,
    triggerHazard,
  };
}
