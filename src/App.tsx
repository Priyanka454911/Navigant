import { useState } from 'react';
import {
  Shield,
  AlertTriangle,
  Navigation,
  BarChart3,
  History,
  Settings as SettingsIcon,
  PlusCircle,
  Gauge,
  Route as RouteIcon,
} from 'lucide-react';
import { useVehicleSimulation } from './hooks/useVehicleSimulation';
import { SpeedMonitor } from './components/SpeedMonitor';
import { RiskyZoneMap } from './components/RiskyZoneMap';
import { HazardAlerts } from './components/HazardAlerts';
import { SafetyAnalytics } from './components/SafetyAnalytics';
import { SimControls } from './components/SimControls';
import { NavigationPanel } from './components/NavigationPanel';
import { AuthMode, AuthScreen } from './components/AuthScreen';
import { SettingsPanel } from './components/SettingsPanel';
import { usePreferences } from './contexts/PreferencesContext';
import { CalculatedRoute, GeoLocationPoint, SafetyStatus } from './types/roadguard';
import { TranslationKey } from './i18n/translations';

type AppView = 'navigation' | 'dashboard' | 'trips' | 'settings';

function statusKey(status: SafetyStatus): TranslationKey {
  if (status === 'Overspeeding') return 'overspeeding';
  if (status === 'Caution') return 'caution';
  return 'safe';
}

export function App() {
  const { t, formatDistance, formatDuration, enableHazardAlerts, showSpeedHud } = usePreferences();
  const [activeView, setActiveView] = useState<AppView>('navigation');
  const [showReportNotice, setShowReportNotice] = useState(false);
  const [activeRoute, setActiveRoute] = useState<CalculatedRoute | null>(null);
  const [recentTrips, setRecentTrips] = useState<CalculatedRoute[]>([]);
  const [currentGpsLocation, setCurrentGpsLocation] =
    useState<GeoLocationPoint | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);

  const {
    waypoint,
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
  } = useVehicleSimulation();

  const handleRouteCalculated = (route: CalculatedRoute | null) => {
    setActiveRoute(route);
    if (route) {
      setRecentTrips((prev) => [route, ...prev].slice(0, 10));
    }
  };

  return (
    <div className="min-h-screen bg-[#eef1f5] text-[#121826] dark:bg-[#0a1220] dark:text-[#f2f5f8] flex flex-col">
      <header className="sticky top-0 z-[1100] bg-[#f7f8fb]/95 dark:bg-[#0c1526]/95 border-b border-[#d5dce6] dark:border-[#243044] backdrop-blur-sm">
        <div className="h-[3px] bg-orange-500" />
        <div className="max-w-full mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-md bg-orange-500 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div className="leading-tight">
              <h1 className="text-[15px] font-extrabold tracking-tight text-[#0c1a2e] dark:text-white">
                {t('brandName')}
              </h1>
              <p className="hidden sm:block text-[10px] font-medium uppercase tracking-[0.14em] text-[#5c6b80] dark:text-slate-400">
                {t('brandTag')}
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-0.5 bg-[#e8edf3] dark:bg-[#121c2e] p-1 rounded-md border border-[#d5dce6] dark:border-[#243044] overflow-x-auto">
            {(
              [
                { id: 'navigation', labelKey: 'navNavigation' as const, icon: Navigation },
                { id: 'dashboard', labelKey: 'navDashboard' as const, icon: BarChart3 },
                { id: 'trips', labelKey: 'navTrips' as const, icon: History },
                { id: 'settings', labelKey: 'navSettings' as const, icon: SettingsIcon },
              ] as const
            ).map(({ id, labelKey, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveView(id)}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeView === id
                    ? 'bg-white dark:bg-[#1b2740] text-[#0c1a2e] dark:text-white shadow-sm'
                    : 'text-[#5c6b80] dark:text-slate-400 hover:text-[#0c1a2e] dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t(labelKey)}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden lg:inline-flex px-2 py-1 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25">
              {t('guestMode')}
            </span>
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className="inline-flex px-2 py-1.5 rounded-md text-xs font-semibold text-[#334155] dark:text-slate-300 hover:bg-[#e8edf3] dark:hover:bg-[#1b2740] cursor-pointer"
            >
              {t('login')}
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('signup')}
              className="inline-flex px-2.5 py-1.5 rounded-md text-xs font-semibold bg-[#0c1a2e] text-white dark:bg-white dark:text-[#0c1a2e] hover:opacity-90 cursor-pointer"
            >
              {t('signUp')}
            </button>
            <button
              type="button"
              onClick={() => setShowReportNotice((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold bg-orange-500/12 text-orange-800 dark:text-orange-300 hover:bg-orange-500/20 border border-orange-500/30 transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t('reportHazard')}</span>
            </button>
          </div>
        </div>
      </header>

      {showReportNotice && (
        <div className="bg-amber-50 dark:bg-amber-500/10 border-b border-amber-200 dark:border-amber-500/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950 dark:text-amber-100 z-[1050]">
          <span>
            <strong>{t('reportNoticeTitle')}</strong> {t('reportNoticeBody')}
          </span>
          <button
            type="button"
            onClick={() => setShowReportNotice(false)}
            className="px-2.5 py-1 rounded-md bg-white dark:bg-[#0c1526] text-[#334155] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1b2740] border border-slate-200 dark:border-[#243044] cursor-pointer"
          >
            {t('dismiss')}
          </button>
        </div>
      )}

      {activeView === 'navigation' && (
        <main className="relative flex-1 w-full min-h-[calc(100vh-3.5rem)] h-[calc(100vh-3.5rem)] overflow-hidden">
          <RiskyZoneMap
            waypoint={waypoint}
            status={status}
            activeRoute={activeRoute}
            currentGpsLocation={currentGpsLocation}
            onGpsLocationDetected={setCurrentGpsLocation}
            isDemoActive={isRunning}
          />

          <div className="absolute top-3 left-3 right-3 sm:right-auto sm:w-[360px] z-[1000]">
            <NavigationPanel
              activeRoute={activeRoute}
              onRouteCalculated={handleRouteCalculated}
              onGpsLocationDetected={setCurrentGpsLocation}
            />
          </div>

          {activeRoute && showSpeedHud && (
            <>
              <div className="absolute bottom-5 left-3 z-[1000] rounded-lg bg-white/96 dark:bg-[#121c2e] border border-[#d5dce6] dark:border-[#2a3850] px-3.5 py-2.5 shadow-lg flex items-center gap-3">
                <Gauge
                  className={`w-5 h-5 ${
                    status === 'Overspeeding'
                      ? 'text-rose-500'
                      : status === 'Caution'
                      ? 'text-amber-500'
                      : 'text-emerald-600'
                  }`}
                />
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-extrabold tabular-nums text-[#0c1a2e] dark:text-white">
                      {currentSpeed}
                    </span>
                    <span className="text-[10px] text-[#5c6b80] dark:text-slate-400">
                      km/h
                    </span>
                  </div>
                  <p className="text-[10px] text-[#5c6b80] dark:text-slate-400">
                    {t('limit')} {speedLimit} km/h •{' '}
                    <span
                      className={
                        status === 'Overspeeding'
                          ? 'text-rose-500 font-semibold'
                          : status === 'Caution'
                          ? 'text-amber-600 dark:text-amber-400 font-semibold'
                          : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                      }
                    >
                      {t(statusKey(status))}
                    </span>
                  </p>
                </div>
              </div>

              {enableHazardAlerts && (status === 'Overspeeding' || activeRiskyZone) && (
                <div
                  className={`absolute bottom-5 left-44 right-16 sm:right-auto sm:max-w-sm z-[1000] rounded-lg px-3 py-2 border shadow-lg flex items-center gap-2 text-xs ${
                    status === 'Overspeeding'
                      ? 'bg-rose-50 dark:bg-rose-950/90 border-rose-200 dark:border-rose-500/40 text-rose-900 dark:text-rose-100'
                      : 'bg-amber-50 dark:bg-amber-950/90 border-amber-200 dark:border-amber-500/40 text-amber-950 dark:text-amber-100'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {status === 'Overspeeding'
                      ? `${t('overspeeding')} (${currentSpeed} / ${speedLimit} km/h)`
                      : `${t('upcoming')}: ${activeRiskyZone?.type} (${activeRiskyZone?.recommendedSpeed} km/h)`}
                  </span>
                </div>
              )}
            </>
          )}
        </main>
      )}

      {activeView === 'dashboard' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
          <div className="rounded-lg bg-white dark:bg-[#121c2e] border border-[#d5dce6] dark:border-[#243044] px-4 py-3 text-xs text-[#3d4b5f] dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-[#0c1a2e] dark:text-white">{t('dashboardBannerTitle')}</strong>{' '}
              {t('dashboardBannerBody')}
            </span>
            <span className="text-orange-700 dark:text-orange-300 font-semibold">
              {t('simulatedSession')}
            </span>
          </div>

          <SimControls
            isRunning={isRunning}
            onToggleRun={() => setIsRunning((r) => !r)}
            onReset={resetSimulation}
            simMultiplier={simMultiplier}
            onChangeMultiplier={setSimMultiplier}
            onTriggerOverspeed={triggerOverspeed}
            onTriggerHazard={triggerHazard}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4">
              <SpeedMonitor
                currentSpeed={currentSpeed}
                speedLimit={speedLimit}
                status={status}
                roadName={waypoint.roadName}
              />
            </div>
            <div className="lg:col-span-4">
              <SafetyAnalytics
                averageSpeed={averageSpeed}
                overspeedEvents={overspeedEvents}
                safetyScore={safetyScore}
                speedHistory={speedHistory}
              />
            </div>
            <div className="lg:col-span-4">
              <HazardAlerts alerts={alerts} />
            </div>
          </div>
        </main>
      )}

      {activeView === 'trips' && (
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0c1a2e] dark:text-white">
              {t('recentTripsTitle')}
            </h2>
            <span className="text-xs text-[#5c6b80] dark:text-slate-400">
              {t('currentSession')} ({recentTrips.length})
            </span>
          </div>

          {recentTrips.length === 0 ? (
            <div className="rounded-lg bg-white dark:bg-[#121c2e] border border-dashed border-[#c5ced9] dark:border-[#2a3850] p-10 text-center space-y-2">
              <RouteIcon className="w-8 h-8 text-[#94a3b8] mx-auto" />
              <p className="text-sm font-semibold text-[#0c1a2e] dark:text-slate-200">
                {t('noTripsTitle')}
              </p>
              <p className="text-xs text-[#5c6b80] dark:text-slate-400 max-w-md mx-auto">
                {t('noTripsHint')}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentTrips.map((trip, idx) => (
                <div
                  key={`${trip.origin.lat}-${trip.destination.lat}-${idx}`}
                  className="rounded-lg bg-white dark:bg-[#121c2e] border border-[#d5dce6] dark:border-[#243044] p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1 max-w-xl">
                    <p className="text-xs text-[#3d4b5f] dark:text-slate-300 truncate">
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        {t('fromLabel')}:
                      </span>{' '}
                      {trip.origin.label}
                    </p>
                    <p className="text-xs text-[#3d4b5f] dark:text-slate-300 truncate">
                      <span className="text-orange-700 dark:text-orange-400 font-semibold">
                        {t('toLabel')}:
                      </span>{' '}
                      {trip.destination.label}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold text-[#0c1a2e] dark:text-white tabular-nums">
                      {formatDistance(trip.distanceKm)} • {formatDuration(trip.durationMin)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRoute(trip);
                        setActiveView('navigation');
                      }}
                      className="px-3 py-1.5 rounded-md text-xs font-semibold bg-orange-500 text-white hover:bg-orange-400 cursor-pointer"
                    >
                      {t('viewOnMap')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {activeView === 'settings' && (
        <SettingsPanel
          isRunning={isRunning}
          onToggleRun={() => setIsRunning((r) => !r)}
          onReset={resetSimulation}
          simMultiplier={simMultiplier}
          onChangeMultiplier={setSimMultiplier}
          onTriggerOverspeed={triggerOverspeed}
          onTriggerHazard={triggerHazard}
          onOpenLogin={() => setAuthMode('login')}
          onOpenSignUp={() => setAuthMode('signup')}
        />
      )}

      {authMode && (
        <AuthScreen
          mode={authMode}
          onChangeMode={setAuthMode}
          onContinueAsGuest={() => setAuthMode(null)}
        />
      )}
    </div>
  );
}

export default App;
