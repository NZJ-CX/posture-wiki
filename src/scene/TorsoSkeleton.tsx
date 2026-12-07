import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RigPose } from './rigMath';

interface TorsoSkeletonProps {
  pose: RigPose;
  showShell: boolean;
}

export const TorsoSkeleton: React.FC<TorsoSkeletonProps> = ({ pose, showShell }) => {
  // Prebuild 8 paired anatomical rib curves (upper to lower costal arch)
  const ribGeometries = useMemo(() => {
    const geos: { side: number; index: number; geo: THREE.TubeGeometry }[] = [];
    for (let i = 0; i < 8; i++) {
      const t = i / 7; // 0 = rib 1 (top), 1 = rib 10 (lower costal arch)
      const yTop = 0.095 - t * 0.19;
      const latW = 0.088 + Math.sin(t * Math.PI * 0.82) * 0.056;
      const frontZ = 0.048 + Math.sin(t * Math.PI * 0.75) * 0.032;
      const backZ = -0.055;
      const archDrop = t * 0.028;

      for (const side of [-1, 1]) {
        const pts = [
          new THREE.Vector3(side * 0.018, yTop, backZ),
          new THREE.Vector3(side * (latW * 0.72), yTop - 0.008, backZ * 0.55),
          new THREE.Vector3(side * latW, yTop - 0.018 - archDrop * 0.5, 0.005),
          new THREE.Vector3(side * (latW * 0.68), yTop - 0.026 - archDrop, frontZ * 0.88),
          new THREE.Vector3(
            side * (i < 5 ? 0.016 : 0.026 + (i - 4) * 0.016),
            yTop - 0.022 - archDrop * 0.65,
            frontZ
          ),
        ];
        const curve = new THREE.CatmullRomCurve3(pts);
        geos.push({
          side,
          index: i,
          geo: new THREE.TubeGeometry(curve, 20, i < 6 ? 0.0058 : 0.005, 8, false),
        });
      }
    }
    return geos;
  }, []);

  // Anatomical triangular scapula shape
  const scapulaGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.055);          // superior angle
    shape.lineTo(0.072, 0.042);      // glenoid / acromion lateral corner
    shape.lineTo(0.015, -0.068);     // inferior angle
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.007,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 2,
    });
  }, []);

  // Sculpted torso outer frosted silhouette (Lathe anatomical profile)
  const torsoShellGeo = useMemo(() => {
    const profile = [
      new THREE.Vector2(0.001, -0.26),
      new THREE.Vector2(0.138, -0.22), // hip / pelvis contour
      new THREE.Vector2(0.122, -0.07), // waist taper
      new THREE.Vector2(0.148, 0.10),  // ribcage / chest breadth
      new THREE.Vector2(0.162, 0.21),  // upper chest / shoulder blend
      new THREE.Vector2(0.058, 0.28),  // base of neck
      new THREE.Vector2(0.052, 0.36),  // upper neck
      new THREE.Vector2(0.001, 0.37),
    ];
    const geo = new THREE.LatheGeometry(profile, 28);
    geo.scale(1.06, 1, 0.72); // flatten sagittal depth for realistic human torso ratio
    return geo;
  }, []);

  const breathScale = 1 + pose.breathPhase * 0.026;
  const boneColor = '#d8e4f2';
  const cartilageColor = '#67e8f9';

  return (
    <group>
      {/* 1. Segmented Articulated Spine (C1-L5) */}
      {pose.spineNodes.map((node, idx) => {
        const isTL = idx >= 4 && idx <= 6;
        return (
          <group
            key={idx}
            position={node.pos}
            rotation={[node.pitch, 0, 0]}
          >
            {/* Vertebral Body */}
            <mesh>
              <cylinderGeometry args={[node.width * 0.52, node.width * 0.55, 0.023, 14]} />
              <meshStandardMaterial
                color={isTL ? '#e2e8f0' : boneColor}
                roughness={0.38}
                metalness={0.08}
              />
            </mesh>
            {/* Intervertebral Disc */}
            {idx > 0 && (
              <mesh position={[0, -0.015, 0]}>
                <cylinderGeometry args={[node.width * 0.5, node.width * 0.5, 0.007, 14]} />
                <meshStandardMaterial
                  color={cartilageColor}
                  transparent
                  opacity={0.65}
                  emissive="#0891b2"
                  emissiveIntensity={0.25}
                />
              </mesh>
            )}
            {/* Spinous Process (Posterior projection) */}
            <mesh position={[0, -0.003, -node.width * 0.58]} rotation={[-0.32, 0, 0]}>
              <boxGeometry args={[0.009, 0.012, 0.028]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.42} />
            </mesh>
            {/* Transverse Processes */}
            <mesh position={[0, 0.002, -node.width * 0.25]}>
              <boxGeometry args={[node.width * 1.45, 0.008, 0.01]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
            </mesh>
          </group>
        );
      })}

      {/* 2. Articulated Ribcage + Sternum + Clavicles + Bilateral Scapulae */}
      <group
        position={pose.thoraxPos}
        rotation={pose.thoraxRot}
      >
        <group scale={[breathScale, 1, breathScale]}>
          {/* Sternum (Manubrium + Body) */}
          <mesh position={[0, 0.018, 0.068]} rotation={[0.14, 0, 0]}>
            <boxGeometry args={[0.028, 0.145, 0.012]} />
            <meshStandardMaterial color={boneColor} roughness={0.35} />
          </mesh>

          {/* 8 Paired Curved Ribs */}
          {ribGeometries.map((rib, idx) => (
            <mesh key={idx} geometry={rib.geo}>
              <meshStandardMaterial
                color={rib.index >= 5 ? '#bae6fd' : boneColor}
                roughness={0.36}
                metalness={0.06}
              />
            </mesh>
          ))}

          {/* Bilateral Clavicles (S-collarbones) */}
          {[-1, 1].map((side) => (
            <mesh
              key={`clav-${side}`}
              position={[side * 0.095, 0.102, 0.032]}
              rotation={[0, -side * 0.34, side * 0.08]}
            >
              <capsuleGeometry args={[0.0065, 0.145, 6, 12]} />
              <meshStandardMaterial color={boneColor} roughness={0.35} />
            </mesh>
          ))}
        </group>

        {/* Left & Right Scapulae gliding on posterior ribcage (30° scapular plane + winging) */}
        {[-1, 1].map((side) => {
          const wingAngle = pose.scapulaWinging * 0.38; // medial border lifts off posterior wall
          return (
            <group
              key={`scap-${side}`}
              position={[
                side * 0.062,
                0.032 + pose.scapulaElevation * 0.6,
                -0.068 - pose.scapulaWinging * 0.016,
              ]}
              rotation={[
                0.1 + pose.scapulaWinging * 0.12,
                side * (0.42 + wingAngle),
                0,
              ]}
              scale={[side, 1, 1]}
            >
              <mesh geometry={scapulaGeo}>
                <meshStandardMaterial
                  color={pose.scapulaWinging > 0.45 ? '#fde68a' : '#e2e8f0'}
                  roughness={0.38}
                />
              </mesh>
              {/* Spine of Scapula & Acromion Ridge */}
              <mesh position={[0.038, 0.036, -0.006]} rotation={[0, 0, -0.18]}>
                <boxGeometry args={[0.078, 0.011, 0.016]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.32} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* 3. Articulated Pelvic Ring (Sacrum + Bilateral Iliac Crests + Pubic Arch) */}
      <group position={pose.pelvisPos} rotation={pose.pelvisRot}>
        {/* Sacrum & Coccyx Wedge */}
        <mesh position={[0, 0.015, -0.048]} rotation={[0.24, 0, 0]}>
          <coneGeometry args={[0.044, 0.095, 6]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.42} />
        </mesh>

        {/* Bilateral Iliac Wings (anatomical flared shells) */}
        {[-1, 1].map((side) => (
          <group key={`ilium-${side}`}>
            <mesh
              position={[side * 0.088, 0.028, -0.004]}
              rotation={[0.15, side * 0.48, -side * 0.32]}
              scale={[1, 1.15, 0.42]}
            >
              <sphereGeometry args={[0.068, 18, 14]} />
              <meshStandardMaterial color={boneColor} roughness={0.38} />
            </mesh>
            {/* Acetabular Hip Socket Cup */}
            <mesh position={[side * 0.098, -0.022, 0.005]}>
              <sphereGeometry args={[0.028, 14, 14]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* Anterior Pubic Arch / Pelvic Brim */}
        <mesh position={[0, -0.015, 0.012]} rotation={[Math.PI * 0.52, 0, 0]}>
          <torusGeometry args={[0.084, 0.012, 12, 28]} />
          <meshStandardMaterial color={boneColor} roughness={0.36} />
        </mesh>
      </group>

      {/* 4. Anatomical Cranium, Jaw & Ear Landmarks */}
      <group position={pose.headPos} rotation={[pose.headPitch, pose.thoraxRot[1] * 0.35, pose.headRoll ?? 0]}>
        {/* Cranium Vault */}
        <mesh position={[0, 0.022, -0.008]} scale={[0.84, 1.04, 0.96]}>
          <sphereGeometry args={[0.092, 24, 20]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.34} />
        </mesh>
        {/* Facial & Mandible Block */}
        <mesh position={[0, -0.042, 0.036]} scale={[0.78, 0.95, 0.82]}>
          <cylinderGeometry args={[0.056, 0.038, 0.082, 16]} />
          <meshStandardMaterial color="#dbe4ef" roughness={0.38} />
        </mesh>
        {/* Bilateral Auditory Meatus / Ear Landmarks */}
        {[-1, 1].map((side) => (
          <mesh key={`ear-${side}`} position={[side * 0.078, -0.015, -0.005]}>
            <sphereGeometry args={[0.011, 10, 10]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.4} />
          </mesh>
        ))}
      </group>

      {/* 5. Frosted Translucent Anatomical Torso Shell */}
      {showShell && (
        <mesh
          geometry={torsoShellGeo}
          position={[
            0,
            (pose.pelvisPos[1] + pose.thoraxPos[1]) * 0.5 + 0.04,
            (pose.pelvisPos[2] + pose.thoraxPos[2]) * 0.5 - 0.025,
          ]}
          rotation={[pose.trunkPitch ?? 0, pose.thoraxRot[1] * 0.5, 0]}
        >
          <meshPhysicalMaterial
            color="#38bdf8"
            transparent
            opacity={0.14}
            roughness={0.32}
            metalness={0.05}
            transmission={0.25}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};
