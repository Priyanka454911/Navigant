import { RiskyZone, RouteWaypoint } from '../types/roadguard';

/**
 * Clearly labelled SIMULATED demo route in Indore, Madhya Pradesh.
 * Coordinates are for hackathon demonstration only, not real-world telemetry.
 */
export const SIMULATED_ROUTE: RouteWaypoint[] = [
  { lat: 22.7533, lng: 75.8937, speedLimit: 50, targetSpeed: 44, roadName: 'Vijay Nagar Square (AB Rd)' },
  { lat: 22.7465, lng: 75.8912, speedLimit: 50, targetSpeed: 48, roadName: 'AB Road – LIG Link' },
  { lat: 22.7392, lng: 75.8888, speedLimit: 40, targetSpeed: 45, roadName: 'LIG Square Approach' },
  { lat: 22.7296, lng: 75.8842, speedLimit: 40, targetSpeed: 37, roadName: 'Palasia Square' },
  { lat: 22.7228, lng: 75.8765, speedLimit: 35, targetSpeed: 43, roadName: 'MG Road – High Court Curve' },
  { lat: 22.7196, lng: 75.8648, speedLimit: 30, targetSpeed: 28, roadName: 'Regal Square Corridor' },
  { lat: 22.7178, lng: 75.8577, speedLimit: 30, targetSpeed: 34, roadName: 'Rajwada Heritage Zone' },
  { lat: 22.7082, lng: 75.8615, speedLimit: 40, targetSpeed: 38, roadName: 'Jawahar Marg – Juni Indore' },
  { lat: 22.6964, lng: 75.8672, speedLimit: 45, targetSpeed: 52, roadName: 'Bhawarkua Square' },
  { lat: 22.7042, lng: 75.8812, speedLimit: 50, targetSpeed: 46, roadName: 'Navlakha – Ring Road' },
  { lat: 22.7185, lng: 75.8945, speedLimit: 50, targetSpeed: 47, roadName: 'Bengali Square' },
  { lat: 22.7355, lng: 75.8982, speedLimit: 50, targetSpeed: 43, roadName: 'Khajrana Ring Road' },
];

/**
 * Sample risky-zone markers for the Indore demo route (not government-verified).
 */
export const RISKY_ZONES: RiskyZone[] = [
  {
    id: 'rz-ind-1',
    name: 'MG Road – High Court Bend (Sample)',
    type: 'Sharp Curve',
    lat: 22.7228,
    lng: 75.8765,
    radiusMeters: 220,
    recommendedSpeed: 30,
    description: 'Sample sharp urban bend for PoC demonstration.',
  },
  {
    id: 'rz-ind-2',
    name: 'Rajwada School & Pedestrian Zone (Sample)',
    type: 'School Zone',
    lat: 22.7178,
    lng: 75.8577,
    radiusMeters: 240,
    recommendedSpeed: 25,
    description: 'Sample high-pedestrian corridor for PoC demonstration.',
  },
  {
    id: 'rz-ind-3',
    name: 'Bhawarkua Junction (Sample)',
    type: 'Accident-Prone Area',
    lat: 22.6964,
    lng: 75.8672,
    radiusMeters: 250,
    recommendedSpeed: 35,
    description: 'Sample multi-road intersection for PoC demonstration.',
  },
  {
    id: 'rz-ind-4',
    name: 'LIG Metro Work Zone (Sample)',
    type: 'Construction Zone',
    lat: 22.7392,
    lng: 75.8888,
    radiusMeters: 200,
    recommendedSpeed: 30,
    description: 'Sample roadwork zone for PoC demonstration.',
  },
];

/** Haversine distance in meters between two lat/lng points */
export function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
