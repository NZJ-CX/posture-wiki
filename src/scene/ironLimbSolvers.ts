import { IronKinematicStyle } from '../data/types';
import { clamp, DEG, Vec3 } from './gaitKinematics';

export function solveIronSideArm(
  side: 'left' | 'right',
  style: IronKinematicStyle,
  isComp: boolean,
  w: number,
  shrug: number,
  localToWorld: (lx: number, ly: number, lz: number) => Vec3,
  pelvisPos: Vec3
) {
  const s = side === 'left' ? 1 : -1;
  const shLocalY = 0.11 + shrug;
  const shLocalZ =
    -0.038 +
    (isComp && (style === 'benchPress' || style === 'dipPress') ? 0.028 * (1 - w) : 0);
  const shoulderPos = localToWorld(s * 0.195, shLocalY, shLocalZ);

  let elPos: Vec3 = [s * 0.22, shoulderPos[1] - 0.26, shoulderPos[2] + 0.04];
  let wrPos: Vec3 = [s * 0.22, elPos[1] - 0.22, elPos[2] + 0.08];

  if (style === 'benchPress' || style === 'inclinePress') {
    const flare = (isComp ? 88 : 54) * DEG;
    const pressH = -0.06 + w * 0.29;
    elPos = localToWorld(
      s * (0.19 + Math.sin(flare) * 0.22 * (1 - w * 0.45)),
      shLocalY - Math.cos(flare) * 0.18 * (1 - w * 0.4),
      pressH
    );
    wrPos = localToWorld(
      s * (isComp ? 0.27 : 0.22),
      shLocalY - (isComp ? 0.01 : 0.06),
      pressH + 0.25
    );
  } else if (style === 'dipPress') {
    elPos = localToWorld(s * (isComp ? 0.28 : 0.22), shLocalY - 0.08 - w * 0.18, -0.14 * (1 - w));
    wrPos = localToWorld(s * 0.23, shLocalY - 0.34, 0.04);
  } else if (style === 'cableFly' || style === 'pushUpPlus') {
    const spread = (1 - w) * 0.24;
    const reach = 0.08 + w * 0.24;
    elPos = localToWorld(s * (0.16 + spread), shLocalY - 0.06, reach * 0.55);
    wrPos = localToWorld(s * (0.04 + spread * 1.15), shLocalY - 0.08, reach + 0.12);
  } else if (style === 'pureExtRow') {
    const extZ = 0.24 - w * (isComp ? 0.42 : 0.25);
    elPos = localToWorld(s * 0.19, shLocalY - 0.24, extZ);
    wrPos = localToWorld(s * 0.16, shLocalY - 0.22, extZ + 0.23);
  } else if (style === 'halfExtPull') {
    const activeW = side === 'right' ? w : 0.15;
    elPos = localToWorld(
      s * (0.28 - activeW * 0.08),
      shLocalY + 0.18 - activeW * 0.42,
      0.22 - activeW * 0.22
    );
    wrPos = localToWorld(
      s * (0.27 - activeW * 0.06),
      shLocalY + 0.42 - activeW * 0.38,
      0.36 - activeW * 0.18
    );
  } else if (style === 'frontalLatPull') {
    elPos = localToWorld(
      s * (0.35 - w * 0.12),
      shLocalY + 0.18 - w * 0.42,
      isComp ? -0.08 * w : 0.04
    );
    wrPos = localToWorld(s * 0.34, shLocalY + 0.42 - w * 0.32, 0.06);
  } else if (style === 'wideScapRow' || style === 'rearDeltFly') {
    const pullZ = 0.26 - w * 0.34;
    elPos = localToWorld(s * 0.34, shLocalY - 0.06, pullZ);
    wrPos = localToWorld(s * 0.32, shLocalY - 0.12, pullZ + 0.22);
  } else if (style === 'highFacePull' || style === 'externalRotPress') {
    const pullZ = 0.26 - w * 0.28;
    elPos = localToWorld(s * 0.31, shLocalY - 0.01, pullZ);
    wrPos = localToWorld(
      s * 0.29,
      shLocalY + (isComp ? -0.04 : 0.18 * w),
      pullZ + (isComp ? 0.16 : 0.04)
    );
  } else if (style === 'scapPlanePress') {
    const planeZ = isComp ? -0.03 : 0.11;
    elPos = localToWorld(s * 0.31, shLocalY - 0.12 + w * 0.32, planeZ);
    wrPos = localToWorld(s * (0.29 - w * 0.07), shLocalY + 0.12 + w * 0.34, planeZ);
  } else if (style === 'scapLateralRaise') {
    const lift = w * (isComp ? 104 : 86) * DEG;
    const plane = (isComp ? 0 : 26) * DEG;
    const dx = Math.sin(lift) * Math.cos(plane);
    const dz = Math.sin(lift) * Math.sin(plane);
    const dy = -Math.cos(lift);
    elPos = localToWorld(s * (0.195 + dx * 0.26), shLocalY + dy * 0.26, dz * 0.26);
    wrPos = localToWorld(
      s * (0.195 + dx * 0.49),
      shLocalY + dy * 0.48 - (isComp ? 0.04 * w : 0),
      dz * 0.49
    );
  } else if (style === 'highBarSquat') {
    elPos = localToWorld(s * 0.28, shLocalY - 0.18, -0.08);
    wrPos = localToWorld(s * 0.27, shLocalY + 0.02, -0.05);
  } else if (style === 'rdlHinge') {
    elPos = [s * 0.2, shoulderPos[1] - 0.27, shoulderPos[2] + 0.02];
    wrPos = [s * 0.18, elPos[1] - 0.25, elPos[2] + 0.02];
  } else if (style === 'hipThrust') {
    elPos = localToWorld(s * 0.25, -0.08, 0.02);
    wrPos = [s * 0.17, pelvisPos[1] + 0.11, pelvisPos[2] + 0.04];
  } else {
    elPos = [s * 0.22, shoulderPos[1] - 0.26, shoulderPos[2] + 0.02];
    wrPos = [s * 0.21, elPos[1] - 0.24, elPos[2] + 0.04];
  }

  return { shoulderPos, elbowPos: elPos, wristPos: wrPos };
}

export function solveIronSideLeg(
  side: 'left' | 'right',
  style: IronKinematicStyle,
  isComp: boolean,
  w: number,
  pelvisPos: Vec3
) {
  const s = side === 'left' ? 1 : -1;
  const hipPos: Vec3 = [s * 0.105, pelvisPos[1] - 0.02, pelvisPos[2]];
  let kneePos: Vec3 = [s * 0.11, 0.48, 0.02];
  let anklePos: Vec3 = [s * 0.105, 0.075, 0];
  let valgus = 0;

  if (
    style === 'benchPress' ||
    style === 'inclinePress' ||
    style === 'pureExtRow' ||
    style === 'halfExtPull' ||
    style === 'frontalLatPull' ||
    style === 'scapPlanePress' ||
    style === 'wideScapRow' ||
    style === 'rearDeltFly'
  ) {
    kneePos = [s * 0.14, 0.46, pelvisPos[2] + 0.36];
    anklePos = [s * 0.14, 0.07, pelvisPos[2] + 0.34];
  } else if (style === 'pushUpPlus') {
    kneePos = [s * 0.1, 0.24 + w * 0.08, -0.52];
    anklePos = [s * 0.1, 0.07, -0.88];
  } else if (style === 'highBarSquat') {
    valgus = isComp ? w * 0.045 : 0;
    kneePos = [s * (0.135 - valgus), 0.5 - w * 0.08, 0.04 + w * 0.21];
    anklePos = [s * 0.125, 0.075, 0];
  } else if (style === 'rdlHinge') {
    kneePos = [s * 0.11, 0.49, 0.04 + (isComp ? 0.05 * w : 0.01)];
    anklePos = [s * 0.11, 0.075, 0];
  } else if (style === 'hipThrust') {
    kneePos = [s * 0.13, 0.47, 0.48];
    anklePos = [s * 0.13, 0.07, 0.48];
  } else if (style === 'splitSquat') {
    if (side === 'right') {
      valgus = isComp ? w * 0.048 : 0;
      kneePos = [s * (0.11 - valgus), 0.49 - w * 0.07, 0.28 + w * 0.1];
      anklePos = [s * 0.11, 0.075, 0.28];
    } else {
      kneePos = [s * 0.11, 0.46 - w * 0.22, -0.22];
      anklePos = [s * 0.11, 0.42, -0.56];
    }
  } else if (style === 'legIsoCombo') {
    const extAngle = w * 78 * DEG;
    kneePos = [s * 0.12, 0.54, 0.33];
    anklePos = [
      s * 0.12,
      0.54 - Math.cos(extAngle) * 0.39,
      0.33 + Math.sin(extAngle) * 0.39,
    ];
  }

  const toePos: Vec3 = [anklePos[0], Math.max(0.015, anklePos[1] - 0.055), anklePos[2] + 0.14];
  const heelPos: Vec3 = [anklePos[0], Math.max(0.015, anklePos[1] - 0.055), anklePos[2] - 0.05];
  return {
    hipPos,
    kneePos,
    anklePos,
    toePos,
    heelPos,
    kneeValgusSeverity: clamp(valgus / 0.045, 0, 1),
  };
}
