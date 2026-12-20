import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SupportedLanguage,
  TranslationKey,
  TRANSLATIONS,
} from '../i18n/translations';

export type ThemeMode = 'dark' | 'light' | 'system';
export type DistanceUnit = 'km' | 'mi';

interface PreferencesContextValue {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  resolvedTheme: 'dark' | 'light';
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  distanceUnit: DistanceUnit;
  setDistanceUnit: (unit: DistanceUnit) => void;
  showHazardMarkers: boolean;
  setShowHazardMarkers: (v: boolean) => void;
  showOsmInfra: boolean;
  setShowOsmInfra: (v: boolean) => void;
  showStateBoundaries: boolean;
  setShowStateBoundaries: (v: boolean) => void;
  showSpeedHud: boolean;
  setShowSpeedHud: (v: boolean) => void;
  enableHazardAlerts: boolean;
  setEnableHazardAlerts: (v: boolean) => void;
  t: (key: TranslationKey) => string;
  formatDistance: (km: number) => string;
  formatDuration: (minutes: number) => string;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function getSystemDark(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('roadguard_theme');
    return saved === 'dark' || saved === 'light' || saved === 'system'
      ? saved
      : 'dark';
  });

  const [systemDark, setSystemDark] = useState<boolean>(getSystemDark);

  const [language, setLanguage] = useState<SupportedLanguage>(() => {
    const saved = localStorage.getItem('roadguard_lang');
    return saved === 'en' || saved === 'hi' ? saved : 'en';
  });

  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>(() => {
    const saved = localStorage.getItem('roadguard_unit');
    return saved === 'km' || saved === 'mi' ? saved : 'km';
  });

  const [showHazardMarkers, setShowHazardMarkers] = useState<boolean>(() => {
    const saved = localStorage.getItem('roadguard_show_hazards');
    return saved === null ? true : saved === 'true';
  });

  const [showOsmInfra, setShowOsmInfra] = useState<boolean>(() => {
    const saved = localStorage.getItem('roadguard_show_osm');
    return saved === null ? true : saved === 'true';
  });

  const [enableHazardAlerts, setEnableHazardAlerts] = useState<boolean>(() => {
    const saved = localStorage.getItem('roadguard_alerts_enabled');
    return saved === null ? true : saved === 'true';
  });

  const [showStateBoundaries, setShowStateBoundaries] = useState<boolean>(() => {
    const saved = localStorage.getItem('roadguard_show_boundaries');
    return saved === null ? true : saved === 'true';
  });

  const [showSpeedHud, setShowSpeedHud] = useState<boolean>(() => {
    const saved = localStorage.getItem('roadguard_show_speed_hud');
    return saved === null ? true : saved === 'true';
  });

  // Listen for OS theme changes when using 'system'
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: 'dark' | 'light' =
    themeMode === 'system' ? (systemDark ? 'dark' : 'light') : themeMode;

  useEffect(() => {
    localStorage.setItem('roadguard_theme', themeMode);
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(resolvedTheme);
  }, [themeMode, resolvedTheme]);

  useEffect(() => {
    localStorage.setItem('roadguard_lang', language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem('roadguard_unit', distanceUnit);
  }, [distanceUnit]);

  useEffect(() => {
    localStorage.setItem('roadguard_show_hazards', String(showHazardMarkers));
  }, [showHazardMarkers]);

  useEffect(() => {
    localStorage.setItem('roadguard_show_osm', String(showOsmInfra));
  }, [showOsmInfra]);

  useEffect(() => {
    localStorage.setItem('roadguard_alerts_enabled', String(enableHazardAlerts));
  }, [enableHazardAlerts]);

  useEffect(() => {
    localStorage.setItem('roadguard_show_boundaries', String(showStateBoundaries));
  }, [showStateBoundaries]);

  useEffect(() => {
    localStorage.setItem('roadguard_show_speed_hud', String(showSpeedHud));
  }, [showSpeedHud]);

  const t = (key: TranslationKey): string => TRANSLATIONS[language][key];

  const formatDistance = (km: number): string => {
    if (distanceUnit === 'mi') {
      return `${(km * 0.621371).toFixed(1)} mi`;
    }
    return `${km} km`;
  };

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) {
      return t('durationMin').replace('{n}', String(minutes));
    }
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (mins > 0) {
      return t('durationHrMin')
        .replace('{h}', String(hrs))
        .replace('{m}', String(mins));
    }
    return t('durationHr').replace('{n}', String(hrs));
  };

  return (
    <PreferencesContext.Provider
      value={{
        themeMode,
        setThemeMode,
        resolvedTheme,
        language,
        setLanguage,
        distanceUnit,
        setDistanceUnit,
        showHazardMarkers,
        setShowHazardMarkers,
        showOsmInfra,
        setShowOsmInfra,
        showStateBoundaries,
        setShowStateBoundaries,
        showSpeedHud,
        setShowSpeedHud,
        enableHazardAlerts,
        setEnableHazardAlerts,
        t,
        formatDistance,
        formatDuration,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
