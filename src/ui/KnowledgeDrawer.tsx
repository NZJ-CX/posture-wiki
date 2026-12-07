import React, { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Dumbbell,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  CoreParams,
  IronExerciseDef,
  ModuleDefinition,
  PostureMode,
} from '../data/types';

interface KnowledgeDrawerProps {
  module: ModuleDefinition;
  mode: PostureMode;
  coreParams: CoreParams;
  focusedExercise?: IronExerciseDef;
  activeHotspotId: string;
  onSelectHotspot: (id: string) => void;
}

export const KnowledgeDrawer: React.FC<KnowledgeDrawerProps> = ({
  module,
  mode,
  coreParams,
  focusedExercise,
  activeHotspotId,
  onSelectHotspot,
}) => {
  const [showDeepTheory, setShowDeepTheory] = useState(false);

  const activeHotspot =
    module.hotspots.find((h) => h.id === activeHotspotId) ?? module.hotspots[0];

  const isCompensatedState =
    mode === 'compensated' ||
    (module.id === 'core' &&
      (coreParams.pelvicTilt + coreParams.ribFlare >= 16 || coreParams.thoracicFlat >= 45));

  const primaryCue = module.practicalCues[0];

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col gap-3 overflow-y-auto border-l border-slate-800/90 bg-[#0c1322] p-3.5 xl:w-96">
      {/* 1. AT-A-GLANCE CORE TAKEAWAY (一眼抓重点大卡) */}
      <section
        className={`rounded-xl border p-3.5 ${
          isCompensatedState
            ? 'border-red-500/40 bg-red-950/20'
            : 'border-cyan-500/35 bg-cyan-950/15'
        }`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`flex items-center gap-1.5 text-xs font-bold ${
              isCompensatedState ? 'text-red-300' : 'text-cyan-300'
            }`}
          >
            {isCompensatedState ? (
              <AlertOctagon className="h-4 w-4 animate-pulse text-red-400" />
            ) : (
              <Zap className="h-4 w-4 text-cyan-400" />
            )}
            <span>{isCompensatedState ? '当前代偿警报' : '一句话核心重点'}</span>
          </span>
          <span className="rounded bg-slate-900/90 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
            3 秒速览
          </span>
        </div>

        <p className="mt-2 text-sm font-bold leading-snug text-white">
          {isCompensatedState
            ? module.problemOverview.alertBanner
            : activeHotspot.mechanismTitle}
        </p>

        {focusedExercise && (
          <div className="mt-2.5 rounded-lg border border-slate-800 bg-slate-950/80 p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
              <Dumbbell className="h-3.5 w-3.5" />
              <span>{focusedExercise.patternBadge}</span>
            </div>
            <div className="mt-1 text-xs font-semibold text-emerald-300">
              靶向肌群：{focusedExercise.primaryMusclesText}
            </div>
          </div>
        )}
      </section>

      {/* 2. VISUAL CONTRAST: RIGHT vs WRONG + COLLAPSIBLE DEEP BIOMECHANICS */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold text-cyan-400">
            <Crosshair className="h-3.5 w-3.5" />
            <span>关键部位对比（点击切换）</span>
          </span>
        </div>

        {/* Hotspot Pills */}
        {module.hotspots.length > 1 && (
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {module.hotspots.map((hs, index) => {
              const active = hs.id === activeHotspot.id;
              return (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => onSelectHotspot(hs.id)}
                  className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-all ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                      : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-cyan-500/25 text-[10px] text-cyan-300">
                    {index + 1}
                  </span>
                  <span>{hs.title}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Crisp Green vs Amber Contrast Cards (No Wall of Text!) */}
        <div className="space-y-2">
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>正确对位状态</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-100">
              {activeHotspot.neutralStateText}
            </p>
          </div>

          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>错误代偿表现</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-amber-100">
              {focusedExercise
                ? focusedExercise.compensationTrap
                : activeHotspot.compensatedStateText}
            </p>
          </div>
        </div>

        {/* Progressive Disclosure Toggle for Hardcore Biomechanics */}
        <button
          type="button"
          onClick={() => setShowDeepTheory((v) => !v)}
          className="mt-2.5 flex w-full items-center justify-between rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200"
        >
          <span>🔬 {showDeepTheory ? '收起底层解剖学原理' : '展开底层解剖学原理（进阶）'}</span>
          {showDeepTheory ? (
            <ChevronUp className="h-4 w-4 text-cyan-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {showDeepTheory && (
          <div className="mt-2 rounded-lg border border-slate-800/90 bg-slate-950/90 p-3 text-xs leading-relaxed text-slate-300">
            <div className="font-bold text-cyan-300">{activeHotspot.mechanismTitle}</div>
            <p className="mt-1">{activeHotspot.mechanismSummary}</p>
            <ul className="mt-2 space-y-1.5 border-t border-slate-800 pt-2">
              {activeHotspot.mechanismBullets.map((b, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 3. SCANNABLE ACTION CUE & FEELING CHECKLIST */}
      {primaryCue && (
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>跟练口令与体感自检</span>
          </div>

          <div className="rounded-lg border border-emerald-500/25 bg-slate-950/90 p-2.5">
            <div className="text-xs font-bold text-emerald-300">{primaryCue.title}</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              “{primaryCue.cueText}”
            </p>
          </div>

          <div className="mt-2.5 space-y-1.5 text-xs">
            <div className="rounded-md bg-slate-950/70 px-2.5 py-1.5">
              <strong className="text-emerald-300">✨ 找准体感：</strong>
              <span className="text-slate-200">{primaryCue.targetFeeling}</span>
            </div>
            <div className="rounded-md bg-slate-950/70 px-2.5 py-1.5">
              <strong className="text-amber-300">⚠️ 严禁做错：</strong>
              <span className="text-slate-200">{primaryCue.wrongSignal}</span>
            </div>
            <div className="px-1 pt-0.5 text-[11px] font-semibold text-cyan-400">
              ⏱️ {primaryCue.dosage}
            </div>
          </div>
        </section>
      )}
    </aside>
  );
};
