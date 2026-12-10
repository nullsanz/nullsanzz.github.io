import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ZoneId } from '../data/portfolioData';
import type { PbrTextureSet } from './pbrTextures';
import { useProceduralTexture } from './pbrTextures';
import type { SolarState } from './timeOfDay';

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

export function ProceduralEnvMap({ solar }: { solar: SolarState }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    return () => {
      scene.environment = null;
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  useEffect(() => {
    scene.environmentIntensity = solar.envIntensity;
  }, [scene, solar.envIntensity]);

  return null;
}

const STAR_SEEDS = Array.from({ length: 56 }, (_, i) => {
  const a = (i * 2.399963) % (Math.PI * 2);
  const elev = 0.22 + ((i * 19) % 100) / 150;
  const r = 98;
  return [
    Math.cos(a) * Math.cos(elev) * r,
    Math.sin(elev) * r + 8,
    Math.sin(a) * Math.cos(elev) * r,
    0.26 + (i % 3) * 0.14,
  ] as const;
});

export function SkyDome({ solar }: { solar: SolarState }) {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(solar.skyTop) },
        uHorizon: { value: new THREE.Color(solar.skyHorizon) },
        uBottom: { value: new THREE.Color(solar.skyBottom) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        uniform vec3 uBottom;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = h >= 0.0
            ? mix(uHorizon, uTop, pow(clamp(h, 0.0, 1.0), 0.62))
            : mix(uHorizon, uBottom, clamp(-h * 3.0, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    material.uniforms.uTop.value.set(solar.skyTop);
    material.uniforms.uHorizon.value.set(solar.skyHorizon);
    material.uniforms.uBottom.value.set(solar.skyBottom);
  }, [material, solar.skyTop, solar.skyHorizon, solar.skyBottom]);

  useEffect(() => () => material.dispose(), [material]);

  return (
    <group>
      <mesh material={material} position={[0, 0, 0]} frustumCulled={false}>
        <sphereGeometry args={[118, 24, 16]} />
      </mesh>

      {/* Moving Real-Time Sun Disc (East -> Overhead -> West) */}
      {solar.showSun && (
        <group position={solar.celestialPos}>
          <mesh>
            <sphereGeometry args={[3.8, 20, 20]} />
            <meshBasicMaterial color={solar.phase === 'senja' || solar.phase === 'fajar' ? '#fb923c' : '#fef08a'} />
          </mesh>
          <mesh>
            <sphereGeometry args={[6.4, 20, 20]} />
            <meshBasicMaterial
              color={solar.phase === 'senja' ? '#fda4af' : '#fde68a'}
              transparent
              opacity={0.28}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Glowing Night Moon */}
      {solar.showMoon && (
        <group position={solar.celestialPos}>
          <mesh>
            <sphereGeometry args={[3.1, 20, 20]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          <mesh>
            <sphereGeometry args={[5.4, 20, 20]} />
            <meshBasicMaterial color="#93c5fd" transparent opacity={0.22} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Starfield at Night / Dawn / Sunset */}
      {solar.showStars &&
        STAR_SEEDS.map(([sx, sy, sz, sr], idx) => (
          <mesh key={idx} position={[sx, sy, sz]}>
            <sphereGeometry args={[sr, 6, 6]} />
            <meshBasicMaterial
              color={idx % 3 === 0 ? '#fef9c3' : '#e0f2fe'}
              transparent
              opacity={solar.isNight ? 0.92 : 0.4}
            />
          </mesh>
        ))}
    </group>
  );
}

export function NpcSpeechBillboard({
  text,
  accent = '#FFE66D',
  position = [0, 1.96, 0],
}: {
  text: string;
  accent?: string;
  position?: [number, number, number];
}) {
  const spriteRef = useRef<THREE.Sprite>(null);
  const tex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);

      const drawRoundRect = (x: number, y: number, width: number, height: number, r: number) => {
        const cr = Math.min(r, width / 2, height / 2);
        ctx.beginPath();
        ctx.moveTo(x + cr, y);
        ctx.lineTo(x + width - cr, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + cr);
        ctx.lineTo(x + width, y + height - cr);
        ctx.quadraticCurveTo(x + width, y + height, x + width - cr, y + height);
        ctx.lineTo(x + cr, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - cr);
        ctx.lineTo(x, y + cr);
        ctx.quadraticCurveTo(x, y, x + cr, y);
        ctx.closePath();
      };

      // Responsive text measurement + auto-scaling & balanced 2-line wrap if very long
      const maxBubbleWidth = w - 36;
      const padX = 48;
      const maxTextWidth = maxBubbleWidth - padX * 2;
      let fontSize = 36;
      ctx.font = `800 ${fontSize}px Nunito, system-ui, sans-serif`;
      let lines: string[] = [text];
      let measuredMax = ctx.measureText(text).width;

      if (measuredMax > maxTextWidth) {
        // Try fitting on 1 line down to 28px first
        const scaled = Math.floor((fontSize * maxTextWidth) / measuredMax);
        if (scaled >= 28) {
          fontSize = scaled;
          ctx.font = `800 ${fontSize}px Nunito, system-ui, sans-serif`;
          measuredMax = ctx.measureText(text).width;
        } else {
          // Balanced 2-line wrap at the nearest space to the middle
          fontSize = 30;
          ctx.font = `800 ${fontSize}px Nunito, system-ui, sans-serif`;
          const words = text.split(' ');
          if (words.length > 1) {
            let bestSplit = 1;
            let bestDiff = Infinity;
            for (let i = 1; i < words.length; i++) {
              const l1 = words.slice(0, i).join(' ');
              const l2 = words.slice(i).join(' ');
              const diff = Math.abs(l1.length - l2.length);
              if (diff < bestDiff) {
                bestDiff = diff;
                bestSplit = i;
              }
            }
            lines = [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
            measuredMax = Math.max(
              ctx.measureText(lines[0]).width,
              ctx.measureText(lines[1]).width,
            );
            if (measuredMax > maxTextWidth) {
              fontSize = Math.max(22, Math.floor((fontSize * maxTextWidth) / measuredMax));
              ctx.font = `800 ${fontSize}px Nunito, system-ui, sans-serif`;
              measuredMax = Math.max(
                ctx.measureText(lines[0]).width,
                ctx.measureText(lines[1]).width,
              );
            }
          } else {
            fontSize = Math.max(22, scaled);
            ctx.font = `800 ${fontSize}px Nunito, system-ui, sans-serif`;
            measuredMax = ctx.measureText(text).width;
          }
        }
      }

      // Dynamic pill width snugly framing measured text with generous breathing room
      const bw = Math.max(270, Math.min(maxBubbleWidth, Math.ceil(measuredMax + padX * 2)));
      const rx = Math.round((w - bw) / 2);
      const ry = 16;
      const bh = h - 56;
      const rad = 34;

      // Soft spatial frosted bubble
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      drawRoundRect(rx, ry, bw, bh, rad);
      ctx.fill();
      ctx.restore();

      // Delicate bottom pointer tail
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.beginPath();
      ctx.moveTo(w / 2 - 16, ry + bh - 2);
      ctx.lineTo(w / 2 + 16, ry + bh - 2);
      ctx.lineTo(w / 2, ry + bh + 22);
      ctx.closePath();
      ctx.fill();

      // Subtle hairline specular rim
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
      ctx.lineWidth = 3;
      drawRoundRect(rx, ry, bw, bh, rad);
      ctx.stroke();

      // Slim colored accent pill indicator on top-center
      const accentW = Math.min(88, Math.max(48, bw * 0.22));
      ctx.fillStyle = accent;
      drawRoundRect(w / 2 - accentW / 2, ry + 11, accentW, 7, 4);
      ctx.fill();

      // Crisp centered text strictly inside bubble bounds
      ctx.fillStyle = '#0f172a';
      ctx.font = `800 ${fontSize}px Nunito, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (lines.length === 1) {
        ctx.fillText(lines[0], w / 2, ry + bh * 0.58, maxTextWidth);
      } else {
        const lineGap = fontSize * 1.12;
        const midY = ry + bh * 0.58;
        ctx.fillText(lines[0], w / 2, midY - lineGap * 0.5, maxTextWidth);
        ctx.fillText(lines[1], w / 2, midY + lineGap * 0.5, maxTextWidth);
      }
    },
    [text, accent],
    768,
    192,
  );

  useFrame(({ clock }) => {
    if (spriteRef.current) {
      spriteRef.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 2.6) * 0.045;
    }
  });

  return (
    <sprite ref={spriteRef} position={position} scale={[2.24, 0.56, 1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} />
    </sprite>
  );
}

interface InteractiveZoneProps {
  zoneId: ZoneId;
  active: boolean;
  nearby: boolean;
  onSelect: (zoneId: ZoneId) => void;
  canTriggerClick?: (deltaPx: number) => boolean;
  onHoverChange?: (zoneId: ZoneId | null) => void;
  indicatorPos: [number, number, number];
  children: ReactNode;
}

export function InteractiveZone({
  zoneId,
  active,
  nearby,
  onSelect,
  canTriggerClick,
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
    if (e.delta > 5) return;
    if (canTriggerClick && !canTriggerClick(e.delta)) return;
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

      <mesh
        position={[indicatorPos[0], 0.034, indicatorPos[2]]}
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
        position={[indicatorPos[0], 0.038, indicatorPos[2]]}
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

      <mesh ref={badgeRef} position={indicatorPos} castShadow>
        <octahedronGeometry args={[0.145, 0]} />
        <meshStandardMaterial
          color={highlightColor}
          emissive={highlightColor}
          emissiveIntensity={hovered || active || nearby ? 0.5 : 0.22}
          roughness={0.3}
          metalness={0.15}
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
      g1.current.scale.setScalar(0.7 + p1 * 0.6);
    }
    if (g2.current) {
      const p2 = (t * 0.45 + 0.5) % 1;
      g2.current.position.y = p2 * 0.36;
      g2.current.position.x = Math.cos(t * 2.0) * 0.03;
      g2.current.scale.setScalar(0.7 + p2 * 0.6);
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
  clayTex,
  foliageTex,
}: {
  position: [number, number, number];
  scale?: number;
  potColor?: string;
  clayTex?: PbrTextureSet;
  foliageTex?: PbrTextureSet;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.19, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.16, 0.38, 16]} />
        <meshStandardMaterial
          color={potColor}
          map={clayTex?.map}
          bumpMap={clayTex?.bumpMap}
          bumpScale={0.015}
          roughnessMap={clayTex?.roughnessMap}
          roughness={0.72}
        />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.23, 0.06, 16]} />
        <meshStandardMaterial
          color={potColor}
          map={clayTex?.map}
          bumpMap={clayTex?.bumpMap}
          bumpScale={0.012}
          roughness={0.68}
        />
      </mesh>
      <mesh position={[0, 0.37, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.03, 14]} />
        <meshStandardMaterial color="#4a3728" roughness={0.95} />
      </mesh>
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
          <meshStandardMaterial
            color={col}
            map={foliageTex?.map}
            bumpMap={foliageTex?.bumpMap}
            bumpScale={0.02}
            roughness={0.82}
          />
        </mesh>
      ))}
    </group>
  );
}
