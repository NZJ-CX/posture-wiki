import { useMemo, useState } from 'react';
import {
  BODY_MAP_REGIONS,
  INTERVENTION_CARDS,
  TOOLBOX_PROTOCOL_NOTE,
} from '../data/toolboxData';
import { InterventionStage, ModuleDefinition } from '../data/types';

export function useToolboxState() {
  const [stageFilter, setStageFilter] = useState<'all' | InterventionStage>('all');
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [activeCardId, setActiveCardId] = useState<string>(INTERVENTION_CARDS[0].id);
  const [activeSymptomId, setActiveSymptomId] = useState<string | null>(null);

  const filteredCards = useMemo(() => {
    return INTERVENTION_CARDS.filter((card) => {
      const passStage = stageFilter === 'all' || card.stage === stageFilter;
      const passRegion =
        !selectedRegionId || card.regionIds.includes(selectedRegionId);
      return passStage && passRegion;
    });
  }, [stageFilter, selectedRegionId]);

  const activeCard =
    filteredCards.find((c) => c.id === activeCardId) ??
    filteredCards[0] ??
    INTERVENTION_CARDS[0];

  const handleChangeStage = (nextStage: 'all' | InterventionStage) => {
    setStageFilter(nextStage);
    setSelectedRegionId(null);
    const first =
      nextStage === 'all'
        ? INTERVENTION_CARDS[0]
        : INTERVENTION_CARDS.find((c) => c.stage === nextStage);
    if (first) setActiveCardId(first.id);
  };

  const handleSelectRegion = (regionId: string | null) => {
    setSelectedRegionId(regionId);
    if (regionId) {
      setStageFilter('all');
      const match = INTERVENTION_CARDS.find((c) => c.regionIds.includes(regionId));
      if (match) setActiveCardId(match.id);
    }
  };

  const focusCardDirectly = (cardId: string) => {
    const target = INTERVENTION_CARDS.find((c) => c.id === cardId);
    if (!target) return;
    setStageFilter('all');
    setSelectedRegionId(target.regionIds[0] ?? null);
    setActiveCardId(target.id);
  };

  // Build normalized ModuleDefinition so Right KnowledgeDrawer & 3D View stay 100% unified
  const toolboxModuleDef: ModuleDefinition = useMemo(() => {
    const reg =
      BODY_MAP_REGIONS.find((r) => activeCard.regionIds.includes(r.id)) ??
      BODY_MAP_REGIONS[0];

    return {
      id: 'toolbox',
      badge: '模块 04 · 闭环干预工具箱',
      title: '松解 → 呼吸 → 激活处方库',
      subtitle: '点击 2D 正背面靶肌或按三阶段筛选，精准拆解练前热身与日常体态重塑',
      diagramTitle: activeCard.title,
      diagramSubtitle: activeCard.stageBadge,
      neutralPresetLabel: '标准执行态（共轴无代偿）',
      compensatedPresetLabel: '错误代偿态（常见避坑）',
      cameraPresets: [
        {
          id: 'oblique',
          label: '斜侧教具与靶肌观',
          description: '全方位看清筋膜球/泡沫轴/墙面位置与 3D 发光靶肌',
          position: [2.2, 1.05, 1.95],
          target: [0, 0.58, 0.05],
        },
        {
          id: 'side',
          label: '矢状核心对位观',
          description: '观察脊柱贴垫、卷尾骨与肋弓下沉细节',
          position: [2.85, 0.78, 0.05],
          target: [0, 0.55, 0.05],
        },
        {
          id: 'back',
          label: '背侧肩胛与后链观',
          description: '观察上/下斜方肌、背阔肌、后胸廓与臀肌发光靶区',
          position: [-0.25, 1.05, -2.65],
          target: [0, 0.65, 0],
        },
      ],
      problemOverview: {
        neutralSummary: TOOLBOX_PROTOCOL_NOTE,
        compensatedSummary: `当前聚焦【${activeCard.title}】避坑警示：${activeCard.wrongSignal}`,
        alertBanner: '干预避坑提醒：切勿用憋气硬顶、折腰反弓或耸肩暴力拉扯去完成矫正动作',
      },
      hotspots: [
        {
          id: activeCard.id,
          moduleId: 'toolbox',
          title: reg.name,
          anatomicalTag: activeCard.stageBadge,
          anchorKey: activeCard.anchorKey,
          severityInCompensated: 'medium',
          mechanismTitle: activeCard.oneLineFocus,
          mechanismSummary: activeCard.mechanismSummary,
          mechanismBullets: [
            `靶向解剖职责：${reg.roleTag}`,
            `针对核心问题：${activeCard.targetProblem}`,
          ],
          neutralStateText: activeCard.correctFeeling,
          compensatedStateText: activeCard.wrongSignal,
        },
      ],
      practicalCues: [
        {
          title: activeCard.title,
          cueText: activeCard.actionSteps,
          targetFeeling: activeCard.correctFeeling,
          wrongSignal: activeCard.wrongSignal,
          dosage: activeCard.dosageAndTiming,
        },
      ],
    };
  }, [activeCard]);

  return {
    stageFilter,
    selectedRegionId,
    activeCard,
    filteredCards,
    activeSymptomId,
    setActiveSymptomId,
    handleChangeStage,
    handleSelectRegion,
    setActiveCardId,
    focusCardDirectly,
    toolboxModuleDef,
  };
}
