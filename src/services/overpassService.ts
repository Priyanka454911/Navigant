import { OsmInfraCategory, OsmInfrastructureItem } from '../types/roadguard';

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements?: OverpassElement[];
  remark?: string;
}

const OVERPASS_ENDPOINTS = [
  'https://overpass.openstreetmap.fr/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const PER_ENDPOINT_TIMEOUT_MS = 10000;

function sampleRoutePoints(
  coordinates: [number, number][],
  maxSamples = 6
): [number, number][] {
  if (coordinates.length <= maxSamples) return coordinates;
  const sampled: [number, number][] = [];
  for (let i = 0; i < maxSamples; i++) {
    const idx = Math.floor((i * (coordinates.length - 1)) / (maxSamples - 1));
    sampled.push(coordinates[idx]);
  }
  return sampled;
}

function classifyElement(el: OverpassElement): {
  category: OsmInfraCategory;
  details: string;
} | null {
  const tags = el.tags ?? {};

  if (tags.highway === 'construction') {
    return {
      category: 'Road Construction',
      details: tags.construction
        ? `Mapped construction (${tags.construction})`
        : 'Mapped road construction',
    };
  }

  if (tags.access === 'no' || tags.motor_vehicle === 'no') {
    return {
      category: 'Road Closure',
      details: `Mapped access restriction (${
        tags.access ? `access=${tags.access}` : `motor_vehicle=${tags.motor_vehicle}`
      })`,
    };
  }

  if (tags.highway === 'traffic_signals') {
    return {
      category: 'Traffic Signal',
      details: 'Mapped traffic signal',
    };
  }

  if (tags.lit) {
    return {
      category: 'Street Lighting',
      details: `lit=${tags.lit}${tags.highway ? ` • highway=${tags.highway}` : ''}`,
    };
  }

  if (tags.surface || tags.smoothness) {
    const parts: string[] = [];
    if (tags.surface) parts.push(`surface=${tags.surface}`);
    if (tags.smoothness) parts.push(`smoothness=${tags.smoothness}`);
    return {
      category: 'Road Surface',
      details: parts.join(' • '),
    };
  }

  return null;
}

function parseOverpassJsonSafely(
  rawText: string,
  contentType: string | null
): OverpassResponse {
  const trimmed = rawText.trim();
  const looksLikeMarkup =
    trimmed.startsWith('<') ||
    (contentType !== null &&
      (contentType.includes('text/html') || contentType.includes('xml')));

  if (looksLikeMarkup) {
    throw new Error(
      'Overpass server returned an XML/HTML error page instead of JSON.'
    );
  }

  if (!trimmed) {
    throw new Error('Overpass server returned an empty response.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error('Overpass server returned malformed JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Unexpected Overpass JSON payload.');
  }

  return parsed as OverpassResponse;
}

/**
 * Fetch mapped road infrastructure along a route corridor using OpenStreetMap Overpass API.
 * Samples up to 6 points along the route to respect public Overpass usage limits.
 */
export async function fetchRouteInfrastructure(
  coordinates: [number, number][],
  callerSignal?: AbortSignal
): Promise<OsmInfrastructureItem[]> {
  if (coordinates.length < 2) return [];

  const samples = sampleRoutePoints(coordinates, 6);
  const aroundClauses = samples
    .map(([lat, lng]) => {
      const a = `(around:350,${lat.toFixed(4)},${lng.toFixed(4)})`;
      return `way["highway"]["lit"]${a};way["highway"]["surface"]${a};way["highway"="construction"]${a};node["highway"="traffic_signals"]${a};`;
    })
    .join('');

  const query = `[out:json][timeout:10];(${aroundClauses});out center 35;`;
  const body = new URLSearchParams({ data: query }).toString();

  let sawRateLimit = false;
  let sawTimeout = false;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    if (callerSignal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const timeoutController = new AbortController();
    const timeoutId = setTimeout(
      () => timeoutController.abort(),
      PER_ENDPOINT_TIMEOUT_MS
    );

    const onCallerAbort = () => timeoutController.abort();
    callerSignal?.addEventListener('abort', onCallerAbort, { once: true });

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Accept: 'application/json, text/plain, */*',
        },
        body,
        signal: timeoutController.signal,
      });

      if (response.status === 429) {
        sawRateLimit = true;
        continue;
      }

      if (response.status === 408 || response.status === 504) {
        sawTimeout = true;
        continue;
      }

      if (!response.ok) {
        continue;
      }

      const rawText = await response.text();
      const contentType = response.headers.get('content-type');
      const data = parseOverpassJsonSafely(rawText, contentType);

      if (data.remark && !Array.isArray(data.elements)) {
        sawTimeout = true;
        continue;
      }

      const elements = Array.isArray(data.elements) ? data.elements : [];
      const seen = new Set<string>();
      const items: OsmInfrastructureItem[] = [];

      for (const el of elements) {
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (lat === undefined || lng === undefined) continue;

        const classified = classifyElement(el);
        if (!classified) continue;

        const uniqueKey = `${el.type}-${el.id}-${classified.category}`;
        if (seen.has(uniqueKey)) continue;
        seen.add(uniqueKey);

        items.push({
          id: uniqueKey,
          category: classified.category,
          lat,
          lng,
          name: el.tags?.name || el.tags?.ref || classified.category,
          details: classified.details,
          source: 'OpenStreetMap Overpass API',
          classification: 'OpenStreetMap Data',
        });

        if (items.length >= 35) break;
      }

      return items;
    } catch (err) {
      if (callerSignal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      if ((err as Error).name === 'AbortError') {
        sawTimeout = true;
      }
    } finally {
      clearTimeout(timeoutId);
      callerSignal?.removeEventListener('abort', onCallerAbort);
    }
  }

  if (sawRateLimit) {
    throw new Error(
      'OpenStreetMap Overpass API rate limit reached. Please try again shortly.'
    );
  }
  if (sawTimeout) {
    throw new Error(
      'OpenStreetMap Overpass API timed out. Route navigation still works.'
    );
  }
  throw new Error(
    'OpenStreetMap Overpass API is temporarily unavailable. Route navigation still works.'
  );
}
