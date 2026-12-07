import React from 'react';
import { Filter, ListChecks, Pause, Play, ShieldCheck } from 'lucide-react';
import {
  INTERVENTION_STAGES,
  TOOLBOX_PROTOCOL_NOTE,
} from '../data/toolboxData';
import { InterventionCardDef, InterventionStage } from '../data/types';

interface ToolboxControlsProps {
  stageFilter: 'all' | InterventionStage;
  onChangeStageFilter: (st: 'all' | InterventionStage) => void;
  filteredCards: InterventionCardDef[];
  activeCardId: string;
  onSelectCard: (id: string) => void;
  repPhase: number;
  onScrubRepPhase: (p: number) => void;
  repPlaying: boolean;
  onToggleRepPlay: () => void;
  repSlow: boolean;
  onToggleRepSlow: () => void;
}

export const ToolboxControls: React.FC<ToolboxControlsProps> = ({
  stageFilter,
  onChangeStageFilter,
  filteredCards,
  activeCardId,
  onSelectCard,
  repPhase,
  onScrubRepPhase,
  repPlaying,
  onToggleRepPlay,
  repSlow,
  onToggleRepSlow,
}) => {
  return (
    <div className="space-y-3">
      {/* Short Golden Rule Pill */}
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span>三步顺序铁律</span>
        </div>
        <p className="mt-1 text-[11px] leading-snug text-slate-300">
          {TOOLBOX_PROTOCOL_NOTE}
        </p>
      </div>

      {/* 3D Animation Playback Control */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-2.5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">3D 松解/激活动画控制</span>
          <span className="font-mono text-cyan-300">{Math.round(repPhase * 100)}%</span>
        </div>
        <div className="mb-2 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onToggleRepPlay}
            className="flex items-center justify-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 py-1 text-xs font-semibold text-cyan-200"
          >
            {repPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{repPlaying ? '暂停定格' : '播放动作'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleRepSlow}
            className={`rounded-lg border py-1 text-xs font-semibold ${
              repSlow
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                : 'border-slate-700 bg-slate-950/70 text-slate-300'
            }`}
          >
            {repSlow ? '0.4x 慢放' : '1.0x 常速'}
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

      {/* Stage Filter */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-2.5">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <Filter className="h-3.5 w-3.5 text-cyan-400" />
          <span>按阶段筛选</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {INTERVENTION_STAGES.map((st) => {
            const active = stageFilter === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onChangeStageFilter(st.id)}
                className={`rounded-lg border px-2 py-1.5 text-left transition-all ${
                  active
                    ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="text-xs font-bold">{st.label}</div>
                <div className="text-[10px] opacity-80">{st.shortDesc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action List */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-2.5">
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-200">
          <span className="flex items-center gap-1.5">
            <ListChecks className="h-3.5 w-3.5 text-cyan-400" />
            <span>选择动作看 3D 演示</span>
          </span>
          <span className="text-[11px] text-cyan-300">{filteredCards.length} 项</span>
        </div>
        <div className="space-y-1">
          {filteredCards.map((card) => {
            const active = card.id === activeCardId;
            const dotColor =
              card.stage === 'release'
                ? 'bg-amber-400'
                : card.stage === 'breath'
                  ? 'bg-cyan-400'
                  : 'bg-emerald-400';

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card.id)}
                className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-all ${
                  active
                    ? 'border-cyan-400/70 bg-cyan-500/15 text-cyan-100'
                    : 'border-slate-800/90 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold">{card.title}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
