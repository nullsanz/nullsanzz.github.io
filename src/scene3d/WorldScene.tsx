import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ChibiAvatar } from './ChibiAvatar';
import type { AvatarAppearance } from './avatarConfig';
import {
  ZONE_WAYPOINTS,
  clampAvatarPosition,
  computeWalkPath,
  detectZoneLocationName,
} from './navigation';
import type { Vec2 } from './navigation';
import { StudioEnvironment } from './StudioEnvironment';
import type { Lang, ZoneId } from '../data/portfolioData';

export interface FastTravelRequest {
  zoneId: ZoneId;
  nonce: number;
}

export interface DpadVector {
  x: number;
  z: number;
}

interface WorldCanvasProps {
  appearance: AvatarAppearance;
  lang: Lang;
  nightMode: boolean;
  activeZone: ZoneId | null;
  fastTravelRequest: FastTravelRequest | null;
  dpadVector: DpadVector;
  onOpenZone: (zoneId: ZoneId) => void;
  onNearbyZoneChange: (zoneId: ZoneId | null) => void;
  onLocationChange: (label: string) => void;
  onSceneReady?: () => void;
}

const ZONE_IDS = Object.keys(ZONE_WAYPOINTS) as ZoneId[];

function isTextInputFocused(): boolean {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || (el as HTMLElement).isContentEditable;
}

interface WorldControllerProps extends Omit<WorldCanvasProps, 'appearance' | 'nightMode' | 'onSceneReady'> {
  appearance: AvatarAppearance;
  nightMode: boolean;
}

function WorldController({
  appearance,
  lang,
  nightMode,
  activeZone,
  fastTravelRequest,
  dpadVector,
  onOpenZone,
  onNearbyZoneChange,
  onLocationChange,
}: WorldControllerProps) {
  const { camera, gl } = useThree();

  const playerGroupRef = useRef<THREE.Group>(null);
  const posRef = useRef<Vec2>({ x: 0.45, z: 5.55 });
  const yawRef = useRef(Math.PI);
  const pathRef = useRef<Vec2[]>([]);
  const pendingZoneRef = useRef<ZoneId | null>(null);
  const keysRef = useRef<Set<string>>(new Set());

  const azimuthRef = useRef(0.22);
  const polarRef = useRef(0.95);
  const distanceRef = useRef(11.4);
  const dragStateRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const lastCheckTimeRef = useRef(0);
  const lastNearbyRef = useRef<ZoneId | null>(null);
  const lastLocRef = useRef<string>('');
  const activeZoneRef = useRef<ZoneId | null>(activeZone);
  activeZoneRef.current = activeZone;

  const dpadRef = useRef<DpadVector>(dpadVector);
  dpadRef.current = dpadVector;

  const [isWalking, setIsWalking] = useState(false);
  const walkingStateRef = useRef(false);
  const [walkTarget, setWalkTarget] = useState<Vec2 | null>(null);
  const [nearbyZone, setNearbyZone] = useState<ZoneId | null>(null);

  const setWalkingSafe = (next: boolean) => {
    if (walkingStateRef.current !== next) {
      walkingStateRef.current = next;
      setIsWalking(next);
    }
  };

  // Keyboard navigation + [E] interact
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTextInputFocused()) return;
      if (e.code === 'KeyE' && !activeZoneRef.current && lastNearbyRef.current) {
        e.preventDefault();
        onOpenZone(lastNearbyRef.current);
        return;
      }
      if (
        e.code === 'KeyW' ||
        e.code === 'KeyA' ||
        e.code === 'KeyS' ||
        e.code === 'KeyD' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight'
      ) {
        keysRef.current.add(e.code);
        if (!activeZoneRef.current) {
          pathRef.current = [];
          pendingZoneRef.current = null;
          setWalkTarget(null);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    const onBlur = () => {
      keysRef.current.clear();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [onOpenZone]);

  // Smooth camera drag orbit + wheel zoom on canvas
  useEffect(() => {
    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      dragStateRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const dx = e.clientX - dragStateRef.current.lastX;
      const dy = e.clientY - dragStateRef.current.lastY;
      dragStateRef.current.lastX = e.clientX;
      dragStateRef.current.lastY = e.clientY;
      azimuthRef.current -= dx * 0.0055;
      polarRef.current = THREE.MathUtils.clamp(polarRef.current - dy * 0.004, 0.52, 1.18);
    };
    const onPointerUp = () => {
      dragStateRef.current.active = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      distanceRef.current = THREE.MathUtils.clamp(distanceRef.current + e.deltaY * 0.008, 6.5, 18.0);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  // Handle Fast-Travel Bar trigger or direct station click
  useEffect(() => {
    if (!fastTravelRequest) return;
    const { zoneId } = fastTravelRequest;
    const wp = ZONE_WAYPOINTS[zoneId];
    const dist = Math.hypot(wp.standAt.x - posRef.current.x, wp.standAt.z - posRef.current.z);
    if (dist < 0.65) {
      yawRef.current = Math.atan2(wp.lookAt.x - posRef.current.x, wp.lookAt.z - posRef.current.z);
      pathRef.current = [];
      pendingZoneRef.current = null;
      setWalkTarget(null);
      onOpenZone(zoneId);
      return;
    }
    pathRef.current = computeWalkPath(posRef.current, wp.standAt);
    pendingZoneRef.current = zoneId;
    setWalkTarget(wp.standAt);
  }, [fastTravelRequest, onOpenZone]);

  const handleGroundClick = (target: Vec2) => {
    if (activeZoneRef.current) return;
    const clamped = clampAvatarPosition(target.x, target.z, posRef.current.x, posRef.current.z);
    pathRef.current = computeWalkPath(posRef.current, clamped);
    pendingZoneRef.current = null;
    setWalkTarget(clamped);
  };

  const handleStationSelect = (zoneId: ZoneId) => {
    const wp = ZONE_WAYPOINTS[zoneId];
    const dist = Math.hypot(wp.standAt.x - posRef.current.x, wp.standAt.z - posRef.current.z);
    if (dist < 1.15) {
      yawRef.current = Math.atan2(wp.lookAt.x - posRef.current.x, wp.lookAt.z - posRef.current.z);
      pathRef.current = [];
      pendingZoneRef.current = null;
      setWalkTarget(null);
      onOpenZone(zoneId);
      return;
    }
    pathRef.current = computeWalkPath(posRef.current, wp.standAt);
    pendingZoneRef.current = zoneId;
    setWalkTarget(wp.standAt);
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.08);
    const speed = 6.2;
    let moved = false;

    if (!activeZoneRef.current) {
      // Combine keyboard and D-Pad inputs in camera azimuth space
      let inputX = dpadRef.current.x;
      let inputZ = dpadRef.current.z;
      const keys = keysRef.current;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inputZ -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inputZ += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inputX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inputX += 1;

      if (Math.abs(inputX) > 0.05 || Math.abs(inputZ) > 0.05) {
        pathRef.current = [];
        pendingZoneRef.current = null;
        if (walkTarget) setWalkTarget(null);

        const len = Math.hypot(inputX, inputZ) || 1;
        const nx = inputX / len;
        const nz = inputZ / len;
        const sinA = Math.sin(azimuthRef.current);
        const cosA = Math.cos(azimuthRef.current);
        const worldDx = nx * cosA + nz * sinA;
        const worldDz = -nx * sinA + nz * cosA;

        const targetX = posRef.current.x + worldDx * speed * dt;
        const targetZ = posRef.current.z + worldDz * speed * dt;
        const next = clampAvatarPosition(targetX, targetZ, posRef.current.x, posRef.current.z);
        const stepDist = Math.hypot(next.x - posRef.current.x, next.z - posRef.current.z);
        posRef.current = next;

        const targetYaw = Math.atan2(worldDx, worldDz);
        const diff = Math.atan2(Math.sin(targetYaw - yawRef.current), Math.cos(targetYaw - yawRef.current));
        yawRef.current += diff * Math.min(1, dt * 12);
        moved = stepDist > 0.002;
      } else if (pathRef.current.length > 0) {
        const nextWp = pathRef.current[0];
        const dx = nextWp.x - posRef.current.x;
        const dz = nextWp.z - posRef.current.z;
        const dist = Math.hypot(dx, dz);

        if (dist <= 0.14) {
          posRef.current = nextWp;
          pathRef.current.shift();
          if (pathRef.current.length === 0) {
            setWalkTarget(null);
            const pending = pendingZoneRef.current;
            if (pending) {
              const look = ZONE_WAYPOINTS[pending].lookAt;
              yawRef.current = Math.atan2(look.x - posRef.current.x, look.z - posRef.current.z);
              pendingZoneRef.current = null;
              onOpenZone(pending);
            }
          }
        } else {
          const step = Math.min(dist, speed * dt);
          const candidateX = posRef.current.x + (dx / dist) * step;
          const candidateZ = posRef.current.z + (dz / dist) * step;
          posRef.current = clampAvatarPosition(
            candidateX,
            candidateZ,
            posRef.current.x,
            posRef.current.z,
          );
          const targetYaw = Math.atan2(dx, dz);
          const diff = Math.atan2(
            Math.sin(targetYaw - yawRef.current),
            Math.cos(targetYaw - yawRef.current),
          );
          yawRef.current += diff * Math.min(1, dt * 14);
          moved = true;
        }
      }
    }

    setWalkingSafe(moved);

    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(posRef.current.x, 0, posRef.current.z);
      playerGroupRef.current.rotation.y = yawRef.current;
    }

    // Smooth camera follow with safe floor clamp
    const targetLook = new THREE.Vector3(posRef.current.x, 1.15, posRef.current.z - 0.35);
    const camX =
      targetLook.x + Math.sin(azimuthRef.current) * Math.sin(polarRef.current) * distanceRef.current;
    const camY = Math.max(
      2.4,
      targetLook.y + Math.cos(polarRef.current) * distanceRef.current,
    );
    const camZ =
      targetLook.z + Math.cos(azimuthRef.current) * Math.sin(polarRef.current) * distanceRef.current;
    const desiredCamPos = new THREE.Vector3(camX, camY, camZ);
    camera.position.lerp(desiredCamPos, Math.min(1, dt * 6));
    camera.lookAt(targetLook);

    // Periodic check for nearest zone & HUD location breadcrumb
    const now = state.clock.getElapsedTime();
    if (now - lastCheckTimeRef.current > 0.14) {
      lastCheckTimeRef.current = now;
      let nearest: ZoneId | null = null;
      let bestDist = 2.3;
      for (const zid of ZONE_IDS) {
        const s = ZONE_WAYPOINTS[zid].standAt;
        const d = Math.hypot(s.x - posRef.current.x, s.z - posRef.current.z);
        if (d < bestDist) {
          bestDist = d;
          nearest = zid;
        }
      }
      if (nearest !== lastNearbyRef.current) {
        lastNearbyRef.current = nearest;
        setNearbyZone(nearest);
        onNearbyZoneChange(nearest);
      }
      const locObj = detectZoneLocationName(posRef.current.x, posRef.current.z, lang);
      const locLabel = `${locObj.badge} · ${locObj.title}`;
      if (locLabel !== lastLocRef.current) {
        lastLocRef.current = locLabel;
        onLocationChange(locLabel);
      }
    }
  });

  return (
    <>
      <StudioEnvironment
        lang={lang}
        nightMode={nightMode}
        activeZone={activeZone}
        nearbyZone={nearbyZone}
        onSelectZone={handleStationSelect}
        onGroundClick={handleGroundClick}
      />

      {/* Click-to-walk target indicator */}
      {walkTarget && (
        <mesh position={[walkTarget.x, 0.04, walkTarget.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.25, 0.4, 20]} />
          <meshBasicMaterial color="#FFE66D" transparent opacity={0.9} />
        </mesh>
      )}

      {/* Visitor Player Chibi Avatar */}
      <group ref={playerGroupRef} position={[posRef.current.x, 0, posRef.current.z]}>
        <ChibiAvatar appearance={appearance} walking={isWalking} />
      </group>
    </>
  );
}

export function WorldCanvas({
  appearance,
  lang,
  nightMode,
  activeZone,
  fastTravelRequest,
  dpadVector,
  onOpenZone,
  onNearbyZoneChange,
  onLocationChange,
  onSceneReady,
}: WorldCanvasProps) {
  const skyColor = nightMode ? '#141829' : '#9ed4ef';

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 42, position: [2.6, 8.2, 13.8], near: 0.1, far: 120 }}
      onCreated={() => {
        if (onSceneReady) onSceneReady();
      }}
      className="w-full h-full touch-none select-none"
    >
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 22, 48]} />

      <hemisphereLight
        args={[nightMode ? '#64748b' : '#e0f2fe', nightMode ? '#334155' : '#7ec262', nightMode ? 0.85 : 0.95]}
      />
      <directionalLight
        position={[12, 18, 12]}
        intensity={nightMode ? 0.85 : 1.55}
        color={nightMode ? '#bae6fd' : '#fffbeb'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={50}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />

      <WorldController
        appearance={appearance}
        lang={lang}
        nightMode={nightMode}
        activeZone={activeZone}
        fastTravelRequest={fastTravelRequest}
        dpadVector={dpadVector}
        onOpenZone={onOpenZone}
        onNearbyZoneChange={onNearbyZoneChange}
        onLocationChange={onLocationChange}
      />
    </Canvas>
  );
}

function TurntableAvatar({ appearance }: { appearance: AvatarAppearance }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.8) * 0.48;
    }
  });

  return (
    <group position={[0, -0.78, 0]}>
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.78, 0.85, 0.08, 28]} />
        <meshStandardMaterial color="#f5e6cc" roughness={0.8} />
      </mesh>
      <group ref={groupRef}>
        <ChibiAvatar appearance={appearance} />
      </group>
    </group>
  );
}

export function AvatarPreviewCanvas({ appearance }: { appearance: AvatarAppearance }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ fov: 32, position: [0, 0.42, 3.25] }} className="w-full h-full">
      <color attach="background" args={['#edf6ec']} />
      <hemisphereLight args={['#ffffff', '#94a3b8', 1.1]} />
      <directionalLight position={[3, 5, 4]} intensity={1.3} />
      <TurntableAvatar appearance={appearance} />
    </Canvas>
  );
}
