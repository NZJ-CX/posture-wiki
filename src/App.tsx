import React, { useEffect, useMemo, useState } from 'react';
import { M1_MODULES } from './data/gaitModule';
import { IRON_SPLITS } from './data/ironLeg';
import { CameraPresetId, CoreParams, ModuleDefinition, ModuleId, PostureMode, SplitDayId, ViewLayout } from './data/types';
import { GuideVisibility } from './scene/BiomechCanvas';
import { CenterViewport } from './ui/CenterViewport';
import { ControlPanel } from './ui/ControlPanel';
import { IronSplitControls } from './ui/IronSplitControls';
import { KnowledgeDrawer } from './ui/KnowledgeDrawer';
import { SymptomModal } from './ui/SymptomModal';
import { ToolboxControls } from './ui/ToolboxControls';
import { TopBar } from './ui/TopBar';
import { useIronSplitState } from './ui/useIronState';
import { useToolboxState } from './ui/useToolboxState';

const NEUTRAL_CORE: CoreParams = { pelvicTilt: 2, ribFlare: 2, thoracicFlat: 10, chainLinked: true };
const COMPENSATED_CORE: CoreParams = { pelvicTilt: 20, ribFlare: 20, thoracicFlat: 76, chainLinked: true };

export const App: React.FC = () => {
  const [moduleId, setModuleId] = useState<ModuleId>('core');
  const [viewLayout, setViewLayout] = useState<ViewLayout>('dual');
  const [mode, setMode] = useState<PostureMode>('neutral');
  const [coreParams, setCoreParams] = useState<CoreParams>(NEUTRAL_CORE);

  const [gaitPhase, setGaitPhase] = useState<number>(0.6);
  const [gaitPlaying, setGaitPlaying] = useState<boolean>(true);
  const [gaitSlow, setGaitSlow] = useState<boolean>(false);

  const iron = useIronSplitState();
  const toolbox = useToolboxState();

  const [cameraId, setCameraId] = useState<CameraPresetId>('side');
  const [cameraTrigger, setCameraTrigger] = useState<number>(0);
  const [guides, setGuides] = useState<GuideVisibility>({
    shell: true,
    plumbLine: true,
    rings: true,
    alerts: true,
  });

  const currentModule: ModuleDefinition = useMemo(() => {
    if (moduleId === 'toolbox') return toolbox.toolboxModuleDef;
    if (moduleId !== 'iron') return M1_MODULES[moduleId];
    const sp = iron.activeSplit;
    return {
      id: 'iron',
      badge: `模块 03 · 铁馆四分化 (${sp.shortLabel})`,
      title: sp.title,
      subtitle: sp.subtitle,
      diagramTitle: sp.title,
      diagramSubtitle: sp.subtitle,
      neutralPresetLabel: sp.neutralPresetLabel,
      compensatedPresetLabel: sp.compensatedPresetLabel,
      cameraPresets: sp.cameraPresets,
      problemOverview: sp.problemOverview,
      hotspots: sp.hotspots,
      practicalCues: [iron.activeIronEx.cue],
    };
  }, [moduleId, iron.activeSplit, iron.activeIronEx, toolbox.toolboxModuleDef]);

  const [activeHotspotId, setActiveHotspotId] = useState<string>(M1_MODULES.core.hotspots[0].id);
  const { ironPlaying, ironSlow, setIronRepPhase } = iron;

  useEffect(() => {
    const isGaitRun = moduleId === 'gait' && gaitPlaying;
    const isRepRun = (moduleId === 'iron' || moduleId === 'toolbox') && ironPlaying;
    if (!isGaitRun && !isRepRun) return;

    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isGaitRun) setGaitPhase((prev) => (prev + dt * (gaitSlow ? 0.16 : 0.65)) % 1);
      else if (isRepRun) setIronRepPhase((prev) => (prev + dt * (ironSlow ? 0.16 : 0.38)) % 1);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [moduleId, gaitPlaying, gaitSlow, ironPlaying, ironSlow, setIronRepPhase]);

  const handleSelectModule = (nextId: ModuleId) => {
    setModuleId(nextId);
    const target =
      nextId === 'toolbox'
        ? toolbox.toolboxModuleDef
        : nextId === 'iron'
          ? IRON_SPLITS[iron.splitId]
          : M1_MODULES[nextId];
    setActiveHotspotId(target.hotspots[0].id);
    setCameraId(target.cameraPresets[0].id);
    setCameraTrigger((c) => c + 1);
  };

  const handleSelectSplit = (nextSplit: SplitDayId) => {
    iron.setSplitId(nextSplit);
    const sp = IRON_SPLITS[nextSplit];
    setActiveHotspotId(sp.hotspots[0].id);
    setCameraId(sp.cameraPresets[0].id);
    setCameraTrigger((c) => c + 1);
  };

  const handleSelectMode = (nextMode: PostureMode) => {
    setMode(nextMode);
    if (moduleId === 'core') {
      setCoreParams((prev) => ({
        ...(nextMode === 'neutral' ? NEUTRAL_CORE : COMPENSATED_CORE),
        chainLinked: prev.chainLinked,
      }));
    }
  };

  const handleUpdateCoreParam = (key: 'pelvicTilt' | 'ribFlare' | 'thoracicFlat', val: number) => {
    setCoreParams((prev) => {
      const next = { ...prev, [key]: val };
      if (prev.chainLinked) {
        const r = key === 'pelvicTilt' ? Math.max(0, val) / 24 : key === 'ribFlare' ? val / 24 : val / 100;
        if (key !== 'pelvicTilt') next.pelvicTilt = Math.round(2 + r * 19);
        if (key !== 'ribFlare') next.ribFlare = Math.round(2 + r * 20);
        if (key !== 'thoracicFlat') next.thoracicFlat = Math.round(10 + r * 76);
      }
      setMode(next.pelvicTilt + next.ribFlare >= 16 || next.thoracicFlat >= 45 ? 'compensated' : 'neutral');
      return next;
    });
  };

  const jumpToIronExercise = (targetSplit: SplitDayId, exId: string, forceComp = false) => {
    setModuleId('iron');
    iron.setSplitId(targetSplit);
    iron.focusExercise(exId);
    iron.setIronDiagramTab('biomech');
    const sp = IRON_SPLITS[targetSplit];
    setActiveHotspotId(sp.hotspots[0].id);
    setCameraId(sp.cameraPresets[0].id);
    setCameraTrigger((c) => c + 1);
    if (forceComp) setMode('compensated');
    toolbox.setActiveSymptomId(null);
  };

  const activeCamera =
    currentModule.cameraPresets.find((c) => c.id === cameraId) ?? currentModule.cameraPresets[0];

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#090d16] text-slate-100">
      <TopBar
        activeModule={moduleId}
        onSelectModule={handleSelectModule}
        viewLayout={viewLayout}
        onChangeViewLayout={setViewLayout}
        mode={mode}
        activeSymptomId={toolbox.activeSymptomId}
        onSelectSymptom={toolbox.setActiveSymptomId}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ControlPanel
          module={currentModule}
          mode={mode}
          onSelectMode={handleSelectMode}
          coreParams={coreParams}
          onUpdateCoreParam={handleUpdateCoreParam}
          onToggleChainLinked={() => setCoreParams((p) => ({ ...p, chainLinked: !p.chainLinked }))}
          gaitPhase={gaitPhase}
          onScrubGaitPhase={(p) => { setGaitPlaying(false); setGaitPhase(p); }}
          gaitPlaying={gaitPlaying}
          onToggleGaitPlay={() => setGaitPlaying((p) => !p)}
          gaitSlow={gaitSlow}
          onToggleGaitSlow={() => setGaitSlow((s) => !s)}
          ironControlsNode={
            <IronSplitControls
              split={iron.activeSplit}
              onSelectSplit={handleSelectSplit}
              activeExerciseId={iron.activeIronEx.id}
              onFocusExercise={iron.focusExercise}
              checkedIds={iron.checkedIds}
              onToggleCheckExercise={iron.toggleCheckExercise}
              onApplyRecommendedSet={iron.applyRecommendedSet}
              onResetSingleSet={iron.resetSingleSet}
              onOpenCoverageTab={() => iron.setIronDiagramTab('coverage')}
              repPhase={iron.ironRepPhase}
              onScrubRepPhase={(p) => { iron.setIronPlaying(false); iron.setIronRepPhase(p); }}
              repPlaying={iron.ironPlaying}
              onToggleRepPlay={() => iron.setIronPlaying((p) => !p)}
              repSlow={iron.ironSlow}
              onToggleRepSlow={() => iron.setIronSlow((s) => !s)}
            />
          }
          toolboxControlsNode={
            <ToolboxControls
              stageFilter={toolbox.stageFilter}
              onChangeStageFilter={toolbox.handleChangeStage}
              filteredCards={toolbox.filteredCards}
              activeCardId={toolbox.activeCard.id}
              onSelectCard={toolbox.setActiveCardId}
              repPhase={iron.ironRepPhase}
              onScrubRepPhase={(p) => { iron.setIronPlaying(false); iron.setIronRepPhase(p); }}
              repPlaying={iron.ironPlaying}
              onToggleRepPlay={() => iron.setIronPlaying((p) => !p)}
              repSlow={iron.ironSlow}
              onToggleRepSlow={() => iron.setIronSlow((s) => !s)}
            />
          }
          activeCameraId={activeCamera.id}
          onSelectCamera={(id) => { setCameraId(id); setCameraTrigger((c) => c + 1); }}
          guides={guides}
          onToggleGuide={(k) => setGuides((prev) => ({ ...prev, [k]: !prev[k] }))}
        />

        <CenterViewport
          moduleId={moduleId}
          viewLayout={viewLayout}
          mode={mode}
          coreParams={coreParams}
          gaitPhase={gaitPhase}
          activeSplit={iron.activeSplit}
          activeIronEx={iron.activeIronEx}
          ironRepPhase={iron.ironRepPhase}
          ironDiagramTab={iron.ironDiagramTab}
          onChangeIronDiagramTab={iron.setIronDiagramTab}
          checkedIronIds={iron.checkedIds}
          onQuickAddIronEx={iron.quickAddExercise}
          toolboxStageFilter={toolbox.stageFilter}
          toolboxSelectedRegionId={toolbox.selectedRegionId}
          onSelectToolboxRegion={toolbox.handleSelectRegion}
          activeToolboxCard={toolbox.activeCard}
          onJumpToIronFromToolbox={(sp, ex) => jumpToIronExercise(sp, ex, false)}
          activeCamera={activeCamera}
          cameraTrigger={cameraTrigger}
          guides={guides}
          hotspots={currentModule.hotspots}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={setActiveHotspotId}
        />

        <KnowledgeDrawer
          module={currentModule}
          mode={mode}
          coreParams={coreParams}
          focusedExercise={moduleId === 'iron' ? iron.activeIronEx : undefined}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={setActiveHotspotId}
        />
      </div>

      <SymptomModal
        activeSymptomId={toolbox.activeSymptomId}
        onSelectSymptom={toolbox.setActiveSymptomId}
        onJumpToCore={(mod, hs) => {
          setModuleId(mod);
          setMode('compensated');
          if (mod === 'core') setCoreParams(COMPENSATED_CORE);
          setActiveHotspotId(hs);
          setCameraId(M1_MODULES[mod].cameraPresets[0].id);
          setCameraTrigger((c) => c + 1);
          toolbox.setActiveSymptomId(null);
        }}
        onJumpToIron={jumpToIronExercise}
        onJumpToToolbox={(cardId) => {
          setModuleId('toolbox');
          if (viewLayout === '3d') setViewLayout('dual');
          toolbox.focusCardDirectly(cardId);
          toolbox.setActiveSymptomId(null);
        }}
      />
    </div>
  );
};
