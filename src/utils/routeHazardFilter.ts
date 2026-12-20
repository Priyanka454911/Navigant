import { RouteHazardReport } from '../types/roadguard';

/**
 * Compute approximate perpendicular distance (in meters) from a point P
 * to line segment AB using local equirectangular projection.
 */
function pointToSegmentMeters(
  pLat: number,
  pLng: number,
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number
): number {
  const cosLat = Math.cos((pLat * Math.PI) / 180);
  const metersPerDegLat = 111320;
  const metersPerDegLng = 111320 * cosLat;

  const px = pLng * metersPerDegLng;
  const py = pLat * metersPerDegLat;
  const ax = aLng * metersPerDegLng;
  const ay = aLat * metersPerDegLat;
  const bx = bLng * metersPerDegLng;
  const by = bLat * metersPerDegLat;

  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;

  let t = 0;
  if (lenSq > 0) {
    t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  }

  const projX = ax + t * dx;
  const projY = ay + t * dy;
  return Math.hypot(px - projX, py - projY);
}

/**
 * Minimum distance in meters from a point to an OSRM route polyline.
 */
export function distanceToRouteMeters(
  lat: number,
  lng: number,
  routeCoords: [number, number][]
): number {
  if (routeCoords.length === 0) return Infinity;
  if (routeCoords.length === 1) {
    return pointToSegmentMeters(
      lat,
      lng,
      routeCoords[0][0],
      routeCoords[0][1],
      routeCoords[0][0],
      routeCoords[0][1]
    );
  }

  let minDist = Infinity;
  for (let i = 0; i < routeCoords.length - 1; i++) {
    const [aLat, aLng] = routeCoords[i];
    const [bLat, bLng] = routeCoords[i + 1];
    const d = pointToSegmentMeters(lat, lng, aLat, aLng, bLat, bLng);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

/**
 * Filter hazards that lie within `maxDistanceMeters` of the calculated route.
 */
export function filterHazardsNearRoute(
  hazards: RouteHazardReport[],
  routeCoords: [number, number][],
  maxDistanceMeters = 1000
): RouteHazardReport[] {
  if (routeCoords.length < 2) return [];
  return hazards.filter(
    (h) => distanceToRouteMeters(h.lat, h.lng, routeCoords) <= maxDistanceMeters
  );
}
