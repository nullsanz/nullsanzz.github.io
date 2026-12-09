import type { ThreeEvent } from '@react-three/fiber';
import { ChibiAvatar } from './ChibiAvatar';
import { BARISTA_NPC_AVATAR, LUKMAN_NPC_AVATAR } from './avatarConfig';
import { DOOR_Z } from './navigation';
import type { Vec2 } from './navigation';
import type { Lang, ZoneId } from '../data/portfolioData';
import {
  CertificatesWall,
  CoffeeCart,
  DeveloperDeskCluster,
  InteractiveZone,
  MediaLounge,
  MeetingStation,
  ParkCar,
  ServerSkillsCorner,
  SignPostProp,
  StreetLamp,
  TerminalStation,
  TreeProp,
} from './WorldProps';

interface StudioEnvironmentProps {
  lang: Lang;
  nightMode: boolean;
  activeZone: ZoneId | null;
  nearbyZone: ZoneId | null;
  onSelectZone: (zoneId: ZoneId) => void;
  onGroundClick: (target: Vec2) => void;
}

export function StudioEnvironment({
  lang,
  nightMode,
  activeZone,
  nearbyZone,
  onSelectZone,
  onGroundClick,
}: StudioEnvironmentProps) {
  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onGroundClick({ x: e.point.x, z: e.point.z });
  };

  const lawnColor = nightMode ? '#2f5233' : '#7ec262';
  const roadColor = nightMode ? '#27303f' : '#55606e';
  const sidewalkColor = nightMode ? '#64625c' : '#e6dcc8';
  const floorColor = nightMode ? '#6f5c49' : '#d7b892';
  const wallColor = nightMode ? '#475569' : '#f4efe6';

  return (
    <group>
      {/* Clickable walking ground plane */}
      <mesh
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={handleFloorClick}
      >
        <planeGeometry args={[56, 44]} />
        <meshStandardMaterial color={lawnColor} roughness={0.95} />
      </mesh>

      {/* Street in front (z: 6.2 -> 10.6) */}
      <mesh position={[0, 0.008, 8.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[56, 4.4]} />
        <meshStandardMaterial color={roadColor} roughness={0.85} />
      </mesh>
      {/* Dashed road markings */}
      {([-12, -8, -4, 0, 4, 8, 12] as const).map((rx) => (
        <mesh key={rx} position={[rx, 0.014, 8.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.0, 0.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ))}

      {/* Sidewalk & Front Patio Terrace (z: 2.25 -> 6.2) */}
      <mesh position={[0, 0.02, 4.2]} receiveShadow>
        <boxGeometry args={[21, 0.04, 4.0]} />
        <meshStandardMaterial color={sidewalkColor} roughness={0.85} />
      </mesh>
      {/* Welcome entry mat */}
      <mesh position={[0, 0.045, DOOR_Z + 0.55]} receiveShadow>
        <boxGeometry args={[2.6, 0.02, 1.1]} />
        <meshStandardMaterial color="#4ECDC4" roughness={0.75} />
      </mesh>

      {/* Studio Interior Floor Slab (x: -10..10, z: -8.2..2.25) */}
      <mesh position={[0, 0.025, -2.97]} receiveShadow>
        <boxGeometry args={[20.2, 0.05, 10.45]} />
        <meshStandardMaterial color={floorColor} roughness={0.78} />
      </mesh>

      {/* Studio Walls (Cut-away doll-house height = 3.0m so isometric camera always sees inside) */}
      {/* North Back Wall */}
      <mesh position={[0, 1.5, -8.2]} castShadow receiveShadow>
        <boxGeometry args={[20.4, 3.0, 0.35]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      {/* West Left Wall */}
      <mesh position={[-10.1, 1.5, -2.97]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 3.0, 10.45]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      {/* East Right Wall */}
      <mesh position={[10.1, 1.5, -2.97]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 3.0, 10.45]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>

      {/* South Cut-Away Facade with Center Doorway (open x: -1.55..1.55) */}
      {/* Left glass facade wing (low cut-away height for clear unobstructed studio sightline) */}
      <mesh position={[-5.85, 0.35, DOOR_Z]} castShadow receiveShadow>
        <boxGeometry args={[8.5, 0.7, 0.28]} />
        <meshStandardMaterial color={wallColor} roughness={0.8} />
      </mesh>
      <mesh position={[-5.85, 1.32, DOOR_Z]}>
        <boxGeometry args={[8.3, 1.24, 0.1]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.28} roughness={0.15} />
      </mesh>
      {/* Right glass facade wing */}
      <mesh position={[5.85, 0.35, DOOR_Z]} castShadow receiveShadow>
        <boxGeometry args={[8.5, 0.7, 0.28]} />
        <meshStandardMaterial color={wallColor} roughness={0.8} />
      </mesh>
      <mesh position={[5.85, 1.32, DOOR_Z]}>
        <boxGeometry args={[8.3, 1.24, 0.1]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.28} roughness={0.15} />
      </mesh>
      {/* Sleek side doorway pillars */}
      <mesh position={[-1.62, 1.2, DOOR_Z]} castShadow>
        <boxGeometry args={[0.16, 2.4, 0.32]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>
      <mesh position={[1.62, 1.2, DOOR_Z]} castShadow>
        <boxGeometry args={[0.16, 2.4, 0.32]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>
      {/* Cute overhead studio sign badge above doorway */}
      <mesh position={[0, 2.35, DOOR_Z]} castShadow>
        <boxGeometry args={[3.4, 0.3, 0.24]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>

      {/* Studio Interior Ambient Warmth */}
      {nightMode && (
        <>
          <pointLight position={[-5, 2.8, -3]} color="#fef3c7" intensity={4.2} distance={18} />
          <pointLight position={[5, 2.8, -3]} color="#e0f2fe" intensity={4.2} distance={18} />
        </>
      )}

      {/* === 8 INTERACTIVE ZONES === */}
      <InteractiveZone
        zoneId="about"
        active={activeZone === 'about'}
        nearby={nearbyZone === 'about'}
        onSelect={onSelectZone}
        indicatorPos={[-1.8, 2.45, 3.6]}
      >
        <SignPostProp lang={lang} />
        {/* Lukman Host NPC standing beside welcome sign */}
        <group position={[-0.35, 0, 3.55]} rotation={[0, -0.25, 0]}>
          <ChibiAvatar
            appearance={LUKMAN_NPC_AVATAR}
            bubbleText={lang === 'id' ? 'Halo! Aku Lukman 👋' : 'Hi! I am Lukman 👋'}
          />
        </group>
      </InteractiveZone>

      <InteractiveZone
        zoneId="contact"
        active={activeZone === 'contact'}
        nearby={nearbyZone === 'contact'}
        onSelect={onSelectZone}
        indicatorPos={[-4.9, 2.85, 4.35]}
      >
        <CoffeeCart lang={lang} nightMode={nightMode} />
        <group position={[-4.85, 0, 5.45]} rotation={[0, 0.3, 0]}>
          <ChibiAvatar
            appearance={BARISTA_NPC_AVATAR}
            bubbleText={lang === 'id' ? 'Ngopi & diskusi? ☕' : 'Coffee & chat? ☕'}
          />
        </group>
      </InteractiveZone>

      <InteractiveZone
        zoneId="projects"
        active={activeZone === 'projects'}
        nearby={nearbyZone === 'projects'}
        onSelect={onSelectZone}
        indicatorPos={[0, 1.95, -3.8]}
      >
        <DeveloperDeskCluster lang={lang} nightMode={nightMode} />
      </InteractiveZone>

      <InteractiveZone
        zoneId="process"
        active={activeZone === 'process'}
        nearby={nearbyZone === 'process'}
        onSelect={onSelectZone}
        indicatorPos={[-6.7, 2.55, -4.0]}
      >
        <MeetingStation lang={lang} />
      </InteractiveZone>

      <InteractiveZone
        zoneId="skills"
        active={activeZone === 'skills'}
        nearby={nearbyZone === 'skills'}
        onSelect={onSelectZone}
        indicatorPos={[-8.2, 2.55, -0.4]}
      >
        <ServerSkillsCorner nightMode={nightMode} />
      </InteractiveZone>

      <InteractiveZone
        zoneId="multimedia"
        active={activeZone === 'multimedia'}
        nearby={nearbyZone === 'multimedia'}
        onSelect={onSelectZone}
        indicatorPos={[7.4, 2.45, -0.8]}
      >
        <MediaLounge lang={lang} nightMode={nightMode} />
      </InteractiveZone>

      <InteractiveZone
        zoneId="certificates"
        active={activeZone === 'certificates'}
        nearby={nearbyZone === 'certificates'}
        onSelect={onSelectZone}
        indicatorPos={[5.8, 2.55, -7.2]}
      >
        <CertificatesWall />
      </InteractiveZone>

      <InteractiveZone
        zoneId="terminal"
        active={activeZone === 'terminal'}
        nearby={nearbyZone === 'terminal'}
        onSelect={onSelectZone}
        indicatorPos={[8.6, 2.25, -5.5]}
      >
        <TerminalStation nightMode={nightMode} />
      </InteractiveZone>

      {/* === DECORATIVE OUTDOOR SCENERY === */}
      <ParkCar position={[0.1, 0, 7.65]} bodyColor="#f87171" cabinColor="#fca5a5" />
      <ParkCar position={[4.8, 0, 7.65]} bodyColor="#60a5fa" cabinColor="#93c5fd" />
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
