import React from 'react';
import { Activity, PieChart } from 'lucide-react';
import { IRON_DIAGRAM_TEXT } from '../data/diagramLabels';
import {
  IronDiagramTab,
  IronExerciseDef,
  PostureMode,
  SplitDayDefinition,
} from '../data/types';
import { IronJointDiagrams } from './IronJointDiagrams';
import { MuscleCoverageMap } from './MuscleCoverageMap';

interface IronDiagramPanelProps {
  split: SplitDayDefinition;
  exercise: IronExerciseDef;
  mode: PostureMode;
  repPhase: number;
  diagramTab: IronDiagramTab;
  onChangeDiagramTab: (tab: IronDiagramTab) => void;
  checkedIds: string[];
  onQuickAddExercise: (exerciseId: string) => void;
  activeHotspotId: string;
  onSelectHotspot: (id: string) => void;
}

export const IronDiagramPanel: React.FC<IronDiagramPanelProps> = ({
  split,
  exercise,
  mode,
  repPhase,
  diagramTab,
  onChangeDiagramTab,
  checkedIds,
  onQuickAddExercise,
  activeHotspotId,
  onSelectHotspot,
}) => {
  // Count fully covered partitions for badge indicator
  const fullZonesCount = split.muscleZones.filter((z) => {
    const sum = split.exercises
      .filter((ex) => checkedIds.includes(ex.id))
      .reduce((acc, ex) => acc + (ex.muscleWeights[z.id] ?? 0), 0);
    return sum >= 95;
  }).length;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#0b111d]">
      {/* Sub-Viewport Tab Switcher: Biomechanics Cross-Section vs Muscle Coverage Map */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeDiagramTab('biomech')}
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition-all ${
              diagramTab === 'biomech'
                ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                : 'border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
            <span>{IRON_DIAGRAM_TEXT.tabs.biomech}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeDiagramTab('coverage')}
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition-all ${
              diagramTab === 'coverage'
                ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                : 'border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <PieChart className="h-3.5 w-3.5 text-emerald-400" />
            <span>{IRON_DIAGRAM_TEXT.tabs.coverage}</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                fullZonesCount === split.muscleZones.length
                  ? 'bg-emerald-500/30 text-emerald-200'
                  : 'bg-amber-500/25 text-amber-200'
              }`}
            >
              {fullZonesCount}/{split.muscleZones.length}
            </span>
          </button>
        </div>

        <span className="hidden text-[11px] text-slate-400 sm:inline">
          已勾选课表：{checkedIds.length} 个动作
        </span>
      </div>

      {/* Sub-Viewport Body */}
      <div className="min-h-0 flex-1">
        {diagramTab === 'biomech' ? (
          <IronJointDiagrams
            split={split}
            exercise={exercise}
            mode={mode}
            repPhase={repPhase}
            activeHotspotId={activeHotspotId}
            onSelectHotspot={onSelectHotspot}
          />
        ) : (
          <MuscleCoverageMap
            split={split}
            checkedIds={checkedIds}
            onQuickAddExercise={onQuickAddExercise}
          />
        )}
      </div>
    </div>
  );
};
