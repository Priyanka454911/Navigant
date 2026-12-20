import React from 'react';
import { Gauge, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { SafetyStatus } from '../types/roadguard';
import { TranslationKey } from '../i18n/translations';

function statusKey(status: SafetyStatus): TranslationKey {
  if (status === 'Overspeeding') return 'overspeeding';
  if (status === 'Caution') return 'caution';
  return 'safe';
}

interface SpeedMonitorProps {
  currentSpeed: number;
  speedLimit: number;
  status: SafetyStatus;
  roadName: string;
}

const STATUS_STYLES: Record<
  SafetyStatus,
  {
    badge: string;
    arc: string;
    text: string;
    glow: string;
    icon: React.ReactNode;
  }
> = {
  Safe: {
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
    arc: '#059669',
    text: 'text-emerald-700 dark:text-emerald-400',
    glow: '',
    icon: <CheckCircle2 className="w-4 h-4" />,
  },
  Caution: {
    badge: 'bg-amber-500/15 text-amber-800 dark:text-amber-400 border-amber-500/30',
    arc: '#d97706',
    text: 'text-amber-700 dark:text-amber-400',
    glow: '',
    icon: <AlertTriangle className="w-4 h-4" />,
  },
  Overspeeding: {
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30',
    arc: '#e11d48',
    text: 'text-rose-600 dark:text-rose-400',
    glow: '',
    icon: <ShieldAlert className="w-4 h-4" />,
  },
};

export const SpeedMonitor: React.FC<SpeedMonitorProps> = ({
  currentSpeed,
  speedLimit,
  status,
  roadName,
}) => {
  const { t } = usePreferences();
  const style = STATUS_STYLES[status];
  const maxGauge = 100;
  const clampedSpeed = Math.min(currentSpeed, maxGauge);
  const delta = currentSpeed - speedLimit;

  // Semicircle arc math (radius 76, center 100,95)
  const radius = 76;
  const circumference = Math.PI * radius;
  const progress = (clampedSpeed / maxGauge) * circumference;
  const limitAngle = -90 + (Math.min(speedLimit, maxGauge) / maxGauge) * 180;

  return (
    <div
      className={`rounded-lg bg-white dark:bg-[#121c2e] border border-[#d5dce6] dark:border-[#243044] p-5 ${style.glow} flex flex-col justify-between`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Gauge className="w-5 h-5 text-orange-500" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5c6b80] dark:text-slate-300">
            {t('speedMonitor')}
          </h2>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.badge}`}
        >
          {style.icon}
          {t(statusKey(status))}
        </span>
      </div>

      {/* Semicircular SVG Speedometer */}
      <div className="relative flex flex-col items-center justify-center my-1">
        <svg viewBox="0 0 200 115" className="w-full max-w-[260px] overflow-visible">
          {/* Background track */}
          <path
            d="M 24 95 A 76 76 0 0 1 176 95"
            fill="none"
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Active speed arc */}
          <path
            d="M 24 95 A 76 76 0 0 1 176 95"
            fill="none"
            stroke={style.arc}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${progress} ${circumference}`}
            className="transition-all duration-500 ease-out"
          />
          {/* Speed limit marker tick */}
          <g transform={`rotate(${limitAngle} 100 95)`}>
            <line
              x1="100"
              y1="12"
              x2="100"
              y2="27"
              stroke="#38bdf8"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        </svg>

        <div className="absolute bottom-2 flex flex-col items-center">
          <div className="flex items-baseline gap-1">
            <span className={`text-4xl font-bold tabular-nums ${style.text}`}>
              {currentSpeed}
            </span>
            <span className="text-xs font-medium text-slate-400">km/h</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[190px]">
            {roadName}
          </span>
        </div>
      </div>

      {/* Speed Limit Comparison */}
      <div className="mt-4 grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800/80">
        <div className="rounded-md bg-[#f4f6f9] dark:bg-[#0a1220] border border-[#d5dce6] dark:border-[#2a3850] px-3 py-2">
          <p className="text-[11px] uppercase tracking-wide text-[#5c6b80] dark:text-slate-400">
            {t('roadLimit')}
          </p>
          <p className="text-lg font-bold text-[#0c1a2e] dark:text-white tabular-nums">
            {speedLimit} <span className="text-xs font-normal text-slate-400">km/h</span>
          </p>
        </div>
        <div className="rounded-md bg-[#f4f6f9] dark:bg-[#0a1220] border border-[#d5dce6] dark:border-[#2a3850] px-3 py-2">
          <p className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t('limitDelta')}
          </p>
          <p
            className={`text-lg font-bold tabular-nums ${
              delta > 0 ? 'text-rose-400' : delta >= -5 ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {delta > 0 ? `+${delta}` : delta}{' '}
            <span className="text-xs font-normal text-slate-400">km/h</span>
          </p>
        </div>
      </div>
    </div>
  );
};
