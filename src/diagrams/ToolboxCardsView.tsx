import React from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Crosshair,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { BODY_MAP_REGIONS } from '../data/toolboxData';
import {
  InterventionCardDef,
  InterventionStage,
  SplitDayId,
} from '../data/types';
import { ToolboxBodyMap } from './ToolboxBodyMap';

interface ToolboxCardsViewProps {
  activeCard: InterventionCardDef;
  stageFilter: 'all' | InterventionStage;
  selectedRegionId: string | null;
  onSelectRegion: (id: string | null) => void;
  onJumpToIron: (splitId: SplitDayId, exerciseId: string) => void;
}

const BADGE_STYLE: Record<InterventionStage, string> = {
  release: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  breath: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
  activate: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
};

export const ToolboxCardsView: React.FC<ToolboxCardsViewProps> = ({
  activeCard,
  stageFilter,
  selectedRegionId,
  onSelectRegion,
  onJumpToIron,
}) => {
  const targetMuscles = BODY_MAP_REGIONS.filter((r) =>
    activeCard.regionIds.includes(r.id)
  );

  return (
    <div className="flex h-full w-full flex-col gap-2.5 overflow-y-auto rounded-xl border border-slate-800/90 bg-[#0b111d] p-3">
      {/* Upper Section: Compact 2D Interactive Front/Back Muscle Selector */}
      <ToolboxBodyMap
        stageFilter={stageFilter}
        selectedRegionId={selectedRegionId}
        highlightedRegionIds={activeCard.regionIds}
        onSelectRegion={onSelectRegion}
      />

      {/* Lower Section: Single Focused Visual Takeaway Card (Zero Text Wall!) */}
      <div className="flex flex-1 flex-col justify-between rounded-xl border border-cyan-500/30 bg-slate-900/70 p-3.5">
        <div>
          {/* Badges & Related Iron Split Jump */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`rounded border px-2 py-0.5 text-[11px] font-bold ${
                  BADGE_STYLE[activeCard.stage]
                }`}
              >
                {activeCard.stageBadge}
              </span>
              <span className="flex items-center gap-1 rounded bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300">
                <Wrench className="h-3 w-3 text-cyan-400" />
                {activeCard.propLabel}
              </span>
            </div>

            {activeCard.relatedIron && (
              <button
                type="button"
                onClick={() =>
                  onJumpToIron(
                    activeCard.relatedIron!.splitId,
                    activeCard.relatedIron!.exerciseId
                  )
                }
                className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                <span>{activeCard.relatedIron.label}</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Action Title & Target Muscle Pill */}
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-bold text-white">{activeCard.title}</h2>
            {targetMuscles[0] && (
              <span className="text-xs font-semibold text-cyan-300">
                靶向肌群：{targetMuscles[0].name}
              </span>
            )}
          </div>

          {/* Big 1-Line Core Takeaway Highlight */}
          <div className="mt-2 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-xs font-bold text-cyan-100">
            ⚡ 核心要领：{activeCard.oneLineFocus}
          </div>

          {/* 3 Short Scannable Execution Steps */}
          <div className="mt-2.5 grid grid-cols-1 gap-1.5 2xl:grid-cols-3">
            {activeCard.quickSteps.map((step, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-2 text-[11px] font-medium text-slate-200"
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-cyan-500/25 text-[10px] font-bold text-cyan-300">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 2x2 Crisp 4-Field Grid (针对问题 / 正确体感 / 避坑信号 / 组次时机) */}
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
              <Crosshair className="h-3.5 w-3.5" />
              <span>针对问题</span>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-200">
              {activeCard.targetProblem}
            </p>
          </div>

          <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>正确体感</span>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-100">
              {activeCard.correctFeeling}
            </p>
          </div>

          <div className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>避坑红线（常见做错）</span>
            </div>
            <p className="mt-1 text-xs font-medium text-amber-100">
              {activeCard.wrongSignal}
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
              <Clock className="h-3.5 w-3.5" />
              <span>建议组次与时机</span>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-200">
              {activeCard.dosageAndTiming}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
