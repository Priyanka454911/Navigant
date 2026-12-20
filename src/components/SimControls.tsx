import React from 'react';
import { Play, Pause, RotateCcw, Flame, AlertOctagon } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { SimMultiplier } from '../types/roadguard';

interface SimControlsProps {
  isRunning: boolean;
  onToggleRun: () => void;
  onReset: () => void;
  simMultiplier: SimMultiplier;
  onChangeMultiplier: (m: SimMultiplier) => void;
  onTriggerOverspeed: () => void;
  onTriggerHazard: () => void;
}

export const SimControls: React.FC<SimControlsProps> = ({
  isRunning,
  onToggleRun,
  onReset,
  simMultiplier,
  onChangeMultiplier,
  onTriggerOverspeed,
  onTriggerHazard,
}) => {
  const { t } = usePreferences();
  return (
    <div className="rounded-lg bg-white dark:bg-[#121c2e] border border-[#d5dce6] dark:border-[#243044] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      {/* Playback controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleRun}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
            isRunning
              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25'
              : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
          }`}
        >
          {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {isRunning ? t('pause') : t('play')}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-[#f4f6f9] dark:bg-[#0a1220] text-[#334155] dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#1b2740] border border-[#d5dce6] dark:border-[#2a3850] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t('reset')}
        </button>

        {/* Speed multiplier */}
        <div className="flex items-center gap-1 bg-[#f4f6f9] dark:bg-[#0a1220] p-1 rounded-md border border-[#d5dce6] dark:border-[#2a3850] ml-1">
          {([1, 2, 5] as SimMultiplier[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onChangeMultiplier(m)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                simMultiplier === m
                  ? 'bg-orange-500 text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {m}x
            </button>
          ))}
        </div>
      </div>

      {/* Demo event triggers */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onTriggerOverspeed}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-rose-500/15 text-rose-800 dark:text-rose-300 hover:bg-rose-500/25 border border-rose-500/30 transition-colors cursor-pointer"
        >
          <Flame className="w-3.5 h-3.5" />
          {t('triggerOverspeed')}
        </button>
        <button
          type="button"
          onClick={onTriggerHazard}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 hover:bg-amber-500/25 border border-amber-500/30 transition-colors cursor-pointer"
        >
          <AlertOctagon className="w-3.5 h-3.5" />
          {t('triggerHazard')}
        </button>
      </div>
    </div>
  );
};
