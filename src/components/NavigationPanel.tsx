import React, { useEffect, useRef, useState } from 'react';
import {
  Navigation,
  LocateFixed,
  Search,
  MapPin,
  Clock,
  Route as RouteIcon,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  calculateDrivingRoute,
  searchIndianLocations,
} from '../services/navigationService';
import { usePreferences } from '../contexts/PreferencesContext';
import { CalculatedRoute, GeoLocationPoint } from '../types/roadguard';

interface NavigationPanelProps {
  activeRoute: CalculatedRoute | null;
  onRouteCalculated: (route: CalculatedRoute | null) => void;
  onGpsLocationDetected: (location: GeoLocationPoint | null) => void;
}

export const NavigationPanel: React.FC<NavigationPanelProps> = ({
  activeRoute,
  onRouteCalculated,
  onGpsLocationDetected,
}) => {
  const { t, formatDistance, formatDuration } = usePreferences();
  const [originQuery, setOriginQuery] = useState('');
  const [originPoint, setOriginPoint] = useState<GeoLocationPoint | null>(null);
  const [originSuggestions, setOriginSuggestions] = useState<GeoLocationPoint[]>([]);
  const [isSearchingOrigin, setIsSearchingOrigin] = useState(false);

  const [destQuery, setDestQuery] = useState('');
  const [destPoint, setDestPoint] = useState<GeoLocationPoint | null>(null);
  const [destSuggestions, setDestSuggestions] = useState<GeoLocationPoint[]>([]);
  const [isSearchingDest, setIsSearchingDest] = useState(false);

  const [isUsingGps, setIsUsingGps] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [isRouting, setIsRouting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const originAbortRef = useRef<AbortController | null>(null);
  const destAbortRef = useRef<AbortController | null>(null);

  // Debounced Nominatim search for Origin
  useEffect(() => {
    if (isUsingGps || originPoint?.label === originQuery) {
      setOriginSuggestions([]);
      return;
    }
    if (originQuery.trim().length < 3) {
      setOriginSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      originAbortRef.current?.abort();
      const controller = new AbortController();
      originAbortRef.current = controller;
      setIsSearchingOrigin(true);
      try {
        const results = await searchIndianLocations(originQuery, controller.signal);
        setOriginSuggestions(results);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setErrorMsg(t('errOriginSuggestions'));
        }
      } finally {
        setIsSearchingOrigin(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [originQuery, originPoint, isUsingGps]);

  // Debounced Nominatim search for Destination
  useEffect(() => {
    if (destPoint?.label === destQuery) {
      setDestSuggestions([]);
      return;
    }
    if (destQuery.trim().length < 3) {
      setDestSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      destAbortRef.current?.abort();
      const controller = new AbortController();
      destAbortRef.current = controller;
      setIsSearchingDest(true);
      try {
        const results = await searchIndianLocations(destQuery, controller.signal);
        setDestSuggestions(results);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setErrorMsg(t('errDestSuggestions'));
        }
      } finally {
        setIsSearchingDest(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [destQuery, destPoint]);

  const handleUseCurrentLocation = () => {
    if (!('geolocation' in navigator)) {
      setErrorMsg(t('errGeoUnsupported'));
      return;
    }

    setErrorMsg(null);
    setIsDetectingGps(true);

    const onSuccess = (pos: GeolocationPosition) => {
      const gpsPoint: GeoLocationPoint = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        label: `${t('currentLocation')} (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
      };
      setErrorMsg(null);
      setIsUsingGps(true);
      setOriginPoint(gpsPoint);
      setOriginQuery(gpsPoint.label);
      setOriginSuggestions([]);
      onGpsLocationDetected(gpsPoint);
      setIsDetectingGps(false);
    };

    const handleFinalError = (err: GeolocationPositionError) => {
      setIsDetectingGps(false);
      if (err.code === err.PERMISSION_DENIED) {
        setErrorMsg(t('errGeoDenied'));
      } else if (err.code === err.POSITION_UNAVAILABLE) {
        setErrorMsg(t('errGeoUnavailable'));
      } else if (err.code === err.TIMEOUT) {
        setErrorMsg(t('errGeoTimeout'));
      } else {
        setErrorMsg(t('errGeoGeneric'));
      }
    };

    // Try high-accuracy first; if unavailable or timed out (not permission denied),
    // fall back to standard network/Wi-Fi geolocation.
    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          handleFinalError(err);
          return;
        }
        navigator.geolocation.getCurrentPosition(
          onSuccess,
          handleFinalError,
          { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  const handleSwitchToManual = () => {
    setIsUsingGps(false);
    setOriginPoint(null);
    setOriginQuery('');
    onGpsLocationDetected(null);
  };

  const handleFindRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!originPoint) {
      setErrorMsg(t('errSelectOrigin'));
      return;
    }
    if (!destPoint) {
      setErrorMsg(t('errSelectDest'));
      return;
    }

    setIsRouting(true);
    try {
      const route = await calculateDrivingRoute(originPoint, destPoint);
      onRouteCalculated(route);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t('errRouteFailed')
      );
    } finally {
      setIsRouting(false);
    }
  };

  const handleClearRoute = () => {
    onRouteCalculated(null);
    setErrorMsg(null);
  };

  return (
    <div className="rounded-lg bg-white/96 dark:bg-[#121c2e]/96 border border-[#d5dce6] dark:border-[#2a3850] p-3 shadow-xl space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Navigation className="w-4 h-4 text-orange-500" />
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0c1a2e] dark:text-slate-200">
            {t('planRoute')}
          </h2>
        </div>

        {activeRoute && (
          <button
            type="button"
            onClick={handleClearRoute}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-[#f4f6f9] dark:bg-[#0a1220] text-[#3d4b5f] dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1b2740] border border-[#d5dce6] dark:border-[#2a3850] transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
            {t('clear')}
          </button>
        )}
      </div>

      <form onSubmit={handleFindRoute} className="space-y-2.5">
        {/* Starting Location */}
        <div className="relative">
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="origin-input"
              className="text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              {t('startingLocation')}
            </label>
            {isUsingGps ? (
              <button
                type="button"
                onClick={handleSwitchToManual}
                className="text-[11px] font-medium text-orange-600 dark:text-orange-400 hover:text-orange-500 transition-colors cursor-pointer"
              >
                {t('enterManually')}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={isDetectingGps}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-orange-600 dark:text-orange-400 hover:text-orange-500 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {isDetectingGps ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <LocateFixed className="w-3 h-3" />
                )}
                {isDetectingGps ? t('detectingGps') : t('useCurrentLocation')}
              </button>
            )}
          </div>

          <div className="relative">
            <MapPin className="w-4 h-4 text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="origin-input"
              type="text"
              value={originQuery}
              disabled={isUsingGps}
              onChange={(e) => {
                setOriginQuery(e.target.value);
                setOriginPoint(null);
              }}
              placeholder={t('originPlaceholder')}
              className="w-full bg-[#f4f6f9] dark:bg-[#0a1220] text-[#121826] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs rounded-md border border-[#cfd7e2] dark:border-[#2a3850] pl-9 pr-8 py-2.5 focus:outline-none focus:border-orange-500 transition-colors disabled:opacity-75"
            />
            {isSearchingOrigin && (
              <Loader2 className="w-3.5 h-3.5 text-slate-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
            )}
          </div>

          {originSuggestions.length > 0 && (
            <ul className="absolute z-50 mt-1 w-full bg-white dark:bg-[#121c2e] border border-[#d5dce6] dark:border-[#2a3850] rounded-md shadow-xl max-h-44 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {originSuggestions.map((item, idx) => (
                <li key={`${item.lat}-${item.lng}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setOriginPoint(item);
                      setOriginQuery(item.label);
                      setOriginSuggestions([]);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-[#334155] dark:text-slate-200 hover:bg-[#f4f6f9] dark:hover:bg-[#1b2740] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Destination */}
        <div className="relative">
          <label
            htmlFor="dest-input"
            className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1"
          >
            {t('destination')}
          </label>

          <div className="relative">
            <Search className="w-4 h-4 text-rose-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="dest-input"
              type="text"
              value={destQuery}
              onChange={(e) => {
                setDestQuery(e.target.value);
                setDestPoint(null);
              }}
              placeholder={t('destPlaceholder')}
              className="w-full bg-[#f4f6f9] dark:bg-[#0a1220] text-[#121826] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs rounded-md border border-[#cfd7e2] dark:border-[#2a3850] pl-9 pr-8 py-2.5 focus:outline-none focus:border-orange-500 transition-colors"
            />
            {isSearchingDest && (
              <Loader2 className="w-3.5 h-3.5 text-slate-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
            )}
          </div>

          {destSuggestions.length > 0 && (
            <ul className="absolute z-50 mt-1 w-full bg-white dark:bg-[#121c2e] border border-[#d5dce6] dark:border-[#2a3850] rounded-md shadow-xl max-h-44 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {destSuggestions.map((item, idx) => (
                <li key={`${item.lat}-${item.lng}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setDestPoint(item);
                      setDestQuery(item.label);
                      setDestSuggestions([]);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-[#334155] dark:text-slate-200 hover:bg-[#f4f6f9] dark:hover:bg-[#1b2740] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Find Routes Button */}
        <button
          type="submit"
          disabled={isRouting}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md text-xs font-semibold bg-orange-500 hover:bg-orange-400 text-white transition-colors disabled:opacity-60 cursor-pointer"
        >
          {isRouting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {t('findingRoutes')}
            </>
          ) : (
            <>
              <RouteIcon className="w-4 h-4" />
              {t('findRoutes')}
            </>
          )}
        </button>
      </form>

      {/* Error message */}
      {errorMsg && (
        <div className="px-3 py-2 rounded-md bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-500/40 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Compact Navigation Summary */}
      {activeRoute && (
        <div className="rounded-md bg-[#f4f6f9] dark:bg-[#0a1220] border border-[#d5dce6] dark:border-[#2a3850] p-2.5 space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-orange-600 dark:text-orange-400">
            {t('routeReady')}
          </p>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <RouteIcon className="w-3.5 h-3.5 text-orange-500" />
              <span className="text-[10px] text-[#5c6b80] dark:text-slate-400">{t('distanceLabel')}</span>
              <span className="text-sm font-bold text-[#0c1a2e] dark:text-white tabular-nums">
                {formatDistance(activeRoute.distanceKm)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[10px] text-[#5c6b80] dark:text-slate-400">{t('etaLabel')}</span>
              <span className="text-sm font-bold text-[#0c1a2e] dark:text-white tabular-nums">
                {formatDuration(activeRoute.durationMin)}
              </span>
            </div>
          </div>
          <p className="text-[11px] text-[#5c6b80] dark:text-slate-400 truncate">
            {activeRoute.origin.label.split(',')[0]} →{' '}
            {activeRoute.destination.label.split(',')[0]}
          </p>
        </div>
      )}
    </div>
  );
};
