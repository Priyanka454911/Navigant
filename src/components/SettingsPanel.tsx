import React from 'react';
import {
  User,
  Palette,
  Languages,
  Layers,
  Navigation,
  Bell,
  Shield,
  Info,
} from 'lucide-react';
import {
  DistanceUnit,
  ThemeMode,
  usePreferences,
} from '../contexts/PreferencesContext';
import { SimControls } from './SimControls';
import { SimMultiplier } from '../types/roadguard';
import { SupportedLanguage } from '../i18n/translations';

interface SettingsPanelProps {
  isRunning: boolean;
  onToggleRun: () => void;
  onReset: () => void;
  simMultiplier: SimMultiplier;
  onChangeMultiplier: (m: SimMultiplier) => void;
  onTriggerOverspeed: () => void;
  onTriggerHazard: () => void;
  onOpenLogin: () => void;
  onOpenSignUp: () => void;
}

function ToggleRow({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className={`flex items-center justify-between gap-3 py-2 ${disabled ? 'opacity-60' : 'cursor-pointer'}`}>
      <span className="text-sm text-[#334155] dark:text-slate-200">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-6 rounded-full transition-colors shrink-0 ${
          disabled ? 'cursor-not-allowed' : 'cursor-pointer'
        } ${checked ? 'bg-orange-500' : 'bg-slate-300 dark:bg-slate-700'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4' : ''
          }`}
        />
      </button>
    </label>
  );
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  isRunning,
  onToggleRun,
  onReset,
  simMultiplier,
  onChangeMultiplier,
  onTriggerOverspeed,
  onTriggerHazard,
  onOpenLogin,
  onOpenSignUp,
}) => {
  const {
    t,
    themeMode,
    setThemeMode,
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
  } = usePreferences();

  const sectionClass =
    'rounded-lg bg-white dark:bg-[#121c2e] border border-[#d5dce6] dark:border-[#243044] p-4 space-y-3';
  const headingClass =
    'flex items-center gap-2 text-sm font-semibold text-[#0c1a2e] dark:text-white';
  const choiceBtn = (active: boolean) =>
    `px-3 py-2 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
      active
        ? 'bg-orange-500 text-white border-orange-500'
        : 'bg-[#f4f6f9] dark:bg-[#0a1220] text-[#3d4b5f] dark:text-slate-300 border-[#d5dce6] dark:border-[#2a3850] hover:border-orange-400'
    }`;

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
      <div>
        <h2 className="text-base font-bold text-[#0c1a2e] dark:text-white">
          {t('settingsTitle')}
        </h2>
        <p className="text-xs text-[#5c6b80] dark:text-slate-400 mt-1">
          {t('settingsSubtitle')}
        </p>
      </div>

      <section className={sectionClass}>
        <h3 className={headingClass}>
          <User className="w-4 h-4 text-orange-500" />
          {t('secAccount')}
        </h3>
        <div className="flex items-center gap-3 rounded-md bg-[#f4f6f9] dark:bg-[#0a1220] border border-[#d5dce6] dark:border-[#2a3850] p-3">
          <div className="w-10 h-10 rounded-md bg-[#0c1a2e] dark:bg-[#1b2740] text-white flex items-center justify-center text-sm font-bold">
            G
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0c1a2e] dark:text-white">
              {t('profilePlaceholderName')}
            </p>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
              {t('guestActiveLabel')}
            </p>
            <p className="text-[11px] text-[#5c6b80] dark:text-slate-400">
              {t('profilePlaceholderMeta')}
            </p>
          </div>
        </div>
        <p className="text-xs text-[#5c6b80] dark:text-slate-400">
          {t('accountProfileNote')}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onOpenLogin} className={choiceBtn(false)}>
            {t('login')}
          </button>
          <button type="button" onClick={onOpenSignUp} className={choiceBtn(true)}>
            {t('signUp')}
          </button>
        </div>
      </section>

      <section className={sectionClass}>
        <h3 className={headingClass}>
          <Palette className="w-4 h-4 text-orange-500" />
          {t('secAppearance')}
        </h3>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['dark', 'themeDark'],
              ['light', 'themeLight'],
              ['system', 'themeSystem'],
            ] as const
          ).map(([mode, key]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setThemeMode(mode as ThemeMode)}
              className={choiceBtn(themeMode === mode)}
            >
              {t(key)}
            </button>
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <h3 className={headingClass}>
          <Languages className="w-4 h-4 text-orange-500" />
          {t('secLanguage')}
        </h3>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['en', 'langEnglish'],
              ['hi', 'langHindi'],
            ] as const
          ).map(([lang, key]) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang as SupportedLanguage)}
              className={choiceBtn(language === lang)}
            >
              {t(key)}
            </button>
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <h3 className={headingClass}>
          <Layers className="w-4 h-4 text-orange-500" />
          {t('secMapPrefs')}
        </h3>
        <ToggleRow
          label={t('prefShowHazards')}
          checked={showHazardMarkers}
          onChange={setShowHazardMarkers}
        />
        <ToggleRow
          label={t('prefShowOsm')}
          checked={showOsmInfra}
          onChange={setShowOsmInfra}
        />
        <ToggleRow
          label={t('prefShowBoundaries')}
          checked={showStateBoundaries}
          onChange={setShowStateBoundaries}
        />
      </section>

      <section className={sectionClass}>
        <h3 className={headingClass}>
          <Navigation className="w-4 h-4 text-orange-500" />
          {t('secNavPrefs')}
        </h3>
        <p className="text-xs text-[#5c6b80] dark:text-slate-400">
          {t('prefDistanceUnit')}
        </p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['km', 'unitKm'],
              ['mi', 'unitMi'],
            ] as const
          ).map(([unit, key]) => (
            <button
              key={unit}
              type="button"
              onClick={() => setDistanceUnit(unit as DistanceUnit)}
              className={choiceBtn(distanceUnit === unit)}
            >
              {t(key)}
            </button>
          ))}
        </div>
        <ToggleRow
          label={t('prefShowSpeedHud')}
          checked={showSpeedHud}
          onChange={setShowSpeedHud}
        />
      </section>

      <section className={sectionClass}>
        <h3 className={headingClass}>
          <Bell className="w-4 h-4 text-orange-500" />
          {t('secNotifications')}
        </h3>
        <ToggleRow
          label={t('prefHazardAlerts')}
          checked={enableHazardAlerts}
          onChange={setEnableHazardAlerts}
        />
        <ToggleRow
          label={t('prefPushAlerts')}
          checked={false}
          onChange={() => undefined}
          disabled
        />
      </section>

      <section className={sectionClass}>
        <h3 className={headingClass}>
          <Shield className="w-4 h-4 text-orange-500" />
          {t('secPrivacy')}
        </h3>
        <p className="text-xs leading-relaxed text-[#3d4b5f] dark:text-slate-300">
          {t('privacyDesc')}
        </p>
      </section>

      <SimControls
        isRunning={isRunning}
        onToggleRun={onToggleRun}
        onReset={onReset}
        simMultiplier={simMultiplier}
        onChangeMultiplier={onChangeMultiplier}
        onTriggerOverspeed={onTriggerOverspeed}
        onTriggerHazard={onTriggerHazard}
      />

      <section className={sectionClass}>
        <h3 className={headingClass}>
          <Info className="w-4 h-4 text-orange-500" />
          {t('secAbout')}
        </h3>
        <p className="text-xs text-[#3d4b5f] dark:text-slate-300">{t('aboutVersion')}</p>
        <p className="text-xs leading-relaxed text-[#3d4b5f] dark:text-slate-300">
          {t('aboutAttribution')}
        </p>
        <p className="text-xs text-[#5c6b80] dark:text-slate-400">
          {t('aboutLimitations')}
        </p>
      </section>
    </main>
  );
};
