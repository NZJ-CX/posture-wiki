import { CoreParams, ModuleId, PostureMode } from '../data/types';
import {
  clamp,
  DEG,
  LegJointPositions,
  solveLegCycle,
  solveLegKinematics,
  Vec3,
} from './gaitKinematics';

export type { Vec3 };

export interface LimbPose extends LegJointPositions {
  shoulderPos: Vec3;
  elbowPos: Vec3;
  wristPos: Vec3;
  kneeValgusSeverity: number;
}

export interface SpineNode {
  pos: Vec3;
  pitch: number;
  region: 'lumbar' | 'thoracic' | 'cervical';
  width: number;
}

export interface RigPose {
  pelvisPos: Vec3;
  pelvisRot: Vec3;
  thoraxPos: Vec3;
  thoraxRot: Vec3;
  trunkPitch?: number;
  headPos: Vec3;
  headPitch: number;
  headRoll?: number;
  breathPhase: number;
  scapulaWinging: number;
  scapulaElevation: number;
  spineNodes: SpineNode[];
  leftLimb: LimbPose;
  rightLimb: LimbPose;
  plumbLandmarks: {
    ear: Vec3;
    acromion: Vec3;
    trochanter: Vec3;
    malleolus: Vec3;
  };
  anchors: Record<string, Vec3>;
  alerts: { id: string; pos: Vec3; severity: number }[];
  metrics: {
    scissorAngleDeg: number;
    iapClosurePct: number;
    trueHipExtDeg: number;
    lumbarShearPct: number;
  };
}

export function computeRigPose(
  moduleId: ModuleId,
  mode: PostureMode,
  core: CoreParams,
  gaitPhase: number,
  breathClock: number
): RigPose {
  const isComp = mode === 'compensated';
  const breath = Math.sin(breathClock * 1.9);

  const effPelvicDeg =
    moduleId === 'core'
      ? core.pelvicTilt
      : isComp
        ? 18 + Math.max(0, Math.sin((gaitPhase - 0.45) * Math.PI * 2)) * 6
        : 4;

  const effRibDeg =
    moduleId === 'core'
      ? core.ribFlare + (breath > 0 ? breath * (2 + core.ribFlare * 0.14) : 0)
      : isComp
        ? 15
        : 2;

  const effFlatPct = moduleId === 'core' ? core.thoracicFlat : isComp ? 65 : 10;

  const rCycle = solveLegCycle(gaitPhase, isComp);
  const lCycle = solveLegCycle((gaitPhase + 0.5) % 1, isComp);

  const bobY = moduleId === 'gait' ? Math.abs(Math.sin(gaitPhase * Math.PI * 2)) * 0.018 : 0;
  const pelvisYaw =
    moduleId === 'gait' ? Math.cos(gaitPhase * Math.PI * 2) * (isComp ? 4 : 8) * DEG : 0;
  const thoraxYaw =
    moduleId === 'gait' ? -Math.cos(gaitPhase * Math.PI * 2) * (isComp ? 2.5 : 8.5) * DEG : 0;
  const pelvisRoll =
    moduleId === 'gait' && isComp ? Math.sin(gaitPhase * Math.PI * 2) * 5.5 * DEG : 0;

  const pelvisPitch = effPelvicDeg * DEG;
  const ribPitch = -effRibDeg * DEG;
  const pelvisPos: Vec3 = [0, 0.925 + bobY, effPelvicDeg * 0.0012];

  const spineNodes: SpineNode[] = [];
  const hyperLordosis =
    clamp(effPelvicDeg / 24, 0, 1.2) * 0.038 + clamp(effRibDeg / 24, 0, 1.2) * 0.022;
  const kyphosisDepth = 0.044 * (1 - clamp(effFlatPct / 100, 0, 1) * 0.85);

  for (let i = 0; i < 17; i++) {
    const t = i / 16;
    const y = pelvisPos[1] + 0.045 + t * 0.59;
    let z = pelvisPos[2];
    let region: SpineNode['region'] = 'lumbar';
    let width = 0.052;

    if (i < 5) {
      const lt = (i + 1) / 5;
      z += Math.sin(lt * Math.PI * 0.85) * (0.016 + hyperLordosis);
      region = 'lumbar';
      width = 0.054 - i * 0.002;
    } else if (i < 12) {
      const tt = (i - 4) / 7;
      const lumbarTopZ = Math.sin(0.85 * Math.PI) * (0.016 + hyperLordosis);
      z +=
        lumbarTopZ * (1 - tt) -
        Math.sin(tt * Math.PI) * kyphosisDepth +
        effRibDeg * 0.0014 * Math.sin(tt * Math.PI * 0.6);
      region = 'thoracic';
      width = 0.044 - tt * 0.006;
    } else {
      const ct = (i - 11) / 5;
      const forwardHead = (effFlatPct * 0.00032 + effRibDeg * 0.0009) * ct;
      z += forwardHead + Math.sin(ct * Math.PI) * 0.008;
      region = 'cervical';
      width = 0.034;
    }
    spineNodes.push({ pos: [0, y, z], pitch: 0, region, width });
  }

  for (let i = 0; i < spineNodes.length; i++) {
    const prev = spineNodes[Math.max(0, i - 1)].pos;
    const next = spineNodes[Math.min(spineNodes.length - 1, i + 1)].pos;
    spineNodes[i].pitch = Math.atan2(next[2] - prev[2], next[1] - prev[1]);
  }

  const midThorax = spineNodes[8].pos;
  const topCervical = spineNodes[16].pos;
  const shrugOffset =
    moduleId === 'core' && effRibDeg > 8 ? Math.max(0, breath) * (effRibDeg / 25) * 0.018 : 0;

  const thoraxPos: Vec3 = [0, midThorax[1] + shrugOffset * 0.4, midThorax[2] + 0.058];
  const headPos: Vec3 = [0, topCervical[1] + 0.085, topCervical[2] + 0.016];

  const lHipOrigin: Vec3 = [
    0.098,
    pelvisPos[1] - 0.02 + Math.sin(pelvisRoll) * 0.09,
    pelvisPos[2] + Math.sin(pelvisYaw) * 0.09,
  ];
  const rHipOrigin: Vec3 = [
    -0.098,
    pelvisPos[1] - 0.02 - Math.sin(pelvisRoll) * 0.09,
    pelvisPos[2] - Math.sin(pelvisYaw) * 0.09,
  ];

  const lLeg =
    moduleId === 'gait'
      ? solveLegKinematics('left', lHipOrigin, lCycle.hipRad + pelvisPitch * 0.55, lCycle.kneeRad, lCycle.ankleRad, lCycle.valgus, lCycle.whip)
      : solveLegKinematics('left', lHipOrigin, 0.02, 0.03, 0, 0, 0);

  const rLeg =
    moduleId === 'gait'
      ? solveLegKinematics('right', rHipOrigin, rCycle.hipRad + pelvisPitch * 0.55, rCycle.kneeRad, rCycle.ankleRad, rCycle.valgus, rCycle.whip)
      : solveLegKinematics('right', rHipOrigin, 0.02, 0.03, 0, 0, 0);

  const solveArm = (side: 'left' | 'right') => {
    const s = side === 'left' ? 1 : -1;
    const shX = s * 0.195;
    const shY = thoraxPos[1] + 0.115 + shrugOffset;
    const shZ = thoraxPos[2] - 0.042 + Math.sin(thoraxYaw) * shX;
    const swing =
      moduleId === 'gait'
        ? (side === 'left' ? -1 : 1) * Math.cos(gaitPhase * Math.PI * 2) * (isComp ? 11 : 22) * DEG
        : effRibDeg * 0.15 * DEG;
    const elbowFlex = moduleId === 'gait' ? (isComp ? 26 : 18) * DEG : 10 * DEG;

    const elX = shX + s * 0.022;
    const elY = shY - Math.cos(swing) * 0.285;
    const elZ = shZ + Math.sin(swing) * 0.285;
    const forePitch = swing + elbowFlex;

    return {
      shoulderPos: [shX, shY, shZ] as Vec3,
      elbowPos: [elX, elY, elZ] as Vec3,
      wristPos: [
        elX + s * 0.012,
        elY - Math.cos(forePitch) * 0.255,
        elZ + Math.sin(forePitch) * 0.255,
      ] as Vec3,
    };
  };

  const lArm = solveArm('left');
  const rArm = solveArm('right');

  const scissorAngleDeg = Math.round(Math.max(0, effPelvicDeg) + Math.max(0, effRibDeg));
  const iapClosurePct = Math.round(clamp(100 - scissorAngleDeg * 1.65 - effFlatPct * 0.2, 18, 98));
  const trueHipExtDeg =
    moduleId === 'gait'
      ? Math.round(Math.max(0, -rCycle.hipDeg))
      : Math.round(clamp(20 - effPelvicDeg * 0.75, 3, 20));
  const lumbarShearPct =
    moduleId === 'gait'
      ? Math.round(clamp((isComp ? 58 : 14) + Math.max(0, -rCycle.hipDeg + (isComp ? 18 : 0)) * (isComp ? 1.8 : 0.4), 12, 96))
      : Math.round(clamp(12 + scissorAngleDeg * 1.7, 12, 95));

  const anchors: Record<string, Vec3> = {
    diaphragmZoa: [0, thoraxPos[1] - 0.095, thoraxPos[2] + 0.075],
    thoracolumbar: [0, spineNodes[5].pos[1], spineNodes[5].pos[2] - 0.028],
    thoracicScapula: [0.095, thoraxPos[1] + 0.035, thoraxPos[2] - 0.11],
    pelvicFloor: [0, pelvisPos[1] - 0.03, pelvisPos[2] + 0.04],
    hipExtension: [rHipOrigin[0] - 0.03, rHipOrigin[1], rHipOrigin[2] + 0.03],
    lumbarShear: [0, spineNodes[2].pos[1], spineNodes[2].pos[2] - 0.025],
    kneeValgus: [rLeg.kneePos[0], rLeg.kneePos[1], rLeg.kneePos[2] + 0.025],
    footTripod: [rLeg.toePos[0], rLeg.toePos[1] + 0.02, rLeg.toePos[2]],
    subacromial: [rArm.shoulderPos[0], rArm.shoulderPos[1] + 0.02, rArm.shoulderPos[2] + 0.02],
    sternocostal: [0, thoraxPos[1] - 0.03, thoraxPos[2] + 0.085],
    scapulaGlide: [0.095, thoraxPos[1] + 0.035, thoraxPos[2] - 0.11],
    latInsertion: [-0.15, thoraxPos[1] - 0.04, thoraxPos[2] - 0.06],
  };

  const alerts =
    moduleId === 'core'
      ? [
          { id: 'thoracolumbar-lock', pos: anchors.thoracolumbar, severity: clamp(scissorAngleDeg / 36, 0, 1) },
          { id: 'diaphragm-zoa', pos: anchors.diaphragmZoa, severity: clamp(effRibDeg / 20, 0, 1) },
          { id: 'thoracic-scapula', pos: anchors.thoracicScapula, severity: clamp(effFlatPct / 80, 0, 0.9) },
        ]
      : [
          { id: 'lumbar-shear-gait', pos: anchors.lumbarShear, severity: isComp ? clamp(lumbarShearPct / 95, 0.45, 1) : 0 },
          { id: 'hip-extension-limit', pos: anchors.hipExtension, severity: isComp ? 0.85 : 0 },
          { id: 'knee-valgus-chain', pos: anchors.kneeValgus, severity: isComp ? clamp(rCycle.valgus / 0.032, 0.35, 1) : 0 },
        ];

  return {
    pelvisPos,
    pelvisRot: [pelvisPitch, pelvisYaw, pelvisRoll],
    thoraxPos,
    thoraxRot: [ribPitch, thoraxYaw, 0],
    headPos,
    headPitch: clamp((effFlatPct * 0.12 + effRibDeg * 0.3) * DEG, 0, 16 * DEG),
    breathPhase: breath,
    scapulaWinging: clamp(effFlatPct / 100, 0, 1),
    scapulaElevation: shrugOffset,
    spineNodes,
    leftLimb: { ...lLeg, ...lArm, kneeValgusSeverity: clamp(lCycle.valgus / 0.035, 0, 1) },
    rightLimb: { ...rLeg, ...rArm, kneeValgusSeverity: clamp(rCycle.valgus / 0.035, 0, 1) },
    plumbLandmarks: {
      ear: [0.078, headPos[1] - 0.015, headPos[2] - 0.005],
      acromion: lArm.shoulderPos,
      trochanter: [lHipOrigin[0] + 0.02, lHipOrigin[1], lHipOrigin[2]],
      malleolus: [lLeg.anklePos[0] + 0.02, lLeg.anklePos[1], lLeg.anklePos[2]],
    },
    anchors,
    alerts,
    metrics: { scissorAngleDeg, iapClosurePct, trueHipExtDeg, lumbarShearPct },
  };
}
