import React from 'react';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { AnatomicalHotspot } from '../data/types';
import { RigPose, Vec3 } from './rigMath';

interface BiomechGuidesProps {
  pose: RigPose;
  pulseTime: number;
  showPlumbLine: boolean;
  showRings: boolean;
  showAlerts: boolean;
  hotspots: AnatomicalHotspot[];
  activeHotspotId: string;
  onSelectHotspot: (id: string) => void;
}

export const BiomechGuides: React.FC<BiomechGuidesProps> = ({
  pose,
  pulseTime,
  showPlumbLine,
  showRings,
  showAlerts,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
}) => {
  const scissorSeverity = Math.min(1, pose.metrics.scissorAngleDeg / 34);
  const ringColor = scissorSeverity > 0.35 ? '#f59e0b' : '#22d3ee';
  const pulse = 1 + Math.sin(pulseTime * 5.2) * 0.22;

  const plumbX = 0.23; // project slightly lateral to left side for clean sagittal visibility
  const refZ = pose.plumbLandmarks.malleolus[2];
  const plumbTop: Vec3 = [plumbX, 1.76, refZ];
  const plumbBottom: Vec3 = [plumbX, 0.01, refZ];

  const landmarkList: { key: string; pos: Vec3 }[] = [
    { key: 'ear', pos: pose.plumbLandmarks.ear },
    { key: 'acromion', pos: pose.plumbLandmarks.acromion },
    { key: 'trochanter', pos: pose.plumbLandmarks.trochanter },
    { key: 'malleolus', pos: pose.plumbLandmarks.malleolus },
  ];

  // Lower ribcage diaphragm ring & pelvic inlet ring
  const diaphragmRingPos: Vec3 = [0, pose.thoraxPos[1] - 0.085, pose.thoraxPos[2] - 0.012];
  const pelvicRingPos: Vec3 = [0, pose.pelvisPos[1] + 0.032, pose.pelvisPos[2] + 0.005];

  // Scissor opening indicator rays on sagittal plane (X = 0)
  const rayLen = 0.24;
  const ribPitch = pose.thoraxRot[0];
  const pelvPitch = pose.pelvisRot[0];
  const topRayFront: Vec3 = [
    0,
    diaphragmRingPos[1] - Math.sin(ribPitch) * rayLen,
    diaphragmRingPos[2] + Math.cos(ribPitch) * rayLen,
  ];
  const botRayFront: Vec3 = [
    0,
    pelvicRingPos[1] - Math.sin(pelvPitch) * rayLen,
    pelvicRingPos[2] + Math.cos(pelvPitch) * rayLen,
  ];

  return (
    <group>
      {/* 1. Gravity Plumb Line (耳垂 - 肩峰 - 大转子 - 外踝) */}
      {showPlumbLine && (
        <group>
          <Line
            points={[plumbTop, plumbBottom]}
            color="#38bdf8"
            lineWidth={1.8}
            dashed
            dashSize={0.035}
            gapSize={0.02}
          />
          {landmarkList.map((lm) => {
            const projected: Vec3 = [plumbX, lm.pos[1], lm.pos[2]];
            const onPlumb: Vec3 = [plumbX, lm.pos[1], refZ];
            const drift = Math.abs(lm.pos[2] - refZ);
            const nodeColor = drift > 0.04 ? '#f97316' : '#22d3ee';
            return (
              <group key={lm.key}>
                <Line points={[lm.pos, projected]} color="#64748b" lineWidth={1} />
                {drift > 0.008 && (
                  <Line points={[onPlumb, projected]} color={nodeColor} lineWidth={2.2} />
                )}
                <mesh position={projected}>
                  <sphereGeometry args={[0.013, 12, 12]} />
                  <meshStandardMaterial
                    color={nodeColor}
                    emissive={nodeColor}
                    emissiveIntensity={0.65}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* 2. Thorax-Pelvis Parallel Alignment Dual Rings (胸廓-骨盆平行对位双环) */}
      {showRings && (
        <group>
          {/* Diaphragm / Lower Thoracic Ring */}
          <group position={diaphragmRingPos} rotation={pose.thoraxRot}>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.15, 0.85, 1]}>
              <torusGeometry args={[0.145, 0.006, 12, 42]} />
              <meshStandardMaterial
                color={ringColor}
                emissive={ringColor}
                emissiveIntensity={0.7}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.15, 0.85, 1]}>
              <circleGeometry args={[0.142, 32]} />
              <meshBasicMaterial
                color={ringColor}
                transparent
                opacity={0.16}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>

          {/* Pelvic Inlet / Pelvic Floor Ring */}
          <group position={pelvicRingPos} rotation={pose.pelvisRot}>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.12, 0.84, 1]}>
              <torusGeometry args={[0.14, 0.006, 12, 42]} />
              <meshStandardMaterial
                color={ringColor}
                emissive={ringColor}
                emissiveIntensity={0.7}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.12, 0.84, 1]}>
              <circleGeometry args={[0.137, 32]} />
              <meshBasicMaterial
                color={ringColor}
                transparent
                opacity={0.16}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>

          {/* Sagittal Plane Scissor Alignment Vectors */}
          <Line
            points={[diaphragmRingPos, topRayFront]}
            color={ringColor}
            lineWidth={2}
          />
          <Line
            points={[pelvicRingPos, botRayFront]}
            color={ringColor}
            lineWidth={2}
          />
        </group>
      )}

      {/* 3. Pulsing Joint Stress Red Alert Spheres (关节压力红灯预警球体) */}
      {showAlerts &&
        pose.alerts.map((al) => {
          if (al.severity < 0.22) return null;
          const r = (0.032 + al.severity * 0.024) * pulse;
          return (
            <group key={al.id} position={al.pos}>
              <mesh>
                <sphereGeometry args={[r, 18, 18]} />
                <meshBasicMaterial
                  color="#ef4444"
                  transparent
                  opacity={0.28 * al.severity}
                  depthWrite={false}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.015, 14, 14]} />
                <meshStandardMaterial
                  color="#f87171"
                  emissive="#ef4444"
                  emissiveIntensity={1.1}
                />
              </mesh>
            </group>
          );
        })}

      {/* 4. Interactive 3D Anatomical Hotspots */}
      {hotspots.map((hs, index) => {
        const pos = pose.anchors[hs.anchorKey];
        if (!pos) return null;
        const isActive = hs.id === activeHotspotId;
        return (
          <Html
            key={hs.id}
            position={pos}
            center
            zIndexRange={[20, 0]}
          >
            <button
              type="button"
              onClick={() => onSelectHotspot(hs.id)}
              title={hs.title}
              className={`group flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold backdrop-blur-md transition-all ${
                isActive
                  ? 'scale-110 border-cyan-300 bg-cyan-500/30 text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.6)]'
                  : 'border-slate-600/80 bg-slate-900/80 text-slate-300 hover:border-cyan-400/70 hover:text-white'
              }`}
            >
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  isActive ? 'animate-ping bg-cyan-300' : 'bg-cyan-400'
                }`}
              />
              <span>{index + 1}</span>
            </button>
          </Html>
        );
      })}
    </group>
  );
};
