import { useState } from 'react';
import { IRON_SPLITS } from '../data/ironLeg';
import { IronDiagramTab, SplitDayId } from '../data/types';

export function useIronSplitState() {
  const [splitId, setSplitId] = useState<SplitDayId>('chest');
  const [ironDiagramTab, setIronDiagramTab] = useState<IronDiagramTab>('biomech');
  const [ironRepPhase, setIronRepPhase] = useState<number>(0.25);
  const [ironPlaying, setIronPlaying] = useState<boolean>(true);
  const [ironSlow, setIronSlow] = useState<boolean>(false);

  const [focusedExBySplit, setFocusedExBySplit] = useState<Record<SplitDayId, string>>({
    chest: IRON_SPLITS.chest.exercises[0].id,
    back: IRON_SPLITS.back.exercises[0].id,
    shoulder: IRON_SPLITS.shoulder.exercises[0].id,
    leg: IRON_SPLITS.leg.exercises[0].id,
  });

  const [checkedExBySplit, setCheckedExBySplit] = useState<Record<SplitDayId, string[]>>({
    chest: IRON_SPLITS.chest.defaultCheckedIds,
    back: IRON_SPLITS.back.defaultCheckedIds,
    shoulder: IRON_SPLITS.shoulder.defaultCheckedIds,
    leg: IRON_SPLITS.leg.defaultCheckedIds,
  });

  const activeSplit = IRON_SPLITS[splitId];
  const activeIronEx =
    activeSplit.exercises.find((e) => e.id === focusedExBySplit[splitId]) ??
    activeSplit.exercises[0];

  const focusExercise = (id: string) =>
    setFocusedExBySplit((prev) => ({ ...prev, [splitId]: id }));

  const toggleCheckExercise = (exId: string) => {
    setCheckedExBySplit((prev) => {
      const cur = prev[splitId];
      const next = cur.includes(exId) ? cur.filter((id) => id !== exId) : [...cur, exId];
      return { ...prev, [splitId]: next };
    });
    setIronDiagramTab('coverage');
  };

  const quickAddExercise = (exId: string) => {
    setCheckedExBySplit((prev) => ({
      ...prev,
      [splitId]: prev[splitId].includes(exId) ? prev[splitId] : [...prev[splitId], exId],
    }));
    focusExercise(exId);
  };

  const applyRecommendedSet = () => {
    setCheckedExBySplit((prev) => ({ ...prev, [splitId]: activeSplit.recommendedIds }));
    setIronDiagramTab('coverage');
  };

  const resetSingleSet = () => {
    setCheckedExBySplit((prev) => ({ ...prev, [splitId]: [activeIronEx.id] }));
    setIronDiagramTab('coverage');
  };

  return {
    splitId,
    setSplitId,
    ironDiagramTab,
    setIronDiagramTab,
    ironRepPhase,
    setIronRepPhase,
    ironPlaying,
    setIronPlaying,
    ironSlow,
    setIronSlow,
    activeSplit,
    activeIronEx,
    checkedIds: checkedExBySplit[splitId],
    focusExercise,
    toggleCheckExercise,
    quickAddExercise,
    applyRecommendedSet,
    resetSingleSet,
  };
}
