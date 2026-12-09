import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { ZoneId } from '../data/portfolioData';
import { useProceduralTexture } from './pbrTextures';

interface RoundedBoxProps {
  args: [number, number, number];
  radius?: number;
  smoothness?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  children?: ReactNode;
}

export function RoundedBox({
  args,
  radius = 0.06,
  smoothness = 2,
  position,
  rotation,
  castShadow = false,
  receiveShadow = false,
  children,
}: RoundedBoxProps) {
  const [w, h, d] = args;
  const safeRadius = Math.min(radius, w * 0.45, h * 0.45, d * 0.45);
  const geometry = useMemo(
    () => new RoundedBoxGeometry(w, h, d, smoothness, safeRadius),
    [w, h, d, smoothness, safeRadius],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      geometry={geometry}
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      {children}
    </mesh>
  );
}

export function NpcSpeechBillboard({
  text,
  accent = '#FFE66D',
  position = [0, 1.78, 0],
}: {
  text: string;
  accent?: string;
  position?: [number, number, number];
}) {
  const spriteRef = useRef<THREE.Sprite>(null);
  const tex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // Drop shadow pill
      const rx = 20;
      const ry = 18;
      const bw = w - 40;
      const bh = h - 58;
      const rad = 32;

      const drawRoundRect = (x: number, y: number, width: number, height: number, r: number) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + width - r, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + r);
        ctx.lineTo(x + width, y + height - r);
        ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
        ctx.lineTo(x + r, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      };

      // Offset neo-brutalist shadow
      ctx.fillStyle = '#18181b';
      drawRoundRect(rx + 6, ry + 6, bw, bh, rad);
      ctx.fill();

      // Main pill background
      ctx.fillStyle = '#FFFDF7';
      drawRoundRect(rx, ry, bw, bh, rad);
      ctx.fill();

      // Accent top bar inside pill
      ctx.save();
      drawRoundRect(rx, ry, bw, bh, rad);
      ctx.clip();
      ctx.fillStyle = accent;
      ctx.fillRect(rx, ry, bw, 18);
      ctx.restore();

      // Crisp black border
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 7;
      drawRoundRect(rx, ry, bw, bh, rad);
      ctx.stroke();

      // Speech pointer triangle
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.moveTo(w / 2 - 20, ry + bh - 3);
      ctx.lineTo(w / 2 + 20, ry + bh - 3);
      ctx.lineTo(w / 2, ry + bh + 28);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 18, ry + bh);
      ctx.lineTo(w / 2, ry + bh + 28);
      ctx.lineTo(w / 2 + 18, ry + bh);
      ctx.stroke();

      // Crisp text
      ctx.fillStyle = '#18181b';
      ctx.font = '900 38px Nunito, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, w / 2, ry + bh * 0.56);
    },
    [text, accent],
    512,
    184,
  );

  useFrame(({ clock }) => {
    if (spriteRef.current) {
      spriteRef.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 2.6) * 0.045;
    }
  });

  return (
    <sprite ref={spriteRef} position={position} scale={[1.62, 0.58, 1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} />
    </sprite>
  );
}

interface InteractiveZoneProps {
  zoneId: ZoneId;
  active: boolean;
  nearby: boolean;
  onSelect: (zoneId: ZoneId) => void;
  onHoverChange?: (zoneId: ZoneId | null) => void;
  indicatorPos: [number, number, number];
  children: ReactNode;
}

export function InteractiveZone({
  zoneId,
  active,
  nearby,
  onSelect,
  onHoverChange,
  indicatorPos,
  children,
}: InteractiveZoneProps) {
  const [hovered, setHovered] = useState(false);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const badgeRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'pointer';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
    return undefined;
  }, [hovered]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringOuterRef.current) {
      const pulse = hovered || active || nearby ? 1 + Math.sin(t * 4.2) * 0.09 : 1;
      ringOuterRef.current.scale.set(pulse, pulse, 1);
      ringOuterRef.current.rotation.z = t * 0.5;
    }
    if (badgeRef.current) {
      badgeRef.current.position.y = indicatorPos[1] + Math.sin(t * 2.6) * 0.08;
      badgeRef.current.rotation.y = t * 1.5;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(zoneId);
  };

  const highlightColor = active ? '#FF6B6B' : hovered || nearby ? '#FFE66D' : '#4ECDC4';

  return (
    <group
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(zoneId);
      }}
      onPointerOut={() => {
        setHovered(false);
        onHoverChange?.(null);
      }}
    >
      {children}

      {/* Layered Floor Beacon */}
      <mesh
        position={[indicatorPos[0], 0.032, indicatorPos[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.34, 24]} />
        <meshBasicMaterial
          color={highlightColor}
          transparent
          opacity={hovered || active || nearby ? 0.25 : 0.1}
          depthWrite={false}
        />
      </mesh>
      <mesh
        ref={ringOuterRef}
        position={[indicatorPos[0], 0.036, indicatorPos[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.42, 0.55, 28]} />
        <meshBasicMaterial
          color={highlightColor}
          transparent
          opacity={hovered || active || nearby ? 0.92 : 0.45}
          depthWrite={false}
        />
      </mesh>

      {/* Floating Cozy Marker Gem */}
      <mesh ref={badgeRef} position={indicatorPos} castShadow>
        <octahedronGeometry args={[0.145, 0]} />
        <meshStandardMaterial
          color={highlightColor}
          emissive={highlightColor}
          emissiveIntensity={hovered || active || nearby ? 0.5 : 0.22}
          roughness={0.3}
          metalness={0.1}
        />
      </mesh>
    </group>
  );
}

export function SteamWisps({ position }: { position: [number, number, number] }) {
  const g1 = useRef<THREE.Mesh>(null);
  const g2 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (g1.current) {
      const p1 = (t * 0.45) % 1;
      g1.current.position.y = p1 * 0.36;
      g1.current.position.x = Math.sin(t * 2.2) * 0.03;
      const s = 0.7 + p1 * 0.6;
      g1.current.scale.setScalar(s);
    }
    if (g2.current) {
      const p2 = ((t * 0.45) + 0.5) % 1;
      g2.current.position.y = p2 * 0.36;
      g2.current.position.x = Math.cos(t * 2.0) * 0.03;
      const s = 0.7 + p2 * 0.6;
      g2.current.scale.setScalar(s);
    }
  });

  return (
    <group position={position}>
      <mesh ref={g1}>
        <sphereGeometry args={[0.038, 10, 10]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <mesh ref={g2}>
        <sphereGeometry args={[0.032, 10, 10]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.32} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function PottedPlant({
  position,
  scale = 1,
  potColor = '#d97757',
}: {
  position: [number, number, number];
  scale?: number;
  potColor?: string;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Ceramic Tapered Pot */}
      <mesh position={[0, 0.19, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.16, 0.38, 16]} />
        <meshStandardMaterial color={potColor} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.23, 0.06, 16]} />
        <meshStandardMaterial color={potColor} roughness={0.55} />
      </mesh>
      {/* Soil */}
      <mesh position={[0, 0.37, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.03, 14]} />
        <meshStandardMaterial color="#4a3728" roughness={0.95} />
      </mesh>
      {/* Foliage Cluster */}
      {(
        [
          [0, 0.62, 0, 0.22, '#4ea352'],
          [-0.14, 0.54, 0.1, 0.16, '#62b85f'],
          [0.14, 0.56, -0.08, 0.17, '#3f8f47'],
          [0.06, 0.52, 0.15, 0.15, '#72c76b'],
          [-0.1, 0.58, -0.13, 0.15, '#52a854'],
        ] as const
      ).map(([lx, ly, lz, r, col], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <dodecahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color={col} roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
}
