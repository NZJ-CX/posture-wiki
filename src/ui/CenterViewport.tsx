import React from 'react';
import {
  AnatomicalHotspot,
  CameraPreset,
  CoreParams,
  InterventionCardDef,
  InterventionStage,
  IronDiagramTab,
  IronExerciseDef,
  ModuleId,
  PostureMode,
  SplitDayDefinition,
  SplitDayId,
  ViewLayout,
} from '../data/types';
import { BreathingDiagram } from '../diagrams/BreathingDiagram';
import { GaitDiagram } from '../diagrams/GaitDiagram';
import { IronDiagramPanel } from '../diagrams/IronDiagramPanel';
import { ToolboxCardsView } from '../diagrams/ToolboxCardsView';
import { BiomechCanvas, GuideVisibility } from '../scene/BiomechCanvas';

interface CenterViewportProps {
  moduleId: ModuleId;
  viewLayout: ViewLayout;
  mode: PostureMode;
  coreParams: CoreParams;
  gaitPhase: number;
  activeSplit: SplitDayDefinition;
  activeIronEx: IronExerciseDef;
  ironRepPhase: number;
  ironDiagramTab: IronDiagramTab;
  onChangeIronDiagramTab: (tab: IronDiagramTab) => void;
  checkedIronIds: string[];
  onQuickAddIronEx: (exId: string) => void;
  toolboxStageFilter: 'all' | InterventionStage;
  toolboxSelectedRegionId: string | null;
  onSelectToolboxRegion: (id: string | null) => void;
  activeToolboxCard: InterventionCardDef;
  onJumpToIronFromToolbox: (splitId: SplitDayId, exId: string) => void;
  activeCamera: CameraPreset;
  cameraTrigger: number;
  guides: GuideVisibility;
  hotspots: AnatomicalHotspot[];
  activeHotspotId: string;
  onSelectHotspot: (id: string) => void;
}

export const CenterViewport: React.FC<CenterViewportProps> = ({
  moduleId,
  viewLayout,
  mode,
  coreParams,
  gaitPhase,
  activeSplit,
  activeIronEx,
  ironRepPhase,
  ironDiagramTab,
  onChangeIronDiagramTab,
  checkedIronIds,
  onQuickAddIronEx,
  toolboxStageFilter,
  toolboxSelectedRegionId,
  onSelectToolboxRegion,
  activeToolboxCard,
  onJumpToIronFromToolbox,
  activeCamera,
  cameraTrigger,
  guides,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
}) => {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-3 overflow-hidden p-3">
      <div
        className={`grid h-full min-h-0 flex-1 gap-3 ${
          viewLayout === 'dual' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {/* Left Viewport: Live 3D Anatomical Mannequin + Props + Glowing Target Muscles */}
        {(viewLayout === 'dual' || viewLayout === '3d') && (
          <div className="min-h-0 min-w-0">
            <BiomechCanvas
              moduleId={moduleId}
              mode={mode}
              coreParams={coreParams}
              gaitPhase={gaitPhase}
              ironStyle={activeIronEx.kinematicStyle}
              ironRepPhase={ironRepPhase}
              toolboxStyle={activeToolboxCard.kinematicStyle}
              toolboxStage={activeToolboxCard.stage}
              toolboxRegionIds={activeToolboxCard.regionIds}
              activeCamera={activeCamera}
              cameraTrigger={cameraTrigger}
              guides={guides}
              hotspots={hotspots}
              activeHotspotId={activeHotspotId}
              onSelectHotspot={onSelectHotspot}
            />
          </div>
        )}

        {/* Right Viewport: 2D Precision Cross-Section / Muscle Coverage / Rehab Focus Card */}
        {(viewLayout === 'dual' || viewLayout === '2d') && (
          <div className="min-h-0 min-w-0">
            {moduleId === 'core' ? (
              <BreathingDiagram
                coreParams={coreParams}
                activeHotspotId={activeHotspotId}
                onSelectHotspot={onSelectHotspot}
              />
            ) : moduleId === 'gait' ? (
              <GaitDiagram
                mode={mode}
                gaitPhase={gaitPhase}
                activeHotspotId={activeHotspotId}
                onSelectHotspot={onSelectHotspot}
              />
            ) : moduleId === 'iron' ? (
              <IronDiagramPanel
                split={activeSplit}
                exercise={activeIronEx}
                mode={mode}
                repPhase={ironRepPhase}
                diagramTab={ironDiagramTab}
                onChangeDiagramTab={onChangeIronDiagramTab}
                checkedIds={checkedIronIds}
                onQuickAddExercise={onQuickAddIronEx}
                activeHotspotId={activeHotspotId}
                onSelectHotspot={onSelectHotspot}
              />
            ) : (
              <ToolboxCardsView
                activeCard={activeToolboxCard}
                stageFilter={toolboxStageFilter}
                selectedRegionId={toolboxSelectedRegionId}
                onSelectRegion={onSelectToolboxRegion}
                onJumpToIron={onJumpToIronFromToolbox}
              />
            )}
          </div>
        )}
      </div>
    </main>
  );
};
