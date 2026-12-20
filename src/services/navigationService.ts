import { CalculatedRoute, GeoLocationPoint } from '../types/roadguard';

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

interface OsrmRouteResponse {
  code: string;
  routes?: Array<{
    distance: number; // meters
    duration: number; // seconds
    geometry: {
      coordinates: [number, number][]; // [lng, lat]
    };
  }>;
  message?: string;
}

/**
 * Search Indian locations using OpenStreetMap Nominatim.
 * Respects public usage limits by limiting results and supporting AbortSignal.
 */
export async function searchIndianLocations(
  query: string,
  signal?: AbortSignal
): Promise<GeoLocationPoint[]> {
  const trimmed = query.trim();
  if (trimmed.length < 3) return [];

  const params = new URLSearchParams({
    q: trimmed,
    format: 'jsonv2',
    countrycodes: 'in',
    limit: '5',
    'accept-language': 'en',
  });

  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${params.toString()}`,
    {
      signal,
      headers: {
        Accept: 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Location search failed (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as NominatimResult[];
  return data.map((item) => ({
    lat: Number(item.lat),
    lng: Number(item.lon),
    label: item.display_name,
  }));
}

/**
 * Calculate a driving route between two points using OSRM's public routing service.
 * Returns actual distance and duration from OSRM without fabricating values.
 */
export async function calculateDrivingRoute(
  origin: GeoLocationPoint,
  destination: GeoLocationPoint
): Promise<CalculatedRoute> {
  const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Routing service error (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as OsrmRouteResponse;
  if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
    throw new Error(
      data.message || 'No driving route found between the selected locations.'
    );
  }

  const route = data.routes[0];
  const coordinates: [number, number][] = route.geometry.coordinates.map(
    ([lng, lat]) => [lat, lng]
  );

  return {
    origin,
    destination,
    coordinates,
    distanceKm: Number((route.distance / 1000).toFixed(1)),
    durationMin: Math.max(1, Math.round(route.duration / 60)),
  };
}
