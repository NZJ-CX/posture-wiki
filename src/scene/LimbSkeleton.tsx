import React, { useMemo } from 'react';
import * as THREE from 'three';
import { LimbPose, Vec3 } from './rigMath';

interface LimbSkeletonProps {
  leftLimb: LimbPose;
  rightLimb: LimbPose;
  showShell: boolean;
}

interface OrientedSegmentProps {
  start: Vec3;
  end: Vec3;
  rTop: number;
  rBottom: number;
  color?: string;
  opacity?: number;
  isShell?: boolean;
}

const OrientedSegment: React.FC<OrientedSegmentProps> = ({
  start,
  end,
  rTop,
  rBottom,
  color = '#d8e4f2',
  opacity = 1,
  isShell = false,
}) => {
  const { mid, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(b, a);
    const length = Math.max(0.001, dir.length());
    const midpoint = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { mid: midpoint, quat: q, len: length };
  }, [start, end]);

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[rTop, rBottom, len, 14]} />
      {isShell ? (
        <meshPhysicalMaterial
          color="#38bdf8"
          transparent
          opacity={opacity}
          roughness={0.35}
          depthWrite={false}
        />
      ) : (
        <meshStandardMaterial color={color} roughness={0.36} metalness={0.06} />
      )}
    </mesh>
  );
};

const SingleSideLimbs: React.FC<{
  limb: LimbPose;
  side: 'left' | 'right';
  showShell: boolean;
}> = ({ limb, side, showShell }) => {
  const s = side === 'left' ? 1 : -1;
  const valgusTint = limb.kneeValgusSeverity > 0.35 ? '#fca5a5' : '#e2e8f0';

  // Lateral offset for fibula & ulna twin-bone realism
  const fibulaTop: Vec3 = [limb.kneePos[0] + s * 0.016, limb.kneePos[1] - 0.02, limb.kneePos[2] - 0.008];
  const fibulaBot: Vec3 = [limb.anklePos[0] + s * 0.015, limb.anklePos[1] + 0.006, limb.anklePos[2] - 0.006];
  const radiusEnd: Vec3 = [limb.wristPos[0] + s * 0.01, limb.wristPos[1], limb.wristPos[2] + 0.008];
  const ulnaEnd: Vec3 = [limb.wristPos[0] - s * 0.008, limb.wristPos[1], limb.wristPos[2] - 0.008];
  const handTip: Vec3 = [limb.wristPos[0], limb.wristPos[1] - 0.085, limb.wristPos[2] + 0.018];

  return (
    <group>
      {/* --- UPPER LIMB --- */}
      {/* Glenohumeral Joint Ball */}
      <mesh position={limb.shoulderPos}>
        <sphereGeometry args={[0.024, 16, 16]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.34} />
      </mesh>
      {/* Humerus Shaft + Epicondyle */}
      <OrientedSegment start={limb.shoulderPos} end={limb.elbowPos} rTop={0.016} rBottom={0.013} />
      <mesh position={limb.elbowPos}>
        <sphereGeometry args={[0.018, 14, 14]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.38} />
      </mesh>
      {/* Dual-bone Forearm (Radius & Ulna) */}
      <OrientedSegment start={limb.elbowPos} end={radiusEnd} rTop={0.01} rBottom={0.0085} />
      <OrientedSegment start={limb.elbowPos} end={ulnaEnd} rTop={0.011} rBottom={0.007} color="#cbd5e1" />
      {/* Wrist & Hand Plate */}
      <mesh position={limb.wristPos}>
        <sphereGeometry args={[0.013, 12, 12]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.4} />
      </mesh>
      <OrientedSegment start={limb.wristPos} end={handTip} rTop={0.014} rBottom={0.009} color="#dbe4ef" />

      {/* --- LOWER LIMB --- */}
      {/* Femoral Head & Greater Trochanter */}
      <mesh position={limb.hipPos}>
        <sphereGeometry args={[0.026, 16, 16]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.35} />
      </mesh>
      <mesh position={[limb.hipPos[0] + s * 0.022, limb.hipPos[1] - 0.008, limb.hipPos[2]]}>
        <sphereGeometry args={[0.015, 12, 12]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.38} />
      </mesh>

      {/* Femur Shaft */}
      <OrientedSegment
        start={[limb.hipPos[0] + s * 0.014, limb.hipPos[1] - 0.012, limb.hipPos[2]]}
        end={limb.kneePos}
        rTop={0.021}
        rBottom={0.024}
        color={valgusTint}
      />

      {/* Knee Condyles & Patella */}
      <mesh position={limb.kneePos}>
        <sphereGeometry args={[0.026, 16, 16]} />
        <meshStandardMaterial color={valgusTint} roughness={0.34} />
      </mesh>
      <mesh position={[limb.kneePos[0], limb.kneePos[1] + 0.006, limb.kneePos[2] + 0.026]}>
        <sphereGeometry args={[0.013, 12, 12]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.32} />
      </mesh>

      {/* Tibia + Fibula Twin Bones */}
      <OrientedSegment start={limb.kneePos} end={limb.anklePos} rTop={0.02} rBottom={0.015} color={valgusTint} />
      <OrientedSegment start={fibulaTop} end={fibulaBot} rTop={0.0075} rBottom={0.0065} color="#cbd5e1" />

      {/* Ankle Joint & Articulated Foot (Calcaneus Heel -> Metatarsal/Hallux Tripod) */}
      <mesh position={limb.anklePos}>
        <sphereGeometry args={[0.018, 14, 14]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.36} />
      </mesh>
      <OrientedSegment start={limb.anklePos} end={limb.heelPos} rTop={0.016} rBottom={0.018} color="#cbd5e1" />
      <OrientedSegment start={limb.heelPos} end={limb.toePos} rTop={0.018} rBottom={0.022} color="#e2e8f0" />
      <OrientedSegment start={limb.anklePos} end={limb.toePos} rTop={0.016} rBottom={0.014} color="#dbe4ef" />

      {/* --- FROSTED TRANSLUCENT LIMB SHELLS --- */}
      {showShell && (
        <>
          <OrientedSegment start={limb.shoulderPos} end={limb.elbowPos} rTop={0.048} rBottom={0.038} opacity={0.13} isShell />
          <OrientedSegment start={limb.elbowPos} end={limb.wristPos} rTop={0.037} rBottom={0.026} opacity={0.13} isShell />
          <OrientedSegment start={limb.hipPos} end={limb.kneePos} rTop={0.074} rBottom={0.052} opacity={0.14} isShell />
          <OrientedSegment start={limb.kneePos} end={limb.anklePos} rTop={0.05} rBottom={0.034} opacity={0.14} isShell />
        </>
      )}
    </group>
  );
};

export const LimbSkeleton: React.FC<LimbSkeletonProps> = ({ leftLimb, rightLimb, showShell }) => {
  return (
    <group>
      <SingleSideLimbs limb={leftLimb} side="left" showShell={showShell} />
      <SingleSideLimbs limb={rightLimb} side="right" showShell={showShell} />
    </group>
  );
};
