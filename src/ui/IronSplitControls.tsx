import React from 'react';
import {
  CheckSquare,
  Dumbbell,
  Pause,
  PieChart,
  Play,
  RotateCcw,
  Sparkles,
  Square,
} from 'lucide-react';
import { IRON_SPLITS } from '../data/ironLeg';
import { SplitDayDefinition, SplitDayId } from '../data/types';

interface IronSplitControlsProps {
  split: SplitDayDefinition;
  onSelectSplit: (id: SplitDayId) => void;
  activeExerciseId: string;
  onFocusExercise: (id: string) => void;
  checkedIds: string[];
  onToggleCheckExercise: (id: string) => void;
  onApplyRecommendedSet: () => void;
  onResetSingleSet: () => void;
  onOpenCoverageTab: () => void;
  repPhase: number;
  onScrubRepPhase: (p: number) => void;
  repPlaying: boolean;
  onToggleRepPlay: () => void;
  repSlow: boolean;
  onToggleRepSlow: () => void;
}

const SPLIT_ORDER: SplitDayId[] = ['chest', 'back', 'shoulder', 'leg'];

export const IronSplitControls: React.FC<IronSplitControlsProps> = ({
  split,
  onSelectSplit,
  activeExerciseId,
  onFocusExercise,
  checkedIds,
  onToggleCheckExercise,
  onApplyRecommendedSet,
  onResetSingleSet,
  onOpenCoverageTab,
  repPhase,
  onScrubRepPhase,
  repPlaying,
  onToggleRepPlay,
  repSlow,
  onToggleRepSlow,
}) => {
  // Compute real-time covered zones count
  const coveredZones = split.muscleZones.filter((z) => {
    const score = split.exercises
      .filter((ex) => checkedIds.includes(ex.id))
      .reduce((sum, ex) => sum + (ex.muscleWeights[z.id] ?? 0), 0);
    return score >= 95;
  }).length;
  const totalZones = split.muscleZones.length;

  return (
    <div className="space-y-3">
      {/* 1. Four Split Sub-Tabs (胸 / 背 / 肩 / 腿) */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2">
        <div className="grid grid-cols-4 gap-1.5">
          {SPLIT_ORDER.map((id) => {
            const item = IRON_SPLITS[id];
            const active = id === split.id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSplit(id)}
                className={`rounded-lg border py-1.5 text-xs font-bold transition-all ${
                  active
                    ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200 shadow-sm'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Exercise Library & Workout Coverage Multi-Selector */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
            <Dumbbell className="h-3.5 w-3.5 text-cyan-400" />
            <span>动作模式与课表勾选</span>
          </span>
          <button
            type="button"
            onClick={onOpenCoverageTab}
            className="flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/25"
          >
            <PieChart className="h-3 w-3" />
            <span>
              覆盖 {coveredZones}/{totalZones} 分区
            </span>
          </button>
        </div>

        <p className="mb-2 text-[11px] text-slate-400">
          点选名称切换 3D/2D 动作演示；勾选右侧方框组合课表，实时检测漏练肌群：
        </p>

        {/* Quick Preset Bar */}
        <div className="mb-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onApplyRecommendedSet}
            className="flex flex-1 items-center justify-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/15 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            <Sparkles className="h-3 w-3" />
            <span>一键全覆盖课表</span>
          </button>
          <button
            type="button"
            onClick={onResetSingleSet}
            title="重置为单动作"
            className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950/70 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600"
          >
            <RotateCcw className="h-3 w-3" />
            <span>单选</span>
          </button>
        </div>

        {/* Exercise Cards List */}
        <div className="space-y-1.5">
          {split.exercises.map((ex) => {
            const isFocused = ex.id === activeExerciseId;
            const isChecked = checkedIds.includes(ex.id);
            return (
              <div
                key={ex.id}
                className={`flex items-stretch justify-between rounded-lg border transition-all ${
                  isFocused
                    ? 'border-cyan-400/70 bg-cyan-500/15'
                    : 'border-slate-800/90 bg-slate-950/65 hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onFocusExercise(ex.id)}
                  className="flex-1 px-2.5 py-2 text-left"
                >
                  <div className="text-[10px] font-bold text-cyan-400">
                    {ex.patternBadge}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-100">
                    {ex.name}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleCheckExercise(ex.id)}
                  title={isChecked ? '从今日课表移除' : '加入今日课表测覆盖率'}
                  className={`flex w-9 shrink-0 items-center justify-center border-l border-slate-800/80 transition-colors ${
                    isChecked
                      ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {isChecked ? (
                    <CheckSquare className="h-4 w-4" />
                  ) : (
                    <Square className="h-4 w-4" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Rep Phase Playback Controller */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">动作行程控制（离心 ↔ 向心）</span>
          <span className="font-mono text-cyan-300">{Math.round(repPhase * 100)}%</span>
        </div>
        <div className="mb-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleRepPlay}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 py-1.5 text-xs font-semibold text-cyan-200"
          >
            {repPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{repPlaying ? '暂停定格' : '循环演示'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleRepSlow}
            className={`rounded-lg border py-1.5 text-xs font-semibold ${
              repSlow
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                : 'border-slate-700 bg-slate-950/70 text-slate-300'
            }`}
          >
            {repSlow ? '0.4x 慢放审视' : '1.0x 正常节奏'}
          </button>
        </div>
        <input
          type="range"
          min={0}
          max={0.99}
          step={0.01}
          value={repPhase}
          onChange={(e) => onScrubRepPhase(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer accent-cyan-400"
        />
      </div>
    </div>
  );
};
