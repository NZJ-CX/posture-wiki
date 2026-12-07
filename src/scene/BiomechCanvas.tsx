import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Grid, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { UI_TEXT } from '../data/coreModule';
import {
  AnatomicalHotspot,
  CameraPreset,
  CoreParams,
  InterventionStage,
  IronKinematicStyle,
  ModuleId,
  PostureMode,
  ToolboxKinematicStyle,
} from '../data/types';
import { computeIronRigPose } from './ironKinematics';
import { GymProps } from './GymProps';
import { RehabPropsAndMuscles } from './RehabPropsAndMuscles';
import { computeRigPose } from './rigMath';
import { computeToolboxRigPose } from './toolboxKinematics';
import { TorsoSkeleton } from './TorsoSkeleton';
import { LimbSkeleton } from './LimbSkeleton';
import { BiomechGuides } from './BiomechGuides';

export interface GuideVisibility {
  shell: boolean;
  plumbLine: boolean;
  rings: boolean;
  alerts: boolean;
}

interface BiomechCanvasProps {
  moduleId: ModuleId;
  mode: PostureMode;
  coreParams: CoreParams;
  gaitPhase: number;
  ironStyle?: IronKinematicStyle;
  ironRepPhase?: number;
  toolboxStyle?: ToolboxKinematicStyle;
  toolboxStage?: InterventionStage;
  toolboxRegionIds?: string[];
  activeCamera: CameraPreset;
  cameraTrigger: number;
  guides: GuideVisibility;
  hotspots: AnatomicalHotspot[];
  activeHotspotId: string;
  onSelectHotspot: (id: string) => void;
}

const CameraRigController: React.FC<{
  preset: CameraPreset;
  trigger: number;
}> = ({ preset, trigger }) => {
  const { camera } = useThree();
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const animatingRef = useRef(true);
  const goalPos = useRef(new THREE.Vector3(...preset.position));
  const goalTarget = useRef(new THREE.Vector3(...preset.target));

  useEffect(() => {
    goalPos.current.set(...preset.position);
    goalTarget.current.set(...preset.target);
    animatingRef.current = true;
  }, [preset, trigger]);

  useFrame((_, delta) => {
    if (!animatingRef.current) return;
    const step = Math.min(1, delta * 5.5);
    camera.position.lerp(goalPos.current, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(goalTarget.current, step);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(goalPos.current) < 0.015) {
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={true}
      minDistance={1.15}
      maxDistance={4.8}
      maxPolarAngle={Math.PI * 0.52}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
};

const SceneContent: React.FC<BiomechCanvasProps> = ({
  moduleId,
  mode,
  coreParams,
  gaitPhase,
  ironStyle = 'benchPress',
  ironRepPhase = 0,
  toolboxStyle = 'pecMinorBall',
  toolboxStage = 'release',
  toolboxRegionIds = ['pec_minor'],
  activeCamera,
  cameraTrigger,
  guides,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
}) => {
  const [clockSec, setClockSec] = useState(0);

  useFrame((state) => {
    setClockSec(state.clock.elapsedTime);
  });

  const ironResult =
    moduleId === 'iron'
      ? computeIronRigPose(ironStyle, mode, ironRepPhase, clockSec)
      : null;
  const toolboxResult =
    moduleId === 'toolbox'
      ? computeToolboxRigPose(toolboxStyle, mode, ironRepPhase, clockSec)
      : null;
  const pose =
    ironResult ??
    toolboxResult ??
    computeRigPose(moduleId, mode, coreParams, gaitPhase, clockSec);

  return (
    <>
      <color attach="background" args={['#090d16']} />
      <fog attach="fog" args={['#090d16', 4.5, 9.5]} />

      <ambientLight intensity={0.65} />
      <directionalLight position={[3.2, 4.5, 2.8]} intensity={1.35} color="#f8fafc" />
      <directionalLight position={[-2.6, 2.2, -2.4]} intensity={0.75} color="#38bdf8" />
      <pointLight position={[0, 1.3, 1.8]} intensity={0.45} color="#22d3ee" />

      <CameraRigController preset={activeCamera} trigger={cameraTrigger} />

      {ironResult && <GymProps pose={pose} spec={ironResult.propSpec} />}
      {toolboxResult && (
        <RehabPropsAndMuscles
          pose={pose}
          rehabProp={toolboxResult.rehabProp}
          targetRegionIds={toolboxRegionIds}
          stage={toolboxStage}
          pulseTime={clockSec}
        />
      )}
      <TorsoSkeleton pose={pose} showShell={guides.shell} />
      <LimbSkeleton
        leftLimb={pose.leftLimb}
        rightLimb={pose.rightLimb}
        showShell={guides.shell}
      />
      <BiomechGuides
        pose={pose}
        pulseTime={clockSec}
        showPlumbLine={guides.plumbLine}
        showRings={guides.rings}
        showAlerts={guides.alerts}
        hotspots={hotspots}
        activeHotspotId={activeHotspotId}
        onSelectHotspot={onSelectHotspot}
      />

      <Grid
        position={[0, 0, 0]}
        args={[8, 8]}
        cellSize={0.25}
        cellThickness={0.6}
        cellColor="#1e293b"
        sectionSize={1}
        sectionThickness={1.1}
        sectionColor="#334155"
        fadeDistance={6.5}
        fadeStrength={1}
      />
      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.45}
        scale={3.5}
        blur={2.2}
        far={2}
      />
    </>
  );
};

export const BiomechCanvas: React.FC<BiomechCanvasProps> = (props) => {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-slate-800/90 bg-[#090d16]">
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1">
        <div className="flex items-center gap-2 rounded-md border border-slate-800 bg-slate-950/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          <span>{UI_TEXT.hud.canvasTitle}</span>
        </div>
        <span className="px-1 text-[11px] text-slate-400">
          {props.activeCamera.label} · {UI_TEXT.hud.canvasHint}
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 rounded-md border border-slate-800/80 bg-slate-950/75 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          {UI_TEXT.hud.legendNeutral}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          {UI_TEXT.hud.legendScissor}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-red-500" />
          {UI_TEXT.hud.legendAlert}
        </span>
      </div>

      <Canvas
        camera={{ position: [3.1, 0.94, 0.08], fov: 40, near: 0.1, far: 25 }}
        dpr={[1, 2]}
      >
        <SceneContent {...props} />
      </Canvas>
    </div>
  );
};
