import { PostureMode, ToolboxKinematicStyle } from '../data/types';
import { DEG, Vec3 } from './gaitKinematics';
import { LimbPose, RigPose, SpineNode } from './rigMath';

export interface RehabPropSpec {
  mat?: boolean;
  wallZ?: number;
  inclineBench?: boolean;
  seatBench?: boolean;
  fasciaBallPos?: Vec3;
  foamRoller?: { pos: Vec3; rot: Vec3 };
}

export function computeToolboxRigPose(
  style: ToolboxKinematicStyle,
  mode: PostureMode,
  repPhase: number,
  clockSec: number
): RigPose & { rehabProp: RehabPropSpec } {
  const isComp = mode === 'compensated';
  const w = 0.5 - 0.5 * Math.cos(repPhase * Math.PI * 2); // 0..1 smooth oscillation
  const breath = Math.sin(repPhase * Math.PI * 2);

  let trunkPitch = 0;
  let pelvisPos: Vec3 = [0, 0.92, 0];
  let ribFlareDeg = isComp ? 18 : 2;
  let pelvicTiltDeg = isComp ? 16 : 0;
  let flatPct = isComp ? 65 : 10;
  let shrug = isComp ? 0.032 * w : 0;
  let winging = isComp ? 0.65 : 0.05;
  let headRoll = 0;
  const rehabProp: RehabPropSpec = {};

  if (style === 'pecMinorBall') {
    trunkPitch = 16 * DEG;
    pelvisPos = [0, 0.92, -0.06 + w * 0.02];
    rehabProp.wallZ = 0.34;
  } else if (style === 'latFoamRoll') {
    trunkPitch = 62 * DEG;
    pelvisPos = [0, 0.36, -0.26 + w * 0.11];
    rehabProp.mat = true;
  } else if (style === 'iliopsoasLunge') {
    const shiftZ = w * (isComp ? 0.16 : 0.07);
    trunkPitch = (isComp ? -12 * w : 3) * DEG;
    pelvicTiltDeg = isComp ? 22 : -6; // posterior pelvic tilt in correct mode!
    ribFlareDeg = isComp ? 20 : 1;
    pelvisPos = [0, 0.62, -0.04 + shiftZ];
    rehabProp.mat = true;
  } else if (style === 'upperTrapStretch') {
    trunkPitch = 2 * DEG;
    pelvisPos = [0, 0.56, 0.04];
    headRoll = (isComp ? 34 : 22) * (0.4 + 0.6 * w) * DEG;
    shrug = isComp ? 0.035 : -0.012;
    rehabProp.seatBench = true;
  } else if (style === 'wall9090Breath') {
    trunkPitch = -89 * DEG;
    pelvicTiltDeg = isComp ? 16 : -7 * w;
    ribFlareDeg = isComp ? 18 * w : 2 * (1 - w);
    pelvisPos = [0, 0.15 + (isComp ? w * 0.12 : w * 0.02), 0.14];
    rehabProp.mat = true;
    rehabProp.wallZ = 0.72;
  } else if (style === 'crocodileBreath') {
    trunkPitch = 89 * DEG;
    ribFlareDeg = isComp ? 15 : 1;
    pelvisPos = [0, 0.16, -0.35];
    rehabProp.mat = true;
  } else if (style === 'quadThoracicBreath') {
    trunkPitch = 86 * DEG;
    flatPct = isComp ? 85 : Math.max(0, 18 - w * 18); // rounds upper back on inhale!
    pelvicTiltDeg = isComp ? 22 : -3;
    pelvisPos = [0, 0.52, -0.28];
    rehabProp.mat = true;
  } else if (style === 'serratusWallSlide') {
    trunkPitch = (isComp ? -10 * w : 5) * DEG;
    ribFlareDeg = isComp ? 22 * w : 2;
    winging = isComp ? 0.8 : 0.02;
    pelvisPos = [0, 0.92, -0.06];
    rehabProp.wallZ = 0.42;
  } else if (style === 'inclineYtwl') {
    trunkPitch = 52 * DEG;
    pelvisPos = [0, 0.52, -0.14];
    winging = isComp ? 0.75 : 0.04;
    rehabProp.inclineBench = true;
  } else if (style === 'deadbugCore') {
    trunkPitch = -89 * DEG;
    ribFlareDeg = isComp ? 24 * w : 2;
    pelvicTiltDeg = isComp ? 22 * w : -4;
    pelvisPos = [0, 0.15, 0.15];
    rehabProp.mat = true;
  } else if (style === 'gluteBridge') {
    const lift = w * (isComp ? 0.29 : 0.2);
    trunkPitch = -(88 - w * (isComp ? 28 : 19)) * DEG;
    ribFlareDeg = isComp ? 25 * w : 2;
    pelvicTiltDeg = isComp ? 20 * w : -6 * w;
    pelvisPos = [0, 0.15 + lift, 0.16];
    rehabProp.mat = true;
  }

  // Build 17 Spine Segments
  const spineNodes: SpineNode[] = [];
  const dirY = Math.cos(trunkPitch);
  const dirZ = Math.sin(trunkPitch);
  const normY = -Math.sin(trunkPitch);
  const normZ = Math.cos(trunkPitch);
  const hyperArc = isComp ? 0.042 + (ribFlareDeg / 24) * 0.02 : Math.max(0.004, 0.012 + pelvicTiltDeg * 0.001);
  const kypho =
    style === 'quadThoracicBreath' && !isComp
      ? 0.055 + w * 0.022
      : 0.042 * (1 - flatPct / 100);

  for (let i = 0; i < 17; i++) {
    const dist = 0.045 + (i / 16) * 0.58;
    let sag = 0;
    let region: SpineNode['region'] = 'lumbar';
    let width = 0.052;
    if (i < 5) {
      sag = Math.sin(((i + 1) / 5) * Math.PI * 0.85) * hyperArc;
      width = 0.054 - i * 0.002;
    } else if (i < 12) {
      const tt = (i - 4) / 7;
      sag = hyperArc * (1 - tt) * 0.35 - Math.sin(tt * Math.PI) * kypho;
      region = 'thoracic';
      width = 0.043 - tt * 0.005;
    } else {
      sag = (isComp ? 0.022 : 0.005) * ((i - 11) / 5);
      region = 'cervical';
      width = 0.034;
    }
    spineNodes.push({
      pos: [0, pelvisPos[1] + dirY * dist + normY * sag, pelvisPos[2] + dirZ * dist + normZ * sag],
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
  const headPos: Vec3 = [-Math.sin(headRoll) * 0.045, topC[1] + dirY * 0.085, topC[2] + dirZ * 0.085];
  const localToWorld = (lx: number, ly: number, lz: number): Vec3 => [lx, thoraxPos[1] + dirY * ly + normY * lz, thoraxPos[2] + dirZ * ly + normZ * lz];

  // Arms & Legs per Rehab Exercise
  const solveArm = (side: 'left' | 'right') => {
    const s = side === 'left' ? 1 : -1;
    const shY = 0.11 + (side === 'right' && style === 'upperTrapStretch' ? shrug : shrug * 0.6);
    const shoulderPos = localToWorld(s * 0.195, shY, -0.035);
    let elbowPos = localToWorld(s * 0.22, shY - 0.25, 0.04);
    let wristPos = localToWorld(s * 0.22, shY - 0.46, 0.1);

    if (style === 'pecMinorBall') {
      if (side === 'right') {
        elbowPos = localToWorld(s * 0.32, shY - 0.08 + w * 0.16, 0.14);
        wristPos = localToWorld(s * 0.34, shY + 0.1 + w * 0.2, 0.2);
      }
    } else if (style === 'latFoamRoll') {
      if (side === 'right') {
        elbowPos = localToWorld(s * 0.18, shY + 0.24, 0.16);
        wristPos = localToWorld(s * 0.15, shY + 0.45, 0.24);
      } else {
        elbowPos = [0.22, 0.22, thoraxPos[2] + 0.08];
        wristPos = [0.18, 0.04, thoraxPos[2] + 0.16];
      }
    } else if (style === 'upperTrapStretch') {
      if (side === 'right') {
        elbowPos = [s * 0.22, 0.66, 0.04];
        wristPos = [s * 0.19, 0.46, 0.05]; // gripping bench edge!
      } else if (isComp) {
        elbowPos = [s * 0.28, 1.38, 0.05];
        wristPos = [0.04, headPos[1] + 0.06, headPos[2]]; // yanking head forcefully!
      }
    } else if (style === 'crocodileBreath') {
      elbowPos = localToWorld(s * 0.26, shY + 0.14, 0.12);
      wristPos = localToWorld(s * 0.06, shY + 0.22, 0.14);
    } else if (style === 'quadThoracicBreath') {
      elbowPos = [s * 0.19, 0.28, thoraxPos[2] + 0.04];
      wristPos = [s * 0.18, 0.03, thoraxPos[2] + 0.06];
    } else if (style === 'serratusWallSlide') {
      const slideY = -0.04 + w * 0.22;
      elbowPos = localToWorld(s * 0.17, shY + slideY - 0.12, 0.24);
      wristPos = localToWorld(s * 0.17, shY + slideY + 0.11, 0.28);
    } else if (style === 'inclineYtwl') {
      elbowPos = localToWorld(s * (0.28 - w * 0.04), shY - 0.05 + w * 0.24, -0.02 + w * 0.06);
      wristPos = localToWorld(s * (0.32 + w * 0.04), shY + 0.14 + w * 0.3, 0.06 + w * 0.08);
    } else if (style === 'deadbugCore') {
      const ext = side === 'right' ? w : 0;
      elbowPos = localToWorld(s * 0.19, shY + ext * 0.18, 0.24 - ext * 0.1);
      wristPos = localToWorld(s * 0.18, shY + ext * 0.4, 0.44 - ext * 0.24);
    } else if (style === 'wall9090Breath' || style === 'gluteBridge') {
      elbowPos = [s * 0.26, 0.08, thoraxPos[2] + 0.04];
      wristPos = [s * 0.28, 0.04, pelvisPos[2] + 0.08];
    }
    return { shoulderPos, elbowPos, wristPos };
  };

  const solveLeg = (side: 'left' | 'right') => {
    const s = side === 'left' ? 1 : -1;
    const hipPos: Vec3 = [s * 0.105, pelvisPos[1] - 0.01, pelvisPos[2]];
    let kneePos: Vec3 = [s * 0.11, 0.48, 0.02];
    let anklePos: Vec3 = [s * 0.11, 0.07, 0];

    if (style === 'iliopsoasLunge') {
      if (side === 'left') {
        kneePos = [s * 0.12, 0.5, pelvisPos[2] + 0.36];
        anklePos = [s * 0.12, 0.07, 0.36];
      } else {
        kneePos = [s * 0.11, 0.06, -0.08]; // kneeling on pad!
        anklePos = [s * 0.11, 0.05, -0.46];
      }
    } else if (style === 'upperTrapStretch') {
      kneePos = [s * 0.13, 0.48, 0.4];
      anklePos = [s * 0.13, 0.07, 0.38];
    } else if (style === 'wall9090Breath') {
      kneePos = [s * 0.12, 0.52, 0.16];
      anklePos = [s * 0.12, 0.52, 0.64]; // feet pressed against wall!
    } else if (style === 'crocodileBreath' || style === 'latFoamRoll') {
      kneePos = [s * 0.12, 0.12, pelvisPos[2] - 0.4];
      anklePos = [s * 0.12, 0.08, pelvisPos[2] - 0.78];
    } else if (style === 'quadThoracicBreath') {
      kneePos = [s * 0.12, 0.05, pelvisPos[2] - 0.04];
      anklePos = [s * 0.12, 0.04, pelvisPos[2] - 0.42];
    } else if (style === 'inclineYtwl') {
      kneePos = [s * 0.14, 0.28, -0.42];
      anklePos = [s * 0.14, 0.06, -0.72];
    } else if (style === 'deadbugCore') {
      const ext = side === 'left' ? w : 0;
      kneePos = [s * 0.12, 0.52 - ext * 0.28, 0.18 + ext * 0.28];
      anklePos = [s * 0.12, 0.52 - ext * 0.32, 0.56 + ext * 0.32];
    } else if (style === 'gluteBridge') {
      kneePos = [s * 0.12, 0.48, 0.48];
      anklePos = [s * 0.12, 0.06, 0.52];
    }

    const toePos: Vec3 = [anklePos[0], Math.max(0.02, anklePos[1] - 0.04), anklePos[2] + 0.12];
    const heelPos: Vec3 = [anklePos[0], Math.max(0.02, anklePos[1] - 0.04), anklePos[2] - 0.04];
    return { hipPos, kneePos, anklePos, toePos, heelPos, kneeValgusSeverity: 0 };
  };

  const lArm = solveArm('left');
  const rArm = solveArm('right');
  const lLeg = solveLeg('left');
  const rLeg = solveLeg('right');
  const leftLimb: LimbPose = { ...lLeg, ...lArm };
  const rightLimb: LimbPose = { ...rLeg, ...rArm };

  if (style === 'pecMinorBall') rehabProp.fasciaBallPos = localToWorld(isComp ? -0.19 : -0.135, 0.065, 0.09);
  else if (style === 'latFoamRoll') rehabProp.foamRoller = { pos: [0, thoraxPos[1] - 0.11, thoraxPos[2] + 0.02], rot: [0, 0, Math.PI / 2] };
  else if (style === 'serratusWallSlide') rehabProp.foamRoller = { pos: [0, (lArm.wristPos[1] + lArm.elbowPos[1]) * 0.5, 0.36], rot: [0, 0, Math.PI / 2] };

  const anchors: Record<string, Vec3> = {
    subacromial: [rArm.shoulderPos[0], rArm.shoulderPos[1] + 0.01, rArm.shoulderPos[2] + 0.03],
    sternocostal: localToWorld(0, -0.02, 0.09),
    scapulaGlide: localToWorld(0.08, 0.03, -0.09),
    latInsertion: localToWorld(-0.14, -0.03, -0.04),
    diaphragmZoa: localToWorld(0, -0.08, 0.06),
    thoracolumbar: spineNodes[5].pos,
    thoracicScapula: localToWorld(0, 0.03, -0.09),
    pelvicFloor: pelvisPos,
    hipExtension: rLeg.hipPos,
    lumbarShear: spineNodes[2].pos,
  };

  const alerts = isComp ? [{ id: 'tb-lumbar', pos: spineNodes[3].pos, severity: 0.9 }, { id: 'tb-sh', pos: rArm.shoulderPos, severity: 0.85 }] : [];

  return {
    pelvisPos,
    pelvisRot: [trunkPitch + pelvicTiltDeg * DEG, 0, 0],
    thoraxPos,
    thoraxRot: [trunkPitch - ribFlareDeg * DEG, 0, 0],
    trunkPitch,
    headPos,
    headPitch: trunkPitch + (isComp ? 10 * DEG : 0),
    headRoll,
    breathPhase: style.includes('Breath') ? breath * 1.3 : Math.sin(clockSec * 1.8) * 0.4,
    scapulaWinging: winging,
    scapulaElevation: shrug,
    spineNodes,
    leftLimb,
    rightLimb,
    plumbLandmarks: { ear: [0.078, headPos[1], headPos[2]], acromion: lArm.shoulderPos, trochanter: lLeg.hipPos, malleolus: lLeg.anklePos },
    anchors,
    alerts,
    metrics: { scissorAngleDeg: Math.max(0, pelvicTiltDeg + ribFlareDeg), iapClosurePct: isComp ? 40 : 96, trueHipExtDeg: 18, lumbarShearPct: isComp ? 82 : 14 },
    rehabProp,
  };
}
