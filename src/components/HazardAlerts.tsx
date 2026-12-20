import React, { useState } from 'react';
import { Bell, ShieldAlert, AlertTriangle, Info } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { AlertSeverity, HazardAlert } from '../types/roadguard';
import { TranslationKey } from '../i18n/translations';

const FILTER_KEYS: Record<'all' | AlertSeverity, TranslationKey> = {
  all: 'filterAll',
  high: 'filterHigh',
  medium: 'filterMedium',
  low: 'filterLow',
};

interface HazardAlertsProps {
  alerts: HazardAlert[];
}

type FilterOption = 'all' | AlertSeverity;

const SEVERITY_STYLES: Record<
  AlertSeverity,
  { badge: string; border: string; icon: React.ReactNode }
> = {
  high: {
    badge: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    border: 'border-l-rose-500',
    icon: <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />,
  },
  medium: {
    badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    border: 'border-l-amber-500',
    icon: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
  },
  low: {
    badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    border: 'border-l-sky-500',
    icon: <Info className="w-4 h-4 text-sky-400 shrink-0" />,
  },
};

export const HazardAlerts: React.FC<HazardAlertsProps> = ({ alerts }) => {
  const { t } = usePreferences();
  const [filter, setFilter] = useState<FilterOption>('all');

  const filteredAlerts =
    filter === 'all' ? alerts : alerts.filter((a) => a.severity === filter);

  return (
    <div className="rounded-lg bg-white dark:bg-[#121c2e] border border-[#d5dce6] dark:border-[#243044] p-5 flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-orange-500" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            {t('hazardAlerts')}
          </h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {alerts.length}
          </span>
        </div>

        {/* Severity filter */}
        <div className="flex items-center gap-1 bg-[#f4f6f9] dark:bg-[#0a1220] p-1 rounded-md border border-[#d5dce6] dark:border-[#2a3850]">
          {(['all', 'high', 'medium', 'low'] as FilterOption[]).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setFilter(opt)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                filter === opt
                  ? 'bg-orange-500 text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {t(FILTER_KEYS[opt])}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[320px] pr-1">
        {filteredAlerts.length === 0 ? (
          <div className="h-40 flex flex-col items-center justify-center text-center text-slate-500 text-sm border border-dashed border-[#c5ced9] dark:border-[#2a3850] rounded-md p-4">
            <p className="font-medium text-slate-500 dark:text-slate-400">{t('noAlertsFilter')}</p>
            <p className="text-xs mt-1">{t('alertsEmptyHint')}</p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const s = SEVERITY_STYLES[alert.severity];
            return (
              <div
                key={alert.id}
                className={`rounded-md bg-[#f4f6f9] dark:bg-[#0a1220] border border-[#d5dce6] dark:border-[#2a3850] border-l-4 ${s.border} p-3 transition-colors`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {s.icon}
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {alert.title}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${s.badge}`}
                  >
                    {t(FILTER_KEYS[alert.severity])}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {alert.message}
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
                  <span>{alert.location}</span>
                  <span className="tabular-nums">{alert.timestamp}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
