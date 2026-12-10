import { useCallback, useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioCharacter } from './ChibiAvatar';
import {
  ANUL_BOOTH_POS,
  DOOR_Z,
  ZONE_WAYPOINTS,
  clampAvatarPosition,
  computeWalkPath,
  detectZoneLocationName,
  findNearestCompanion,
  findNearestSeat,
} from './navigation';
import type { CompanionTarget, SeatTarget, Vec2 } from './navigation';
import { StudioEnvironment } from './StudioEnvironment';
import type { CompanionSignal } from './props/StudioLivingProps';
import { ProceduralEnvMap, SkyDome } from './StudioPrimitives';
import type { SolarState } from './timeOfDay';
import type { Lang, ZoneId } from '../data/portfolioData';

export interface FastTravelRequest {
  zoneId: ZoneId;
  nonce: number;
}

export interface SitSeatRequest {
  seat: SeatTarget;
  nonce: number;
}

export interface CameraCommand {
  type: 'reset' | 'zoomIn' | 'zoomOut';
  nonce: number;
}

export interface DpadVector {
  x: number;
  z: number;
}

interface WorldCanvasProps {
  lang: Lang;
  solar: SolarState;
  forceOpenRoof: boolean;
  activeZone: ZoneId | null;
  fastTravelRequest: FastTravelRequest | null;
  sitSeatRequest: SitSeatRequest | null;
  companionSignal: CompanionSignal | null;
  holdingCoffee: boolean;
  playerHappyPulse: number;
  cameraCommand: CameraCommand | null;
  standUpNonce: number;
  analogRef: MutableRefObject<DpadVector>;
  onOpenZone: (zoneId: ZoneId) => void;
  onOpenAnulCopy: () => void;
  onServeCoffee: (drinkLabel: string) => void;
  onNearbyZoneChange: (zoneId: ZoneId | null) => void;
  onNearbySeatChange: (seat: SeatTarget | null) => void;
  onNearbyCompanionChange: (companion: CompanionTarget | null) => void;
  onNearAnulChange: (near: boolean) => void;
  onHoverZoneChange: (zoneId: ZoneId | null) => void;
  onWalkingToZoneChange: (zoneId: ZoneId | null) => void;
  onLocationChange: (label: string) => void;
  onSittingChange: (seat: SeatTarget | null) => void;
  onActionToast: (message: string) => void;
  onFirstInteraction?: () => void;
  onSceneReady?: () => void;
}

const ZONE_IDS = Object.keys(ZONE_WAYPOINTS) as ZoneId[];
const DEFAULT_AZIMUTH = 0.2;
const DEFAULT_POLAR = 0.94;
const DEFAULT_DISTANCE = 11.2;
const MIN_DISTANCE = 6.2;
const MAX_DISTANCE = 14.2;
// Generous 14px tap threshold so mobile finger taps on chairs/furniture NEVER get rejected as drags
const DRAG_THRESHOLD_PX = 14;

function isTextInputFocused(): boolean {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || (el as HTMLElement).isContentEditable;
}

function WalkTargetMarker({ target }: { target: Vec2 }) {
  const outerRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (outerRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 5) * 0.12;
      outerRef.current.scale.set(s, s, 1);
    }
  });
  return (
    <group position={[target.x, 0.044, target.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <circleGeometry args={[0.16, 20]} />
        <meshBasicMaterial color="#4ECDC4" transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <mesh ref={outerRef}>
        <ringGeometry args={[0.25, 0.37, 24]} />
        <meshBasicMaterial color="#FFE66D" transparent opacity={0.95} depthWrite={false} />
      </mesh>
    </group>
  );
}

type WorldControllerProps = Omit<WorldCanvasProps, 'onSceneReady'>;

function WorldController({
  lang,
  solar,
  forceOpenRoof,
  activeZone,
  fastTravelRequest,
  sitSeatRequest,
  companionSignal,
  holdingCoffee,
  playerHappyPulse,
  cameraCommand,
  standUpNonce,
  analogRef,
  onOpenZone,
  onOpenAnulCopy,
  onServeCoffee,
  onNearbyZoneChange,
  onNearbySeatChange,
  onNearbyCompanionChange,
  onNearAnulChange,
  onHoverZoneChange,
  onWalkingToZoneChange,
  onLocationChange,
  onSittingChange,
  onActionToast,
  onFirstInteraction,
}: WorldControllerProps) {
  const { camera, gl } = useThree();

  const playerGroupRef = useRef<THREE.Group>(null);
  const posRef = useRef<Vec2>({ x: 0.45, z: 5.35 });
  const yawRef = useRef(Math.PI);
  const pathRef = useRef<Vec2[]>([]);
  const pendingZoneRef = useRef<ZoneId | null>(null);
  const keysRef = useRef<Set<string>>(new Set());

  // Secondary anti-stuck watchdog for auto-walking
  const progressAnchorRef = useRef<{ x: number; z: number; time: number }>({
    x: 0.45,
    z: 5.35,
    time: 0,
  });

  const azimuthRef = useRef(DEFAULT_AZIMUTH);
  const targetAzimuthRef = useRef(DEFAULT_AZIMUTH);
  const polarRef = useRef(DEFAULT_POLAR);
  const targetPolarRef = useRef(DEFAULT_POLAR);
  const distanceRef = useRef(DEFAULT_DISTANCE);
  const targetDistanceRef = useRef(DEFAULT_DISTANCE);
  const currentLookRef = useRef(new THREE.Vector3(0.45, 1.15, 5.0));

  const dragStateRef = useRef<{
    active: boolean;
    didDrag: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
  }>({
    active: false,
    didDrag: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
  });
  const suppressClickUntilRef = useRef(0);

  const lastCheckTimeRef = useRef(0);
  const lastNearbyRef = useRef<ZoneId | null>(null);
  const lastNearbySeatIdRef = useRef<string | null>(null);
  const lastNearbyCompanionIdRef = useRef<string | null>(null);
  const lastNearAnulRef = useRef<boolean>(false);
  const lastLocRef = useRef<string>('');
  const activeZoneRef = useRef<ZoneId | null>(activeZone);
  activeZoneRef.current = activeZone;

  const [isWalking, setIsWalking] = useState(false);
  const walkingStateRef = useRef(false);
  const [isSitting, setIsSitting] = useState(false);
  const activeSeatRef = useRef<SeatTarget | null>(null);
  const pendingSeatRef = useRef<SeatTarget | null>(null);
  const [walkTarget, setWalkTarget] = useState<Vec2 | null>(null);
  const [nearbyZone, setNearbyZone] = useState<ZoneId | null>(null);
  const [isIndoor, setIsIndoor] = useState(false);
  const lastIndoorRef = useRef(false);

  const standUpCleanly = useCallback(() => {
    const seat = activeSeatRef.current;
    if (!seat) return;
    posRef.current = { ...seat.approachAt };
    activeSeatRef.current = null;
    setIsSitting(false);
    onSittingChange(null);
  }, [onSittingChange]);

  const sitDownNow = useCallback(
    (seat: SeatTarget) => {
      pathRef.current = [];
      pendingSeatRef.current = null;
      setPendingZone(null);
      setWalkTarget(null);
      activeSeatRef.current = seat;
      posRef.current = { ...seat.seatAt };
      yawRef.current = seat.yaw;
      setIsSitting(true);
      onSittingChange(seat);
      onActionToast(
        lang === 'id'
          ? `Duduk santai di ${seat.label.id}`
          : `Sitting on ${seat.label.en}`,
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, onSittingChange, onActionToast],
  );

  useEffect(() => {
    if (standUpNonce > 0) {
      standUpCleanly();
    }
  }, [standUpNonce, standUpCleanly]);

  const canTriggerClick = useCallback((deltaPx: number) => {
    if (deltaPx > DRAG_THRESHOLD_PX) return false;
    if (dragStateRef.current.didDrag) return false;
    return performance.now() > suppressClickUntilRef.current;
  }, []);

  const setWalkingSafe = (next: boolean) => {
    if (walkingStateRef.current !== next) {
      walkingStateRef.current = next;
      setIsWalking(next);
    }
  };

  const setPendingZone = (next: ZoneId | null) => {
    if (pendingZoneRef.current !== next) {
      pendingZoneRef.current = next;
      onWalkingToZoneChange(next);
    }
  };

  useEffect(() => {
    if (activeZone) {
      pathRef.current = [];
      setPendingZone(null);
      setWalkTarget(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeZone]);

  useEffect(() => {
    if (!cameraCommand) return;
    onFirstInteraction?.();
    if (cameraCommand.type === 'reset') {
      targetAzimuthRef.current = DEFAULT_AZIMUTH;
      targetPolarRef.current = DEFAULT_POLAR;
      targetDistanceRef.current = DEFAULT_DISTANCE;
    } else if (cameraCommand.type === 'zoomIn') {
      targetDistanceRef.current = THREE.MathUtils.clamp(
        targetDistanceRef.current - 1.9,
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
    } else if (cameraCommand.type === 'zoomOut') {
      targetDistanceRef.current = THREE.MathUtils.clamp(
        targetDistanceRef.current + 1.9,
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
    }
  }, [cameraCommand, onFirstInteraction]);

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
        onFirstInteraction?.();
        if (!activeZoneRef.current) {
          pathRef.current = [];
          setPendingZone(null);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onOpenZone, onFirstInteraction]);

  // Smooth camera drag orbit (left or right click) with strict drag-vs-click guard
  useEffect(() => {
    const dom = gl.domElement;
    dom.style.cursor = 'grab';

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 2) return;
      dragStateRef.current = {
        active: true,
        didDrag: false,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds.active) return;

      const totalMoved = Math.hypot(e.clientX - ds.startX, e.clientY - ds.startY);
      const dx = e.clientX - ds.lastX;
      const dy = e.clientY - ds.lastY;
      ds.lastX = e.clientX;
      ds.lastY = e.clientY;

      if (!ds.didDrag && totalMoved > DRAG_THRESHOLD_PX) {
        ds.didDrag = true;
        dom.style.cursor = 'grabbing';
        onFirstInteraction?.();
      }

      if (ds.didDrag) {
        targetAzimuthRef.current -= dx * 0.0058;
        targetPolarRef.current = THREE.MathUtils.clamp(
          targetPolarRef.current - dy * 0.0042,
          0.56,
          1.12,
        );
      }
    };

    const onPointerUp = () => {
      const ds = dragStateRef.current;
      if (ds.didDrag) {
        suppressClickUntilRef.current = performance.now() + 220;
      }
      ds.active = false;
      ds.didDrag = false;
      dom.style.cursor = 'grab';
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      onFirstInteraction?.();
      targetDistanceRef.current = THREE.MathUtils.clamp(
        targetDistanceRef.current + e.deltaY * 0.007,
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
    };

    dom.addEventListener('contextmenu', onContextMenu);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      dom.removeEventListener('contextmenu', onContextMenu);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      dom.style.cursor = 'auto';
    };
  }, [gl, onFirstInteraction]);

  useEffect(() => {
    if (!fastTravelRequest) return;
    onFirstInteraction?.();
    standUpCleanly();
    pendingSeatRef.current = null;
    const { zoneId } = fastTravelRequest;
    const wp = ZONE_WAYPOINTS[zoneId];
    const dist = Math.hypot(wp.standAt.x - posRef.current.x, wp.standAt.z - posRef.current.z);
    if (dist < 0.7) {
      yawRef.current = Math.atan2(wp.lookAt.x - posRef.current.x, wp.lookAt.z - posRef.current.z);
      pathRef.current = [];
      setPendingZone(null);
      setWalkTarget(null);
      onOpenZone(zoneId);
      return;
    }
    const route = computeWalkPath(posRef.current, wp.standAt);
    pathRef.current = route;
    progressAnchorRef.current = { x: posRef.current.x, z: posRef.current.z, time: performance.now() };
    setPendingZone(zoneId);
    setWalkTarget(route[route.length - 1] ?? wp.standAt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fastTravelRequest, onOpenZone]);

  const handleGroundClick = (target: Vec2, deltaPx: number) => {
    if (activeZoneRef.current) return;
    if (!canTriggerClick(deltaPx)) return;
    onFirstInteraction?.();
    standUpCleanly();
    pendingSeatRef.current = null;
    const route = computeWalkPath(posRef.current, target);
    pathRef.current = route;
    progressAnchorRef.current = { x: posRef.current.x, z: posRef.current.z, time: performance.now() };
    setPendingZone(null);
    setWalkTarget(route[route.length - 1] ?? target);
  };

  const handleSitAt = useCallback(
    (seat: SeatTarget) => {
      if (activeZoneRef.current) return;
      onFirstInteraction?.();
      if (activeSeatRef.current?.id === seat.id) {
        standUpCleanly();
        return;
      }
      standUpCleanly();
      setPendingZone(null);
      const dist = Math.hypot(seat.approachAt.x - posRef.current.x, seat.approachAt.z - posRef.current.z);
      if (dist < 0.8) {
        sitDownNow(seat);
        return;
      }
      const route = computeWalkPath(posRef.current, seat.approachAt);
      pathRef.current = route;
      pendingSeatRef.current = seat;
      progressAnchorRef.current = { x: posRef.current.x, z: posRef.current.z, time: performance.now() };
      setWalkTarget(route[route.length - 1] ?? seat.approachAt);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onFirstInteraction, sitDownNow, standUpCleanly],
  );

  useEffect(() => {
    if (!sitSeatRequest) return;
    handleSitAt(sitSeatRequest.seat);
  }, [sitSeatRequest, handleSitAt]);

  const handleStationSelect = (zoneId: ZoneId) => {
    onFirstInteraction?.();
    standUpCleanly();
    pendingSeatRef.current = null;
    const wp = ZONE_WAYPOINTS[zoneId];
    const dist = Math.hypot(wp.standAt.x - posRef.current.x, wp.standAt.z - posRef.current.z);
    if (dist < 1.25) {
      yawRef.current = Math.atan2(wp.lookAt.x - posRef.current.x, wp.lookAt.z - posRef.current.z);
      pathRef.current = [];
      setPendingZone(null);
      setWalkTarget(null);
      onOpenZone(zoneId);
      return;
    }
    const route = computeWalkPath(posRef.current, wp.standAt);
    pathRef.current = route;
    progressAnchorRef.current = { x: posRef.current.x, z: posRef.current.z, time: performance.now() };
    setPendingZone(zoneId);
    setWalkTarget(route[route.length - 1] ?? wp.standAt);
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.08);
    const maxSpeed = 6.6;
    let moved = false;

    if (!activeZoneRef.current) {
      let inputX = analogRef.current.x;
      let inputZ = analogRef.current.z;
      const keys = keysRef.current;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inputZ -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inputZ += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inputX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inputX += 1;

      if (Math.abs(inputX) > 0.03 || Math.abs(inputZ) > 0.03) {
        if (activeSeatRef.current) {
          standUpCleanly();
        }
        pendingSeatRef.current = null;
        if (pathRef.current.length > 0) {
          pathRef.current = [];
          setPendingZone(null);
          setWalkTarget(null);
        }

        const rawMag = Math.hypot(inputX, inputZ) || 1;
        const speedScale = Math.min(1, rawMag);
        const nx = inputX / rawMag;
        const nz = inputZ / rawMag;
        const sinA = Math.sin(azimuthRef.current);
        const cosA = Math.cos(azimuthRef.current);
        const worldDx = nx * cosA + nz * sinA;
        const worldDz = -nx * sinA + nz * cosA;

        const targetX = posRef.current.x + worldDx * maxSpeed * speedScale * dt;
        const targetZ = posRef.current.z + worldDz * maxSpeed * speedScale * dt;
        const next = clampAvatarPosition(targetX, targetZ, posRef.current.x, posRef.current.z);
        const stepDist = Math.hypot(next.x - posRef.current.x, next.z - posRef.current.z);
        posRef.current = next;

        const targetYaw = Math.atan2(worldDx, worldDz);
        const diff = Math.atan2(
          Math.sin(targetYaw - yawRef.current),
          Math.cos(targetYaw - yawRef.current),
        );
        yawRef.current += diff * Math.min(1, dt * 15);
        moved = stepDist > 0.0015;
      } else if (pathRef.current.length > 0) {
        const nextWp = pathRef.current[0];
        const dx = nextWp.x - posRef.current.x;
        const dz = nextWp.z - posRef.current.z;
        const dist = Math.hypot(dx, dz);

        if (dist <= 0.18) {
          posRef.current = nextWp;
          pathRef.current.shift();
          progressAnchorRef.current = { x: posRef.current.x, z: posRef.current.z, time: performance.now() };
          if (pathRef.current.length === 0) {
            setWalkTarget(null);
            if (pendingSeatRef.current) {
              sitDownNow(pendingSeatRef.current);
            } else {
              const pending = pendingZoneRef.current;
              if (pending) {
                const look = ZONE_WAYPOINTS[pending].lookAt;
                yawRef.current = Math.atan2(look.x - posRef.current.x, look.z - posRef.current.z);
                setPendingZone(null);
                onOpenZone(pending);
              }
            }
          }
        } else {
          const step = Math.min(dist, maxSpeed * dt);
          const candidateX = posRef.current.x + (dx / dist) * step;
          const candidateZ = posRef.current.z + (dz / dist) * step;
          const next = clampAvatarPosition(
            candidateX,
            candidateZ,
            posRef.current.x,
            posRef.current.z,
          );
          posRef.current = next;

          const targetYaw = Math.atan2(dx, dz);
          const diff = Math.atan2(
            Math.sin(targetYaw - yawRef.current),
            Math.cos(targetYaw - yawRef.current),
          );
          yawRef.current += diff * Math.min(1, dt * 14);
          moved = true;

          // Secondary stuck-recovery watchdog: replan A* or complete cleanly if blocked > 450ms
          const nowMs = performance.now();
          if (nowMs - progressAnchorRef.current.time > 450) {
            const traveled = Math.hypot(
              posRef.current.x - progressAnchorRef.current.x,
              posRef.current.z - progressAnchorRef.current.z,
            );
            progressAnchorRef.current = { x: posRef.current.x, z: posRef.current.z, time: nowMs };
            if (traveled < 0.06) {
              const finalGoal = pathRef.current[pathRef.current.length - 1];
              const rem = Math.hypot(finalGoal.x - posRef.current.x, finalGoal.z - posRef.current.z);
              if (rem < 1.1) {
                pathRef.current = [];
                setWalkTarget(null);
                const pending = pendingZoneRef.current;
                if (pending) {
                  setPendingZone(null);
                  onOpenZone(pending);
                }
              } else {
                pathRef.current = computeWalkPath(posRef.current, finalGoal);
              }
            }
          }
        }
      }
    }

    setWalkingSafe(moved);

    if (playerGroupRef.current) {
      const targetY = activeSeatRef.current ? activeSeatRef.current.seatY : 0;
      playerGroupRef.current.position.set(posRef.current.x, targetY, posRef.current.z);
      playerGroupRef.current.rotation.y = yawRef.current;
    }

    // Smooth camera inertia damping & framing
    azimuthRef.current = THREE.MathUtils.lerp(
      azimuthRef.current,
      targetAzimuthRef.current,
      Math.min(1, dt * 9),
    );
    polarRef.current = THREE.MathUtils.lerp(
      polarRef.current,
      targetPolarRef.current,
      Math.min(1, dt * 9),
    );
    distanceRef.current = THREE.MathUtils.lerp(
      distanceRef.current,
      activeZoneRef.current ? 9.2 : targetDistanceRef.current,
      Math.min(1, dt * 6),
    );

    const desiredLook = activeZoneRef.current
      ? new THREE.Vector3(
          ZONE_WAYPOINTS[activeZoneRef.current].lookAt.x,
          1.35,
          ZONE_WAYPOINTS[activeZoneRef.current].lookAt.z,
        )
      : new THREE.Vector3(posRef.current.x, 1.25, posRef.current.z - 0.35);

    currentLookRef.current.lerp(desiredLook, Math.min(1, dt * 6));

    const camX =
      currentLookRef.current.x +
      Math.sin(azimuthRef.current) * Math.sin(polarRef.current) * distanceRef.current;
    const camY = Math.max(
      2.6,
      currentLookRef.current.y + Math.cos(polarRef.current) * distanceRef.current,
    );
    const camZ =
      currentLookRef.current.z +
      Math.cos(azimuthRef.current) * Math.sin(polarRef.current) * distanceRef.current;

    camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 7));
    camera.lookAt(currentLookRef.current);

    const now = state.clock.getElapsedTime();
    if (now - lastCheckTimeRef.current > 0.14) {
      lastCheckTimeRef.current = now;
      let nearest: ZoneId | null = null;
      let bestDist = 2.35;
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
      const nextIndoor = posRef.current.z <= DOOR_Z - 0.1;
      if (nextIndoor !== lastIndoorRef.current) {
        lastIndoorRef.current = nextIndoor;
        setIsIndoor(nextIndoor);
      }

      // Detect nearest sit-able chair/sofa & Anul Copy Centre booth for 1-tap HUD buttons!
      const nearestSeat = activeSeatRef.current ? null : findNearestSeat(posRef.current, 2.35);
      const nextSeatId = nearestSeat ? nearestSeat.id : null;
      if (nextSeatId !== lastNearbySeatIdRef.current) {
        lastNearbySeatIdRef.current = nextSeatId;
        onNearbySeatChange(nearestSeat);
      }

      const distAnul = Math.hypot(
        posRef.current.x - ANUL_BOOTH_POS.x,
        posRef.current.z - ANUL_BOOTH_POS.z,
      );
      const nextNearAnul = distAnul < 2.25;
      if (nextNearAnul !== lastNearAnulRef.current) {
        lastNearAnulRef.current = nextNearAnul;
        onNearAnulChange(nextNearAnul);
      }

      const nearestComp = findNearestCompanion(posRef.current, 2.45);
      const nextCompId = nearestComp ? nearestComp.id : null;
      if (nextCompId !== lastNearbyCompanionIdRef.current) {
        lastNearbyCompanionIdRef.current = nextCompId;
        onNearbyCompanionChange(nearestComp);
      }
    }
  });

  const isRoofCutaway =
    forceOpenRoof ||
    isIndoor ||
    (activeZone !== null && ZONE_WAYPOINTS[activeZone].area === 'indoor');

  return (
    <>
      <StudioEnvironment
        lang={lang}
        solar={solar}
        isRoofCutaway={isRoofCutaway}
        activeZone={activeZone}
        nearbyZone={nearbyZone}
        playerPosRef={posRef}
        companionSignal={companionSignal}
        canTriggerClick={canTriggerClick}
        onSelectZone={handleStationSelect}
        onHoverZone={onHoverZoneChange}
        onGroundClick={handleGroundClick}
        onSitAt={handleSitAt}
        onOpenAnulCopy={onOpenAnulCopy}
        onServeCoffee={onServeCoffee}
        onActionToast={onActionToast}
      />

      {walkTarget && <WalkTargetMarker target={walkTarget} />}

      {/* Bespoke High-Craft 3D Hero Visitor Character */}
      <group ref={playerGroupRef} position={[posRef.current.x, 0, posRef.current.z]}>
        <StudioCharacter
          variant="visitor"
          walking={isWalking}
          sitting={isSitting}
          holdingCoffee={holdingCoffee}
          happyPulse={playerHappyPulse}
        />
      </group>
    </>
  );
}

export function WorldCanvas({
  lang,
  solar,
  forceOpenRoof,
  activeZone,
  fastTravelRequest,
  sitSeatRequest,
  companionSignal,
  holdingCoffee,
  playerHappyPulse,
  cameraCommand,
  standUpNonce,
  analogRef,
  onOpenZone,
  onOpenAnulCopy,
  onServeCoffee,
  onNearbyZoneChange,
  onNearbySeatChange,
  onNearbyCompanionChange,
  onNearAnulChange,
  onHoverZoneChange,
  onWalkingToZoneChange,
  onLocationChange,
  onSittingChange,
  onActionToast,
  onFirstInteraction,
  onSceneReady,
}: WorldCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 42, position: [2.4, 8.0, 13.6], near: 0.1, far: 170 }}
      onCreated={() => {
        if (onSceneReady) onSceneReady();
      }}
      className="w-full h-full touch-none select-none"
    >
      <color attach="background" args={[solar.fogColor]} />
      <fog attach="fog" args={[solar.fogColor, 26, 68]} />

      <ProceduralEnvMap solar={solar} />
      <SkyDome solar={solar} />

      <hemisphereLight args={[solar.hemiSky, solar.hemiGround, solar.hemiIntensity]} />
      <directionalLight
        position={solar.sunPosition}
        intensity={solar.sunIntensity}
        color={solar.sunColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
        shadow-camera-near={1}
        shadow-camera-far={68}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />

      <WorldController
        lang={lang}
        solar={solar}
        forceOpenRoof={forceOpenRoof}
        activeZone={activeZone}
        fastTravelRequest={fastTravelRequest}
        sitSeatRequest={sitSeatRequest}
        companionSignal={companionSignal}
        holdingCoffee={holdingCoffee}
        playerHappyPulse={playerHappyPulse}
        cameraCommand={cameraCommand}
        standUpNonce={standUpNonce}
        analogRef={analogRef}
        onOpenZone={onOpenZone}
        onOpenAnulCopy={onOpenAnulCopy}
        onServeCoffee={onServeCoffee}
        onNearbyZoneChange={onNearbyZoneChange}
        onNearbySeatChange={onNearbySeatChange}
        onNearbyCompanionChange={onNearbyCompanionChange}
        onNearAnulChange={onNearAnulChange}
        onHoverZoneChange={onHoverZoneChange}
        onWalkingToZoneChange={onWalkingToZoneChange}
        onLocationChange={onLocationChange}
        onSittingChange={onSittingChange}
        onActionToast={onActionToast}
        onFirstInteraction={onFirstInteraction}
      />
    </Canvas>
  );
}
