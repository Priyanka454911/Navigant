import React from 'react';
import { BarChart3, ShieldCheck, Zap, Activity } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { SpeedSample } from '../types/roadguard';

interface SafetyAnalyticsProps {
  averageSpeed: number;
  overspeedEvents: number;
  safetyScore: number;
  speedHistory: SpeedSample[];
}

export const SafetyAnalytics: React.FC<SafetyAnalyticsProps> = ({
  averageSpeed,
  overspeedEvents,
  safetyScore,
  speedHistory,
}) => {
  const { t } = usePreferences();
  // Build SVG polyline points for Speed vs Limit
  const width = 360;
  const height = 110;
  const maxVal = 90;
  const samples = speedHistory.length > 1 ? speedHistory : [...speedHistory, ...speedHistory];

  const toPoints = (getter: (s: SpeedSample) => number) =>
    samples
      .map((s, idx) => {
        const x = (idx / Math.max(samples.length - 1, 1)) * width;
        const y = height - (Math.min(getter(s), maxVal) / maxVal) * (height - 14) - 6;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const speedPoints = toPoints((s) => s.speed);
  const limitPoints = toPoints((s) => s.speedLimit);

  const scoreColor =
    safetyScore >= 80
      ? 'text-emerald-400'
      : safetyScore >= 60
      ? 'text-amber-400'
      : 'text-rose-400';

  return (
    <div className="rounded-lg bg-white dark:bg-[#121c2e] border border-[#d5dce6] dark:border-[#243044] p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-orange-500" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5c6b80] dark:text-slate-300">
            {t('safetyAnalytics')}
          </h2>
        </div>
        <span className="text-[11px] text-slate-500">{t('simulatedTripTelemetry')}</span>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="rounded-md bg-[#f4f6f9] dark:bg-[#0a1220] border border-[#d5dce6] dark:border-[#2a3850] p-3">
          <div className="flex items-center gap-1.5 text-[#5c6b80] dark:text-slate-400 text-xs">
            <Activity className="w-3.5 h-3.5 text-orange-500" />
            <span>{t('avgSpeed')}</span>
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {averageSpeed} <span className="text-xs font-normal text-slate-400">km/h</span>
          </p>
        </div>

        <div className="rounded-md bg-[#f4f6f9] dark:bg-[#0a1220] border border-[#d5dce6] dark:border-[#2a3850] p-3">
          <div className="flex items-center gap-1.5 text-[#5c6b80] dark:text-slate-400 text-xs">
            <Zap className="w-3.5 h-3.5 text-rose-500" />
            <span>{t('overspeeds')}</span>
          </div>
          <p className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-1 tabular-nums">
            {overspeedEvents}
          </p>
        </div>

        <div className="rounded-md bg-[#f4f6f9] dark:bg-[#0a1220] border border-[#d5dce6] dark:border-[#2a3850] p-3">
          <div className="flex items-center gap-1.5 text-[#5c6b80] dark:text-slate-400 text-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('safetyScore')}</span>
          </div>
          <p className={`text-xl font-bold mt-1 tabular-nums ${scoreColor}`}>
            {safetyScore}%
          </p>
        </div>
      </div>

      {/* Lightweight SVG Trend Chart */}
      <div className="rounded-md bg-[#f4f6f9] dark:bg-[#0a1220] border border-[#d5dce6] dark:border-[#2a3850] p-3">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span>{t('speedVsLimitTrend')}</span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-emerald-400 inline-block" />
              {t('speedLabel')}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-sky-400 inline-block border-b border-dashed border-sky-400" />
              {t('limit')}
            </span>
          </div>
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-28 overflow-visible">
          {/* Grid lines */}
          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              x1="0"
              y1={height * ratio}
              x2={width}
              y2={height * ratio}
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="1"
            />
          ))}
          {/* Speed limit line */}
          <polyline
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeDasharray="4 4"
            points={limitPoints}
          />
          {/* Vehicle speed line */}
          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={speedPoints}
          />
        </svg>
      </div>
    </div>
  );
};
