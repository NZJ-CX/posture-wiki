import { IronKinematicStyle, PostureMode } from '../data/types';
import { DEG, Vec3 } from './gaitKinematics';
import { solveIronSideArm, solveIronSideLeg } from './ironLimbSolvers';
import { LimbPose, RigPose, SpineNode } from './rigMath';

export interface GymPropSpec {
  bench?: 'flat' | 'incline30' | 'upright80' | 'chestPad' | 'rearFootStand' | 'legMachine';
  weight?: 'barbellHands' | 'barbellBack' | 'barbellHip' | 'dumbbells' | 'cableBar' | 'cableRope' | 'dipBars';
  cableOrigin?: Vec3;
}

export function computeIronRigPose(
  style: IronKinematicStyle,
  mode: PostureMode,
  repPhase: number,
  clockSec: number
): RigPose & { propSpec: GymPropSpec } {
  const isComp = mode === 'compensated';
  const w = 0.5 - 0.5 * Math.cos(repPhase * Math.PI * 2);
  const breath = Math.sin(clockSec * 1.8) * 0.35;

  let trunkPitch = 0;
  let pelvisPos: Vec3 = [0, 0.92, 0];
  let ribFlareDeg = isComp ? 18 : 2;
  const pelvicTiltDeg = isComp ? 17 : 3;
  const flatPct = isComp ? 72 : 12;
  let shrug = 0;
  let winging = isComp ? 0.65 : 0.08;
  const propSpec: GymPropSpec = {};

  if (style === 'benchPress') {
    trunkPitch = -88 * DEG;
    pelvisPos = [0, 0.48, 0.28];
    ribFlareDeg = isComp ? 22 : 4;
    propSpec.bench = 'flat';
    propSpec.weight = 'barbellHands';
  } else if (style === 'inclinePress') {
    trunkPitch = -56 * DEG;
    pelvisPos = [0, 0.48, 0.16];
    ribFlareDeg = isComp ? 24 : 3;
    propSpec.bench = 'incline30';
    propSpec.weight = 'dumbbells';
  } else if (style === 'dipPress') {
    trunkPitch = (isComp ? 10 : 24) * DEG;
    pelvisPos = [0, 0.96 - (1 - w) * 0.16, 0];
    shrug = isComp ? (1 - w) * 0.038 : 0;
    propSpec.weight = 'dipBars';
  } else if (style === 'cableFly') {
    trunkPitch = 8 * DEG;
    propSpec.weight = 'cableRope';
    propSpec.cableOrigin = [0, 1.35, -0.55];
  } else if (style === 'pushUpPlus') {
    trunkPitch = 62 * DEG;
    pelvisPos = [0, 0.44 + w * 0.18, -0.18];
    winging = isComp ? 0.85 : (1 - w) * 0.15;
  } else if (style === 'pureExtRow' || style === 'halfExtPull' || style === 'frontalLatPull') {
    trunkPitch =
      style === 'frontalLatPull'
        ? -(isComp ? 26 : 12) * DEG
        : (isComp ? -16 * w : 6) * DEG;
    pelvisPos = [0, 0.56, 0.04];
    shrug = isComp ? w * 0.036 : 0;
    propSpec.bench = 'flat';
    propSpec.weight = style === 'frontalLatPull' ? 'cableBar' : 'cableRope';
    propSpec.cableOrigin =
      style === 'pureExtRow'
        ? [0, 0.75, 0.95]
        : style === 'halfExtPull'
          ? [0, 1.72, 0.72]
          : [0, 2.05, 0.12];
  } else if (style === 'wideScapRow' || style === 'rearDeltFly') {
    trunkPitch = 28 * DEG;
    pelvisPos = [0, 0.62, -0.08];
    shrug = isComp ? w * 0.035 : 0;
    winging = isComp ? 0.88 : 0.06;
    propSpec.bench = 'chestPad';
    propSpec.weight = 'dumbbells';
  } else if (style === 'highFacePull' || style === 'externalRotPress') {
    trunkPitch = isComp ? -14 * w * DEG : 3 * DEG;
    shrug = isComp ? w * 0.032 : 0;
    propSpec.weight = 'cableRope';
    propSpec.cableOrigin = [0, 1.62, 0.92];
  } else if (style === 'scapPlanePress') {
    trunkPitch = -(isComp ? 10 + w * 18 : 8) * DEG;
    pelvisPos = [0, 0.56, 0.04];
    ribFlareDeg = isComp ? 22 * (0.5 + 0.5 * w) : 3;
    shrug = isComp ? w * 0.03 : 0;
    propSpec.bench = 'upright80';
    propSpec.weight = 'dumbbells';
  } else if (style === 'scapLateralRaise') {
    trunkPitch = (isComp ? -6 * w : 10) * DEG;
    shrug = isComp ? w * 0.04 : 0;
    propSpec.weight = 'dumbbells';
  } else if (style === 'highBarSquat') {
    trunkPitch = (12 + w * (isComp ? 34 : 24)) * DEG;
    pelvisPos = [0, 0.92 - w * 0.36, -w * 0.14];
    propSpec.weight = 'barbellBack';
  } else if (style === 'rdlHinge') {
    trunkPitch = (8 + w * (isComp ? 74 : 58)) * DEG;
    pelvisPos = [0, 0.91 - w * 0.07, -w * (isComp ? 0.14 : 0.22)];
    propSpec.weight = 'barbellHands';
  } else if (style === 'hipThrust') {
    trunkPitch = -(68 + w * 20) * DEG;
    pelvisPos = [0, 0.32 + w * 0.22, 0.12];
    ribFlareDeg = isComp ? 24 * w : 3;
    propSpec.bench = 'flat';
    propSpec.weight = 'barbellHip';
  } else if (style === 'splitSquat') {
    trunkPitch = (isComp ? 4 : 15) * DEG;
    pelvisPos = [0, 0.91 - w * 0.28, 0.04];
    propSpec.bench = 'rearFootStand';
    propSpec.weight = 'dumbbells';
  } else if (style === 'legIsoCombo') {
    trunkPitch = -(12 + (isComp ? w * 14 : 0)) * DEG;
    pelvisPos = [0, 0.56 + (isComp ? w * 0.04 : 0), -0.05];
    propSpec.bench = 'legMachine';
  }

  const spineNodes: SpineNode[] = [];
  const dirY = Math.cos(trunkPitch);
  const dirZ = Math.sin(trunkPitch);
  const normY = -Math.sin(trunkPitch);
  const normZ = Math.cos(trunkPitch);
  const hyperArc = isComp ? 0.036 + (ribFlareDeg / 24) * 0.022 : 0.012;
  const kypho = 0.04 * (1 - flatPct / 100);

  for (let i = 0; i < 17; i++) {
    const dist = 0.045 + (i / 16) * 0.58;
    let sagOffset = 0;
    let region: SpineNode['region'] = 'lumbar';
    let width = 0.052;
    if (i < 5) {
      sagOffset = Math.sin(((i + 1) / 5) * Math.PI * 0.85) * hyperArc;
      width = 0.054 - i * 0.002;
    } else if (i < 12) {
      const tt = (i - 4) / 7;
      sagOffset = hyperArc * (1 - tt) * 0.4 - Math.sin(tt * Math.PI) * kypho;
      region = 'thoracic';
      width = 0.043 - tt * 0.005;
    } else {
      sagOffset = (isComp ? 0.024 : 0.006) * ((i - 11) / 5);
      region = 'cervical';
      width = 0.034;
    }
    spineNodes.push({
      pos: [0, pelvisPos[1] + dirY * dist + normY * sagOffset, pelvisPos[2] + dirZ * dist + normZ * sagOffset],
      pitch: trunkPitch,
      region,
      width,
    });
  }

  for (let i = 0; i < spineNodes.length; i++) {
    const prev = spineNodes[Math.max(0, i - 1)].pos;
    const next = spineNodes[Math.min(spineNodes.length - 1, i + 1)].pos;
    spineNodes[i].pitch = Math.atan2(next[2] - prev[2], next[1] - prev[1]);
  }

  const midT = spineNodes[8].pos;
  const topC = spineNodes[16].pos;
  const thoraxPos: Vec3 = [0, midT[1] + normY * 0.056 + dirY * shrug * 0.5, midT[2] + normZ * 0.056 + dirZ * shrug * 0.5];
  const headPos: Vec3 = [0, topC[1] + dirY * 0.085, topC[2] + dirZ * 0.085];

  const localToWorld = (lx: number, ly: number, lz: number): Vec3 => [
    lx,
    thoraxPos[1] + dirY * ly + normY * lz,
    thoraxPos[2] + dirZ * ly + normZ * lz,
  ];

  const lArm = solveIronSideArm('left', style, isComp, w, shrug, localToWorld, pelvisPos);
  const rArm = solveIronSideArm('right', style, isComp, w, shrug, localToWorld, pelvisPos);
  const lLeg = solveIronSideLeg('left', style, isComp, w, pelvisPos);
  const rLeg = solveIronSideLeg('right', style, isComp, w, pelvisPos);

  const leftLimb: LimbPose = { ...lLeg, ...lArm };
  const rightLimb: LimbPose = { ...rLeg, ...rArm };

  const anchors: Record<string, Vec3> = {
    subacromial: [rArm.shoulderPos[0], rArm.shoulderPos[1] + 0.02, rArm.shoulderPos[2] + 0.02],
    sternocostal: localToWorld(0, -0.05, 0.08),
    scapulaGlide: localToWorld(0.09, 0.03, -0.09),
    latInsertion: localToWorld(-0.16, -0.04, -0.05),
    thoracolumbar: spineNodes[5].pos,
    lumbarShear: spineNodes[2].pos,
    hipExtension: rLeg.hipPos,
  };

  const isLowerAction = style === 'highBarSquat' || style === 'rdlHinge' || style === 'hipThrust' || style === 'splitSquat' || style === 'legIsoCombo';
  const alerts = isComp
    ? [
        { id: 'sh-r', pos: anchors.subacromial, severity: isLowerAction ? 0.15 : 0.92 },
        { id: 'sh-l', pos: [lArm.shoulderPos[0], lArm.shoulderPos[1] + 0.02, lArm.shoulderPos[2] + 0.02] as Vec3, severity: isLowerAction ? 0.15 : 0.92 },
        { id: 'lumbar', pos: anchors.lumbarShear, severity: 0.88 },
        { id: 'scap', pos: anchors.scapulaGlide, severity: winging > 0.5 ? 0.85 : 0.15 },
      ]
    : [];

  return {
    pelvisPos,
    pelvisRot: [trunkPitch + pelvicTiltDeg * DEG, 0, 0],
    thoraxPos,
    thoraxRot: [trunkPitch - ribFlareDeg * DEG, 0, 0],
    trunkPitch,
    headPos,
    headPitch: trunkPitch + (isComp ? 12 * DEG : 2 * DEG),
    breathPhase: breath,
    scapulaWinging: winging,
    scapulaElevation: shrug,
    spineNodes,
    leftLimb,
    rightLimb,
    plumbLandmarks: { ear: [0.078, headPos[1], headPos[2]], acromion: lArm.shoulderPos, trochanter: lLeg.hipPos, malleolus: lLeg.anklePos },
    anchors,
    alerts,
    metrics: { scissorAngleDeg: Math.round(pelvicTiltDeg + ribFlareDeg), iapClosurePct: isComp ? 42 : 94, trueHipExtDeg: 16, lumbarShearPct: isComp ? 84 : 18 },
    propSpec,
  };
}
