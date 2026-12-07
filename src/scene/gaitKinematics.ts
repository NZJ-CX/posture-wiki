export type Vec3 = [number, number, number];

export interface LegJointPositions {
  hipPos: Vec3;
  kneePos: Vec3;
  anklePos: Vec3;
  toePos: Vec3;
  heelPos: Vec3;
}

export const DEG = Math.PI / 180;
export const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export function solveLegKinematics(
  side: 'left' | 'right',
  hipOrigin: Vec3,
  hipFlexRad: number,
  kneeFlexRad: number,
  anklePlantarRad: number,
  valgusOffset: number,
  whipOutset: number
): LegJointPositions {
  const femurLen = 0.42;
  const tibiaLen = 0.41;
  const sign = side === 'left' ? 1 : -1;

  const kneeX = hipOrigin[0] - sign * valgusOffset;
  const kneeY = hipOrigin[1] - Math.cos(hipFlexRad) * femurLen;
  const kneeZ = hipOrigin[2] + Math.sin(hipFlexRad) * femurLen;

  const shankAngle = hipFlexRad - kneeFlexRad;
  const ankleX = hipOrigin[0] * 0.88 + sign * whipOutset;
  const ankleY = kneeY - Math.cos(shankAngle) * tibiaLen;
  const ankleZ = kneeZ + Math.sin(shankAngle) * tibiaLen;

  const footAngle = shankAngle * 0.35 - anklePlantarRad;
  const toePos: Vec3 = [
    ankleX,
    Math.max(0.012, ankleY - 0.055 + Math.sin(footAngle) * 0.13),
    ankleZ + Math.cos(footAngle) * 0.145,
  ];
  const heelPos: Vec3 = [
    ankleX,
    Math.max(0.015, ankleY - 0.06 - Math.sin(footAngle) * 0.05),
    ankleZ - 0.055,
  ];

  return {
    hipPos: hipOrigin,
    kneePos: [kneeX, kneeY, kneeZ],
    anklePos: [ankleX, ankleY, ankleZ],
    toePos,
    heelPos,
  };
}

export function solveLegCycle(p: number, isComp: boolean) {
  let hipDeg = 0;
  let kneeDeg = 6;
  let ankleDeg = 0;
  let valgus = 0;
  let whip = 0;

  if (p < 0.2) {
    const t = p / 0.2;
    hipDeg = (1 - t) * 24 + t * 12;
    kneeDeg = 5 + Math.sin(t * Math.PI) * 10;
    ankleDeg = (1 - t) * -8;
  } else if (p < 0.5) {
    const t = (p - 0.2) / 0.3;
    hipDeg = (1 - t) * 12 + t * (isComp ? -2 : -10);
    kneeDeg = 8 - t * 4;
    valgus = isComp ? Math.sin(t * Math.PI) * 0.036 : 0;
  } else if (p < 0.78) {
    const t = (p - 0.5) / 0.28;
    const peakExt = isComp ? -4 : -19;
    hipDeg =
      t < 0.55
        ? peakExt * (0.5 + 0.5 * (t / 0.55))
        : peakExt * (1 - (t - 0.55) / 0.45) + 6 * ((t - 0.55) / 0.45);
    kneeDeg = 6 + Math.pow(t, 1.5) * (isComp ? 48 : 38);
    ankleDeg = Math.sin(t * Math.PI) * (isComp ? 14 : 22);
    valgus = isComp ? (1 - t) * 0.032 : 0;
    whip = isComp ? Math.sin(t * Math.PI) * 0.028 : 0;
  } else {
    const t = (p - 0.78) / 0.22;
    hipDeg = 6 + Math.sin(t * Math.PI * 0.65) * 20;
    kneeDeg = (1 - t) * 52 + Math.sin(t * Math.PI) * 14 + 5 * t;
    ankleDeg = -6 * Math.sin(t * Math.PI);
    whip = isComp ? (1 - t) * 0.022 : 0;
  }

  return {
    hipRad: hipDeg * DEG,
    kneeRad: kneeDeg * DEG,
    ankleRad: ankleDeg * DEG,
    valgus,
    whip,
    hipDeg,
  };
}
