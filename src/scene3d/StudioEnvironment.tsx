import { useCallback, useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { StudioCharacter } from './ChibiAvatar';
import { DOOR_Z } from './navigation';
import type { SeatTarget, Vec2 } from './navigation';
import type { Lang, ZoneId } from '../data/portfolioData';
import { useProceduralTexture, useStudioPbrTextures } from './pbrTextures';
import { InteractiveZone, RoundedBox } from './StudioPrimitives';
import {
  CoffeeCart,
  EntranceDecor,
  NeighborhoodPerimeter,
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
import { TrafficCars } from './props/TrafficCars';
import { StudioHouseUpper } from './props/StudioHouseUpper';
import { StudioLivingProps } from './props/StudioLivingProps';
import type { CompanionSignal } from './props/StudioLivingProps';
import type { SolarState } from './timeOfDay';

interface StudioEnvironmentProps {
  lang: Lang;
  solar: SolarState;
  isRoofCutaway: boolean;
  activeZone: ZoneId | null;
  nearbyZone: ZoneId | null;
  playerPosRef: MutableRefObject<Vec2>;
  companionSignal: CompanionSignal | null;
  canTriggerClick: (deltaPx: number) => boolean;
  onSelectZone: (zoneId: ZoneId) => void;
  onHoverZone: (zoneId: ZoneId | null) => void;
  onGroundClick: (target: Vec2, deltaPx: number) => void;
  onSitAt: (seat: SeatTarget) => void;
  onServeCoffee: (drinkName: string) => void;
  onOpenAnulCopy: () => void;
  onActionToast: (message: string) => void;
}

const ROAD_DASHES = Array.from({ length: 44 }, (_, i) => -86 + i * 4);

export function StudioEnvironment({
  lang,
  solar,
  isRoofCutaway,
  activeZone,
  nearbyZone,
  playerPosRef,
  companionSignal,
  canTriggerClick,
  onSelectZone,
  onHoverZone,
  onGroundClick,
  onSitAt,
  onServeCoffee,
  onOpenAnulCopy,
  onActionToast,
}: StudioEnvironmentProps) {
  const pbr = useStudioPbrTextures();
  const nightMode = solar.lampsOn;

  const [lukmanIdx, setLukmanIdx] = useState(0);
  const [lukmanPulse, setLukmanPulse] = useState(0);
  const [baristaIdx, setBaristaIdx] = useState(0);
  const [baristaPulse, setBaristaPulse] = useState(0);
  const lastNpcSignalRef = useRef(0);

  const lukmanLines =
    lang === 'id'
      ? [
          'Halo! Aku Lukman',
          'Selamat datang di null.cloud!',
          'Coba duduk di kursi & klik TV ya!',
          'Ada booth Anul Copy di kanan!',
          'Mochi & Neko suka dielus lho~',
        ]
      : [
          'Hi! I am Lukman',
          'Welcome to null.cloud!',
          'Try sitting on chairs & TV!',
          'Check Anul Copy on the right!',
          'Mochi & Neko love treats~',
        ];

  const baristaDrinks =
    lang === 'id'
      ? ['Caramel Latte', 'Kopi Susu Gula Aren', 'Matcha Oat Latte', 'Espresso Double']
      : ['Caramel Latte', 'Palm Sugar Iced Latte', 'Matcha Oat Latte', 'Double Espresso'];

  const handleChatLukman = useCallback(() => {
    const next = (lukmanIdx + 1) % lukmanLines.length;
    setLukmanIdx(next);
    setLukmanPulse((p) => p + 1);
    onActionToast(`Lukman: "${lukmanLines[next]}"`);
  }, [lukmanIdx, lukmanLines, onActionToast]);

  const handleOrderCoffee = useCallback(() => {
    const drink = baristaDrinks[baristaIdx % baristaDrinks.length];
    setBaristaIdx((i) => i + 1);
    setBaristaPulse((p) => p + 1);
    onServeCoffee(drink);
  }, [baristaDrinks, baristaIdx, onServeCoffee]);

  useEffect(() => {
    if (!companionSignal || companionSignal.nonce === lastNpcSignalRef.current) return;
    if (companionSignal.id === 'lukman') {
      lastNpcSignalRef.current = companionSignal.nonce;
      handleChatLukman();
    } else if (companionSignal.id === 'barista') {
      lastNpcSignalRef.current = companionSignal.nonce;
      handleOrderCoffee();
    }
  }, [companionSignal, handleChatLukman, handleOrderCoffee]);

  const entranceHeaderTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#FFE66D';
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#FFE66D';
      ctx.font = '900 48px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('null.cloud  ·  STUDIO', w / 2, h / 2);
    },
    [],
    640,
    96,
  );

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!canTriggerClick(e.delta)) return;
    onGroundClick({ x: e.point.x, z: e.point.z }, e.delta);
  };

  const lawnTint = solar.ambientTint.lawn;
  const roadTint = solar.ambientTint.road;
  const paverTint = solar.ambientTint.paver;
  const parquetTint = solar.ambientTint.parquet;
  const wallTint = solar.ambientTint.wall;

  return (
    <group>
      {/* Seamless Horizon Lawn Plane (220 x 200m so edges disappear in fog) */}
      <mesh
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={handleFloorClick}
      >
        <planeGeometry args={[220, 200]} />
        <meshStandardMaterial
          map={pbr.lawn.map}
          bumpMap={pbr.lawn.bumpMap}
          bumpScale={0.025}
          roughnessMap={pbr.lawn.roughnessMap}
          color={lawnTint}
          roughness={0.94}
        />
      </mesh>

      {/* Continuous Two-Lane Textured Asphalt Avenue (220m wide into fog) */}
      <mesh position={[0, 0.009, 8.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 4.4]} />
        <meshStandardMaterial
          map={pbr.asphalt.map}
          bumpMap={pbr.asphalt.bumpMap}
          bumpScale={0.022}
          roughnessMap={pbr.asphalt.roughnessMap}
          color={roadTint}
          roughness={0.88}
        />
      </mesh>
      {/* Continuous Street Dashed Divider */}
      {ROAD_DASHES.filter((rx) => Math.abs(rx) > 2.2).map((rx) => (
        <mesh key={rx} position={[rx, 0.015, 8.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.0, 0.16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.78} />
        </mesh>
      ))}
      {/* Textured Zebra Crosswalk Leading to Studio Entrance */}
      {([-1.05, -0.52, 0, 0.52, 1.05] as const).map((cx) => (
        <mesh key={cx} position={[cx, 0.015, 8.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.28, 3.6]} />
          <meshStandardMaterial
            color="#f1f5f9"
            bumpMap={pbr.asphalt.bumpMap}
            bumpScale={0.015}
            roughness={0.85}
          />
        </mesh>
      ))}

      {/* Courtyard Stone Paver Sidewalk Terrace (extending cleanly to avenue sides) */}
      <mesh position={[0, 0.022, 4.22]} receiveShadow onClick={handleFloorClick}>
        <boxGeometry args={[23.2, 0.044, 4.04]} />
        <meshStandardMaterial
          map={pbr.paver.map}
          bumpMap={pbr.paver.bumpMap}
          bumpScale={0.022}
          roughnessMap={pbr.paver.roughnessMap}
          color={paverTint}
          roughness={0.84}
        />
      </mesh>
      {/* Continuous Sidewalk Apron extending far left/right along road */}
      <mesh position={[-55, 0.02, 5.1]} receiveShadow>
        <boxGeometry args={[86.8, 0.04, 2.2]} />
        <meshStandardMaterial
          map={pbr.paver.map}
          bumpMap={pbr.paver.bumpMap}
          color={paverTint}
          roughness={0.86}
        />
      </mesh>
      <mesh position={[55, 0.02, 5.1]} receiveShadow>
        <boxGeometry args={[86.8, 0.04, 2.2]} />
        <meshStandardMaterial
          map={pbr.paver.map}
          bumpMap={pbr.paver.bumpMap}
          color={paverTint}
          roughness={0.86}
        />
      </mesh>
      {/* Continuous Stone Curb along Street Edge */}
      <RoundedBox args={[196, 0.09, 0.2]} radius={0.025} position={[0, 0.045, 6.22]} receiveShadow>
        <meshStandardMaterial
          map={pbr.paver.map}
          color={nightMode ? '#64748b' : '#cbd5e1'}
          roughness={0.8}
        />
      </RoundedBox>
      {/* Welcome Woven Teal Doormat */}
      <RoundedBox args={[2.7, 0.022, 1.15]} radius={0.01} position={[0, 0.048, DOOR_Z + 0.56]} receiveShadow>
        <meshStandardMaterial
          color="#4ECDC4"
          bumpMap={pbr.rug.bumpMap}
          bumpScale={0.02}
          roughness={0.88}
        />
      </RoundedBox>

      {/* Studio Interior Oak Parquet Floor Slab */}
      <mesh position={[0, 0.026, -2.97]} receiveShadow onClick={handleFloorClick}>
        <boxGeometry args={[20.2, 0.052, 10.45]} />
        <meshStandardMaterial
          map={pbr.parquet.map}
          bumpMap={pbr.parquet.bumpMap}
          bumpScale={0.022}
          roughnessMap={pbr.parquet.roughnessMap}
          color={parquetTint}
          roughness={0.62}
        />
      </mesh>

      {/* Subtle Baked Wall-Floor Ambient Occlusion Gradient Strips */}
      <mesh position={[0, 0.055, -7.65]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[19.8, 0.65]} />
        <meshBasicMaterial map={pbr.aoGradient} transparent depthWrite={false} />
      </mesh>
      <mesh position={[-9.55, 0.055, -2.97]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[10.1, 0.65]} />
        <meshBasicMaterial map={pbr.aoGradient} transparent depthWrite={false} />
      </mesh>
      <mesh position={[9.55, 0.055, -2.97]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
        <planeGeometry args={[10.1, 0.65]} />
        <meshBasicMaterial map={pbr.aoGradient} transparent depthWrite={false} />
      </mesh>

      {/* Studio Cut-Away Plaster Walls with Walnut Baseboard & Brushed Slate Cap */}
      {/* North Back Wall */}
      <mesh position={[0, 1.5, -8.2]} castShadow receiveShadow>
        <boxGeometry args={[20.4, 3.0, 0.35]} />
        <meshStandardMaterial
          map={pbr.plaster.map}
          bumpMap={pbr.plaster.bumpMap}
          bumpScale={0.015}
          color={wallTint}
          roughness={0.88}
        />
      </mesh>
      <mesh position={[0, 0.14, -7.99]}>
        <boxGeometry args={[20.0, 0.18, 0.05]} />
        <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.62} />
      </mesh>
      <mesh position={[0, 3.02, -8.2]}>
        <boxGeometry args={[20.5, 0.08, 0.42]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.4} roughness={0.45} />
      </mesh>

      {/* West Left Wall */}
      <mesh position={[-10.1, 1.5, -2.97]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 3.0, 10.45]} />
        <meshStandardMaterial
          map={pbr.plaster.map}
          bumpMap={pbr.plaster.bumpMap}
          bumpScale={0.015}
          color={wallTint}
          roughness={0.88}
        />
      </mesh>
      <mesh position={[-9.89, 0.14, -2.97]}>
        <boxGeometry args={[0.05, 0.18, 10.1]} />
        <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.62} />
      </mesh>
      <mesh position={[-10.1, 3.02, -2.97]}>
        <boxGeometry args={[0.42, 0.08, 10.55]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.4} roughness={0.45} />
      </mesh>

      {/* East Right Wall */}
      <mesh position={[10.1, 1.5, -2.97]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 3.0, 10.45]} />
        <meshStandardMaterial
          map={pbr.plaster.map}
          bumpMap={pbr.plaster.bumpMap}
          bumpScale={0.015}
          color={wallTint}
          roughness={0.88}
        />
      </mesh>
      <mesh position={[9.89, 0.14, -2.97]}>
        <boxGeometry args={[0.05, 0.18, 10.1]} />
        <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.62} />
      </mesh>
      <mesh position={[10.1, 3.02, -2.97]}>
        <boxGeometry args={[0.42, 0.08, 10.55]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.4} roughness={0.45} />
      </mesh>

      {/* South Cut-Away Reflective Glass Storefront */}
      <mesh position={[-5.85, 0.35, DOOR_Z]} castShadow receiveShadow>
        <boxGeometry args={[8.5, 0.7, 0.28]} />
        <meshStandardMaterial map={pbr.plaster.map} bumpMap={pbr.plaster.bumpMap} color={wallTint} roughness={0.85} />
      </mesh>
      <mesh position={[-5.85, 1.32, DOOR_Z]}>
        <boxGeometry args={[8.3, 1.24, 0.08]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          transparent
          opacity={0.28}
          roughness={0.08}
          clearcoat={0.85}
          reflectivity={0.8}
        />
      </mesh>
      {([-8.0, -5.85, -3.7] as const).map((mx) => (
        <mesh key={mx} position={[mx, 1.32, DOOR_Z]}>
          <boxGeometry args={[0.07, 1.26, 0.14]} />
          <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[-5.85, 1.95, DOOR_Z]}>
        <boxGeometry args={[8.4, 0.07, 0.16]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>

      <mesh position={[5.85, 0.35, DOOR_Z]} castShadow receiveShadow>
        <boxGeometry args={[8.5, 0.7, 0.28]} />
        <meshStandardMaterial map={pbr.plaster.map} bumpMap={pbr.plaster.bumpMap} color={wallTint} roughness={0.85} />
      </mesh>
      <mesh position={[5.85, 1.32, DOOR_Z]}>
        <boxGeometry args={[8.3, 1.24, 0.08]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          transparent
          opacity={0.28}
          roughness={0.08}
          clearcoat={0.85}
          reflectivity={0.8}
        />
      </mesh>
      {([3.7, 5.85, 8.0] as const).map((mx) => (
        <mesh key={mx} position={[mx, 1.32, DOOR_Z]}>
          <boxGeometry args={[0.07, 1.26, 0.14]} />
          <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[5.85, 1.95, DOOR_Z]}>
        <boxGeometry args={[8.4, 0.07, 0.16]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Central Doorway Pillars & Overhead Channel Signboard (proud of wall, ZERO z-fighting!) */}
      <RoundedBox args={[0.2, 2.48, 0.36]} radius={0.03} position={[-1.62, 1.24, DOOR_Z]} castShadow>
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.45} roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[0.2, 2.48, 0.36]} radius={0.03} position={[1.62, 1.24, DOOR_Z]} castShadow>
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.45} roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[3.58, 0.44, 0.36]} radius={0.04} position={[0, 2.48, DOOR_Z + 0.03]} castShadow>
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#18181b" roughness={0.42} metalness={0.35} />
      </RoundedBox>
      <mesh position={[0, 2.48, DOOR_Z + 0.215]}>
        <planeGeometry args={[3.32, 0.34]} />
        <meshBasicMaterial map={entranceHeaderTex} />
      </mesh>

      <EntranceDecor pbr={pbr} />

      {/* Full Upper Story + Pitched Shingled Roof (Auto-Cutaway when inside studio) */}
      <StudioHouseUpper pbr={pbr} solar={solar} isCutaway={isRoofCutaway} />

      {nightMode && (
        <>
          <pointLight position={[-5, 2.8, -3]} color="#fef3c7" intensity={4.6} distance={19} />
          <pointLight position={[5, 2.8, -3]} color="#e0f2fe" intensity={4.6} distance={19} />
        </>
      )}

      {/* === 8 INTERACTIVE ZONES (Protected by canTriggerClick Drag Guard) === */}
      <InteractiveZone
        zoneId="about"
        active={activeZone === 'about'}
        nearby={nearbyZone === 'about'}
        onSelect={onSelectZone}
        canTriggerClick={canTriggerClick}
        onHoverChange={onHoverZone}
        indicatorPos={[-1.85, 2.55, 3.6]}
      >
        <SignPostProp lang={lang} pbr={pbr} />
        <group position={[-0.08, 0, 3.72]} rotation={[0, -0.18, 0]}>
          <StudioCharacter
            variant="lukman"
            happyPulse={lukmanPulse}
            bubbleText={lukmanLines[lukmanIdx]}
            bubbleAccent="#FFE66D"
            onClick={(deltaPx) => {
              if (!canTriggerClick(deltaPx)) return;
              handleChatLukman();
            }}
          />
        </group>
      </InteractiveZone>

      <InteractiveZone
        zoneId="contact"
        active={activeZone === 'contact'}
        nearby={nearbyZone === 'contact'}
        onSelect={onSelectZone}
        canTriggerClick={canTriggerClick}
        onHoverChange={onHoverZone}
        indicatorPos={[-4.9, 2.95, 4.35]}
      >
        <CoffeeCart lang={lang} nightMode={nightMode} pbr={pbr} />
        <group position={[-4.85, 0, 5.45]} rotation={[0, 0.3, 0]}>
          <StudioCharacter
            variant="barista"
            happyPulse={baristaPulse}
            bubbleText={
              baristaIdx === 0
                ? lang === 'id'
                  ? 'Ngopi & Kontak?'
                  : 'Coffee & Chat?'
                : `${baristaDrinks[(baristaIdx - 1) % baristaDrinks.length]}!`
            }
            bubbleAccent="#4ECDC4"
            onClick={(deltaPx) => {
              if (!canTriggerClick(deltaPx)) return;
              handleOrderCoffee();
            }}
          />
        </group>
      </InteractiveZone>

      <InteractiveZone
        zoneId="projects"
        active={activeZone === 'projects'}
        nearby={nearbyZone === 'projects'}
        onSelect={onSelectZone}
        canTriggerClick={canTriggerClick}
        onHoverChange={onHoverZone}
        indicatorPos={[0, 2.05, -3.8]}
      >
        <DeveloperDeskCluster
          lang={lang}
          nightMode={nightMode}
          pbr={pbr}
          canTriggerClick={canTriggerClick}
          onSitAt={onSitAt}
          onActionToast={onActionToast}
        />
      </InteractiveZone>

      <InteractiveZone
        zoneId="process"
        active={activeZone === 'process'}
        nearby={nearbyZone === 'process'}
        onSelect={onSelectZone}
        canTriggerClick={canTriggerClick}
        onHoverChange={onHoverZone}
        indicatorPos={[-6.7, 2.6, -4.0]}
      >
        <MeetingStation lang={lang} pbr={pbr} canTriggerClick={canTriggerClick} onSitAt={onSitAt} />
      </InteractiveZone>

      <InteractiveZone
        zoneId="skills"
        active={activeZone === 'skills'}
        nearby={nearbyZone === 'skills'}
        onSelect={onSelectZone}
        canTriggerClick={canTriggerClick}
        onHoverChange={onHoverZone}
        indicatorPos={[-8.2, 2.6, -0.4]}
      >
        <ServerSkillsCorner
          lang={lang}
          nightMode={nightMode}
          pbr={pbr}
          canTriggerClick={canTriggerClick}
          onActionToast={onActionToast}
        />
      </InteractiveZone>

      <InteractiveZone
        zoneId="multimedia"
        active={activeZone === 'multimedia'}
        nearby={nearbyZone === 'multimedia'}
        onSelect={onSelectZone}
        canTriggerClick={canTriggerClick}
        onHoverChange={onHoverZone}
        indicatorPos={[7.4, 2.55, -0.8]}
      >
        <MediaLounge
          lang={lang}
          nightMode={nightMode}
          pbr={pbr}
          canTriggerClick={canTriggerClick}
          onSitAt={onSitAt}
          onActionToast={onActionToast}
        />
      </InteractiveZone>

      <InteractiveZone
        zoneId="certificates"
        active={activeZone === 'certificates'}
        nearby={nearbyZone === 'certificates'}
        onSelect={onSelectZone}
        canTriggerClick={canTriggerClick}
        onHoverChange={onHoverZone}
        indicatorPos={[5.8, 2.6, -7.2]}
      >
        <CertificatesWall nightMode={nightMode} pbr={pbr} />
      </InteractiveZone>

      <InteractiveZone
        zoneId="terminal"
        active={activeZone === 'terminal'}
        nearby={nearbyZone === 'terminal'}
        onSelect={onSelectZone}
        canTriggerClick={canTriggerClick}
        onHoverChange={onHoverZone}
        indicatorPos={[8.6, 2.35, -5.5]}
      >
        <TerminalStation
          lang={lang}
          nightMode={nightMode}
          pbr={pbr}
          canTriggerClick={canTriggerClick}
          onSitAt={onSitAt}
          onActionToast={onActionToast}
        />
      </InteractiveZone>

      {/* === 2 STUDIO CATS (MOCHI & NEKO) + ANUL COPY CENTRE + OFFICE FURNITURE === */}
      <StudioLivingProps
        lang={lang}
        nightMode={nightMode}
        pbr={pbr}
        companionSignal={companionSignal}
        canTriggerClick={canTriggerClick}
        onSitAt={onSitAt}
        onOpenAnulCopy={onOpenAnulCopy}
        onActionToast={onActionToast}
      />

      {/* === LIVE 2-WAY STREET TRAFFIC === */}
      <TrafficCars pbr={pbr} nightMode={nightMode} playerPosRef={playerPosRef} />

      {/* === COURTYARD TREES, LAMPS & SEAMLESS NEIGHBORHOOD PERIMETER === */}
      <TreeProp position={[-8.8, 0, 4.9]} scale={1.15} pbr={pbr} />
      <TreeProp position={[8.8, 0, 4.8]} scale={1.1} pbr={pbr} />
      <StreetLamp position={[-2.9, 0, 5.95]} nightMode={nightMode} pbr={pbr} />
      <StreetLamp position={[3.2, 0, 5.95]} nightMode={nightMode} pbr={pbr} />

      <NeighborhoodPerimeter pbr={pbr} nightMode={nightMode} />
    </group>
  );
}
