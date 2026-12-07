import React, { useState } from 'react';
import { CheckCircle2, PlusCircle, Sparkles, TriangleAlert } from 'lucide-react';
import { IRON_DIAGRAM_TEXT } from '../data/diagramLabels';
import { SplitDayDefinition } from '../data/types';

interface MuscleCoverageMapProps {
  split: SplitDayDefinition;
  checkedIds: string[];
  onQuickAddExercise: (exerciseId: string) => void;
}

export const MuscleCoverageMap: React.FC<MuscleCoverageMapProps> = ({
  split,
  checkedIds,
  onQuickAddExercise,
}) => {
  const [hoveredZoneId, setHoveredZoneId] = useState<string | null>(null);

  const selectedExercises = split.exercises.filter((ex) => checkedIds.includes(ex.id));

  // Compute cumulative stimulus score for each anatomical partition
  const zoneScores = split.muscleZones.map((zone) => {
    const rawSum = selectedExercises.reduce(
      (acc, ex) => acc + (ex.muscleWeights[zone.id] ?? 0),
      0
    );
    const pct = Math.min(100, rawSum);
    const status: 'full' | 'partial' | 'gap' =
      rawSum >= 95 ? 'full' : rawSum >= 45 ? 'partial' : 'gap';

    // Find best unselected exercise that targets this zone (>= 80 weight)
    const bestFix = split.exercises.find(
      (ex) => !checkedIds.includes(ex.id) && (ex.muscleWeights[zone.id] ?? 0) >= 80
    );

    return { zone, rawSum, pct, status, bestFix };
  });

  const fullCount = zoneScores.filter((z) => z.status === 'full').length;
  const gaps = zoneScores.filter((z) => z.status !== 'full');
  const activeZone =
    zoneScores.find((z) => z.zone.id === hoveredZoneId) ?? zoneScores[0];

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      {/* Coverage Header & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 bg-slate-950/40 px-3.5 py-1.5 text-[11px]">
        <span className="font-semibold text-emerald-400">
          {IRON_DIAGRAM_TEXT.coverage.headerBadge}（已充分覆盖 {fullCount}/{split.muscleZones.length} 分区）
        </span>
        <div className="flex items-center gap-2.5 text-[10px] text-slate-300">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            {IRON_DIAGRAM_TEXT.coverage.legendFull}
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            {IRON_DIAGRAM_TEXT.coverage.legendPartial}
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full border border-amber-400 bg-amber-500/20" />
            {IRON_DIAGRAM_TEXT.coverage.legendGap}
          </span>
        </div>
      </div>

      {/* Main Split Grid: Left Anatomical Partition SVG + Right Audit & Gap Fixer */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 xl:grid-cols-12">
        {/* Left Anatomical Muscle Partition SVG */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800/80 bg-[#080d17] p-2 xl:col-span-5">
          <svg viewBox="0 0 260 250" className="max-h-56 w-full select-none">
            {/* Anatomical Torso / Lower-Body Reference Frame */}
            {split.id === 'leg' ? (
              <g>
                <text x="68" y="24" textAnchor="middle" fill="#64748b" fontSize="9.5">
                  {IRON_DIAGRAM_TEXT.coverage.legFrontLabel}
                </text>
                <text x="188" y="24" textAnchor="middle" fill="#64748b" fontSize="9.5">
                  {IRON_DIAGRAM_TEXT.coverage.legBackLabel}
                </text>
                <line x1="130" y1="18" x2="130" y2="230" stroke="#1e293b" strokeDasharray="3 3" />
                <rect x="34" y="42" width="74" height="175" rx="28" fill="none" stroke="#1e293b" strokeWidth="1.5" />
                <rect x="148" y="40" width="76" height="180" rx="28" fill="none" stroke="#1e293b" strokeWidth="1.5" />
              </g>
            ) : (
              <g>
                <circle cx="130" cy="28" r="14" fill="none" stroke="#1e293b" strokeWidth="1.5" />
                <path
                  d="M 88 52 L 172 52 L 214 78 L 194 228 L 66 228 L 46 78 Z"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="1.5"
                />
                <line x1="130" y1="46" x2="130" y2="232" stroke="#1e293b" strokeDasharray="3 3" />
              </g>
            )}

            {/* Dynamic Color-Coded Muscle Partitions */}
            {zoneScores.map(({ zone, status }) => {
              const isHover = activeZone?.zone.id === zone.id;
              const fill =
                status === 'full'
                  ? 'rgba(16, 185, 129, 0.48)'
                  : status === 'partial'
                    ? 'rgba(34, 211, 238, 0.28)'
                    : 'rgba(245, 158, 11, 0.11)';
              const stroke =
                status === 'full'
                  ? '#10b981'
                  : status === 'partial'
                    ? '#22d3ee'
                    : '#f59e0b';

              return (
                <path
                  key={zone.id}
                  d={zone.svgPath}
                  fill={fill}
                  stroke={isHover ? '#ffffff' : stroke}
                  strokeWidth={isHover ? 2.2 : 1.4}
                  strokeDasharray={status === 'gap' ? '3 2' : 'none'}
                  onMouseEnter={() => setHoveredZoneId(zone.id)}
                  onClick={() => setHoveredZoneId(zone.id)}
                  className="cursor-pointer transition-all duration-150"
                />
              );
            })}
          </svg>

          {/* Inspected Partition Role Caption */}
          {activeZone && (
            <div className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950/80 p-2 text-[11px]">
              <div className="font-bold text-cyan-300">{activeZone.zone.name}</div>
              <p className="mt-0.5 leading-relaxed text-slate-400">
                {activeZone.zone.anatomicalRole}
              </p>
            </div>
          )}
        </div>

        {/* Right Partition Progress Bars & Missing Gap Actionable Recommendations */}
        <div className="flex flex-col gap-2.5 xl:col-span-7">
          <div className="space-y-1.5 rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5">
            {zoneScores.map(({ zone, pct, status }) => (
              <div
                key={zone.id}
                onMouseEnter={() => setHoveredZoneId(zone.id)}
                className="cursor-pointer rounded-md px-1.5 py-1 hover:bg-slate-900/80"
              >
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-200">{zone.name}</span>
                  <span
                    className={`font-mono font-bold ${
                      status === 'full'
                        ? 'text-emerald-400'
                        : status === 'partial'
                          ? 'text-cyan-300'
                          : 'text-amber-400'
                    }`}
                  >
                    {pct}% · {status === 'full' ? '充分' : status === 'partial' ? '协同偏弱' : '未覆盖盲区'}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      status === 'full'
                        ? 'bg-emerald-400'
                        : status === 'partial'
                          ? 'bg-cyan-400'
                          : 'bg-amber-400'
                    }`}
                    style={{ width: `${Math.max(6, pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Gap Diagnosis Box */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/75 p-2.5">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <span>{IRON_DIAGRAM_TEXT.coverage.gapTitle}</span>
            </div>

            {gaps.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{IRON_DIAGRAM_TEXT.coverage.allCoveredText}</span>
              </div>
            ) : (
              <div className="space-y-2">
                {gaps.slice(0, 3).map(({ zone, bestFix }) => (
                  <div
                    key={zone.id}
                    className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-2 text-[11px]"
                  >
                    <div className="flex items-start gap-1.5 text-amber-200">
                      <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span className="leading-relaxed">{zone.missingAdvice}</span>
                    </div>
                    {bestFix && (
                      <button
                        type="button"
                        onClick={() => onQuickAddExercise(bestFix.id)}
                        className="mt-1.5 inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                      >
                        <PlusCircle className="h-3 w-3" />
                        <span>一键加入课表并预览：{bestFix.name}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
