import React from 'react';
import { Gauge, Link2, Pause, Play } from 'lucide-react';
import { UI_TEXT } from '../data/coreModule';
import { GAIT_PHASES } from '../data/gaitModule';
import { CoreParams, ModuleId, PostureMode } from '../data/types';

interface ModuleParamControlsProps {
  moduleId: ModuleId;
  mode: PostureMode;
  coreParams: CoreParams;
  onUpdateCoreParam: (key: 'pelvicTilt' | 'ribFlare' | 'thoracicFlat', val: number) => void;
  onToggleChainLinked: () => void;
  gaitPhase: number;
  onScrubGaitPhase: (phase: number) => void;
  gaitPlaying: boolean;
  onToggleGaitPlay: () => void;
  gaitSlow: boolean;
  onToggleGaitSlow: () => void;
}

export const ModuleParamControls: React.FC<ModuleParamControlsProps> = ({
  moduleId,
  mode,
  coreParams,
  onUpdateCoreParam,
  onToggleChainLinked,
  gaitPhase,
  onScrubGaitPhase,
  gaitPlaying,
  onToggleGaitPlay,
  gaitSlow,
  onToggleGaitSlow,
}) => {
  const currentPhaseInfo =
    GAIT_PHASES.find((ph) => gaitPhase >= ph.range[0] && gaitPhase <= ph.range[1]) ??
    GAIT_PHASES[0];

  if (moduleId === 'core') {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
        <div className="mb-3 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Link2 className="h-3.5 w-3.5 text-cyan-400" />
              {UI_TEXT.sliders.chainLink}
            </span>
            <button
              type="button"
              onClick={onToggleChainLinked}
              className={`relative h-5 w-9 rounded-full transition-colors ${
                coreParams.chainLinked ? 'bg-cyan-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`block h-3.5 w-3.5 translate-y-0.5 rounded-full bg-white transition-transform ${
                  coreParams.chainLinked ? 'translate-x-4' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">{UI_TEXT.sliders.chainLinkHint}</p>
        </div>

        <div className="space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-300">{UI_TEXT.sliders.pelvicTilt}</span>
              <span className="font-mono font-semibold text-cyan-300">
                {coreParams.pelvicTilt}°
              </span>
            </div>
            <input
              type="range"
              min={-4}
              max={24}
              step={1}
              value={coreParams.pelvicTilt}
              onChange={(e) => onUpdateCoreParam('pelvicTilt', Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-cyan-400"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-300">{UI_TEXT.sliders.ribFlare}</span>
              <span className="font-mono font-semibold text-amber-300">
                {coreParams.ribFlare}°
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={24}
              step={1}
              value={coreParams.ribFlare}
              onChange={(e) => onUpdateCoreParam('ribFlare', Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-amber-400"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-300">{UI_TEXT.sliders.thoracicFlat}</span>
              <span className="font-mono font-semibold text-amber-300">
                {coreParams.thoracicFlat}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={2}
              value={coreParams.thoracicFlat}
              onChange={(e) => onUpdateCoreParam('thoracicFlat', Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-amber-400"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <Gauge className="h-3.5 w-3.5 text-cyan-400" />
          {UI_TEXT.gaitControls.phaseLabel}
        </span>
        <span className="font-mono text-xs font-bold text-cyan-300">
          {Math.round(gaitPhase * 100)}%
        </span>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onToggleGaitPlay}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
        >
          {gaitPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{gaitPlaying ? UI_TEXT.gaitControls.pause : UI_TEXT.gaitControls.play}</span>
        </button>
        <button
          type="button"
          onClick={onToggleGaitSlow}
          className={`rounded-lg border py-1.5 text-xs font-semibold transition-colors ${
            gaitSlow
              ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
              : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-600'
          }`}
        >
          {gaitSlow ? UI_TEXT.gaitControls.slowSpeed : UI_TEXT.gaitControls.normalSpeed}
        </button>
      </div>

      <input
        type="range"
        min={0}
        max={0.99}
        step={0.01}
        value={gaitPhase}
        onChange={(e) => onScrubGaitPhase(Number(e.target.value))}
        className="mb-2.5 h-1.5 w-full cursor-pointer accent-cyan-400"
      />

      <div className="grid grid-cols-2 gap-1.5">
        {GAIT_PHASES.map((ph) => {
          const active = currentPhaseInfo.id === ph.id;
          return (
            <button
              key={ph.id}
              type="button"
              onClick={() => onScrubGaitPhase((ph.range[0] + ph.range[1]) * 0.5)}
              className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-all ${
                active
                  ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {ph.label}
            </button>
          );
        })}
      </div>

      <p className="mt-2.5 rounded-lg border border-slate-800/80 bg-slate-950/70 p-2 text-[11px] leading-relaxed text-slate-300">
        {mode === 'neutral' ? currentPhaseInfo.neutralNote : currentPhaseInfo.compensatedNote}
      </p>
    </div>
  );
};
