import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Lang, ZoneId } from '../data/portfolioData';

function createCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function useProceduralTexture(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  deps: readonly unknown[],
  width = 512,
  height = 256,
): THREE.CanvasTexture {
  const tex = useMemo(
    () => createCanvasTexture(width, height, draw),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    deps,
  );
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

interface InteractiveZoneProps {
  zoneId: ZoneId;
  active: boolean;
  nearby: boolean;
  onSelect: (zoneId: ZoneId) => void;
  indicatorPos: [number, number, number];
  children: ReactNode;
}

export function InteractiveZone({
  zoneId,
  active,
  nearby,
  onSelect,
  indicatorPos,
  children,
}: InteractiveZoneProps) {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);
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
    if (ringRef.current) {
      const pulse = hovered || active || nearby ? 1 + Math.sin(t * 4) * 0.08 : 1;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
    if (badgeRef.current) {
      badgeRef.current.position.y = indicatorPos[1] + Math.sin(t * 2.8) * 0.08;
      badgeRef.current.rotation.y = t * 1.4;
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
      }}
      onPointerOut={() => setHovered(false)}
    >
      {children}
      <mesh
        ref={ringRef}
        position={[indicatorPos[0], 0.03, indicatorPos[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.42, 0.56, 28]} />
        <meshBasicMaterial
          color={highlightColor}
          transparent
          opacity={hovered || active || nearby ? 0.9 : 0.45}
        />
      </mesh>
      <mesh ref={badgeRef} position={indicatorPos} castShadow>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial
          color={highlightColor}
          emissive={highlightColor}
          emissiveIntensity={hovered || active || nearby ? 0.55 : 0.25}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

export function SignPostProp({ lang }: { lang: Lang }) {
  const signTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#FFE66D';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 14;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#18181b';
      ctx.font = '900 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NULLSANZ.DEV', w / 2, 82);
      ctx.font = '700 24px sans-serif';
      ctx.fillStyle = '#0f766e';
      ctx.fillText(
        lang === 'id' ? 'KANTOR PORTOFOLIO VIRTUAL' : 'VIRTUAL PORTFOLIO STUDIO',
        w / 2,
        130,
      );
      ctx.fillStyle = '#18181b';
      ctx.font = '800 26px sans-serif';
      ctx.fillText(
        lang === 'id' ? 'KLIK UNTUK PROFIL LUKMAN' : 'CLICK FOR LUKMAN PROFILE',
        w / 2,
        196,
      );
    },
    [lang],
    512,
    256,
  );

  return (
    <group position={[-1.8, 0, 3.6]}>
      {/* Wooden posts */}
      <mesh position={[-0.75, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.08, 1.7, 12]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.85} />
      </mesh>
      <mesh position={[0.75, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.08, 1.7, 12]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.85} />
      </mesh>
      {/* Frame */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <boxGeometry args={[1.95, 1.0, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      {/* Front & Back texture */}
      <mesh position={[0, 1.45, 0.075]}>
        <planeGeometry args={[1.82, 0.88]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
      <mesh position={[0, 1.45, -0.075]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.82, 0.88]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
    </group>
  );
}

export function CoffeeCart({ lang, nightMode }: { lang: Lang; nightMode: boolean }) {
  const menuTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, w, 72);
      ctx.fillStyle = '#FFE66D';
      ctx.font = '900 32px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOCAL BASE COFFEE', w / 2, 46);
      ctx.fillStyle = '#18181b';
      ctx.font = '700 22px sans-serif';
      ctx.fillText(lang === 'id' ? 'HUBUNGI & KOLABORASI' : 'CONTACT & COLLAB', w / 2, 118);
      ctx.fillStyle = '#16a34a';
      ctx.font = '800 22px sans-serif';
      ctx.fillText('WA: +62 857-1853-2060', w / 2, 164);
      ctx.fillStyle = '#2563eb';
      ctx.fillText('lukmanul@anull.cloud', w / 2, 204);
    },
    [lang],
    512,
    240,
  );

  return (
    <group position={[-4.9, 0, 4.35]}>
      {/* Base cart */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.92, 1.1]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.65} />
      </mesh>
      {/* Accent stripe */}
      <mesh position={[0, 0.56, 0.56]}>
        <boxGeometry args={[2.15, 0.2, 0.04]} />
        <meshStandardMaterial color="#e07a5f" roughness={0.5} />
      </mesh>
      {/* Countertop */}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.45, 0.1, 1.24]} />
        <meshStandardMaterial color="#a47148" roughness={0.55} />
      </mesh>
      {/* Menu sign on counter front */}
      <mesh position={[0, 0.55, 0.58]}>
        <planeGeometry args={[1.45, 0.65]} />
        <meshBasicMaterial map={menuTex} />
      </mesh>
      {/* Wheels */}
      {([-0.9, 0.9] as const).map((wx) => (
        <mesh key={wx} position={[wx, 0.16, 0.52]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.1, 16]} />
          <meshStandardMaterial color="#1f2937" roughness={0.7} />
        </mesh>
      ))}
      {/* Espresso machine & cups */}
      <mesh position={[-0.6, 1.26, -0.15]} castShadow>
        <boxGeometry args={[0.48, 0.44, 0.36]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0.45, 1.16, 0.15]} castShadow>
        <cylinderGeometry args={[0.07, 0.055, 0.18, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh position={[0.68, 1.16, -0.08]} castShadow>
        <cylinderGeometry args={[0.07, 0.055, 0.18, 12]} />
        <meshStandardMaterial color="#FFE66D" roughness={0.4} />
      </mesh>
      {/* Canopy poles */}
      {([-1.08, 1.08] as const).map((px) =>
        ([-0.48, 0.48] as const).map((pz) => (
          <mesh key={`${px}-${pz}`} position={[px, 1.65, pz]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 1.35, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        )),
      )}
      {/* Striped Canopy */}
      <mesh position={[0, 2.32, 0]} rotation={[0.06, 0, 0]} castShadow>
        <boxGeometry args={[2.65, 0.14, 1.48]} />
        <meshStandardMaterial color="#d97706" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.38, 0]} rotation={[0.06, 0, 0]}>
        <boxGeometry args={[2.5, 0.05, 1.35]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.6} />
      </mesh>
      {nightMode && <pointLight position={[0, 2.0, 0.5]} color="#fde68a" intensity={1.8} distance={5} />}
    </group>
  );
}

export function ParkCar({
  position = [4.8, 0, 7.6],
  bodyColor = '#60a5fa',
  cabinColor = '#93c5fd',
}: {
  position?: [number, number, number];
  bodyColor?: string;
  cabinColor?: string;
}) {
  return (
    <group position={position} rotation={[0, -0.06, 0]}>
      {/* Chassis */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.58, 1.35]} />
        <meshStandardMaterial color={bodyColor} roughness={0.35} metalness={0.15} />
      </mesh>
      {/* Cabin */}
      <mesh position={[0.1, 0.9, 0]} castShadow>
        <boxGeometry args={[1.45, 0.48, 1.16]} />
        <meshStandardMaterial color={cabinColor} roughness={0.3} />
      </mesh>
      {/* Windows */}
      <mesh position={[0.1, 0.9, 0]}>
        <boxGeometry args={[1.49, 0.34, 1.04]} />
        <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.3} />
      </mesh>
      {/* Headlights */}
      {([-0.42, 0.42] as const).map((lz) => (
        <mesh key={lz} position={[-1.26, 0.48, lz]}>
          <boxGeometry args={[0.04, 0.14, 0.2]} />
          <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.45} />
        </mesh>
      ))}
      {/* Wheels */}
      {([-0.78, 0.78] as const).map((wx) =>
        ([-0.68, 0.68] as const).map((wz) => (
          <mesh key={`${wx}-${wz}`} position={[wx, 0.22, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.14, 16]} />
            <meshStandardMaterial color="#18181b" roughness={0.75} />
          </mesh>
        )),
      )}
    </group>
  );
}

export function DeveloperDeskCluster({ lang, nightMode }: { lang: Lang; nightMode: boolean }) {
  const screenTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#4ECDC4';
      ctx.fillRect(18, 18, w - 36, 46);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 28px sans-serif';
      ctx.fillText('8 FLAGSHIP SYSTEMS', 32, 50);
      ctx.fillStyle = '#FFE66D';
      ctx.font = '700 22px monospace';
      ctx.fillText('> bot-loker-bray   [PM2 ONLINE]', 28, 108);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText('> localbase.my.id  [PRODUCTION]', 28, 146);
      ctx.fillText('> testbrayy-hrd    [12 MODULES]', 28, 184);
      ctx.fillStyle = '#a7f3d0';
      ctx.fillText(lang === 'id' ? 'KLIK UNTUK 8 PROYEK >>' : 'CLICK FOR 8 PROJECTS >>', 28, 228);
    },
    [lang],
    512,
    256,
  );

  const renderMonitor = (x: number, z: number, rotY: number) => (
    <group key={`${x}-${z}`} position={[x, 0.84, z]} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.08, 0]} castShadow>
        <boxGeometry args={[0.12, 0.18, 0.1]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow>
        <boxGeometry args={[0.88, 0.52, 0.05]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.34, 0.03]}>
        <planeGeometry args={[0.8, 0.44]} />
        <meshStandardMaterial
          map={screenTex}
          emissive="#1e3a8a"
          emissiveIntensity={nightMode ? 0.5 : 0.2}
        />
      </mesh>
    </group>
  );

  return (
    <group position={[0, 0, -3.8]}>
      {/* Dual island table */}
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.1, 1.8]} />
        <meshStandardMaterial color="#e7d3b5" roughness={0.6} />
      </mesh>
      {/* Legs */}
      {([-2.0, 2.0] as const).map((lx) =>
        ([-0.75, 0.75] as const).map((lz) => (
          <mesh key={`${lx}-${lz}`} position={[lx, 0.38, lz]} castShadow>
            <boxGeometry args={[0.1, 0.76, 0.1]} />
            <meshStandardMaterial color="#475569" roughness={0.5} />
          </mesh>
        )),
      )}
      {/* Center divider */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[4.2, 0.36, 0.06]} />
        <meshStandardMaterial color="#4ECDC4" roughness={0.7} />
      </mesh>
      {/* Monitors front & back */}
      {renderMonitor(-1.25, 0.34, 0)}
      {renderMonitor(0, 0.34, 0)}
      {renderMonitor(1.25, 0.34, 0)}
      {renderMonitor(-1.25, -0.34, Math.PI)}
      {renderMonitor(1.25, -0.34, Math.PI)}
      {/* Chairs */}
      {([-1.25, 0, 1.25] as const).map((cx) => (
        <group key={cx} position={[cx, 0, 1.08]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[0.52, 0.08, 0.5]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.68, 0.22]} castShadow>
            <boxGeometry args={[0.48, 0.52, 0.08]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <cylinderGeometry args={[0.05, 0.22, 0.42, 8]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
        </group>
      ))}
      {nightMode && <pointLight position={[0, 2.0, 0.4]} color="#7dd3fc" intensity={1.8} distance={6} />}
    </group>
  );
}

export function MeetingStation({ lang }: { lang: Lang }) {
  const boardTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#18181b';
      ctx.font = '900 32px sans-serif';
      ctx.fillText(lang === 'id' ? 'ALUR KERJA & PROSES' : 'WORKFLOW & PROCESS', 28, 56);
      const steps = ['01 DISCOVERY', '02 ARCHITECTURE', '03 EXECUTION', '04 SHIP & SUPPORT'];
      steps.forEach((step, idx) => {
        ctx.fillStyle = idx % 2 === 0 ? '#FFE66D' : '#4ECDC4';
        ctx.fillRect(28, 76 + idx * 42, w - 56, 32);
        ctx.fillStyle = '#18181b';
        ctx.font = '800 20px sans-serif';
        ctx.fillText(step, 40, 99 + idx * 42);
      });
    },
    [lang],
    512,
    256,
  );

  return (
    <group position={[-7.1, 0, -4.0]}>
      {/* Round meeting table */}
      <mesh position={[0.4, 0.74, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.05, 0.09, 24]} />
        <meshStandardMaterial color="#f5e6cc" roughness={0.6} />
      </mesh>
      <mesh position={[0.4, 0.37, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.4, 0.74, 16]} />
        <meshStandardMaterial color="#475569" roughness={0.5} />
      </mesh>
      {/* Stools */}
      {([
        [1.55, 0.3],
        [0.4, 1.2],
        [0.4, -1.2],
      ] as const).map(([sx, sz], i) => (
        <mesh key={i} position={[sx, 0.32, sz]} castShadow>
          <cylinderGeometry args={[0.24, 0.22, 0.56, 14]} />
          <meshStandardMaterial color={i === 1 ? '#FF6B6B' : '#4ECDC4'} roughness={0.6} />
        </mesh>
      ))}
      {/* Whiteboard standing beside west wall */}
      <group position={[-1.45, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[-0.9, 1.05, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 2.1, 8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0.9, 1.05, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 2.1, 8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0, 1.55, 0]} castShadow>
          <boxGeometry args={[2.0, 1.08, 0.08]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
        <mesh position={[0, 1.55, 0.045]}>
          <planeGeometry args={[1.88, 0.96]} />
          <meshBasicMaterial map={boardTex} />
        </mesh>
      </group>
    </group>
  );
}

export function ServerSkillsCorner({ nightMode }: { nightMode: boolean }) {
  return (
    <group position={[-8.3, 0, -0.4]}>
      {/* Server Rack */}
      <mesh position={[0, 1.05, -0.55]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 2.1, 0.85]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.25} />
      </mesh>
      {/* Glowing LED bars */}
      {([0.55, 0.9, 1.25, 1.6, 1.9] as const).map((ly, idx) => (
        <mesh key={ly} position={[0.54, ly, -0.55]}>
          <boxGeometry args={[0.03, 0.08, 0.62]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#22c55e' : '#38bdf8'}
            emissive={idx % 2 === 0 ? '#22c55e' : '#38bdf8'}
            emissiveIntensity={nightMode ? 1.1 : 0.65}
          />
        </mesh>
      ))}
      {/* Tech Stack Bookshelf */}
      <mesh position={[0, 0.95, 0.65]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 1.9, 1.1]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.75} />
      </mesh>
      {([0.45, 0.95, 1.45] as const).map((by, idx) => (
        <mesh key={by} position={[0.28, by, 0.65]} castShadow>
          <boxGeometry args={[0.42, 0.28, 0.82]} />
          <meshStandardMaterial
            color={idx === 0 ? '#FFE66D' : idx === 1 ? '#4ECDC4' : '#FF6B6B'}
            roughness={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

export function MediaLounge({ lang, nightMode }: { lang: Lang; nightMode: boolean }) {
  const tvTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#FF6B6B';
      ctx.fillRect(16, 16, w - 32, 54);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 30px sans-serif';
      ctx.fillText('MEDIA & CREATIVE VAULT', 30, 53);
      ctx.fillStyle = '#FFE66D';
      ctx.font = '800 36px sans-serif';
      ctx.fillText('43 PRODUCED WORKS', 30, 122);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 22px sans-serif';
      ctx.fillText('• 16 Videos & Reels (HD)', 30, 168);
      ctx.fillText('• 15 Graphic Designs & Posters', 30, 202);
      ctx.fillText(
        lang === 'id' ? '• 12 Fotografi Event (Klik TV)' : '• 12 Event Photos (Click TV)',
        30,
        236,
      );
    },
    [lang],
    512,
    256,
  );

  return (
    <group position={[7.4, 0, -0.8]}>
      {/* Rug */}
      <mesh position={[-0.4, 0.02, 0]} receiveShadow>
        <boxGeometry args={[3.4, 0.04, 3.0]} />
        <meshStandardMaterial color="#f5e6cc" roughness={0.9} />
      </mesh>
      {/* Sofa facing east TV */}
      <group position={[-1.45, 0, 0.1]}>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.42, 2.2]} />
          <meshStandardMaterial color="#ef798a" roughness={0.75} />
        </mesh>
        <mesh position={[-0.36, 0.72, 0]} castShadow>
          <boxGeometry args={[0.24, 0.56, 2.2]} />
          <meshStandardMaterial color="#e05a6f" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.56, -1.02]} castShadow>
          <boxGeometry args={[0.92, 0.36, 0.22]} />
          <meshStandardMaterial color="#e05a6f" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.56, 1.02]} castShadow>
          <boxGeometry args={[0.92, 0.36, 0.22]} />
          <meshStandardMaterial color="#e05a6f" roughness={0.75} />
        </mesh>
      </group>
      {/* TV Stand + Large TV */}
      <group position={[1.2, 0, 0]}>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.72, 2.3]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[0.05, 1.38, 0]} castShadow>
          <boxGeometry args={[0.12, 1.18, 2.08]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
        <mesh position={[-0.02, 1.38, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[1.94, 1.04]} />
          <meshStandardMaterial
            map={tvTex}
            emissive="#be123c"
            emissiveIntensity={nightMode ? 0.45 : 0.18}
          />
        </mesh>
      </group>
      {/* Retro Arcade beside TV */}
      <group position={[0.45, 0, -1.45]}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[0.8, 1.8, 0.72]} />
          <meshStandardMaterial color="#2563eb" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.28, 0.37]}>
          <planeGeometry args={[0.62, 0.52]} />
          <meshStandardMaterial color="#FFE66D" emissive="#FFE66D" emissiveIntensity={0.45} />
        </mesh>
      </group>
    </group>
  );
}

export function CertificatesWall() {
  const certTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 14;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#18181b';
      ctx.font = '900 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VERIFIED CERTIFICATE', w / 2, 74);
      ctx.fillStyle = '#0f766e';
      ctx.font = '700 20px sans-serif';
      ctx.fillText('Alibaba Cloud • Dicoding • BNSP', w / 2, 118);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(w / 2, 178, 28, 0, Math.PI * 2);
      ctx.fill();
    },
    [],
    384,
    256,
  );

  return (
    <group position={[5.8, 0, -7.8]}>
      {/* Display credenza under wall frames */}
      <mesh position={[0, 0.42, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.84, 0.65]} />
        <meshStandardMaterial color="#a47148" roughness={0.65} />
      </mesh>
      {/* 4 Wall Certificate Frames */}
      {([-1.25, -0.42, 0.42, 1.25] as const).map((fx, idx) => (
        <group key={fx} position={[fx, 1.75 + (idx % 2 === 0 ? 0.14 : -0.1), -0.05]}>
          <mesh castShadow>
            <boxGeometry args={[0.74, 0.54, 0.06]} />
            <meshStandardMaterial color="#18181b" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.035]}>
            <planeGeometry args={[0.64, 0.44]} />
            <meshBasicMaterial map={certTex} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function TerminalStation({ nightMode }: { nightMode: boolean }) {
  const bashTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('lukman@nullsanz:~$ neofetch', 22, 54);
      ctx.fillStyle = '#4ECDC4';
      ctx.font = '22px monospace';
      ctx.fillText('OS: Ubuntu VPS (24/7 Live)', 22, 96);
      ctx.fillText('Shell: interactive-bash', 22, 130);
      ctx.fillText('Cmds: help | whoami | skills | hire', 22, 168);
      ctx.fillStyle = '#FFE66D';
      ctx.fillText('>> CLICK TERMINAL TO RUN <<', 22, 214);
    },
    [],
    512,
    256,
  );

  return (
    <group position={[8.6, 0, -5.5]}>
      {/* Corner Desk */}
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.1, 2.2]} />
        <meshStandardMaterial color="#334155" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.38, -0.85]} castShadow>
        <boxGeometry args={[1.45, 0.76, 0.25]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 0.38, 0.85]} castShadow>
        <boxGeometry args={[1.45, 0.76, 0.25]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Dual Bash Monitors */}
      <group position={[0.22, 1.24, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.55, 0.84, 0.08]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.44, 0.72]} />
          <meshStandardMaterial
            map={bashTex}
            emissive="#166534"
            emissiveIntensity={nightMode ? 0.6 : 0.25}
          />
        </mesh>
      </group>
      {nightMode && <pointLight position={[-0.6, 1.6, 0]} color="#4ade80" intensity={1.6} distance={4.5} />}
    </group>
  );
}

export function TreeProp({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.22, 1.3, 10]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.7, 0]} castShadow>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial color="#5ea84f" roughness={0.8} />
      </mesh>
      <mesh position={[0.42, 1.35, 0.28]} castShadow>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#73bf61" roughness={0.8} />
      </mesh>
      <mesh position={[-0.4, 1.45, -0.22]} castShadow>
        <icosahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial color="#4d9140" roughness={0.8} />
      </mesh>
    </group>
  );
}

export function StreetLamp({
  position,
  nightMode,
}: {
  position: [number, number, number];
  nightMode: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 2.9, 10]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.92, 0]} castShadow>
        <sphereGeometry args={[0.24, 14, 14]} />
        <meshStandardMaterial
          color={nightMode ? '#fef08a' : '#f8fafc'}
          emissive="#fde047"
          emissiveIntensity={nightMode ? 1.4 : 0.15}
        />
      </mesh>
      {nightMode && <pointLight position={[0, 2.75, 0]} color="#fef08a" intensity={3.2} distance={8} />}
    </group>
  );
}
