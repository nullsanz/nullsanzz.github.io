import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Lang } from '../../data/portfolioData';
import type { SeatTarget } from '../navigation';
import type { StudioPbrLibrary } from '../pbrTextures';
import { useProceduralTexture } from '../pbrTextures';
import { PottedPlant, RoundedBox, SteamWisps } from '../StudioPrimitives';

interface FurnitureInteractProps {
  canTriggerClick: (deltaPx: number) => boolean;
  onSitAt: (seat: SeatTarget) => void;
  onActionToast: (message: string) => void;
}

function ErgonomicChair({
  position,
  rotationY = 0,
  seatColor = '#334155',
  pbr,
  seatTarget,
  canTriggerClick,
  onSitAt,
}: {
  position: [number, number, number];
  rotationY?: number;
  seatColor?: string;
  pbr: StudioPbrLibrary;
  seatTarget?: SeatTarget;
  canTriggerClick?: (deltaPx: number) => boolean;
  onSitAt?: (seat: SeatTarget) => void;
}) {
  const [hovered, setHovered] = useState(false);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!seatTarget || !onSitAt) return;
    e.stopPropagation();
    if (canTriggerClick && !canTriggerClick(e.delta)) return;
    onSitAt(seatTarget);
  };

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      scale={hovered ? 1.04 : 1}
      onClick={handleClick}
      onPointerOver={(e) => {
        if (!seatTarget) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (!seatTarget) return;
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Generous invisible hitbox so mobile thumbs & desktop clicks hit the chair effortlessly */}
      {seatTarget && (
        <mesh position={[0, 0.56, 0.04]}>
          <boxGeometry args={[0.82, 1.12, 0.82]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      {([0, 1, 2, 3, 4] as const).map((idx) => {
        const ang = (idx * Math.PI * 2) / 5;
        return (
          <group key={idx} rotation={[0, ang, 0]}>
            <mesh position={[0.14, 0.06, 0]} rotation={[0, 0, -0.1]}>
              <boxGeometry args={[0.26, 0.035, 0.04]} />
              <meshStandardMaterial
                map={pbr.brushedMetal.map}
                color="#64748b"
                metalness={0.55}
                roughness={0.35}
              />
            </mesh>
            <mesh position={[0.25, 0.03, 0]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshStandardMaterial color="#18181b" roughness={0.7} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.035, 0.042, 0.36, 10]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#94a3b8" metalness={0.65} roughness={0.28} />
      </mesh>
      <RoundedBox args={[0.52, 0.09, 0.5]} radius={0.035} position={[0, 0.43, 0]} castShadow>
        <meshStandardMaterial
          color={hovered ? '#475569' : seatColor}
          map={pbr.quiltedFabric.map}
          bumpMap={pbr.quiltedFabric.bumpMap}
          bumpScale={0.016}
          roughnessMap={pbr.quiltedFabric.roughnessMap}
          roughness={0.76}
        />
      </RoundedBox>
      <RoundedBox args={[0.48, 0.48, 0.08]} radius={0.035} position={[0, 0.72, 0.22]} rotation={[-0.08, 0, 0]} castShadow>
        <meshStandardMaterial
          color={hovered ? '#475569' : seatColor}
          map={pbr.quiltedFabric.map}
          bumpMap={pbr.quiltedFabric.bumpMap}
          bumpScale={0.016}
          roughnessMap={pbr.quiltedFabric.roughnessMap}
          roughness={0.76}
        />
      </RoundedBox>
      <RoundedBox args={[0.28, 0.14, 0.07]} radius={0.035} position={[0, 1.03, 0.25]} castShadow>
        <meshStandardMaterial
          color="#1e293b"
          map={pbr.leatherMatte.map}
          bumpMap={pbr.leatherMatte.bumpMap}
          bumpScale={0.014}
          roughness={0.62}
        />
      </RoundedBox>
      {([-0.26, 0.26] as const).map((ax) => (
        <group key={ax} position={[ax, 0.56, 0.02]}>
          <RoundedBox args={[0.06, 0.04, 0.32]} radius={0.015} castShadow>
            <meshStandardMaterial map={pbr.darkSlateGrain.map} color="#1e293b" roughness={0.55} />
          </RoundedBox>
          <mesh position={[0, -0.07, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.14, 8]} />
            <meshStandardMaterial map={pbr.brushedMetal.map} color="#475569" metalness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const RGB_COLORS = ['#4ECDC4', '#FF6B6B', '#FFE66D', '#C4B5FD'] as const;

export function DeveloperDeskCluster({
  lang,
  nightMode,
  pbr,
  canTriggerClick,
  onSitAt,
  onActionToast,
}: {
  lang: Lang;
  nightMode: boolean;
  pbr: StudioPbrLibrary;
} & FurnitureInteractProps) {
  const fanRef = useRef<THREE.Mesh>(null);
  const [rgbIdx, setRgbIdx] = useState(0);
  const rgbColor = RGB_COLORS[rgbIdx];
  const screenTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, w, 58);
      ['#FF6B6B', '#FFE66D', '#4ECDC4'].forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(36 + i * 32, 29, 10, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 24px JetBrains Mono, monospace';
      ctx.fillText('null.cloud-workspace — 8 Flagship Systems', 148, 37);

      ctx.fillStyle = '#141d31';
      ctx.fillRect(0, 58, 220, h - 58);
      ctx.fillStyle = '#4ECDC4';
      ctx.font = '800 24px Nunito, sans-serif';
      ctx.fillText('PROJECTS (8)', 22, 108);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 20px JetBrains Mono, monospace';
      ['> bot-loker', '> shortlink', '> cv-builder', '> anull-tv', '> kompresor', '> testbrayy'].forEach((item, idx) => {
        ctx.fillText(item, 22, 152 + idx * 46);
      });

      ctx.fillStyle = '#FFE66D';
      ctx.fillRect(250, 86, w - 285, 64);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 32px Nunito, sans-serif';
      ctx.fillText(lang === 'id' ? 'KLIK UNTUK 8 PROYEK LIVE' : 'CLICK FOR 8 LIVE PROJECTS', 274, 128);

      ctx.fillStyle = '#a7f3d0';
      ctx.font = '700 26px JetBrains Mono, monospace';
      ctx.fillText('bot-loker-bray   [PM2 ONLINE 24/7]', 254, 212);
      ctx.fillStyle = '#93c5fd';
      ctx.fillText('localbase.my.id  [VERCEL PRODUCTION]', 254, 266);
      ctx.fillStyle = '#fde68a';
      ctx.fillText('testbrayy        [12 PSIKOTES MODULES]', 254, 320);
      ctx.fillStyle = '#fda4af';
      ctx.fillText('kompres.anull    [FFMPEG 60FPS WASM]', 254, 374);
    },
    [lang],
    1024,
    512,
  );

  useFrame((_, delta) => {
    if (fanRef.current) {
      fanRef.current.rotation.z += delta * 5.2;
    }
  });

  const renderMonitorSetup = (x: number, z: number, rotY: number) => (
    <group key={`${x}-${z}`} position={[x, 0.85, z]} rotation={[0, rotY, 0]}>
      <RoundedBox args={[0.24, 0.025, 0.18]} radius={0.01} position={[0, 0.012, -0.02]} castShadow>
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#475569" metalness={0.6} roughness={0.35} />
      </RoundedBox>
      <mesh position={[0, 0.17, -0.04]} castShadow>
        <cylinderGeometry args={[0.025, 0.03, 0.3, 10]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#64748b" metalness={0.65} roughness={0.3} />
      </mesh>
      <RoundedBox args={[0.96, 0.52, 0.045]} radius={0.02} position={[0, 0.37, 0]} castShadow>
        <meshStandardMaterial color="#18181b" roughness={0.38} metalness={0.25} />
      </RoundedBox>
      <mesh position={[0, 0.37, 0.026]}>
        <planeGeometry args={[0.9, 0.45]} />
        <meshStandardMaterial
          map={screenTex}
          emissive="#1e3a8a"
          emissiveIntensity={nightMode ? 0.48 : 0.18}
        />
      </mesh>
      <RoundedBox args={[0.76, 0.01, 0.34]} radius={0.004} position={[0, 0.005, 0.32]}>
        <meshStandardMaterial color="#2c3647" bumpMap={pbr.cottonKnit.bumpMap} bumpScale={0.008} roughness={0.86} />
      </RoundedBox>
      <RoundedBox args={[0.42, 0.026, 0.14]} radius={0.008} position={[-0.08, 0.018, 0.31]} castShadow>
        <meshStandardMaterial color="#e2e8f0" roughness={0.48} />
      </RoundedBox>
      <RoundedBox args={[0.07, 0.026, 0.11]} radius={0.012} position={[0.24, 0.018, 0.31]} castShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.42} />
      </RoundedBox>
    </group>
  );

  return (
    <group position={[0, 0, -3.8]}>
      {/* Soft Contact Shadow under Desk Island */}
      <mesh position={[0, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.8, 2.2]} />
        <meshBasicMaterial color="#1c1917" transparent opacity={0.14} depthWrite={false} />
      </mesh>

      {/* PBR Oak Island Tabletop */}
      <RoundedBox args={[4.55, 0.11, 1.9]} radius={0.045} position={[0, 0.8, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.furnitureOak.map}
          bumpMap={pbr.furnitureOak.bumpMap}
          bumpScale={0.016}
          roughnessMap={pbr.furnitureOak.roughnessMap}
          roughness={0.5}
        />
      </RoundedBox>

      {/* Brushed Steel Trestle Legs */}
      {([-2.05, 2.05] as const).map((lx) =>
        ([-0.76, 0.76] as const).map((lz) => (
          <mesh key={`${lx}-${lz}`} position={[lx, 0.38, lz]} castShadow>
            <cylinderGeometry args={[0.042, 0.046, 0.76, 12]} />
            <meshStandardMaterial
              map={pbr.brushedMetal.map}
              color="#475569"
              metalness={0.58}
              roughness={0.36}
            />
          </mesh>
        )),
      )}

      {/* Woven Acoustic Teal Divider with Quilted Fabric PBR */}
      <RoundedBox args={[4.28, 0.36, 0.065]} radius={0.025} position={[0, 1.03, 0]} castShadow>
        <meshStandardMaterial
          color="#4ECDC4"
          map={pbr.quiltedFabric.map}
          bumpMap={pbr.quiltedFabric.bumpMap}
          bumpScale={0.016}
          roughnessMap={pbr.quiltedFabric.roughnessMap}
          roughness={0.85}
        />
      </RoundedBox>

      {renderMonitorSetup(-1.3, 0.25, 0)}
      {renderMonitorSetup(0, 0.25, 0)}
      {renderMonitorSetup(1.3, 0.25, 0)}
      {renderMonitorSetup(-1.2, -0.25, Math.PI)}
      {renderMonitorSetup(1.2, -0.25, Math.PI)}

      {/* Interactive Tempered-Glass PC Tower (Click to cycle RGB fan mode!) */}
      <group
        position={[2.0, 0.85, 0.2]}
        onClick={(e) => {
          e.stopPropagation();
          if (!canTriggerClick(e.delta)) return;
          const next = (rgbIdx + 1) % RGB_COLORS.length;
          setRgbIdx(next);
          onActionToast(
            lang === 'id'
              ? `PC Tower RGB: Mode #${next + 1} aktif!`
              : `PC Tower RGB: Mode #${next + 1} active!`,
          );
        }}
      >
        <RoundedBox args={[0.26, 0.48, 0.46]} radius={0.025} position={[0, 0.24, 0]} castShadow>
          <meshStandardMaterial
            map={pbr.darkSlateGrain.map}
            bumpMap={pbr.darkSlateGrain.bumpMap}
            bumpScale={0.014}
            color="#1e293b"
            roughness={0.38}
            metalness={0.48}
          />
        </RoundedBox>
        <mesh position={[-0.132, 0.24, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.38, 0.38]} />
          <meshPhysicalMaterial color={rgbColor} transparent opacity={0.3} roughness={0.08} clearcoat={0.9} />
        </mesh>
        <mesh ref={fanRef} position={[0, 0.24, 0.232]}>
          <torusGeometry args={[0.08, 0.015, 8, 16]} />
          <meshStandardMaterial color={rgbColor} emissive={rgbColor} emissiveIntensity={1.1} />
        </mesh>
      </group>

      {/* Interactive Ceramic Desk Coffee Cup */}
      <group
        position={[-1.92, 0.92, 0.56]}
        onClick={(e) => {
          e.stopPropagation();
          if (!canTriggerClick(e.delta)) return;
          onActionToast(
            lang === 'id'
              ? 'Menyeruput kopi panas developer — semangat ngoding!'
              : 'Sipping warm developer coffee — ready to ship!',
          );
        }}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.048, 0.04, 0.11, 12]} />
          <meshStandardMaterial map={pbr.terracottaClay.map} color="#FFE66D" roughness={0.35} />
        </mesh>
        <SteamWisps position={[0, 0.08, 0]} />
      </group>

      {/* 3 Clickable Ergonomic Chairs (Sit directly facing monitors!) */}
      {(
        [
          { id: 'dev-chair-left', x: -1.3, color: '#334155', nameId: 'Kursi Kerja Kiri', nameEn: 'Left Dev Chair' },
          { id: 'dev-chair-mid', x: 0, color: '#1e293b', nameId: 'Kursi Kerja Utama', nameEn: 'Main Dev Chair' },
          { id: 'dev-chair-right', x: 1.3, color: '#334155', nameId: 'Kursi Kerja Kanan', nameEn: 'Right Dev Chair' },
        ] as const
      ).map((ch) => (
        <ErgonomicChair
          key={ch.id}
          position={[ch.x, 0, 1.18]}
          seatColor={ch.color}
          pbr={pbr}
          canTriggerClick={canTriggerClick}
          onSitAt={onSitAt}
          seatTarget={{
            id: ch.id,
            label: { id: ch.nameId, en: ch.nameEn },
            seatAt: { x: ch.x, z: -3.8 + 1.18 },
            seatY: 0.14,
            approachAt: { x: ch.x, z: -1.78 },
            yaw: Math.PI,
          }}
        />
      ))}

      {nightMode && <pointLight position={[0, 2.2, 0.3]} color="#bae6fd" intensity={2.4} distance={7.5} />}
    </group>
  );
}

export function MeetingStation({
  lang,
  pbr,
  canTriggerClick,
  onSitAt,
}: {
  lang: Lang;
  pbr: StudioPbrLibrary;
  canTriggerClick: (deltaPx: number) => boolean;
  onSitAt: (seat: SeatTarget) => void;
}) {
  const boardTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 16;
      ctx.strokeRect(12, 12, w - 24, h - 24);

      ctx.fillStyle = '#18181b';
      ctx.font = '900 54px Nunito, sans-serif';
      ctx.fillText(lang === 'id' ? 'ALUR KERJA & PROSES' : 'WORKFLOW & PROCESS', 48, 96);

      const steps = [
        { txt: '01  IDEA & ARCHITECTURE', bg: '#FFE66D' },
        { txt: '02  EXPRESSIVE UI / UX DESIGN', bg: '#4ECDC4' },
        { txt: '03  CLEAN CODE & ZERO-BLOAT', bg: '#FF9F1C' },
        { txt: '04  VPS DEPLOY & 24/7 AUTOMATION', bg: '#C4B5FD' },
      ];
      steps.forEach((step, idx) => {
        const y = 138 + idx * 86;
        ctx.fillStyle = step.bg;
        ctx.fillRect(48, y, w - 96, 66);
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 6;
        ctx.strokeRect(48, y, w - 96, 66);
        ctx.fillStyle = '#18181b';
        ctx.font = '900 32px Nunito, sans-serif';
        ctx.fillText(step.txt, 74, y + 44);
      });
    },
    [lang],
    1024,
    512,
  );

  return (
    <group position={[-7.1, 0, -4.0]}>
      {/* Woven Rug under Round Meeting Table */}
      <mesh position={[0.4, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.95, 32]} />
        <meshStandardMaterial
          map={pbr.rug.map}
          bumpMap={pbr.rug.bumpMap}
          bumpScale={0.018}
          color="#f8e8d4"
          roughness={0.92}
        />
      </mesh>
      {/* Round PBR Oak Table */}
      <mesh position={[0.4, 0.76, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.08, 1.06, 0.085, 32]} />
        <meshStandardMaterial
          map={pbr.furnitureOak.map}
          bumpMap={pbr.furnitureOak.bumpMap}
          bumpScale={0.015}
          roughnessMap={pbr.furnitureOak.roughnessMap}
          roughness={0.5}
        />
      </mesh>
      <mesh position={[0.4, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.38, 0.74, 20]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#475569" metalness={0.52} roughness={0.38} />
      </mesh>

      <RoundedBox args={[0.36, 0.025, 0.26]} radius={0.008} position={[0.15, 0.815, 0.12]} rotation={[0, 0.28, 0]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </RoundedBox>
      <mesh position={[0.15, 0.83, 0.12]} rotation={[-Math.PI / 2, 0, 0.28]}>
        <planeGeometry args={[0.31, 0.21]} />
        <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.22} />
      </mesh>
      <RoundedBox args={[0.28, 0.04, 0.36]} radius={0.01} position={[0.68, 0.82, -0.22]} rotation={[0, -0.35, 0]} castShadow>
        <meshStandardMaterial color="#FFE66D" roughness={0.6} />
      </RoundedBox>

      {/* Clickable Fabric-Textured Meeting Stools (Sit around the strategy table!) */}
      {(
        [
          { id: 'stool-east', sx: 1.62, sz: 0.25, col: '#4ECDC4', yaw: -Math.PI / 2, apX: -4.4, apZ: -3.75 },
          { id: 'stool-south', sx: 0.4, sz: 1.28, col: '#FF6B6B', yaw: Math.PI, apX: -6.25, apZ: -2.15 },
          { id: 'stool-north', sx: 0.4, sz: -1.28, col: '#FFE66D', yaw: 0, apX: -6.7, apZ: -5.95 },
        ] as const
      ).map((st) => (
        <group
          key={st.id}
          position={[st.sx, 0, st.sz]}
          onClick={(e) => {
            e.stopPropagation();
            if (!canTriggerClick(e.delta)) return;
            onSitAt({
              id: st.id,
              label: { id: 'Kursi Diskusi', en: 'Meeting Stool' },
              seatAt: { x: -7.1 + st.sx, z: -4.0 + st.sz },
              seatY: 0.16,
              approachAt: { x: st.apX, z: st.apZ },
              yaw: st.yaw,
            });
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          {/* Invisible enlarged tap hitbox */}
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.68, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.18, 0.48, 12]} />
            <meshStandardMaterial map={pbr.brushedMetal.map} color="#475569" metalness={0.45} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.24, 0.1, 20]} />
            <meshStandardMaterial
              color={st.col}
              map={pbr.quiltedFabric.map}
              bumpMap={pbr.quiltedFabric.bumpMap}
              bumpScale={0.016}
              roughness={0.82}
            />
          </mesh>
        </group>
      ))}

      {/* Standing Whiteboard */}
      <group position={[-1.45, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        {([-0.94, 0.94] as const).map((lx) => (
          <group key={lx} position={[lx, 0, 0]}>
            <mesh position={[0, 1.05, 0]} castShadow>
              <cylinderGeometry args={[0.036, 0.036, 2.1, 10]} />
              <meshStandardMaterial map={pbr.brushedMetal.map} color="#475569" metalness={0.5} roughness={0.38} />
            </mesh>
            <RoundedBox args={[0.09, 0.06, 0.42]} radius={0.02} position={[0, 0.03, 0]} castShadow>
              <meshStandardMaterial color="#1e293b" roughness={0.5} />
            </RoundedBox>
          </group>
        ))}
        <RoundedBox args={[2.06, 1.12, 0.08]} radius={0.03} position={[0, 1.56, 0]} castShadow>
          <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" roughness={0.42} metalness={0.4} />
        </RoundedBox>
        <mesh position={[0, 1.56, 0.044]}>
          <planeGeometry args={[1.92, 0.98]} />
          <meshBasicMaterial map={boardTex} />
        </mesh>
        <RoundedBox args={[1.5, 0.04, 0.11]} radius={0.01} position={[0, 0.99, 0.07]} castShadow>
          <meshStandardMaterial map={pbr.brushedMetal.map} metalness={0.62} roughness={0.3} />
        </RoundedBox>
        <mesh position={[-0.3, 1.02, 0.08]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.015, 0.015, 0.16, 8]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[0.05, 1.02, 0.08]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.015, 0.015, 0.16, 8]} />
          <meshStandardMaterial color="#2563eb" />
        </mesh>
      </group>
    </group>
  );
}

export function ServerSkillsCorner({
  lang,
  nightMode,
  pbr,
  canTriggerClick,
  onActionToast,
}: {
  lang: Lang;
  nightMode: boolean;
  pbr: StudioPbrLibrary;
  canTriggerClick: (deltaPx: number) => boolean;
  onActionToast: (message: string) => void;
}) {
  const ledRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const [turbo, setTurbo] = useState(false);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const speed = turbo ? 11.5 : 3.2;
    ledRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const pulse = 0.55 + 0.45 * Math.sin(t * speed + idx * 1.1);
      mat.emissiveIntensity = (turbo ? 1.85 : nightMode ? 1.15 : 0.7) * pulse;
    });
  });

  return (
    <group position={[-8.3, 0, -0.4]}>
      {/* Interactive Perforated-Mesh Server Rack Cabinet (Click to toggle Turbo Boost!) */}
      <group
        position={[0, 0, -0.58]}
        onClick={(e) => {
          e.stopPropagation();
          if (!canTriggerClick(e.delta)) return;
          const next = !turbo;
          setTurbo(next);
          onActionToast(
            lang === 'id'
              ? next
                ? 'Server Cluster: Turbo Boost Aktif (99.99% Uptime)!'
                : 'Server Cluster: Mode Normal Hemat Daya.'
              : next
                ? 'Server Cluster: Turbo Boost Active (99.99% Uptime)!'
                : 'Server Cluster: Eco Standard Mode.',
          );
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[1.05, 2.12, 0.88]} radius={0.04} position={[0, 1.06, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={pbr.serverGrille.map}
            bumpMap={pbr.serverGrille.bumpMap}
            bumpScale={0.025}
            roughnessMap={pbr.serverGrille.roughnessMap}
            metalness={0.48}
            roughness={0.44}
          />
        </RoundedBox>
        {([0.38, 0.66, 0.94, 1.22, 1.5, 1.78] as const).map((ly, idx) => (
          <group key={ly} position={[0.53, ly, 0]}>
            <RoundedBox args={[0.03, 0.2, 0.74]} radius={0.008}>
              <meshStandardMaterial
                map={pbr.serverGrille.map}
                bumpMap={pbr.serverGrille.bumpMap}
                color="#0f172a"
                roughness={0.48}
                metalness={0.5}
              />
            </RoundedBox>
            <mesh position={[0.02, 0, -0.24]}>
              <boxGeometry args={[0.015, 0.045, 0.14]} />
              <meshStandardMaterial
                ref={(el) => {
                  ledRefs.current[idx] = el;
                }}
                color={idx % 3 === 0 ? '#22c55e' : idx % 3 === 1 ? '#38bdf8' : '#facc15'}
                emissive={idx % 3 === 0 ? '#22c55e' : idx % 3 === 1 ? '#38bdf8' : '#facc15'}
                emissiveIntensity={0.8}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* PBR Walnut 3-Tier Bookshelf */}
      <group position={[0, 0, 0.66]}>
        <RoundedBox args={[0.88, 1.88, 1.12]} radius={0.035} position={[0, 0.94, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={pbr.furnitureWalnut.map}
            bumpMap={pbr.furnitureWalnut.bumpMap}
            bumpScale={0.016}
            roughnessMap={pbr.furnitureWalnut.roughnessMap}
            roughness={0.68}
          />
        </RoundedBox>
        {([0.4, 0.92, 1.44] as const).map((sy, rowIdx) => (
          <group key={sy} position={[0.14, sy, 0]}>
            <mesh position={[0.08, 0, 0]}>
              <boxGeometry args={[0.58, 0.38, 0.96]} />
              <meshStandardMaterial map={pbr.furnitureWalnut.map} color="#7c563b" roughness={0.82} />
            </mesh>
            {([-0.36, -0.24, -0.12, 0.02, 0.14, 0.28] as const).map((bz, bi) => {
              const palette = ['#FFE66D', '#4ECDC4', '#FF6B6B', '#C4B5FD', '#60a5fa', '#f97316'];
              const bh = 0.24 + ((rowIdx + bi) % 3) * 0.04;
              return (
                <RoundedBox
                  key={bz}
                  args={[0.24, bh, 0.08]}
                  radius={0.01}
                  position={[0.22, -0.18 + bh / 2, bz]}
                  castShadow
                >
                  <meshStandardMaterial
                    color={palette[(rowIdx * 2 + bi) % palette.length]}
                    bumpMap={pbr.cottonKnit.bumpMap}
                    bumpScale={0.008}
                    roughness={0.62}
                  />
                </RoundedBox>
              );
            })}
          </group>
        ))}
        <PottedPlant
          position={[0, 1.88, 0]}
          scale={0.72}
          potColor="#FFE66D"
          clayTex={pbr.terracottaClay}
          foliageTex={pbr.foliageLeaf}
        />
      </group>
    </group>
  );
}

export function MediaLounge({
  lang,
  nightMode,
  pbr,
  canTriggerClick,
  onSitAt,
  onActionToast,
}: {
  lang: Lang;
  nightMode: boolean;
  pbr: StudioPbrLibrary;
} & FurnitureInteractProps) {
  const [tvChannel, setTvChannel] = useState(0);
  const [arcadeScore, setArcadeScore] = useState(1200);

  const tvTex = useProceduralTexture(
    (ctx, w, h) => {
      if (tvChannel === 0) {
        ctx.fillStyle = '#18181b';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#FF6B6B';
        ctx.fillRect(32, 32, w - 64, 108);
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 58px Nunito, sans-serif';
        ctx.fillText('MEDIA & CREATIVE VAULT', 64, 104);

        ctx.fillStyle = '#FFE66D';
        ctx.font = '900 72px Nunito, sans-serif';
        ctx.fillText('43 PRODUCED WORKS', 64, 236);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 40px Nunito, sans-serif';
        ctx.fillText('• 16 Videos & Vertical Reels (HD)', 64, 322);
        ctx.fillText('• 15 Graphic Designs & Posters', 64, 384);
        ctx.fillText(
          lang === 'id' ? '• Klik TV untuk Ganti Channel' : '• Click TV to Switch Channel',
          64,
          446,
        );
      } else if (tvChannel === 1) {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#0f172a');
        g.addColorStop(1, '#1e3a8a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#4ECDC4';
        ctx.fillRect(42, 42, 220, 48);
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 28px JetBrains Mono, monospace';
        ctx.fillText('CH 02 • LIVE', 56, 76);
        ctx.fillStyle = '#FFE66D';
        ctx.font = '900 76px Nunito, sans-serif';
        ctx.fillText('null.cloud SHOWREEL', 48, 220);
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 38px Nunito, sans-serif';
        ctx.fillText('3D Motion • HDR 60FPS • Fullstack AI', 48, 300);
        // Cinema timeline bar
        ctx.fillStyle = '#334155';
        ctx.fillRect(48, 388, w - 96, 26);
        ctx.fillStyle = '#FF6B6B';
        ctx.fillRect(48, 388, (w - 96) * 0.64, 26);
      } else {
        // Channel 3: Cozy Lo-Fi Studio Visualizer
        ctx.fillStyle = '#1f1635';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#C4B5FD';
        ctx.font = '900 54px Nunito, sans-serif';
        ctx.fillText('CH 03 • LO-FI STUDIO BEATS', 48, 96);
        const bars = [140, 220, 180, 290, 250, 190, 310, 230, 170, 260, 210, 150];
        bars.forEach((bh, i) => {
          ctx.fillStyle = i % 2 === 0 ? '#4ECDC4' : '#FFE66D';
          ctx.fillRect(58 + i * 76, 440 - bh, 52, bh);
        });
      }
    },
    [lang, tvChannel],
    1024,
    512,
  );

  const arcadeTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#4ECDC4';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(28 + i * 34, 48, 22, 22);
      }
      ctx.fillStyle = '#FFE66D';
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(45 + i * 34, 92, 22, 22);
      }
      ctx.fillStyle = '#FF6B6B';
      ctx.fillRect(108, 162, 40, 18);
      ctx.fillStyle = '#4ade80';
      ctx.font = '900 22px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`SCORE ${arcadeScore}`, w / 2, 212);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 16px JetBrains Mono, monospace';
      ctx.fillText('CLICK TO PLAY!', w / 2, 240);
    },
    [arcadeScore],
    256,
    256,
  );

  const marqueeTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#FFE66D';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 10;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#18181b';
      ctx.font = '900 44px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ARCADE', w / 2, h / 2);
    },
    [],
    256,
    96,
  );

  return (
    <group position={[7.4, 0, -0.8]}>
      {/* Woven Floor Rug */}
      <RoundedBox args={[3.5, 0.04, 3.1]} radius={0.015} position={[-0.35, 0.025, 0]} receiveShadow>
        <meshStandardMaterial
          map={pbr.rug.map}
          bumpMap={pbr.rug.bumpMap}
          bumpScale={0.018}
          roughnessMap={pbr.rug.roughnessMap}
          roughness={0.92}
        />
      </RoundedBox>

      {/* Clickable Quilted Plush Cinema Sofa (Sit facing the OLED TV!) */}
      <group position={[-1.45, 0, 0.15]}>
        <RoundedBox args={[0.96, 0.34, 2.26]} radius={0.08} position={[0, 0.24, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={pbr.sofa.map}
            bumpMap={pbr.sofa.bumpMap}
            bumpScale={0.018}
            roughnessMap={pbr.sofa.roughnessMap}
            roughness={0.86}
          />
        </RoundedBox>
        {(
          [
            { id: 'sofa-north', cz: -0.5, labelId: 'Sofa Cinema Kiri', labelEn: 'Left Cinema Sofa' },
            { id: 'sofa-south', cz: 0.5, labelId: 'Sofa Cinema Kanan', labelEn: 'Right Cinema Sofa' },
          ] as const
        ).map((s) => (
          <group
            key={s.id}
            position={[0.08, 0.44, s.cz]}
            onClick={(e) => {
              e.stopPropagation();
              if (!canTriggerClick(e.delta)) return;
              onSitAt({
                id: s.id,
                label: { id: s.labelId, en: s.labelEn },
                seatAt: { x: 7.4 - 1.45 + 0.12, z: -0.8 + 0.15 + s.cz },
                seatY: 0.14,
                approachAt: { x: 4.55, z: -0.8 + 0.15 + s.cz },
                yaw: Math.PI / 2,
              });
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            <mesh position={[0, 0.16, 0]}>
              <boxGeometry args={[0.96, 0.72, 1.02]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
            <RoundedBox args={[0.74, 0.16, 0.94]} radius={0.06} castShadow>
              <meshStandardMaterial
                color="#f28b9c"
                map={pbr.quiltedFabric.map}
                bumpMap={pbr.quiltedFabric.bumpMap}
                bumpScale={0.018}
                roughnessMap={pbr.quiltedFabric.roughnessMap}
                roughness={0.84}
              />
            </RoundedBox>
          </group>
        ))}
        <RoundedBox args={[0.26, 0.58, 2.24]} radius={0.08} position={[-0.36, 0.68, 0]} castShadow>
          <meshStandardMaterial
            color="#d86477"
            map={pbr.quiltedFabric.map}
            bumpMap={pbr.quiltedFabric.bumpMap}
            bumpScale={0.018}
            roughness={0.86}
          />
        </RoundedBox>
        <RoundedBox args={[0.96, 0.44, 0.22]} radius={0.07} position={[0, 0.52, -1.04]} castShadow>
          <meshStandardMaterial color="#d86477" map={pbr.sofa.map} bumpMap={pbr.sofa.bumpMap} roughness={0.86} />
        </RoundedBox>
        <RoundedBox args={[0.96, 0.44, 0.22]} radius={0.07} position={[0, 0.52, 1.04]} castShadow>
          <meshStandardMaterial color="#d86477" map={pbr.sofa.map} bumpMap={pbr.sofa.bumpMap} roughness={0.86} />
        </RoundedBox>
        <RoundedBox args={[0.16, 0.28, 0.3]} radius={0.06} position={[-0.12, 0.64, -0.74]} rotation={[0.15, 0.3, -0.18]} castShadow>
          <meshStandardMaterial color="#FFE66D" map={pbr.wovenRattan.map} bumpMap={pbr.cottonKnit.bumpMap} bumpScale={0.016} roughness={0.82} />
        </RoundedBox>
        <RoundedBox args={[0.16, 0.28, 0.3]} radius={0.06} position={[-0.12, 0.64, 0.74]} rotation={[-0.15, -0.25, -0.18]} castShadow>
          <meshStandardMaterial color="#4ECDC4" map={pbr.wovenRattan.map} bumpMap={pbr.cottonKnit.bumpMap} bumpScale={0.016} roughness={0.82} />
        </RoundedBox>
      </group>

      {/* PBR Oak Coffee Table + Mini DSLR Camera */}
      <group position={[-0.18, 0, 0.15]}>
        <RoundedBox args={[0.68, 0.06, 1.15]} radius={0.025} position={[0, 0.36, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={pbr.furnitureOak.map}
            bumpMap={pbr.furnitureOak.bumpMap}
            bumpScale={0.014}
            roughnessMap={pbr.furnitureOak.roughnessMap}
            roughness={0.5}
          />
        </RoundedBox>
        {([-0.26, 0.26] as const).map((lx) =>
          ([-0.46, 0.46] as const).map((lz) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.18, lz]} castShadow>
              <cylinderGeometry args={[0.026, 0.02, 0.34, 8]} />
              <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.62} />
            </mesh>
          )),
        )}
        <group position={[0, 0.45, 0.15]} rotation={[0, 0.55, 0]}>
          <RoundedBox args={[0.2, 0.13, 0.11]} radius={0.02} castShadow>
            <meshStandardMaterial color="#18181b" bumpMap={pbr.leatherMatte.bumpMap} roughness={0.48} />
          </RoundedBox>
          <mesh position={[0, 0, 0.085]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.052, 0.09, 14]} />
            <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.6} roughness={0.28} />
          </mesh>
        </group>
      </group>

      {/* Media Console + Interactive Studio OLED TV (Click screen to switch live channels!) */}
      <group position={[1.22, 0, 0.12]}>
        <RoundedBox args={[0.68, 0.64, 2.34]} radius={0.035} position={[0, 0.32, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={pbr.darkSlateGrain.map}
            bumpMap={pbr.darkSlateGrain.bumpMap}
            bumpScale={0.012}
            color="#1e293b"
            roughness={0.46}
            metalness={0.22}
          />
        </RoundedBox>
        <RoundedBox args={[0.04, 0.42, 2.08]} radius={0.01} position={[-0.33, 0.32, 0]}>
          <meshStandardMaterial
            map={pbr.furnitureWalnut.map}
            bumpMap={pbr.furnitureWalnut.bumpMap}
            roughness={0.58}
          />
        </RoundedBox>
        <RoundedBox args={[0.2, 0.12, 0.6]} radius={0.02} position={[0.04, 0.7, 0]}>
          <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.5} />
        </RoundedBox>
        <RoundedBox args={[0.09, 1.2, 2.12]} radius={0.025} position={[0.06, 1.38, 0]} castShadow>
          <meshStandardMaterial map={pbr.darkSlateGrain.map} color="#0f172a" roughness={0.28} metalness={0.28} />
        </RoundedBox>
        <mesh
          position={[0.01, 1.38, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          onClick={(e) => {
            e.stopPropagation();
            if (!canTriggerClick(e.delta)) return;
            const nextCh = (tvChannel + 1) % 3;
            setTvChannel(nextCh);
            const names = ['Media & Creative Vault', 'null.cloud Showreel Live', 'Lo-Fi Studio Beats'];
            onActionToast(
              lang === 'id'
                ? `TV Cinema Ch 0${nextCh + 1}: ${names[nextCh]}`
                : `Cinema TV Ch 0${nextCh + 1}: ${names[nextCh]}`,
            );
          }}
        >
          <planeGeometry args={[1.98, 1.06]} />
          <meshStandardMaterial
            map={tvTex}
            emissive={tvChannel === 0 ? '#be123c' : tvChannel === 1 ? '#0ea5e9' : '#7c3aed'}
            emissiveIntensity={nightMode ? 0.48 : 0.22}
          />
        </mesh>
      </group>

      {/* Interactive Sloped Retro Arcade Cabinet (Click to play & increase score!) */}
      <group
        position={[0.48, 0, -1.52]}
        onClick={(e) => {
          e.stopPropagation();
          if (!canTriggerClick(e.delta)) return;
          const nextScore = arcadeScore + 100;
          setArcadeScore(nextScore);
          onActionToast(
            lang === 'id'
              ? `Mesin Arcade: +100 Poin! Total Skor ${nextScore}`
              : `Retro Arcade: +100 Pts! High Score ${nextScore}`,
          );
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[0.78, 0.94, 0.68]} radius={0.03} position={[0, 0.47, 0]} castShadow>
          <meshStandardMaterial map={pbr.carMetallic.map} bumpMap={pbr.darkSlateGrain.bumpMap} color="#2563eb" roughness={0.4} metalness={0.22} />
        </RoundedBox>
        <RoundedBox args={[0.78, 0.88, 0.56]} radius={0.03} position={[0, 1.36, -0.06]} castShadow>
          <meshStandardMaterial map={pbr.carMetallic.map} bumpMap={pbr.darkSlateGrain.bumpMap} color="#1d4ed8" roughness={0.4} metalness={0.22} />
        </RoundedBox>
        <mesh position={[0, 1.66, 0.225]}>
          <planeGeometry args={[0.68, 0.2]} />
          <meshStandardMaterial map={marqueeTex} emissive="#fde047" emissiveIntensity={0.48} />
        </mesh>
        <mesh position={[0, 1.24, 0.23]} rotation={[-0.22, 0, 0]}>
          <planeGeometry args={[0.62, 0.52]} />
          <meshStandardMaterial map={arcadeTex} emissive="#0ea5e9" emissiveIntensity={0.4} />
        </mesh>
        <RoundedBox args={[0.76, 0.1, 0.34]} radius={0.02} position={[0, 0.93, 0.26]} rotation={[0.12, 0, 0]} castShadow>
          <meshStandardMaterial map={pbr.darkSlateGrain.map} color="#18181b" roughness={0.45} />
        </RoundedBox>
        <mesh position={[-0.18, 1.01, 0.3]}>
          <cylinderGeometry args={[0.012, 0.012, 0.09, 8]} />
          <meshStandardMaterial map={pbr.brushedMetal.map} metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[-0.18, 1.06, 0.3]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshPhysicalMaterial color="#ef4444" roughness={0.18} clearcoat={0.9} />
        </mesh>
        {(
          [
            [0.06, 0.26, '#FFE66D'],
            [0.15, 0.26, '#4ECDC4'],
            [0.06, 0.34, '#FF6B6B'],
            [0.15, 0.34, '#a78bfa'],
          ] as const
        ).map(([bx, bz, bcol], bi) => (
          <mesh key={bi} position={[bx, 0.99, bz]}>
            <cylinderGeometry args={[0.025, 0.028, 0.02, 10]} />
            <meshStandardMaterial color={bcol} emissive={bcol} emissiveIntensity={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function CertificatesWall({
  nightMode,
  pbr,
}: {
  nightMode: boolean;
  pbr: StudioPbrLibrary;
}) {
  const makeCertTex = (title: string, subtitle: string, badgeCol: string) => (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
  ) => {
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.fillStyle = '#18181b';
    ctx.font = '900 28px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, 82);
    ctx.fillStyle = '#475569';
    ctx.font = '700 20px Nunito, sans-serif';
    ctx.fillText(subtitle, w / 2, 124);

    ctx.fillStyle = badgeCol;
    ctx.beginPath();
    ctx.arc(w / 2, 186, 26, 0, Math.PI * 2);
    ctx.fill();
  };

  const t1 = useProceduralTexture(makeCertTex('PT PRESHION', 'PKL Industri', '#eab308'), [], 384, 256);
  const t2 = useProceduralTexture(makeCertTex('OSIS SMKN 1', 'Ketua Divisi IT', '#ef4444'), [], 384, 256);
  const t3 = useProceduralTexture(makeCertTex('UKK NASIONAL', 'Multimedia & AV', '#14b8a6'), [], 384, 256);
  const t4 = useProceduralTexture(makeCertTex('TRANSKRIP UKK', 'Asesor Industri', '#8b5cf6'), [], 384, 256);
  const certTextures = [t1, t2, t3, t4];

  return (
    <group position={[5.8, 0, -7.8]}>
      {/* PBR Walnut Credenza + Drawers & Brushed Brass Handles */}
      <RoundedBox args={[3.5, 0.84, 0.68]} radius={0.035} position={[0, 0.42, 0.2]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.furnitureWalnut.map}
          bumpMap={pbr.furnitureWalnut.bumpMap}
          bumpScale={0.016}
          roughnessMap={pbr.furnitureWalnut.roughnessMap}
          roughness={0.56}
        />
      </RoundedBox>
      {([-1.05, 0, 1.05] as const).map((dx) => (
        <group key={dx} position={[dx, 0.44, 0.545]}>
          <RoundedBox args={[0.96, 0.62, 0.03]} radius={0.015}>
            <meshStandardMaterial
              map={pbr.furnitureWalnut.map}
              bumpMap={pbr.furnitureWalnut.bumpMap}
              color="#c89b74"
              roughness={0.52}
            />
          </RoundedBox>
          <RoundedBox args={[0.26, 0.035, 0.04]} radius={0.01} position={[0, 0.14, 0.025]}>
            <meshStandardMaterial
              map={pbr.brushedMetal.map}
              color="#eab308"
              metalness={0.78}
              roughness={0.22}
            />
          </RoundedBox>
        </group>
      ))}

      {/* 2 Metallic Trophy Cups + Ceramic Plant */}
      {([-0.9, 0.15] as const).map((tx, ti) => (
        <group key={tx} position={[tx, 0.84, 0.2]}>
          <RoundedBox args={[0.18, 0.08, 0.18]} radius={0.015} position={[0, 0.04, 0]} castShadow>
            <meshStandardMaterial color="#18181b" roughness={0.42} />
          </RoundedBox>
          <mesh position={[0, 0.15, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.045, 0.14, 10]} />
            <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.26, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.055, 0.16, 16]} />
            <meshStandardMaterial
              color={ti === 0 ? '#facc15' : '#e2e8f0'}
              metalness={0.85}
              roughness={0.18}
            />
          </mesh>
        </group>
      ))}
      <PottedPlant
        position={[1.25, 0.84, 0.2]}
        scale={0.68}
        potColor="#f8fafc"
        clayTex={pbr.terracottaClay}
        foliageTex={pbr.foliageLeaf}
      />

      {([-1.28, -0.43, 0.43, 1.28] as const).map((fx, idx) => {
        const fy = 1.76 + (idx % 2 === 0 ? 0.12 : -0.08);
        return (
          <group key={fx} position={[fx, fy, -0.04]}>
            <RoundedBox args={[0.76, 0.56, 0.055]} radius={0.015} castShadow>
              <meshStandardMaterial color="#18181b" roughness={0.42} />
            </RoundedBox>
            <mesh position={[0, 0, 0.032]}>
              <planeGeometry args={[0.66, 0.46]} />
              <meshBasicMaterial map={certTextures[idx]} />
            </mesh>
            <group position={[0, 0.36, 0.12]}>
              <mesh position={[0, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.015, 0.015, 0.16, 8]} />
                <meshStandardMaterial color="#eab308" metalness={0.78} roughness={0.25} />
              </mesh>
              <RoundedBox args={[0.26, 0.045, 0.07]} radius={0.015}>
                <meshStandardMaterial
                  color="#eab308"
                  emissive="#fde047"
                  emissiveIntensity={nightMode ? 0.9 : 0.25}
                  metalness={0.72}
                  roughness={0.25}
                />
              </RoundedBox>
            </group>
          </group>
        );
      })}
      {nightMode && <pointLight position={[0, 2.35, 0.65]} color="#fef3c7" intensity={2.2} distance={5.5} />}
    </group>
  );
}

export function TerminalStation({
  lang,
  nightMode,
  pbr,
  canTriggerClick,
  onSitAt,
  onActionToast,
}: {
  lang: Lang;
  nightMode: boolean;
  pbr: StudioPbrLibrary;
} & FurnitureInteractProps) {
  const [lampOn, setLampOn] = useState(true);
  const bashTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, w, 52);
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 34px JetBrains Mono, monospace';
      ctx.fillText('lukman@nullsanz:~$ neofetch', 34, 114);
      ctx.fillStyle = '#4ECDC4';
      ctx.font = '700 30px JetBrains Mono, monospace';
      ctx.fillText('OS: Ubuntu LTS VPS (24/7 Live)', 34, 178);
      ctx.fillText('PM2: bot-loker • bot-saluran', 34, 234);
      ctx.fillText('Cmds: help | about | skills | vps', 34, 290);
      ctx.fillStyle = '#FFE66D';
      ctx.fillText('>> CLICK TO OPEN TERMINAL <<', 34, 378);
    },
    [],
    1024,
    512,
  );

  const verticalCodeTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      const colors = ['#4ade80', '#38bdf8', '#facc15', '#f472b6', '#cbd5e1'];
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = colors[i % colors.length];
        const indent = (i % 3) * 18;
        ctx.fillRect(24 + indent, 28 + i * 26, 80 + ((i * 37) % 110), 12);
      }
    },
    [],
    256,
    512,
  );

  return (
    <group position={[8.6, 0, -5.5]}>
      {/* Dark Slate Grain Developer Desk */}
      <RoundedBox args={[1.68, 0.1, 2.26]} radius={0.04} position={[0, 0.78, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.darkSlateGrain.map}
          bumpMap={pbr.darkSlateGrain.bumpMap}
          bumpScale={0.015}
          roughnessMap={pbr.darkSlateGrain.roughnessMap}
          color="#38465c"
          roughness={0.48}
        />
      </RoundedBox>
      <RoundedBox args={[1.45, 0.76, 0.22]} radius={0.03} position={[0, 0.38, -0.88]} castShadow>
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.4} roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[1.45, 0.76, 0.22]} radius={0.03} position={[0, 0.38, 0.88]} castShadow>
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.4} roughness={0.5} />
      </RoundedBox>

      {/* Main Horizontal Bash Monitor */}
      <group position={[0.24, 1.22, -0.22]} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedBox args={[1.28, 0.74, 0.06]} radius={0.025} castShadow>
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.25} />
        </RoundedBox>
        <mesh position={[0, 0, 0.034]}>
          <planeGeometry args={[1.18, 0.64]} />
          <meshStandardMaterial
            map={bashTex}
            emissive="#166534"
            emissiveIntensity={nightMode ? 0.65 : 0.25}
          />
        </mesh>
      </group>

      {/* Secondary Vertical Code/Log Monitor */}
      <group position={[0.2, 1.24, 0.68]} rotation={[0, -Math.PI / 2 - 0.24, 0]}>
        <RoundedBox args={[0.46, 0.82, 0.055]} radius={0.02} castShadow>
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.25} />
        </RoundedBox>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.4, 0.74]} />
          <meshStandardMaterial
            map={verticalCodeTex}
            emissive="#0ea5e9"
            emissiveIntensity={nightMode ? 0.5 : 0.2}
          />
        </mesh>
      </group>

      <RoundedBox args={[0.18, 0.025, 0.5]} radius={0.008} position={[-0.25, 0.84, -0.15]} castShadow>
        <meshStandardMaterial color="#0f172a" roughness={0.42} />
      </RoundedBox>
      <RoundedBox args={[0.12, 0.025, 0.08]} radius={0.01} position={[-0.25, 0.84, 0.28]} castShadow>
        <meshStandardMaterial color="#4ECDC4" roughness={0.38} />
      </RoundedBox>

      {/* Interactive Brushed Metal Articulated Architect Desk Lamp (Click to Toggle!) */}
      <group
        position={[0.18, 0.83, -0.92]}
        onClick={(e) => {
          e.stopPropagation();
          if (!canTriggerClick(e.delta)) return;
          const next = !lampOn;
          setLampOn(next);
          onActionToast(
            lang === 'id'
              ? next
                ? 'Lampu Meja Terminal: Dinyalakan!'
                : 'Lampu Meja Terminal: Dimatikan.'
              : next
                ? 'Terminal Desk Lamp: Turned ON!'
                : 'Terminal Desk Lamp: Turned OFF.',
          );
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.14, 0.04, 14]} />
          <meshStandardMaterial map={pbr.brushedMetal.map} color="#18181b" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[-0.06, 0.28, 0]} rotation={[0, 0, 0.25]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.52, 8]} />
          <meshStandardMaterial map={pbr.brushedMetal.map} metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[-0.22, 0.5, 0]} rotation={[0, 0, -0.55]} castShadow>
          <coneGeometry args={[0.13, 0.18, 14]} />
          <meshStandardMaterial
            color="#FFE66D"
            emissive="#fde047"
            emissiveIntensity={lampOn ? (nightMode ? 1.35 : 0.65) : 0.02}
            roughness={0.35}
          />
        </mesh>
        {lampOn && <pointLight position={[-0.32, 0.42, 0]} color="#fef08a" intensity={nightMode ? 2.8 : 1.1} distance={4.5} />}
      </group>

      <ErgonomicChair
        position={[-1.08, 0, -0.08]}
        rotationY={-Math.PI / 2}
        seatColor="#0f172a"
        pbr={pbr}
        canTriggerClick={canTriggerClick}
        onSitAt={onSitAt}
        seatTarget={{
          id: 'chair-terminal',
          label: { id: 'Kursi Terminal', en: 'Terminal Chair' },
          seatAt: { x: 8.6 - 1.08, z: -5.5 - 0.08 },
          seatY: 0.14,
          approachAt: { x: 6.4, z: -5.58 },
          yaw: Math.PI / 2,
        }}
      />

      {nightMode && <pointLight position={[-0.5, 1.55, -0.3]} color="#4ade80" intensity={2.0} distance={5} />}
    </group>
  );
}
