export type ModuleId = 'core' | 'gait' | 'iron' | 'toolbox';

export type SplitDayId = 'chest' | 'back' | 'shoulder' | 'leg';

export type IronDiagramTab = 'biomech' | 'coverage';

export type InterventionStage = 'release' | 'breath' | 'activate';

export type PostureMode = 'neutral' | 'compensated';

export type ViewLayout = 'dual' | '3d' | '2d';

export type CameraPresetId = 'side' | 'oblique' | 'back';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  description: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface CoreParams {
  pelvicTilt: number;
  ribFlare: number;
  thoracicFlat: number;
  chainLinked: boolean;
}

export interface GaitPhaseInfo {
  id: string;
  label: string;
  range: [number, number];
  neutralNote: string;
  compensatedNote: string;
}

export type AnchorKey =
  | 'diaphragmZoa'
  | 'thoracolumbar'
  | 'thoracicScapula'
  | 'pelvicFloor'
  | 'hipExtension'
  | 'lumbarShear'
  | 'kneeValgus'
  | 'footTripod'
  | 'subacromial'
  | 'sternocostal'
  | 'scapulaGlide'
  | 'latInsertion';

export interface AnatomicalHotspot {
  id: string;
  moduleId: ModuleId;
  title: string;
  anatomicalTag: string;
  anchorKey: AnchorKey;
  severityInCompensated: 'high' | 'medium';
  mechanismTitle: string;
  mechanismSummary: string;
  mechanismBullets: string[];
  neutralStateText: string;
  compensatedStateText: string;
}

export interface PracticalCueItem {
  title: string;
  cueText: string;
  targetFeeling: string;
  wrongSignal: string;
  dosage: string;
}

export interface ModuleDefinition {
  id: ModuleId;
  badge: string;
  title: string;
  subtitle: string;
  diagramTitle: string;
  diagramSubtitle: string;
  neutralPresetLabel: string;
  compensatedPresetLabel: string;
  cameraPresets: CameraPreset[];
  problemOverview: {
    neutralSummary: string;
    compensatedSummary: string;
    alertBanner: string;
  };
  hotspots: AnatomicalHotspot[];
  practicalCues: PracticalCueItem[];
}

export type IronKinematicStyle =
  | 'benchPress'
  | 'inclinePress'
  | 'dipPress'
  | 'cableFly'
  | 'pushUpPlus'
  | 'pureExtRow'
  | 'halfExtPull'
  | 'frontalLatPull'
  | 'wideScapRow'
  | 'highFacePull'
  | 'scapPlanePress'
  | 'scapLateralRaise'
  | 'rearDeltFly'
  | 'externalRotPress'
  | 'highBarSquat'
  | 'rdlHinge'
  | 'hipThrust'
  | 'splitSquat'
  | 'legIsoCombo';

export interface MuscleZoneDef {
  id: string;
  name: string;
  anatomicalRole: string;
  missingAdvice: string;
  svgPath: string;
  labelPos: [number, number];
}

export interface IronExerciseDef {
  id: string;
  splitId: SplitDayId;
  name: string;
  patternBadge: string;
  patternCategory: string;
  kinematicStyle: IronKinematicStyle;
  equipmentLabel: string;
  primaryMusclesText: string;
  muscleWeights: Record<string, number>;
  biomechMechanism: string;
  compensationTrap: string;
  cue: PracticalCueItem;
}

export interface SplitDayDefinition {
  id: SplitDayId;
  shortLabel: string;
  title: string;
  subtitle: string;
  neutralPresetLabel: string;
  compensatedPresetLabel: string;
  cameraPresets: CameraPreset[];
  problemOverview: {
    neutralSummary: string;
    compensatedSummary: string;
    alertBanner: string;
  };
  recommendedIds: string[];
  defaultCheckedIds: string[];
  muscleZones: MuscleZoneDef[];
  exercises: IronExerciseDef[];
  hotspots: AnatomicalHotspot[];
}

export type ToolboxKinematicStyle =
  | 'pecMinorBall'
  | 'latFoamRoll'
  | 'iliopsoasLunge'
  | 'upperTrapStretch'
  | 'wall9090Breath'
  | 'crocodileBreath'
  | 'quadThoracicBreath'
  | 'serratusWallSlide'
  | 'inclineYtwl'
  | 'deadbugCore'
  | 'gluteBridge';

export interface BodyMapRegionDef {
  id: string;
  name: string;
  shortName: string;
  side: 'front' | 'back';
  stage: InterventionStage;
  roleTag: string;
  svgPath: string;
  anchorKey: AnchorKey;
}

export interface InterventionCardDef {
  id: string;
  stage: InterventionStage;
  stageBadge: string;
  title: string;
  kinematicStyle: ToolboxKinematicStyle;
  propLabel: string;
  oneLineFocus: string;
  quickSteps: [string, string, string];
  regionIds: string[];
  anchorKey: AnchorKey;
  mechanismSummary: string;
  actionSteps: string;
  targetProblem: string;
  correctFeeling: string;
  wrongSignal: string;
  dosageAndTiming: string;
  relatedIron?: {
    splitId: SplitDayId;
    exerciseId: string;
    label: string;
  };
}

export interface SymptomEntryDef {
  id: string;
  tag: string;
  title: string;
  summary: string;
  mechanismChain: string[];
  coreJump: {
    moduleId: 'core' | 'gait';
    hotspotId: string;
    label: string;
  };
  ironDangers: {
    splitId: SplitDayId;
    exerciseId: string;
    dangerTitle: string;
    reason: string;
  }[];
  interventionIds: string[];
}
