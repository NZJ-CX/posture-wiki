import React from 'react';
import { RotateCcw } from 'lucide-react';
import { BODY_MAP_REGIONS } from '../data/toolboxData';
import { BodyMapRegionDef, InterventionStage } from '../data/types';

interface ToolboxBodyMapProps {
  stageFilter: 'all' | InterventionStage;
  selectedRegionId: string | null;
  highlightedRegionIds: string[];
  onSelectRegion: (regionId: string | null) => void;
}

const STAGE_STYLE: Record<
  InterventionStage,
  { fill: string; activeFill: string; stroke: string }
> = {
  release: {
    fill: 'rgba(245, 158, 11, 0.24)',
    activeFill: 'rgba(245, 158, 11, 0.72)',
    stroke: '#f59e0b',
  },
  breath: {
    fill: 'rgba(34, 211, 238, 0.24)',
    activeFill: 'rgba(34, 211, 238, 0.68)',
    stroke: '#22d3ee',
  },
  activate: {
    fill: 'rgba(16, 185, 129, 0.24)',
    activeFill: 'rgba(16, 185, 129, 0.72)',
    stroke: '#10b981',
  },
};

const MiniBodySvg: React.FC<{
  side: 'front' | 'back';
  title: string;
  regions: BodyMapRegionDef[];
  stageFilter: 'all' | InterventionStage;
  selectedRegionId: string | null;
  highlightedRegionIds: string[];
  onSelectRegion: (id: string) => void;
}> = ({
  side,
  title,
  regions,
  stageFilter,
  selectedRegionId,
  highlightedRegionIds,
  onSelectRegion,
}) => (
  <div className="flex flex-1 flex-col items-center rounded-lg border border-slate-800/80 bg-[#080d17] px-2 py-1.5">
    <span className="text-[10px] font-bold text-slate-400">{title}</span>
    <svg viewBox="0 0 220 265" className="max-h-40 w-full select-none">
      <ellipse cx="110" cy="26" rx="15" ry="18" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
      <path
        d="M 100 46 L 64 58 L 42 124 L 54 128 L 72 90 L 78 152 L 73 248 L 103 248 L 108 198 L 112 198 L 117 248 L 147 248 L 142 152 L 148 90 L 166 128 L 178 124 L 156 58 L 120 46 Z"
        fill="#0d1524"
        stroke="#28364f"
        strokeWidth="1.5"
      />
      {side === 'back' && (
        <line x1="110" y1="48" x2="110" y2="170" stroke="#1e293b" strokeWidth="1.3" />
      )}
      {regions.map((reg) => {
        const st = STAGE_STYLE[reg.stage];
        const dimmed = stageFilter !== 'all' && reg.stage !== stageFilter;
        const active =
          selectedRegionId === reg.id || highlightedRegionIds.includes(reg.id);
        return (
          <g
            key={reg.id}
            transform="translate(0, -14)"
            onClick={() => onSelectRegion(reg.id)}
            className="cursor-pointer"
            opacity={dimmed ? 0.2 : 1}
          >
            <path
              d={reg.svgPath}
              fill={active ? st.activeFill : st.fill}
              stroke={active ? '#ffffff' : st.stroke}
              strokeWidth={active ? 2.2 : 1.3}
            />
          </g>
        );
      })}
    </svg>
  </div>
);

export const ToolboxBodyMap: React.FC<ToolboxBodyMapProps> = ({
  stageFilter,
  selectedRegionId,
  highlightedRegionIds,
  onSelectRegion,
}) => {
  const frontRegions = BODY_MAP_REGIONS.filter((r) => r.side === 'front');
  const backRegions = BODY_MAP_REGIONS.filter((r) => r.side === 'back');

  return (
    <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-2.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-cyan-400">
          点击 2D 正背面靶肌 → 左侧同步播放 3D 动作与发光肌群
        </span>
        <div className="flex items-center gap-2 text-[10px] text-slate-300">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            松解
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            呼吸
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            激活
          </span>
          {selectedRegionId && (
            <button
              type="button"
              onClick={() => onSelectRegion(null)}
              className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-cyan-300"
            >
              <RotateCcw className="h-2.5 w-2.5" />
              <span>重置筛选</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <MiniBodySvg
          side="front"
          title="正面靶肌 (胸小肌/髂腰肌/腹压/前锯肌)"
          regions={frontRegions}
          stageFilter={stageFilter}
          selectedRegionId={selectedRegionId}
          highlightedRegionIds={highlightedRegionIds}
          onSelectRegion={(id) => onSelectRegion(selectedRegionId === id ? null : id)}
        />
        <MiniBodySvg
          side="back"
          title="背面靶肌 (上斜方/背阔/后胸廓/下斜方/臀)"
          regions={backRegions}
          stageFilter={stageFilter}
          selectedRegionId={selectedRegionId}
          highlightedRegionIds={highlightedRegionIds}
          onSelectRegion={(id) => onSelectRegion(selectedRegionId === id ? null : id)}
        />
      </div>

      {/* Quick Clickable Muscle Chips */}
      <div className="mt-2 flex flex-wrap gap-1">
        {BODY_MAP_REGIONS.map((reg) => {
          const active = highlightedRegionIds.includes(reg.id);
          return (
            <button
              key={reg.id}
              type="button"
              onClick={() => onSelectRegion(reg.id)}
              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-all ${
                active
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                  : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              {reg.shortName}
            </button>
          );
        })}
      </div>
    </div>
  );
};
