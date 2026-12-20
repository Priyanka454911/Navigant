import React, { useEffect, useMemo, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polyline,
  GeoJSON,
  ZoomControl,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import type { Feature, FeatureCollection, GeoJsonObject } from 'geojson';
import { LocateFixed, ChevronDown, ChevronUp, Layers, Loader2 } from 'lucide-react';
import { RISKY_ZONES, SIMULATED_ROUTE } from '../data/mockRoute';
import {
  ALL_ROUTE_HAZARDS,
  HAZARD_CATEGORIES,
} from '../data/routeHazards';
import {
  MORTH_NATIONAL_2022,
  MORTH_STATE_STATS_2022,
} from '../data/morthStats';
import { fetchRouteInfrastructure } from '../services/overpassService';
import { filterHazardsNearRoute } from '../utils/routeHazardFilter';
import {
  ALL_INDIA_OPTION,
  DEFAULT_STATE,
  INDIA_STATES_AND_UTS,
} from '../data/indiaStates';
import { usePreferences } from '../contexts/PreferencesContext';
import { TranslationKey } from '../i18n/translations';
import {
  CalculatedRoute,
  GeoLocationPoint,
  HazardCategory,
  HazardVerificationStatus,
  OsmInfraCategory,
  OsmInfrastructureItem,
  RiskyZoneType,
  RouteWaypoint,
  SafetyStatus,
} from '../types/roadguard';

const HAZARD_CAT_KEYS: Record<HazardCategory, TranslationKey> = {
  'Potholes / damaged roads': 'catPotholes',
  'No streetlights / poorly lit roads': 'catPoorLighting',
  'Accident-prone locations': 'catAccidentZone',
  Waterlogging: 'catWaterlogging',
  'Road construction': 'catConstruction',
  'Road blockage': 'catRoadBlockage',
};

interface RiskyZoneMapProps {
  waypoint: RouteWaypoint;
  status: SafetyStatus;
  activeRoute: CalculatedRoute | null;
  currentGpsLocation: GeoLocationPoint | null;
  onGpsLocationDetected: (location: GeoLocationPoint) => void;
  isDemoActive: boolean;
}

const INDIA_CENTER: [number, number] = [22.5, 79.0];
const INDIA_ZOOM = 4;

function createVehicleIcon(status: SafetyStatus) {
  const color =
    status === 'Overspeeding'
      ? '#f43f5e'
      : status === 'Caution'
      ? '#f59e0b'
      : '#10b981';

  return L.divIcon({
    className: 'roadguard-vehicle-marker',
    html: `<div style="width:20px;height:20px;border-radius:50%;background:${color};border:3px solid #ffffff;box-shadow:0 0 12px ${color};"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function createZoneIcon() {
  return L.divIcon({
    className: 'roadguard-zone-marker',
    html: `<div style="width:14px;height:14px;border-radius:4px;background:#f59e0b;border:2px solid #0f172a;transform:rotate(45deg);"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

const HAZARD_ICON_META: Record<
  HazardCategory,
  { color: string; glyph: string; shortLabel: string }
> = {
  'Potholes / damaged roads': {
    color: '#f97316',
    glyph: 'P',
    shortLabel: 'Potholes',
  },
  'No streetlights / poorly lit roads': {
    color: '#8b5cf6',
    glyph: 'L',
    shortLabel: 'Poor Lighting',
  },
  'Accident-prone locations': {
    color: '#ef4444',
    glyph: '!',
    shortLabel: 'Accident Zone',
  },
  Waterlogging: {
    color: '#0ea5e9',
    glyph: 'W',
    shortLabel: 'Waterlogging',
  },
  'Road construction': {
    color: '#f59e0b',
    glyph: 'C',
    shortLabel: 'Construction',
  },
  'Road blockage': {
    color: '#e11d48',
    glyph: 'X',
    shortLabel: 'Road Blockage',
  },
};

function createHazardIcon(category: HazardCategory) {
  const meta = HAZARD_ICON_META[category];
  return L.divIcon({
    className: 'roadguard-hazard-marker',
    html: `<div style="width:24px;height:24px;border-radius:7px;background:${meta.color};border:2px solid #ffffff;color:#ffffff;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.45);">${meta.glyph}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

const OSM_CAT_KEYS: Record<OsmInfraCategory, TranslationKey> = {
  'Street Lighting': 'osmCatStreetLighting',
  'Road Surface': 'osmCatRoadSurface',
  'Road Construction': 'osmCatRoadConstruction',
  'Road Closure': 'osmCatRoadClosure',
  'Traffic Signal': 'osmCatTrafficSignal',
};

const VERIFY_KEYS: Record<HazardVerificationStatus, TranslationKey> = {
  Verified: 'verifyVerified',
  'Community Reported': 'verifyCommunity',
  Demo: 'verifyDemo',
};

const ZONE_TYPE_KEYS: Record<RiskyZoneType, TranslationKey> = {
  'Sharp Curve': 'zoneSharpCurve',
  'School Zone': 'zoneSchool',
  'Accident-Prone Area': 'zoneAccident',
  'Construction Zone': 'zoneConstruction',
};

const OSM_ICON_META: Record<
  OsmInfraCategory,
  { color: string; glyph: string }
> = {
  'Street Lighting': { color: '#eab308', glyph: '☀' },
  'Road Surface': { color: '#64748b', glyph: 'S' },
  'Road Construction': { color: '#f59e0b', glyph: 'C' },
  'Road Closure': { color: '#dc2626', glyph: '⊘' },
  'Traffic Signal': { color: '#10b981', glyph: 'T' },
};

function createOsmIcon(category: OsmInfraCategory) {
  const meta = OSM_ICON_META[category];
  return L.divIcon({
    className: 'roadguard-osm-marker',
    html: `<div style="width:20px;height:20px;border-radius:50%;background:${meta.color};border:2px solid #0f172a;color:#ffffff;font-weight:700;font-size:10px;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 6px rgba(0,0,0,0.45);">${meta.glyph}</div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function createPinIcon(color: string) {
  return L.divIcon({
    className: 'roadguard-nav-pin',
    html: `<div style="width:16px;height:16px;border-radius:50%;background:${color};border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.5);"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

interface MapControllerProps {
  selectedState: string;
  geoData: FeatureCollection | null;
  activeRoute: CalculatedRoute | null;
}

const MapController: React.FC<MapControllerProps> = ({
  selectedState,
  geoData,
  activeRoute,
}) => {
  const map = useMap();

  // Ensure Leaflet recalculates container dimensions on mount, view switch, and resize
  useEffect(() => {
    const invalidate = () => map.invalidateSize({ animate: false });
    const timer = setTimeout(invalidate, 50);
    const container = map.getContainer();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && container) {
      observer = new ResizeObserver(invalidate);
      observer.observe(container);
    }
    return () => {
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, [map]);

  useEffect(() => {
    if (activeRoute && activeRoute.coordinates.length > 1) {
      const bounds = L.latLngBounds(activeRoute.coordinates);
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [36, 36], animate: true });
        return;
      }
    }

    if (selectedState === ALL_INDIA_OPTION) {
      map.setView(INDIA_CENTER, INDIA_ZOOM, { animate: true });
      return;
    }

    const region = INDIA_STATES_AND_UTS.find((r) => r.name === selectedState);
    if (!region) return;

    if (geoData) {
      const matchingFeatures = geoData.features.filter((f) => {
        const propName = String(f.properties?.NAME_1 ?? '');
        return region.geoJsonNames.includes(propName);
      });

      if (matchingFeatures.length > 0) {
        const layer = L.geoJSON({
          type: 'FeatureCollection',
          features: matchingFeatures,
        } as GeoJsonObject);
        const bounds = layer.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [24, 24], maxZoom: 9, animate: true });
          return;
        }
      }
    }

    map.setView(region.center, region.zoom, { animate: true });
  }, [selectedState, geoData, activeRoute, map]);

  return null;
};

const LocateMeControl: React.FC<{
  currentGpsLocation: GeoLocationPoint | null;
  onGpsLocationDetected: (location: GeoLocationPoint) => void;
}> = ({ currentGpsLocation, onGpsLocationDetected }) => {
  const map = useMap();
  const { t } = usePreferences();

  const handleLocate = () => {
    if (currentGpsLocation) {
      map.setView([currentGpsLocation.lat, currentGpsLocation.lng], 14, {
        animate: true,
      });
      return;
    }
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt: GeoLocationPoint = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: `${t('currentLocation')} (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
        };
        onGpsLocationDetected(pt);
        map.setView([pt.lat, pt.lng], 14, { animate: true });
      },
      () => {
        // Ignore silently; main search panel handles detailed GPS error messages
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <button
      type="button"
      onClick={handleLocate}
      title={t('centerOnLocation')}
      aria-label={t('centerOnLocation')}
      className="absolute bottom-24 right-2.5 z-[1000] w-9 h-9 rounded-md bg-white dark:bg-[#121c2e] hover:bg-slate-100 dark:hover:bg-[#1b2740] text-orange-500 border border-[#d5dce6] dark:border-[#2a3850] shadow-lg flex items-center justify-center transition-colors cursor-pointer"
    >
      <LocateFixed className="w-4 h-4" />
    </button>
  );
};

export const RiskyZoneMap: React.FC<RiskyZoneMapProps> = ({
  waypoint,
  status,
  activeRoute,
  currentGpsLocation,
  onGpsLocationDetected,
  isDemoActive,
}) => {
  const {
    t,
    resolvedTheme,
    showHazardMarkers,
    showOsmInfra,
    showStateBoundaries,
    setShowHazardMarkers,
    setShowOsmInfra,
  } = usePreferences();
  const [selectedState, setSelectedState] = useState<string>(DEFAULT_STATE);
  const [geoData, setGeoData] = useState<FeatureCollection | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | HazardCategory
  >('All');
  const [isLegendOpen, setIsLegendOpen] = useState(true);
  const [showDemoHazards, setShowDemoHazards] = useState(true);
  const [osmItems, setOsmItems] = useState<OsmInfrastructureItem[]>([]);
  const [isLoadingOsm, setIsLoadingOsm] = useState(false);
  const [osmError, setOsmError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeRoute) {
      setOsmItems([]);
      setOsmError(null);
      setIsLoadingOsm(false);
      return;
    }

    const controller = new AbortController();
    setIsLoadingOsm(true);
    setOsmError(null);

    fetchRouteInfrastructure(activeRoute.coordinates, controller.signal)
      .then((items) => {
        setOsmItems(items);
        setIsLoadingOsm(false);
      })
      .catch((err) => {
        if ((err as Error).name === 'AbortError') return;
        setOsmItems([]);
        setOsmError(
          err instanceof Error
            ? err.message
            : t('osmUnavailable')
        );
        setIsLoadingOsm(false);
      });

    return () => controller.abort();
  }, [activeRoute]);

  useEffect(() => {
    let cancelled = false;
    async function loadGeoJson() {
      try {
        const res = await fetch('/data/india-states.geojson');
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const json = await res.json();
        if (
          !json ||
          json.type !== 'FeatureCollection' ||
          !Array.isArray(json.features)
        ) {
          throw new Error('Invalid GeoJSON format');
        }
        if (!cancelled) {
          setGeoData(json as FeatureCollection);
          setGeoError(null);
        }
      } catch {
        if (!cancelled) {
          setGeoError(t('geoJsonUnavailable'));
        }
      }
    }
    loadGeoJson();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedRegion = useMemo(
    () => INDIA_STATES_AND_UTS.find((r) => r.name === selectedState) ?? null,
    [selectedState]
  );

  const routeHazards = useMemo(() => {
    if (!activeRoute) return [];
    return filterHazardsNearRoute(ALL_ROUTE_HAZARDS, activeRoute.coordinates, 1000);
  }, [activeRoute]);

  const filteredRouteHazards = useMemo(() => {
    if (!showHazardMarkers) return [];
    if (!showDemoHazards && routeHazards.every((h) => h.verificationStatus === 'Demo')) {
      return [];
    }
    const base = showDemoHazards
      ? routeHazards
      : routeHazards.filter((h) => h.verificationStatus !== 'Demo');
    if (selectedCategory === 'All') return base;
    return base.filter((h) => h.category === selectedCategory);
  }, [routeHazards, selectedCategory, showDemoHazards, showHazardMarkers]);

  const activeMorthStat = useMemo(() => {
    return (
      MORTH_STATE_STATS_2022.find((s) => s.state === selectedState) ??
      MORTH_NATIONAL_2022
    );
  }, [selectedState]);

  const verifiedRouteHazardCount = useMemo(
    () => routeHazards.filter((h) => h.verificationStatus === 'Verified').length,
    [routeHazards]
  );

  const showIndoreDemo =
    isDemoActive &&
    !activeRoute &&
    (selectedState === DEFAULT_STATE || selectedState === ALL_INDIA_OPTION);

  const routeCoords: [number, number][] = SIMULATED_ROUTE.map((w) => [w.lat, w.lng]);

  const styleFeature = (feature?: Feature) => {
    const propName = String(feature?.properties?.NAME_1 ?? '');
    const isSelected =
      selectedRegion !== null && selectedRegion.geoJsonNames.includes(propName);

    const dark = resolvedTheme === 'dark';
    return {
      color: isSelected ? '#f97316' : dark ? '#475569' : '#94a3b8',
      weight: isSelected ? 2.2 : 1,
      fillColor: isSelected ? '#f97316' : dark ? '#1e293b' : '#cbd5e1',
      fillOpacity: isSelected ? 0.14 : dark ? 0.05 : 0.08,
    };
  };

  return (
    <div className="relative w-full h-full min-h-[calc(100vh-3.5rem)]">
      {/* Floating State / UT Selector (top-right) */}
      <div className="hidden sm:flex items-center gap-2 absolute top-3 right-3 z-[1000]">
        <label htmlFor="state-selector" className="sr-only">
          {t('exploreState')}
        </label>
        <select
          id="state-selector"
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          className="bg-white dark:bg-[#121c2e] text-[#0c1a2e] dark:text-slate-100 text-xs font-medium rounded-md border border-[#d5dce6] dark:border-[#2a3850] px-3 py-2 shadow-lg focus:outline-none focus:border-orange-500 transition-colors cursor-pointer"
        >
          <option value={ALL_INDIA_OPTION}>{t('allIndia')}</option>
          <optgroup label={t('statesLabel')}>
            {INDIA_STATES_AND_UTS.filter((r) => r.type === 'State').map((r) => (
              <option key={r.name} value={r.name}>
                {r.name}
              </option>
            ))}
          </optgroup>
          <optgroup label={t('utsLabel')}>
            {INDIA_STATES_AND_UTS.filter((r) => r.type === 'Union Territory').map(
              (r) => (
                <option key={r.name} value={r.name}>
                  {r.name}
                </option>
              )
            )}
          </optgroup>
        </select>
      </div>

      {/* Graceful GeoJSON error notice */}
      {geoError && (
        <div className="absolute top-14 right-3 z-[1000] px-3 py-1.5 rounded-md bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-[11px] text-amber-900 dark:text-amber-200">
          {geoError}
        </div>
      )}

      {/* Compact Route Hazards, OSM Infrastructure & MoRTH Stats Panel */}
      {activeRoute && (
        <div className="hidden sm:block absolute top-14 right-3 z-[1000] w-72 rounded-lg bg-white/96 dark:bg-[#121c2e]/96 border border-[#d5dce6] dark:border-[#2a3850] p-3 shadow-lg text-xs max-h-[calc(100vh-12rem)] overflow-y-auto">
          <button
            type="button"
            onClick={() => setIsLegendOpen((v) => !v)}
            className="w-full flex items-center justify-between text-[#0c1a2e] dark:text-slate-200 font-semibold cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-orange-500" />
              {t('routeSafetyData')} ({filteredRouteHazards.length + (showOsmInfra ? osmItems.length : 0)})
            </span>
            {isLegendOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {isLegendOpen && (
            <div className="mt-2.5 space-y-2.5">
              {/* Layer Toggles */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowOsmInfra(!showOsmInfra)}
                  className={`flex-1 px-2 py-1 rounded-md text-[10px] font-semibold border cursor-pointer ${
                    showOsmInfra
                      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/40'
                      : 'bg-[#f4f6f9] dark:bg-[#0a1220] text-slate-500 dark:text-slate-400 border-[#d5dce6] dark:border-[#2a3850]'
                  }`}
                >
                  {t('osmInfra')} ({osmItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !showDemoHazards;
                    setShowDemoHazards(next);
                    if (next) setShowHazardMarkers(true);
                  }}
                  className={`flex-1 px-2 py-1 rounded-md text-[10px] font-semibold border cursor-pointer ${
                    showDemoHazards && showHazardMarkers
                      ? 'bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-500/40'
                      : 'bg-[#f4f6f9] dark:bg-[#0a1220] text-slate-500 dark:text-slate-400 border-[#d5dce6] dark:border-[#2a3850]'
                  }`}
                >
                  {t('demoHazards')}
                </button>
              </div>

              {isLoadingOsm && (
                <p className="text-[11px] text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  {t('loadingOsm')}
                </p>
              )}

              {osmError && (
                <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-lg px-2 py-1.5">
                  {osmError}
                </p>
              )}

              {verifiedRouteHazardCount === 0 && !isLoadingOsm && !osmError && osmItems.length === 0 && (
                <p className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-2 leading-relaxed">
                  {t('noOsmAvailable')}
                </p>
              )}

              {verifiedRouteHazardCount === 0 && osmItems.length > 0 && (
                <p className="text-[10px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1.5">
                  {t('noVerifiedHazardsNote')}
                </p>
              )}

              {/* Hazard Category Filters */}
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className={`px-2 py-1 rounded-md text-[10px] font-semibold border cursor-pointer ${
                    selectedCategory === 'All'
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-[#f4f6f9] dark:bg-[#0a1220] text-slate-500 dark:text-slate-400 border-[#d5dce6] dark:border-[#2a3850] hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {t('allCategories')}
                </button>
                {HAZARD_CATEGORIES.map((cat) => {
                  const meta = HAZARD_ICON_META[cat];
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        setSelectedCategory(active ? 'All' : cat)
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium border cursor-pointer ${
                        active
                          ? 'bg-orange-500/15 text-orange-900 dark:text-orange-200 border-orange-500/40'
                          : 'bg-[#f4f6f9] dark:bg-[#0a1220] text-slate-600 dark:text-slate-300 border-[#d5dce6] dark:border-[#2a3850] hover:border-slate-400 dark:hover:border-slate-700'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded text-[9px] font-bold text-white inline-flex items-center justify-center shrink-0"
                        style={{ backgroundColor: meta.color }}
                      >
                        {meta.glyph}
                      </span>
                      {t(HAZARD_CAT_KEYS[cat])}
                    </button>
                  );
                })}
              </div>

              {/* Official Data (MoRTH 2022) — State-level Aggregated Statistics */}
              <div className="rounded-md bg-[#f4f6f9] dark:bg-[#0a1220] border border-[#d5dce6] dark:border-[#2a3850] p-2.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                    {t('officialData')} • MoRTH {activeMorthStat.year}
                  </span>
                  <span className="text-[9px] text-slate-500">{t('aggregated')}</span>
                </div>
                <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                  {activeMorthStat.state}
                </p>
                <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                  {activeMorthStat.accidents !== undefined && (
                    <span>
                      {t('accidents')}:{' '}
                      <strong className="text-slate-900 dark:text-white">
                        {activeMorthStat.accidents.toLocaleString('en-IN')}
                      </strong>
                    </span>
                  )}
                  {activeMorthStat.fatalities !== undefined && (
                    <span>
                      {t('fatalities')}:{' '}
                      <strong className="text-rose-600 dark:text-rose-300">
                        {activeMorthStat.fatalities.toLocaleString('en-IN')}
                      </strong>
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 leading-snug">
                  {activeMorthStat.note} {t('notGpsCoords')}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Full-bleed Leaflet Map */}
      <MapContainer
        center={INDIA_CENTER}
        zoom={INDIA_ZOOM}
        zoomControl={false}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%', minHeight: 'calc(100vh - 3.5rem)' }}
        className="w-full h-full"
      >
        <ZoomControl position="bottomright" />
        <LocateMeControl
          currentGpsLocation={currentGpsLocation}
          onGpsLocationDetected={onGpsLocationDetected}
        />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | Search: Nominatim | Routing: OSRM | Boundaries: GADM / geohacker/india'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController
          selectedState={selectedState}
          geoData={geoData}
          activeRoute={activeRoute}
        />

        {showStateBoundaries && geoData && (
          <GeoJSON key={`${selectedState}-${resolvedTheme}`} data={geoData} style={styleFeature} />
        )}

        {/* Indore simulated route & sample risky zones */}
        {showIndoreDemo && (
          <>
            <Polyline
              positions={routeCoords}
              pathOptions={{
                color: '#38bdf8',
                weight: 3,
                opacity: 0.75,
                dashArray: '6 6',
              }}
            />

            {RISKY_ZONES.map((zone) => (
              <React.Fragment key={zone.id}>
                <Circle
                  center={[zone.lat, zone.lng]}
                  radius={zone.radiusMeters}
                  pathOptions={{
                    color: '#f59e0b',
                    fillColor: '#f59e0b',
                    fillOpacity: 0.16,
                    weight: 1.5,
                  }}
                />
                <Marker position={[zone.lat, zone.lng]} icon={createZoneIcon()}>
                  <Popup>
                    <div className="text-slate-900 text-xs space-y-1 min-w-[180px]">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-orange-700">
                        {t('simulatedDemoData')}
                      </p>
                      <p className="font-bold text-sm">{zone.name}</p>
                      <p className="font-semibold text-amber-700">{t(ZONE_TYPE_KEYS[zone.type])}</p>
                      <p>{zone.description}</p>
                      <p className="font-medium">
                        {t('recommendedLabel')}:{' '}
                        <span className="font-bold">{zone.recommendedSpeed} km/h</span>
                      </p>
                    </div>
                  </Popup>
                </Marker>
              </React.Fragment>
            ))}

            <Marker
              position={[waypoint.lat, waypoint.lng]}
              icon={createVehicleIcon(status)}
            >
              <Popup>
                <div className="text-slate-900 text-xs space-y-0.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-orange-700">
                    {t('simulatedDemoData')}
                  </p>
                  <p className="font-bold">{t('simulatedVehicle')}</p>
                  <p>
                    {t('roadWord')}: {waypoint.roadName}
                  </p>
                  <p>
                    {t('statusWord')}: {status === 'Overspeeding' ? t('overspeeding') : status === 'Caution' ? t('caution') : t('safe')}
                  </p>
                </div>
              </Popup>
            </Marker>
          </>
        )}
        {/* OSRM Calculated Route (outer casing + inner route line for high legibility) */}
        {activeRoute && (
          <>
            <Polyline
              positions={activeRoute.coordinates}
              pathOptions={{
                color: resolvedTheme === 'dark' ? '#0a1220' : '#ffffff',
                weight: 8,
                opacity: 0.8,
              }}
            />
            <Polyline
              positions={activeRoute.coordinates}
              pathOptions={{
                color: '#f97316',
                weight: 4.5,
                opacity: 0.96,
              }}
            />
            <Marker
              position={[activeRoute.origin.lat, activeRoute.origin.lng]}
              icon={createPinIcon('#10b981')}
            >
              <Popup>
                <div className="text-slate-900 text-xs">
                  <p className="font-bold">{t('originPin')}</p>
                  <p>{activeRoute.origin.label}</p>
                </div>
              </Popup>
            </Marker>
            <Marker
              position={[
                activeRoute.destination.lat,
                activeRoute.destination.lng,
              ]}
              icon={createPinIcon('#f43f5e')}
            >
              <Popup>
                <div className="text-slate-900 text-xs">
                  <p className="font-bold">{t('destPin')}</p>
                  <p>{activeRoute.destination.label}</p>
                </div>
              </Popup>
            </Marker>

            {/* OpenStreetMap Overpass Infrastructure Markers */}
            {showOsmInfra &&
              osmItems.map((item) => (
                <Marker
                  key={item.id}
                  position={[item.lat, item.lng]}
                  icon={createOsmIcon(item.category)}
                >
                  <Popup>
                    <div className="text-slate-900 text-xs space-y-1 min-w-[200px]">
                      <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                        {item.classification}
                      </span>
                      <p className="font-bold text-sm">{item.name}</p>
                      <p className="font-medium text-slate-700">
                        {t(OSM_CAT_KEYS[item.category])}
                      </p>
                      <p className="text-[11px] text-slate-600">{item.details}</p>
                      <p className="text-[10px] text-slate-500">
                        {t('sourceLabel')}: {item.source}. {t('osmTagDisclaimer')}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}

            {/* Route-filtered hazard markers */}
            {filteredRouteHazards.map((hazard) => (
              <Marker
                key={hazard.id}
                position={[hazard.lat, hazard.lng]}
                icon={createHazardIcon(hazard.category)}
              >
                <Popup>
                  <div className="text-slate-900 text-xs space-y-1 min-w-[200px]">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          hazard.verificationStatus === 'Verified'
                            ? 'bg-emerald-100 text-emerald-800'
                            : hazard.verificationStatus === 'Community Reported'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {t(VERIFY_KEYS[hazard.verificationStatus])}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {hazard.reportedAt}
                      </span>
                    </div>
                    <p className="font-bold text-sm">{t(HAZARD_CAT_KEYS[hazard.category])}</p>
                    <p>{hazard.locationDescription}</p>
                    <p className="text-[11px] text-slate-600">
                      {t('sourceLabel')}: <span className="font-medium">{hazard.source}</span>
                    </p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </>
        )}

        {/* User GPS Location */}
        {currentGpsLocation && (
          <Marker
            position={[currentGpsLocation.lat, currentGpsLocation.lng]}
            icon={createPinIcon('#38bdf8')}
          >
            <Popup>
              <div className="text-slate-900 text-xs">
                <p className="font-bold">{t('gpsPin')}</p>
                <p>{currentGpsLocation.label}</p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};
