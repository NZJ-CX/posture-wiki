import React, { useMemo } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { BODY_MAP_REGIONS } from '../data/toolboxData';
import { InterventionStage } from '../data/types';
import { RigPose, Vec3 } from './rigMath';
import { RehabPropSpec } from './toolboxKinematics';

interface RehabPropsAndMusclesProps {
  pose: RigPose;
  rehabProp: RehabPropSpec;
  targetRegionIds: string[];
  stage: InterventionStage;
  pulseTime: number;
}

const MuscleStrap: React.FC<{
  start: Vec3;
  end: Vec3;
  radius: number;
  color: string;
  pulse: number;
}> = ({ start, end, radius, color, pulse }) => {
  const { mid, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(b, a);
    const l = Math.max(0.01, dir.length());
    const m = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { mid: m, quat: q, len: l };
  }, [start, end]);

  return (
    <mesh position={mid} quaternion={quat} scale={[pulse, 1, pulse * 0.72]}>
      <capsuleGeometry args={[radius, Math.max(0.01, len - radius * 1.5), 8, 14]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.75} transparent opacity={0.72} depthWrite={false} />
    </mesh>
  );
};

export const RehabPropsAndMuscles: React.FC<RehabPropsAndMusclesProps> = ({
  pose,
  rehabProp,
  targetRegionIds,
  stage,
  pulseTime,
}) => {
  const pulse = 1 + Math.sin(pulseTime * 4.5) * 0.1;
  const stageColor =
    stage === 'release' ? '#f59e0b' : stage === 'breath' ? '#22d3ee' : '#10b981';
  const stagePrefix =
    stage === 'release' ? '靶向松解' : stage === 'breath' ? '呼吸扩张靶区' : '靶向激活';

  const primaryRegion = BODY_MAP_REGIONS.find((r) => targetRegionIds.includes(r.id));

  // Bone attachment landmarks for 3D target muscle rendering
  const sternumUpper = pose.spineNodes[10].pos;
  const l2Spine = pose.spineNodes[3].pos;
  const t7Spine = pose.spineNodes[8].pos;
  const c3Spine = pose.spineNodes[14].pos;
  const rSh = pose.rightLimb.shoulderPos;
  const lSh = pose.leftLimb.shoulderPos;
  const rHip = pose.rightLimb.hipPos;
  const lHip = pose.leftLimb.hipPos;
  const rThighUpper: Vec3 = [
    (rHip[0] * 3 + pose.rightLimb.kneePos[0]) * 0.25,
    (rHip[1] * 3 + pose.rightLimb.kneePos[1]) * 0.25,
    (rHip[2] * 3 + pose.rightLimb.kneePos[2]) * 0.25,
  ];

  let labelAnchor: Vec3 = pose.thoraxPos;
  if (targetRegionIds.includes('pec_minor')) labelAnchor = [rSh[0] * 0.6, rSh[1] - 0.02, rSh[2] + 0.08];
  else if (targetRegionIds.includes('iliopsoas')) labelAnchor = [rHip[0] - 0.03, (l2Spine[1] + rHip[1]) * 0.5, rHip[2] + 0.06];
  else if (targetRegionIds.includes('lats_fascia')) labelAnchor = [rSh[0] - 0.02, (rSh[1] + rHip[1]) * 0.5, rSh[2] - 0.04];
  else if (targetRegionIds.includes('upper_trap')) labelAnchor = [rSh[0] * 0.6, (c3Spine[1] + rSh[1]) * 0.5 + 0.03, rSh[2]];
  else if (targetRegionIds.includes('serratus_ant')) labelAnchor = [lSh[0] * 0.75, pose.thoraxPos[1] - 0.02, pose.thoraxPos[2] + 0.06];
  else if (targetRegionIds.includes('lower_trap_cuff')) labelAnchor = [0, t7Spine[1] - 0.04, t7Spine[2] - 0.07];
  else if (targetRegionIds.includes('glute_posterior')) labelAnchor = [0, pose.pelvisPos[1] - 0.02, pose.pelvisPos[2] - 0.09];

  return (
    <group>
      {/* 1. Rehab Equipment Props (Mat, Wall, Bench, Fascia Ball, Foam Roller) */}
      {rehabProp.mat && (
        <mesh position={[0, 0.012, -0.08]}>
          <boxGeometry args={[0.76, 0.02, 1.75]} />
          <meshStandardMaterial color="#131e31" roughness={0.85} />
        </mesh>
      )}

      {rehabProp.wallZ !== undefined && (
        <mesh position={[0, 0.95, rehabProp.wallZ]}>
          <boxGeometry args={[1.15, 1.9, 0.035]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            transparent
            opacity={0.14}
            roughness={0.25}
            depthWrite={false}
          />
        </mesh>
      )}

      {rehabProp.seatBench && (
        <mesh position={[0, 0.39, 0.04]}>
          <boxGeometry args={[0.38, 0.06, 0.44]} />
          <meshStandardMaterial color="#1e293b" roughness={0.65} />
        </mesh>
      )}

      {rehabProp.inclineBench && (
        <group>
          <mesh position={[0, 0.66, -0.02]} rotation={[0.9, 0, 0]}>
            <boxGeometry args={[0.32, 0.055, 0.86]} />
            <meshStandardMaterial color="#1e293b" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.32, -0.02]}>
            <cylinderGeometry args={[0.028, 0.036, 0.62, 10]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
      )}

      {rehabProp.fasciaBallPos && (
        <mesh position={rehabProp.fasciaBallPos} scale={pulse}>
          <sphereGeometry args={[0.036, 20, 20]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={0.9}
            roughness={0.25}
          />
        </mesh>
      )}

      {rehabProp.foamRoller && (
        <mesh position={rehabProp.foamRoller.pos} rotation={rehabProp.foamRoller.rot}>
          <cylinderGeometry args={[0.068, 0.068, 0.46, 22]} />
          <meshStandardMaterial color="#0284c7" roughness={0.42} />
        </mesh>
      )}

      {/* 2. 3D Glowing Target Muscle Bellies */}
      {targetRegionIds.includes('pec_minor') && (
        <>
          <MuscleStrap start={[rSh[0] * 0.25, pose.thoraxPos[1] - 0.02, pose.thoraxPos[2] + 0.06]} end={[rSh[0] * 0.85, rSh[1] - 0.01, rSh[2] + 0.03]} radius={0.022} color={stageColor} pulse={pulse} />
          <MuscleStrap start={[rSh[0] * 0.3, pose.thoraxPos[1] - 0.06, pose.thoraxPos[2] + 0.06]} end={[rSh[0] * 0.85, rSh[1] - 0.01, rSh[2] + 0.03]} radius={0.018} color={stageColor} pulse={pulse} />
        </>
      )}

      {targetRegionIds.includes('iliopsoas') && (
        <MuscleStrap start={[rHip[0] * 0.3, l2Spine[1], l2Spine[2] + 0.02]} end={rThighUpper} radius={0.028} color={stageColor} pulse={pulse} />
      )}

      {targetRegionIds.includes('lats_fascia') && (
        <MuscleStrap start={[rSh[0] * 0.9, rSh[1] - 0.04, rSh[2] - 0.02]} end={[rHip[0] * 0.55, pose.pelvisPos[1] + 0.04, pose.pelvisPos[2] - 0.05]} radius={0.036} color={stageColor} pulse={pulse} />
      )}

      {targetRegionIds.includes('upper_trap') && (
        <MuscleStrap start={[0, c3Spine[1] + 0.03, c3Spine[2] - 0.02]} end={[rSh[0] * 0.92, rSh[1] + 0.015, rSh[2] - 0.01]} radius={0.024} color={stageColor} pulse={pulse} />
      )}

      {targetRegionIds.includes('zoa_core_front') && (
        <mesh
          position={[
            (pose.thoraxPos[0] + pose.pelvisPos[0]) * 0.5,
            (pose.thoraxPos[1] + pose.pelvisPos[1]) * 0.5,
            (pose.thoraxPos[2] + pose.pelvisPos[2]) * 0.5,
          ]}
          rotation={pose.pelvisRot}
          scale={[1.08 * pulse, 1, 0.82 * pulse]}
        >
          <cylinderGeometry args={[0.135, 0.128, 0.19, 24]} />
          <meshStandardMaterial
            color={stageColor}
            emissive={stageColor}
            emissiveIntensity={0.6}
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </mesh>
      )}

      {targetRegionIds.includes('posterior_thorax') && (
        <mesh position={[0, t7Spine[1], t7Spine[2] - 0.02]} scale={[1.25 * pulse, 1.1, 0.85 * pulse]}>
          <sphereGeometry args={[0.105, 20, 18]} />
          <meshStandardMaterial
            color={stageColor}
            emissive={stageColor}
            emissiveIntensity={0.65}
            transparent
            opacity={0.48}
            depthWrite={false}
          />
        </mesh>
      )}

      {targetRegionIds.includes('serratus_ant') &&
        [-1, 1].map((s) => (
          <MuscleStrap
            key={s}
            start={[s * 0.13, pose.thoraxPos[1] + 0.04, pose.thoraxPos[2] - 0.02]}
            end={[s * 0.125, pose.thoraxPos[1] - 0.07, pose.thoraxPos[2] + 0.05]}
            radius={0.028}
            color={stageColor}
            pulse={pulse}
          />
        ))}

      {targetRegionIds.includes('lower_trap_cuff') &&
        [-1, 1].map((s) => (
          <React.Fragment key={s}>
            <MuscleStrap
              start={[0, pose.spineNodes[5].pos[1], pose.spineNodes[5].pos[2] - 0.03]}
              end={[s * 0.13, sternumUpper[1], sternumUpper[2] - 0.06]}
              radius={0.024}
              color={stageColor}
              pulse={pulse}
            />
            <MuscleStrap
              start={[s * 0.09, sternumUpper[1], sternumUpper[2] - 0.06]}
              end={s === 1 ? lSh : rSh}
              radius={0.022}
              color={stageColor}
              pulse={pulse}
            />
          </React.Fragment>
        ))}

      {targetRegionIds.includes('glute_posterior') &&
        [lHip, rHip].map((hp, i) => (
          <mesh
            key={i}
            position={[hp[0] * 0.82, hp[1] + 0.01, hp[2] - 0.055]}
            scale={[0.95 * pulse, 1.05, 0.75 * pulse]}
          >
            <sphereGeometry args={[0.072, 18, 16]} />
            <meshStandardMaterial
              color={stageColor}
              emissive={stageColor}
              emissiveIntensity={0.7}
              transparent
              opacity={0.68}
              depthWrite={false}
            />
          </mesh>
        ))}

      {/* 3. Floating 3D Target Muscle Callout Pill */}
      {primaryRegion && (
        <Html position={labelAnchor} center zIndexRange={[25, 0]}>
          <div className="pointer-events-none whitespace-nowrap rounded-full border border-white/25 bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg backdrop-blur">
            <span style={{ color: stageColor }}>● {stagePrefix}：</span>
            <span>{primaryRegion.shortName}</span>
          </div>
        </Html>
      )}
    </group>
  );
};
