import type { ThreeEvent } from '@react-three/fiber';
import { ChibiAvatar } from './ChibiAvatar';
import { BARISTA_NPC_AVATAR, LUKMAN_NPC_AVATAR } from './avatarConfig';
import { DOOR_Z } from './navigation';
import type { Vec2 } from './navigation';
import type { Lang, ZoneId } from '../data/portfolioData';
import { useProceduralTexture, useStudioPbrTextures } from './pbrTextures';
import { InteractiveZone, RoundedBox } from './StudioPrimitives';
import {
  CoffeeCart,
  EntranceDecor,
  ParkCar,
  SignPostProp,
  StreetLamp,
  TreeProp,
} from './props/ExteriorProps';
import {
  CertificatesWall,
  DeveloperDeskCluster,
  MediaLounge,
  MeetingStation,
  ServerSkillsCorner,
  TerminalStation,
} from './props/InteriorProps';

interface StudioEnvironmentProps {
  lang: Lang;
  nightMode: boolean;
  activeZone: ZoneId | null;
  nearbyZone: ZoneId | null;
  onSelectZone: (zoneId: ZoneId) => void;
  onHoverZone: (zoneId: ZoneId | null) => void;
  onGroundClick: (target: Vec2) => void;
}

export function StudioEnvironment({
  lang,
  nightMode,
  activeZone,
  nearbyZone,
  onSelectZone,
  onHoverZone,
  onGroundClick,
}: StudioEnvironmentProps) {
  const pbr = useStudioPbrTextures();

  const entranceHeaderTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#FFE66D';
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#FFE66D';
      ctx.font = '900 46px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('NULLSANZ.DEV  ·  STUDIO', w / 2, h / 2);
    },
    [],
    640,
    96,
  );

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onGroundClick({ x: e.point.x, z: e.point.z });
  };

  const lawnTint = nightMode ? '#507253' : '#ffffff';
  const roadTint = nightMode ? '#64748b' : '#ffffff';
  const paverTint = nightMode ? '#8a867e' : '#ffffff';
  const parquetTint = nightMode ? '#8c7e6d' : '#ffffff';
  const wallTint = nightMode ? '#64748b' : '#ffffff';

  return (
    <group>
      {/* Textured Stylized Grass Ground Plane */}
      <mesh
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={handleFloorClick}
      >
        <planeGeometry args={[58, 46]} />
        <meshStandardMaterial
          map={pbr.lawn.map}
          bumpMap={pbr.lawn.bumpMap}
          bumpScale={0.025}
          roughnessMap={pbr.lawn.roughnessMap}
          color={lawnTint}
          roughness={0.94}
        />
      </mesh>

      {/* Textured Asphalt Street in Front (z: 6.2 -> 10.6) */}
      <mesh position={[0, 0.009, 8.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[58, 4.4]} />
        <meshStandardMaterial
          map={pbr.asphalt.map}
          bumpMap={pbr.asphalt.bumpMap}
          bumpScale={0.02}
          roughnessMap={pbr.asphalt.roughnessMap}
          color={roadTint}
          roughness={0.9}
        />
      </mesh>
      {/* Street Dashed Center Line */}
      {([-12, -8, -4, 4, 8, 12] as const).map((rx) => (
        <mesh key={rx} position={[rx, 0.015, 8.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.0, 0.18]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.65} />
        </mesh>
      ))}
      {/* Crosswalk Stripes Leading to Studio Entrance */}
      {([-1.05, -0.52, 0, 0.52, 1.05] as const).map((cx) => (
        <mesh key={cx} position={[cx, 0.015, 7.65]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.28, 2.5]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
        </mesh>
      ))}

      {/* Textured Stone Paver Courtyard & Sidewalk Terrace (z: 2.25 -> 6.2) */}
      <mesh position={[0, 0.022, 4.22]} receiveShadow>
        <boxGeometry args={[21.2, 0.044, 4.02]} />
        <meshStandardMaterial
          map={pbr.paver.map}
          bumpMap={pbr.paver.bumpMap}
          bumpScale={0.02}
          roughnessMap={pbr.paver.roughnessMap}
          color={paverTint}
          roughness={0.86}
        />
      </mesh>
      {/* Stone Curb along Street Edge */}
      <RoundedBox args={[21.4, 0.09, 0.2]} radius={0.025} position={[0, 0.045, 6.22]} receiveShadow>
        <meshStandardMaterial color={nightMode ? '#64748b' : '#cbd5e1'} roughness={0.8} />
      </RoundedBox>
      {/* Welcome Teal Doormat */}
      <RoundedBox args={[2.7, 0.022, 1.15]} radius={0.01} position={[0, 0.048, DOOR_Z + 0.56]} receiveShadow>
        <meshStandardMaterial color="#4ECDC4" roughness={0.85} />
      </RoundedBox>

      {/* Studio Interior Warm Oak Parquet Floor Slab (x: -10..10, z: -8.2..2.25) */}
      <mesh position={[0, 0.026, -2.97]} receiveShadow>
        <boxGeometry args={[20.2, 0.052, 10.45]} />
        <meshStandardMaterial
          map={pbr.parquet.map}
          bumpMap={pbr.parquet.bumpMap}
          bumpScale={0.018}
          roughnessMap={pbr.parquet.roughnessMap}
          color={parquetTint}
          roughness={0.68}
        />
      </mesh>

      {/* Studio Cut-Away Plaster Walls with Warm Oak Baseboard & Dark Cap Trim */}
      {/* North Back Wall */}
      <mesh position={[0, 1.5, -8.2]} castShadow receiveShadow>
        <boxGeometry args={[20.4, 3.0, 0.35]} />
        <meshStandardMaterial
          map={pbr.plaster.map}
          bumpMap={pbr.plaster.bumpMap}
          bumpScale={0.012}
          color={wallTint}
          roughness={0.88}
        />
      </mesh>
      <mesh position={[0, 0.14, -7.99]}>
        <boxGeometry args={[20.0, 0.18, 0.05]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.68} />
      </mesh>
      <mesh position={[0, 3.02, -8.2]}>
        <boxGeometry args={[20.5, 0.08, 0.42]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>

      {/* West Left Wall */}
      <mesh position={[-10.1, 1.5, -2.97]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 3.0, 10.45]} />
        <meshStandardMaterial
          map={pbr.plaster.map}
          bumpMap={pbr.plaster.bumpMap}
          bumpScale={0.012}
          color={wallTint}
          roughness={0.88}
        />
      </mesh>
      <mesh position={[-9.89, 0.14, -2.97]}>
        <boxGeometry args={[0.05, 0.18, 10.1]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.68} />
      </mesh>
      <mesh position={[-10.1, 3.02, -2.97]}>
        <boxGeometry args={[0.42, 0.08, 10.55]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>

      {/* East Right Wall */}
      <mesh position={[10.1, 1.5, -2.97]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 3.0, 10.45]} />
        <meshStandardMaterial
          map={pbr.plaster.map}
          bumpMap={pbr.plaster.bumpMap}
          bumpScale={0.012}
          color={wallTint}
          roughness={0.88}
        />
      </mesh>
      <mesh position={[9.89, 0.14, -2.97]}>
        <boxGeometry args={[0.05, 0.18, 10.1]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.68} />
      </mesh>
      <mesh position={[10.1, 3.02, -2.97]}>
        <boxGeometry args={[0.42, 0.08, 10.55]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>

      {/* South Cut-Away Glass Storefront with Central Open Doorway & Mullions */}
      {/* Left glass wing */}
      <mesh position={[-5.85, 0.35, DOOR_Z]} castShadow receiveShadow>
        <boxGeometry args={[8.5, 0.7, 0.28]} />
        <meshStandardMaterial map={pbr.plaster.map} color={wallTint} roughness={0.85} />
      </mesh>
      <mesh position={[-5.85, 1.32, DOOR_Z]}>
        <boxGeometry args={[8.3, 1.24, 0.08]} />
        <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.28} roughness={0.1} clearcoat={0.5} />
      </mesh>
      {([-8.0, -5.85, -3.7] as const).map((mx) => (
        <mesh key={mx} position={[mx, 1.32, DOOR_Z]}>
          <boxGeometry args={[0.07, 1.26, 0.14]} />
          <meshStandardMaterial color="#334155" roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[-5.85, 1.95, DOOR_Z]}>
        <boxGeometry args={[8.4, 0.07, 0.16]} />
        <meshStandardMaterial color="#334155" roughness={0.45} />
      </mesh>

      {/* Right glass wing */}
      <mesh position={[5.85, 0.35, DOOR_Z]} castShadow receiveShadow>
        <boxGeometry args={[8.5, 0.7, 0.28]} />
        <meshStandardMaterial map={pbr.plaster.map} color={wallTint} roughness={0.85} />
      </mesh>
      <mesh position={[5.85, 1.32, DOOR_Z]}>
        <boxGeometry args={[8.3, 1.24, 0.08]} />
        <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.28} roughness={0.1} clearcoat={0.5} />
      </mesh>
      {([3.7, 5.85, 8.0] as const).map((mx) => (
        <mesh key={mx} position={[mx, 1.32, DOOR_Z]}>
          <boxGeometry args={[0.07, 1.26, 0.14]} />
          <meshStandardMaterial color="#334155" roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[5.85, 1.95, DOOR_Z]}>
        <boxGeometry args={[8.4, 0.07, 0.16]} />
        <meshStandardMaterial color="#334155" roughness={0.45} />
      </mesh>

      {/* Central Doorway Pillars & Overhead Channel Signboard */}
      <RoundedBox args={[0.18, 2.48, 0.32]} radius={0.03} position={[-1.62, 1.24, DOOR_Z]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.45} />
      </RoundedBox>
      <RoundedBox args={[0.18, 2.48, 0.32]} radius={0.03} position={[1.62, 1.24, DOOR_Z]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.45} />
      </RoundedBox>
      <RoundedBox args={[3.55, 0.44, 0.26]} radius={0.04} position={[0, 2.48, DOOR_Z]} castShadow>
        <meshStandardMaterial color="#18181b" roughness={0.45} />
      </RoundedBox>
      <mesh position={[0, 2.48, DOOR_Z + 0.136]}>
        <planeGeometry args={[3.3, 0.34]} />
        <meshBasicMaterial map={entranceHeaderTex} />
      </mesh>

      <EntranceDecor />

      {/* Studio Interior Ambient Warmth at Night */}
      {nightMode && (
        <>
          <pointLight position={[-5, 2.8, -3]} color="#fef3c7" intensity={4.6} distance={19} />
          <pointLight position={[5, 2.8, -3]} color="#e0f2fe" intensity={4.6} distance={19} />
        </>
      )}

      {/* === 8 INTERACTIVE ZONES === */}
      <InteractiveZone
        zoneId="about"
        active={activeZone === 'about'}
        nearby={nearbyZone === 'about'}
        onSelect={onSelectZone}
        onHoverChange={onHoverZone}
        indicatorPos={[-1.85, 2.55, 3.6]}
      >
        <SignPostProp lang={lang} />
        <group position={[-0.08, 0, 3.72]} rotation={[0, -0.18, 0]}>
          <ChibiAvatar
            appearance={LUKMAN_NPC_AVATAR}
            bubbleText={lang === 'id' ? 'Halo! Aku Lukman' : 'Hi! I am Lukman'}
            bubbleAccent="#FFE66D"
          />
        </group>
      </InteractiveZone>

      <InteractiveZone
        zoneId="contact"
        active={activeZone === 'contact'}
        nearby={nearbyZone === 'contact'}
        onSelect={onSelectZone}
        onHoverChange={onHoverZone}
        indicatorPos={[-4.9, 2.95, 4.35]}
      >
        <CoffeeCart lang={lang} nightMode={nightMode} />
        <group position={[-4.85, 0, 5.45]} rotation={[0, 0.3, 0]}>
          <ChibiAvatar
            appearance={BARISTA_NPC_AVATAR}
            bubbleText={lang === 'id' ? 'Ngopi & Kontak?' : 'Coffee & Chat?'}
            bubbleAccent="#4ECDC4"
          />
        </group>
      </InteractiveZone>

      <InteractiveZone
        zoneId="projects"
        active={activeZone === 'projects'}
        nearby={nearbyZone === 'projects'}
        onSelect={onSelectZone}
        onHoverChange={onHoverZone}
        indicatorPos={[0, 2.05, -3.8]}
      >
        <DeveloperDeskCluster lang={lang} nightMode={nightMode} />
      </InteractiveZone>

      <InteractiveZone
        zoneId="process"
        active={activeZone === 'process'}
        nearby={nearbyZone === 'process'}
        onSelect={onSelectZone}
        onHoverChange={onHoverZone}
        indicatorPos={[-6.7, 2.6, -4.0]}
      >
        <MeetingStation lang={lang} />
      </InteractiveZone>

      <InteractiveZone
        zoneId="skills"
        active={activeZone === 'skills'}
        nearby={nearbyZone === 'skills'}
        onSelect={onSelectZone}
        onHoverChange={onHoverZone}
        indicatorPos={[-8.2, 2.6, -0.4]}
      >
        <ServerSkillsCorner nightMode={nightMode} />
      </InteractiveZone>

      <InteractiveZone
        zoneId="multimedia"
        active={activeZone === 'multimedia'}
        nearby={nearbyZone === 'multimedia'}
        onSelect={onSelectZone}
        onHoverChange={onHoverZone}
        indicatorPos={[7.4, 2.55, -0.8]}
      >
        <MediaLounge
          lang={lang}
          nightMode={nightMode}
          rugTextures={pbr.rug}
          sofaTextures={pbr.sofa}
        />
      </InteractiveZone>

      <InteractiveZone
        zoneId="certificates"
        active={activeZone === 'certificates'}
        nearby={nearbyZone === 'certificates'}
        onSelect={onSelectZone}
        onHoverChange={onHoverZone}
        indicatorPos={[5.8, 2.6, -7.2]}
      >
        <CertificatesWall nightMode={nightMode} />
      </InteractiveZone>

      <InteractiveZone
        zoneId="terminal"
        active={activeZone === 'terminal'}
        nearby={nearbyZone === 'terminal'}
        onSelect={onSelectZone}
        onHoverChange={onHoverZone}
        indicatorPos={[8.6, 2.35, -5.5]}
      >
        <TerminalStation nightMode={nightMode} />
      </InteractiveZone>

      {/* === DECORATIVE OUTDOOR SCENERY === */}
      <ParkCar position={[-4.2, 0, 7.65]} bodyColor="#f87171" cabinColor="#fca5a5" nightMode={nightMode} />
      <ParkCar position={[4.5, 0, 7.65]} bodyColor="#60a5fa" cabinColor="#93c5fd" nightMode={nightMode} />
      <TreeProp position={[-8.8, 0, 5.4]} scale={1.15} />
      <TreeProp position={[-11.2, 0, 2.0]} scale={1.0} />
      <TreeProp position={[8.8, 0, 4.8]} scale={1.1} />
      <TreeProp position={[11.4, 0, -1.5]} scale={1.05} />
      <TreeProp position={[-11.4, 0, -5.5]} scale={1.2} />
      <StreetLamp position={[-2.9, 0, 6.0]} nightMode={nightMode} />
      <StreetLamp position={[3.2, 0, 6.0]} nightMode={nightMode} />
    </group>
  );
}
