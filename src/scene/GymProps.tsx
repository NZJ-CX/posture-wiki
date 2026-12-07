import React from 'react';
import { Line } from '@react-three/drei';
import { GymPropSpec } from './ironKinematics';
import { RigPose, Vec3 } from './rigMath';

interface GymPropsComponentProps {
  pose: RigPose;
  spec: GymPropSpec;
}

export const GymProps: React.FC<GymPropsComponentProps> = ({ pose, spec }) => {
  const padColor = '#1e293b';
  const frameColor = '#334155';
  const steelColor = '#94a3b8';
  const plateColor = '#0ea5e9';

  const lw = pose.leftLimb.wristPos;
  const rw = pose.rightLimb.wristPos;
  const midWrist: Vec3 = [
    (lw[0] + rw[0]) * 0.5,
    (lw[1] + rw[1]) * 0.5,
    (lw[2] + rw[2]) * 0.5,
  ];

  const backBarPos: Vec3 = [
    0,
    pose.spineNodes[12].pos[1] + 0.015,
    pose.spineNodes[12].pos[2] - 0.045,
  ];

  const hipBarPos: Vec3 = [
    0,
    pose.pelvisPos[1] + 0.095,
    pose.pelvisPos[2] + 0.045,
  ];

  return (
    <group>
      {/* 1. Training Benches & Machine Supports */}
      {spec.bench === 'flat' && (
        <group position={[0, 0.39, 0.02]}>
          <mesh>
            <boxGeometry args={[0.32, 0.06, 1.18]} />
            <meshStandardMaterial color={padColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.2, 0.42]}>
            <cylinderGeometry args={[0.025, 0.025, 0.38, 10]} />
            <meshStandardMaterial color={frameColor} />
          </mesh>
          <mesh position={[0, -0.2, -0.42]}>
            <cylinderGeometry args={[0.025, 0.025, 0.38, 10]} />
            <meshStandardMaterial color={frameColor} />
          </mesh>
        </group>
      )}

      {spec.bench === 'incline30' && (
        <group>
          <mesh position={[0, 0.42, 0.22]} rotation={[0.15, 0, 0]}>
            <boxGeometry args={[0.32, 0.055, 0.36]} />
            <meshStandardMaterial color={padColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.64, -0.16]} rotation={[-0.95, 0, 0]}>
            <boxGeometry args={[0.3, 0.055, 0.78]} />
            <meshStandardMaterial color={padColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.44, 10]} />
            <meshStandardMaterial color={frameColor} />
          </mesh>
        </group>
      )}

      {spec.bench === 'upright80' && (
        <group>
          <mesh position={[0, 0.46, 0.06]}>
            <boxGeometry args={[0.34, 0.055, 0.38]} />
            <meshStandardMaterial color={padColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.88, -0.1]} rotation={[-0.14, 0, 0]}>
            <boxGeometry args={[0.3, 0.78, 0.05]} />
            <meshStandardMaterial color={padColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.23, 0.02]}>
            <cylinderGeometry args={[0.03, 0.04, 0.45, 10]} />
            <meshStandardMaterial color={frameColor} />
          </mesh>
        </group>
      )}

      {spec.bench === 'chestPad' && (
        <group>
          <mesh position={[0, 0.86, 0.08]} rotation={[0.48, 0, 0]}>
            <boxGeometry args={[0.28, 0.56, 0.06]} />
            <meshStandardMaterial color={padColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.44, 0.16]}>
            <cylinderGeometry args={[0.026, 0.035, 0.86, 10]} />
            <meshStandardMaterial color={frameColor} />
          </mesh>
        </group>
      )}

      {spec.bench === 'rearFootStand' && (
        <group position={[0, 0.34, -0.58]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 0.46, 16]} />
            <meshStandardMaterial color={padColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.17, 0]}>
            <cylinderGeometry args={[0.024, 0.032, 0.34, 10]} />
            <meshStandardMaterial color={frameColor} />
          </mesh>
        </group>
      )}

      {spec.bench === 'legMachine' && (
        <group>
          <mesh position={[0, 0.48, 0.1]}>
            <boxGeometry args={[0.38, 0.06, 0.48]} />
            <meshStandardMaterial color={padColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.9, -0.16]} rotation={[-0.2, 0, 0]}>
            <boxGeometry args={[0.34, 0.76, 0.055]} />
            <meshStandardMaterial color={padColor} roughness={0.6} />
          </mesh>
          <mesh
            position={[0, pose.leftLimb.anklePos[1] + 0.03, pose.leftLimb.anklePos[2] + 0.04]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.038, 0.038, 0.42, 14]} />
            <meshStandardMaterial color="#0284c7" roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* 2. Barbells, Dumbbells, Dip Bars & Cables */}
      {(spec.weight === 'barbellHands' ||
        spec.weight === 'barbellBack' ||
        spec.weight === 'barbellHip') && (
        <group
          position={
            spec.weight === 'barbellBack'
              ? backBarPos
              : spec.weight === 'barbellHip'
                ? hipBarPos
                : midWrist
          }
        >
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.013, 0.013, 1.48, 14]} />
            <meshStandardMaterial color={steelColor} metalness={0.65} roughness={0.25} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.56, 0, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.16, 0.16, 0.028, 24]} />
                <meshStandardMaterial color="#1e293b" roughness={0.45} />
              </mesh>
              <mesh position={[s * 0.026, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.13, 0.13, 0.02, 24]} />
                <meshStandardMaterial color={plateColor} transparent opacity={0.85} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {spec.weight === 'dumbbells' &&
        [lw, rw].map((wPos, idx) => (
          <group key={idx} position={wPos}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.011, 0.011, 0.22, 10]} />
              <meshStandardMaterial color={steelColor} metalness={0.6} roughness={0.3} />
            </mesh>
            {[-0.085, 0.085].map((dx) => (
              <mesh key={dx} position={[dx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.052, 0.052, 0.028, 16]} />
                <meshStandardMaterial color="#1e293b" roughness={0.4} />
              </mesh>
            ))}
          </group>
        ))}

      {spec.weight === 'dipBars' &&
        [-1, 1].map((s) => (
          <group key={s} position={[s * 0.24, lw[1] - 0.01, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.65, 12]} />
              <meshStandardMaterial color={steelColor} metalness={0.5} />
            </mesh>
            <mesh position={[0, -lw[1] * 0.5, -0.25]}>
              <cylinderGeometry args={[0.02, 0.02, lw[1], 10]} />
              <meshStandardMaterial color={frameColor} />
            </mesh>
          </group>
        ))}

      {spec.weight === 'cableBar' && spec.cableOrigin && (
        <group>
          <mesh position={midWrist} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.013, 0.013, 0.92, 12]} />
            <meshStandardMaterial color={steelColor} metalness={0.6} />
          </mesh>
          <Line points={[spec.cableOrigin, midWrist]} color="#38bdf8" lineWidth={2} />
          <mesh position={spec.cableOrigin}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color={plateColor} />
          </mesh>
        </group>
      )}

      {spec.weight === 'cableRope' && spec.cableOrigin && (
        <group>
          <Line points={[spec.cableOrigin, lw]} color="#38bdf8" lineWidth={1.8} />
          <Line points={[spec.cableOrigin, rw]} color="#38bdf8" lineWidth={1.8} />
          <mesh position={spec.cableOrigin}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial color={plateColor} />
          </mesh>
        </group>
      )}
    </group>
  );
};
