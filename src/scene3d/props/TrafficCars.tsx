import { useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec2 } from '../navigation';
import type { StudioPbrLibrary } from '../pbrTextures';
import { RoundedBox } from '../StudioPrimitives';

interface VehicleSpec {
  id: string;
  laneZ: number;
  dir: -1 | 1; // -1 moves right->left (-X), +1 moves left->right (+X)
  startX: number;
  baseSpeed: number;
  bodyColor: string;
  cabinColor: string;
  variant: 'hatchback' | 'van';
}

const VEHICLES: VehicleSpec[] = [
  {
    id: 'red-hatch',
    laneZ: 7.25,
    dir: -1,
    startX: 8,
    baseSpeed: 3.7,
    bodyColor: '#ef6c6c',
    cabinColor: '#fca5a5',
    variant: 'hatchback',
  },
  {
    id: 'mint-compact',
    laneZ: 7.25,
    dir: -1,
    startX: -74,
    baseSpeed: 3.7,
    bodyColor: '#4ECDC4',
    cabinColor: '#a7f3d0',
    variant: 'hatchback',
  },
  {
    id: 'blue-van',
    laneZ: 9.65,
    dir: 1,
    startX: -14,
    baseSpeed: 3.3,
    bodyColor: '#60a5fa',
    cabinColor: '#bfdbfe',
    variant: 'van',
  },
  {
    id: 'gold-hatch',
    laneZ: 9.65,
    dir: 1,
    startX: 68,
    baseSpeed: 3.3,
    bodyColor: '#eab308',
    cabinColor: '#fef08a',
    variant: 'hatchback',
  },
];

// Beyond fog far plane (76m) so vehicles emerge/vanish smoothly in fog — never popping in view
const ROAD_LIMIT_X = 82;
const WHEEL_RADIUS = 0.24;
const MIN_FOLLOW_STOP = 4.9;
const MIN_FOLLOW_SLOW = 8.4;

function AnimatedVehicle({
  spec,
  pbr,
  nightMode,
  playerPosRef,
  lanePositionsRef,
  index,
}: {
  spec: VehicleSpec;
  pbr: StudioPbrLibrary;
  nightMode: boolean;
  playerPosRef: MutableRefObject<Vec2>;
  lanePositionsRef: MutableRefObject<number[]>;
  index: number;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<Array<THREE.Group | null>>([]);
  const brakeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const xRef = useRef(spec.startX);
  const currentSpeedRef = useRef(spec.baseSpeed);
  const wheelAngleRef = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.08);
    const p = playerPosRef.current;

    // Polite yield before zebra cross only when visitor steps right up to the street curb
    const visitorAtCrosswalk = p.z > 5.65 && Math.abs(p.x) < 2.1;
    const approachingCrosswalk =
      spec.dir === -1 && visitorAtCrosswalk && xRef.current > 1.8 && xRef.current < 5.8;

    // Same-lane anti-collision following distance check so cars NEVER clip through each other
    let nearestAheadGap = Infinity;
    for (let j = 0; j < VEHICLES.length; j++) {
      if (j === index) continue;
      const other = VEHICLES[j];
      if (other.dir !== spec.dir || Math.abs(other.laneZ - spec.laneZ) > 0.5) continue;
      const otherX = lanePositionsRef.current[j];
      const forwardDelta = spec.dir === -1 ? xRef.current - otherX : otherX - xRef.current;
      if (forwardDelta > 0 && forwardDelta < nearestAheadGap) {
        nearestAheadGap = forwardDelta;
      }
    }

    let targetSpeed = approachingCrosswalk ? 0 : spec.baseSpeed;
    let brakingForCar = false;
    if (nearestAheadGap < MIN_FOLLOW_STOP) {
      targetSpeed = 0;
      brakingForCar = true;
    } else if (nearestAheadGap < MIN_FOLLOW_SLOW) {
      const ratio = (nearestAheadGap - MIN_FOLLOW_STOP) / (MIN_FOLLOW_SLOW - MIN_FOLLOW_STOP);
      targetSpeed = Math.min(targetSpeed, spec.baseSpeed * ratio);
      brakingForCar = true;
    }

    currentSpeedRef.current = THREE.MathUtils.lerp(
      currentSpeedRef.current,
      targetSpeed,
      Math.min(1, dt * 5.2),
    );

    const step = currentSpeedRef.current * dt;
    xRef.current += spec.dir * step;
    if (spec.dir === -1 && xRef.current < -ROAD_LIMIT_X) {
      // Only wrap back once spawn slot at +ROAD_LIMIT_X is safely clear
      const spawnBlocked = VEHICLES.some(
        (other, j) =>
          j !== index &&
          other.dir === spec.dir &&
          Math.abs(lanePositionsRef.current[j] - ROAD_LIMIT_X) < 12,
      );
      if (!spawnBlocked) xRef.current = ROAD_LIMIT_X;
    } else if (spec.dir === 1 && xRef.current > ROAD_LIMIT_X) {
      const spawnBlocked = VEHICLES.some(
        (other, j) =>
          j !== index &&
          other.dir === spec.dir &&
          Math.abs(lanePositionsRef.current[j] - -ROAD_LIMIT_X) < 12,
      );
      if (!spawnBlocked) xRef.current = -ROAD_LIMIT_X;
    }
    lanePositionsRef.current[index] = xRef.current;

    // Rotate wheels accurately from linear distance (front of vehicle faces local -X)
    wheelAngleRef.current += step / WHEEL_RADIUS;
    for (const wg of wheelRefs.current) {
      if (wg) wg.rotation.z = wheelAngleRef.current;
    }

    if (rootRef.current) {
      rootRef.current.position.x = xRef.current;
    }
    if (bodyRef.current) {
      const bob =
        currentSpeedRef.current > 0.3
          ? Math.sin(clock.getElapsedTime() * 11 + index * 2.1) * 0.008
          : 0;
      bodyRef.current.position.y = bob;
    }
    if (brakeMatRef.current) {
      brakeMatRef.current.emissiveIntensity =
        approachingCrosswalk || brakingForCar ? 2.2 : nightMode ? 1.15 : 0.35;
    }
  });

  const isVan = spec.variant === 'van';
  const length = isVan ? 2.86 : 2.62;
  const cabinW = isVan ? 2.15 : 1.48;
  const cabinH = isVan ? 0.62 : 0.46;
  const cabinX = isVan ? 0.06 : 0.14;
  const cabinY = isVan ? 0.98 : 0.92;

  return (
    <group
      ref={rootRef}
      position={[spec.startX, 0, spec.laneZ]}
      rotation={[0, spec.dir === -1 ? 0 : Math.PI, 0]}
    >
      {/* Contact Shadow under Vehicle */}
      <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length + 0.35, 1.62]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      <group ref={bodyRef}>
        {/* Lower Bumper Skirt */}
        <RoundedBox args={[length + 0.08, 0.22, 1.38]} radius={0.055} position={[0, 0.29, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#273142" roughness={0.65} />
        </RoundedBox>

        {/* Main Metallic Clearcoat Chassis */}
        <RoundedBox args={[length, 0.46, 1.36]} radius={0.12} position={[0, 0.55, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={spec.bodyColor}
            map={pbr.carMetallic.map}
            roughnessMap={pbr.carMetallic.roughnessMap}
            roughness={0.32}
            metalness={0.22}
            clearcoat={0.78}
            clearcoatRoughness={0.18}
          />
        </RoundedBox>

        {/* Sculpted Cabin Roof */}
        <RoundedBox args={[cabinW, cabinH, 1.18]} radius={0.13} position={[cabinX, cabinY, 0]} castShadow>
          <meshPhysicalMaterial
            color={spec.cabinColor}
            map={pbr.carMetallic.map}
            roughness={0.28}
            metalness={0.15}
            clearcoat={0.72}
          />
        </RoundedBox>

        {/* Glossy Reflective Cabin Windows */}
        <RoundedBox args={[cabinW + 0.05, cabinH * 0.62, 1.11]} radius={0.055} position={[cabinX, cabinY - 0.01, 0]}>
          <meshPhysicalMaterial
            color="#172033"
            roughness={0.08}
            metalness={0.22}
            clearcoat={0.9}
            reflectivity={0.9}
          />
        </RoundedBox>

        {/* Side Mirrors */}
        {([-0.68, 0.68] as const).map((mz) => (
          <RoundedBox key={mz} args={[0.1, 0.08, 0.14]} radius={0.025} position={[cabinX - cabinW * 0.42, 0.78, mz]}>
            <meshStandardMaterial color={spec.bodyColor} roughness={0.35} />
          </RoundedBox>
        ))}

        {/* Front Grille + Glowing Headlights */}
        <RoundedBox args={[0.04, 0.16, 0.54]} radius={0.015} position={[-length / 2 - 0.01, 0.47, 0]}>
          <meshStandardMaterial color="#18181b" roughness={0.5} />
        </RoundedBox>
        {([-0.44, 0.44] as const).map((lz) => (
          <RoundedBox key={lz} args={[0.05, 0.14, 0.22]} radius={0.025} position={[-length / 2, 0.55, lz]}>
            <meshStandardMaterial
              color="#fef9c3"
              emissive="#fde047"
              emissiveIntensity={nightMode ? 1.8 : 0.45}
            />
          </RoundedBox>
        ))}

        {/* Rear Taillights / Brake Lights */}
        {([-0.44, 0.44] as const).map((lz, li) => (
          <RoundedBox key={lz} args={[0.05, 0.13, 0.22]} radius={0.02} position={[length / 2, 0.55, lz]}>
            <meshStandardMaterial
              ref={li === 0 ? brakeMatRef : undefined}
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={nightMode ? 1.15 : 0.35}
            />
          </RoundedBox>
        ))}
      </group>

      {/* 4 Spinning PBR Tire-Tread Wheels + Brushed Alloy Rims */}
      {(
        [
          [-0.84, -0.68],
          [-0.84, 0.68],
          [0.84, -0.68],
          [0.84, 0.68],
        ] as const
      ).map(([wx, wz], wi) => (
        <group
          key={`${wx}-${wz}`}
          ref={(el) => {
            wheelRefs.current[wi] = el;
          }}
          position={[wx, WHEEL_RADIUS, wz]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.16, 20]} />
            <meshStandardMaterial
              map={pbr.tireTread.map}
              bumpMap={pbr.tireTread.bumpMap}
              bumpScale={0.02}
              roughnessMap={pbr.tireTread.roughnessMap}
              roughness={0.86}
            />
          </mesh>
          {/* Metallic Spoked Hubcap */}
          <mesh position={[0, 0, wz > 0 ? 0.082 : -0.082]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.135, 0.135, 0.018, 16]} />
            <meshStandardMaterial
              map={pbr.brushedMetal.map}
              roughnessMap={pbr.brushedMetal.roughnessMap}
              metalness={0.72}
              roughness={0.28}
            />
          </mesh>
          {/* Crossbar spoke so wheel spin is visibly crisp */}
          <mesh position={[0, 0, wz > 0 ? 0.092 : -0.092]}>
            <boxGeometry args={[0.2, 0.032, 0.012]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function TrafficCars({
  pbr,
  nightMode,
  playerPosRef,
}: {
  pbr: StudioPbrLibrary;
  nightMode: boolean;
  playerPosRef: MutableRefObject<Vec2>;
}) {
  const lanePositionsRef = useRef<number[]>(VEHICLES.map((v) => v.startX));

  return (
    <group>
      {VEHICLES.map((spec, idx) => (
        <AnimatedVehicle
          key={spec.id}
          spec={spec}
          pbr={pbr}
          nightMode={nightMode}
          playerPosRef={playerPosRef}
          lanePositionsRef={lanePositionsRef}
          index={idx}
        />
      ))}
    </group>
  );
}
