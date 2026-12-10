import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { StudioPbrLibrary } from '../pbrTextures';
import { useProceduralTexture } from '../pbrTextures';
import { RoundedBox } from '../StudioPrimitives';
import { DOOR_Z } from '../navigation';
import type { SolarState } from '../timeOfDay';

interface StudioHouseUpperProps {
  pbr: StudioPbrLibrary;
  solar: SolarState;
  isCutaway: boolean;
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeInBackSoft(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  // Smooth ease-in-out with a very gentle cushioned settle at both ends
  return c * c * c * (c * (c * 6 - 15) + 10);
}

export function StudioHouseUpper({ pbr, solar, isCutaway }: StudioHouseUpperProps) {
  const wallGroupRef = useRef<THREE.Group>(null);
  const roofGroupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(isCutaway ? 1 : 0);

  // Triangular gable end wall geometry (fits width 10.7m, peak height 2.55m)
  const gableGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-5.35, 0);
    shape.lineTo(5.35, 0);
    shape.lineTo(0, 2.55);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: false });
    geo.center();
    return geo;
  }, []);

  const rooftopSignTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#FFE66D';
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, w - 20, h - 20);

      ctx.fillStyle = '#FFE66D';
      ctx.font = '900 62px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('null.cloud', w / 2, h * 0.42);

      ctx.fillStyle = '#4ECDC4';
      ctx.font = '800 24px JetBrains Mono, monospace';
      ctx.fillText('CREATIVE SOFTWARE & MEDIA HOUSE', w / 2, h * 0.78);
    },
    [],
    768,
    180,
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = isCutaway ? 1 : 0;
    const durationSec = 0.68;
    const step = dt / durationSec;
    if (progressRef.current < target) {
      progressRef.current = Math.min(target, progressRef.current + step);
    } else if (progressRef.current > target) {
      progressRef.current = Math.max(target, progressRef.current - step);
    }

    const p = progressRef.current;

    // Stage 1: Roof assembly lifts first cleanly above the camera frustum with graceful diorama tilt
    const roofNorm = Math.max(0, Math.min(1, p / 0.84));
    const roofMove = easeInBackSoft(roofNorm);
    const roofTilt = easeInOutCubic(roofNorm);
    if (roofGroupRef.current) {
      roofGroupRef.current.visible = roofNorm < 0.995;
      roofGroupRef.current.position.y = roofMove * 8.2;
      roofGroupRef.current.rotation.x = -roofTilt * 0.12;
      const rsc = 1 - roofMove * 0.14;
      roofGroupRef.current.scale.set(rsc, rsc, rsc);
    }

    // Stage 2: Upper wall band glides smoothly 90ms behind the roof (reverse order when closing!)
    const wallNorm = Math.max(0, Math.min(1, (p - 0.14) / 0.86));
    const wallMove = easeInBackSoft(wallNorm);
    if (wallGroupRef.current) {
      wallGroupRef.current.visible = wallNorm < 0.995;
      wallGroupRef.current.position.y = wallMove * 7.6;
      const wsc = 1 - wallMove * 0.12;
      wallGroupRef.current.scale.set(wsc, wsc, wsc);
    }
  });

  const nightMode = solar.lampsOn;
  const wallTint = solar.ambientTint.wall;
  const roofTint = solar.ambientTint.roof;
  const woodTint = solar.ambientTint.wood;

  return (
    <group>
      <group ref={wallGroupRef}>
      {/* === UPPER STORY WALL BAND (y: 3.0 -> 4.35) === */}
      {/* North Back Upper Wall */}
      <mesh position={[0, 3.68, -8.2]} castShadow receiveShadow>
        <boxGeometry args={[20.4, 1.38, 0.35]} />
        <meshStandardMaterial
          map={pbr.plaster.map}
          bumpMap={pbr.plaster.bumpMap}
          bumpScale={0.015}
          color={wallTint}
          roughness={0.86}
        />
      </mesh>
      {/* West & East Upper Walls (use narrow matched slat UV for 10.45m depth) */}
      <mesh position={[-10.1, 3.68, -2.97]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 1.38, 10.45]} />
        <meshStandardMaterial
          map={pbr.exteriorWoodSidingNarrow.map}
          bumpMap={pbr.exteriorWoodSidingNarrow.bumpMap}
          bumpScale={0.022}
          color={woodTint}
          roughness={0.76}
        />
      </mesh>
      <mesh position={[10.1, 3.68, -2.97]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 1.38, 10.45]} />
        <meshStandardMaterial
          map={pbr.exteriorWoodSidingNarrow.map}
          bumpMap={pbr.exteriorWoodSidingNarrow.bumpMap}
          bumpScale={0.022}
          color={woodTint}
          roughness={0.76}
        />
      </mesh>

      {/* South Front Upper Architectural Facade — mathematically matched slat width + clean architectural belt trim! */}
      {/* Full-width upper facade band strictly above doorway beam (y: 2.74 -> 4.36) */}
      <mesh position={[0, 3.55, DOOR_Z]} castShadow receiveShadow>
        <boxGeometry args={[20.45, 1.62, 0.3]} />
        <meshStandardMaterial
          map={pbr.exteriorWoodSiding.map}
          bumpMap={pbr.exteriorWoodSiding.bumpMap}
          bumpScale={0.022}
          color={woodTint}
          roughness={0.74}
        />
      </mesh>
      {/* Left & Right lower infill panels using matched narrow UV so slat width is 100% identical! */}
      <mesh position={[-5.98, 2.36, DOOR_Z]} castShadow receiveShadow>
        <boxGeometry args={[8.46, 0.76, 0.28]} />
        <meshStandardMaterial
          map={pbr.exteriorWoodSidingNarrow.map}
          bumpMap={pbr.exteriorWoodSidingNarrow.bumpMap}
          bumpScale={0.022}
          color={woodTint}
          roughness={0.74}
        />
      </mesh>
      <mesh position={[5.98, 2.36, DOOR_Z]} castShadow receiveShadow>
        <boxGeometry args={[8.46, 0.76, 0.28]} />
        <meshStandardMaterial
          map={pbr.exteriorWoodSidingNarrow.map}
          bumpMap={pbr.exteriorWoodSidingNarrow.bumpMap}
          bumpScale={0.022}
          color={woodTint}
          roughness={0.74}
        />
      </mesh>
      {/* Crisp Architectural Dark-Slate Belt Trim cleanly masking the upper/lower transition line */}
      <RoundedBox args={[8.62, 0.1, 0.36]} radius={0.02} position={[-6.0, 2.74, DOOR_Z + 0.01]} castShadow>
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.45} roughness={0.42} />
      </RoundedBox>
      <RoundedBox args={[8.62, 0.1, 0.36]} radius={0.02} position={[6.0, 2.74, DOOR_Z + 0.01]} castShadow>
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.45} roughness={0.42} />
      </RoundedBox>
      {/* Horizontal Dark Architectural Cornice Band */}
      <RoundedBox args={[20.85, 0.18, 0.5]} radius={0.03} position={[0, 4.36, DOOR_Z]} castShadow>
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.45} roughness={0.42} />
      </RoundedBox>
      <RoundedBox args={[20.85, 0.18, 0.5]} radius={0.03} position={[0, 4.36, -8.2]} castShadow>
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.45} roughness={0.42} />
      </RoundedBox>

      {/* Upper Clerestory Panoramic Windows on Front Facade */}
      {([-6.2, 6.2] as const).map((wx) => (
        <group key={wx} position={[wx, 3.32, DOOR_Z + 0.17]}>
          <RoundedBox args={[4.4, 1.05, 0.08]} radius={0.02} castShadow>
            <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.5} roughness={0.38} />
          </RoundedBox>
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[4.15, 0.84]} />
            <meshPhysicalMaterial
              color={nightMode ? '#fde68a' : '#bae6fd'}
              emissive={nightMode ? '#f59e0b' : '#000000'}
              emissiveIntensity={nightMode ? 0.55 : 0}
              roughness={0.12}
              clearcoat={0.85}
            />
          </mesh>
          {/* Window Mullions */}
          {([-1.05, 0, 1.05] as const).map((mx) => (
            <mesh key={mx} position={[mx, 0, 0.05]}>
              <boxGeometry args={[0.06, 0.88, 0.04]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Hero Front Facade Illuminated Studio Signboard */}
      <group position={[0, 3.55, DOOR_Z + 0.24]}>
        <RoundedBox args={[5.2, 1.18, 0.16]} radius={0.04} castShadow>
          <meshStandardMaterial color="#18181b" roughness={0.42} />
        </RoundedBox>
        <mesh position={[0, 0, 0.086]}>
          <planeGeometry args={[4.95, 1.0]} />
          <meshStandardMaterial
            map={rooftopSignTex}
            emissive="#FFE66D"
            emissiveIntensity={nightMode ? 0.35 : 0.08}
          />
        </mesh>
      </group>

      {/* Modern Overhanging Entry Porch Awning cleanly above doorway header (y = 2.84) */}
      <group position={[0, 2.84, DOOR_Z + 0.78]}>
        <RoundedBox args={[4.4, 0.14, 1.32]} radius={0.03} rotation={[0.08, 0, 0]} castShadow>
          <meshStandardMaterial
            map={pbr.brushedMetal.map}
            color="#334155"
            metalness={0.55}
            roughness={0.38}
          />
        </RoundedBox>
        <mesh position={[0, -0.075, 0]}>
          <boxGeometry args={[4.1, 0.03, 1.1]} />
          <meshStandardMaterial map={pbr.furnitureOak.map} roughness={0.62} />
        </mesh>
        {/* Crisp Angled Steel Tie-Rods anchored cleanly beside the signboard (never piercing its border!) */}
        {([-2.05, 2.05] as const).map((tx) => (
          <mesh key={tx} position={[tx, 0.16, -0.32]} rotation={[0.92, 0, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.62, 8]} />
            <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.65} roughness={0.35} />
          </mesh>
        ))}
        {nightMode && <pointLight position={[0, -0.25, 0.1]} color="#fef08a" intensity={2.6} distance={6} />}
      </group>
      </group>

      <group ref={roofGroupRef}>
      {/* === LEFT & RIGHT TRIANGULAR GABLE INFILL WALLS === */}
      <mesh
        geometry={gableGeo}
        position={[-10.1, 5.56, -2.97]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={pbr.exteriorWoodSiding.map}
          bumpMap={pbr.exteriorWoodSiding.bumpMap}
          bumpScale={0.02}
          color={woodTint}
          roughness={0.76}
        />
      </mesh>
      <mesh
        geometry={gableGeo}
        position={[10.1, 5.56, -2.97]}
        rotation={[0, -Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={pbr.exteriorWoodSiding.map}
          bumpMap={pbr.exteriorWoodSiding.bumpMap}
          bumpScale={0.02}
          color={woodTint}
          roughness={0.76}
        />
      </mesh>

      {/* === PITCHED TERRACOTTA SHINGLED ROOF (FRONT & BACK SLOPES) === */}
      {/* Front Roof Slope (facing South +Z) */}
      <RoundedBox
        args={[21.7, 0.24, 6.45]}
        radius={0.05}
        position={[0, 5.62, -0.18]}
        rotation={[0.42, 0, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={pbr.roofShingles.map}
          bumpMap={pbr.roofShingles.bumpMap}
          bumpScale={0.035}
          roughnessMap={pbr.roofShingles.roughnessMap}
          color={roofTint}
          roughness={0.82}
        />
      </RoundedBox>

      {/* Back Roof Slope (facing North -Z) */}
      <RoundedBox
        args={[21.7, 0.24, 6.45]}
        radius={0.05}
        position={[0, 5.62, -5.76]}
        rotation={[-0.42, 0, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={pbr.roofShingles.map}
          bumpMap={pbr.roofShingles.bumpMap}
          bumpScale={0.035}
          roughnessMap={pbr.roofShingles.roughnessMap}
          color={roofTint}
          roughness={0.82}
        />
      </RoundedBox>

      {/* Roof Ridge Cap Beam */}
      <RoundedBox args={[21.85, 0.26, 0.42]} radius={0.06} position={[0, 6.95, -2.97]} castShadow>
        <meshStandardMaterial
          map={pbr.furnitureWalnut.map}
          color="#5c3a21"
          roughness={0.7}
        />
      </RoundedBox>

      {/* Rooftop Glass Skylight Window on Front Slope */}
      <group position={[0, 5.88, -0.35]} rotation={[0.42, 0, 0]}>
        <RoundedBox args={[4.6, 0.16, 2.25]} radius={0.04} castShadow>
          <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.5} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.25, 1.9]} />
          <meshPhysicalMaterial
            color={nightMode ? '#fde68a' : '#bae6fd'}
            emissive={nightMode ? '#f59e0b' : '#38bdf8'}
            emissiveIntensity={nightMode ? 0.35 : 0.12}
            roughness={0.08}
            clearcoat={0.95}
          />
        </mesh>
      </group>

      {/* Cozy Textured Brick Chimney on Left-Rear Slope */}
      <group position={[-6.8, 6.35, -5.2]}>
        <RoundedBox args={[1.05, 1.95, 1.05]} radius={0.03} castShadow>
          <meshStandardMaterial
            map={pbr.brickWall.map}
            bumpMap={pbr.brickWall.bumpMap}
            bumpScale={0.025}
            roughnessMap={pbr.brickWall.roughnessMap}
            roughness={0.88}
          />
        </RoundedBox>
        <RoundedBox args={[1.24, 0.18, 1.24]} radius={0.03} position={[0, 1.02, 0]} castShadow>
          <meshStandardMaterial map={pbr.paver.map} color="#cbd5e1" roughness={0.82} />
        </RoundedBox>
      </group>
      </group>
    </group>
  );
}
