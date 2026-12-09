import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Lang } from '../../data/portfolioData';
import type { SeatTarget } from '../navigation';
import type { StudioPbrLibrary } from '../pbrTextures';
import { useProceduralTexture } from '../pbrTextures';
import { NpcSpeechBillboard, PottedPlant, RoundedBox, SteamWisps } from '../StudioPrimitives';

interface StudioLivingProps {
  lang: Lang;
  nightMode: boolean;
  pbr: StudioPbrLibrary;
  canTriggerClick: (deltaPx: number) => boolean;
  onSitAt: (seat: SeatTarget) => void;
  onOpenAnulCopy: () => void;
  onActionToast: (message: string) => void;
}

/**
 * Adorable PBR Fur-Textured 3D Studio Cat:
 * - Procedural fur stripe/coat canvas texture + tactile fur bumpMap
 * - Animated swaying tail, twitching ears, blinking glossy eyes, happy bounce when petted!
 */
function StudioCat({
  name,
  variant,
  position,
  rotationY = 0,
  pbr,
  lang,
  canTriggerClick,
  onActionToast,
}: {
  name: string;
  variant: 'tabby' | 'tuxedo';
  position: [number, number, number];
  rotationY?: number;
  pbr: StudioPbrLibrary;
  lang: Lang;
  canTriggerClick: (deltaPx: number) => boolean;
  onActionToast: (message: string) => void;
}) {
  const catRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const [petCount, setPetCount] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const bounceTimerRef = useRef(0);

  const furTex = useProceduralTexture(
    (ctx, w, h) => {
      if (variant === 'tabby') {
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(0, 0, w, h);
        // Warm tabby ginger stripes
        ctx.fillStyle = '#c2590c';
        for (let y = 0; y < h; y += 26) {
          ctx.fillRect(0, y, w, 10);
        }
        // Soft creamy belly patch
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(w * 0.35, h * 0.48, w * 0.3, h * 0.52);
        // Fine fur brush strokes
        for (let i = 0; i < 650; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(120,45,5,0.12)';
          ctx.fillRect((i * 37) % w, (i * 53) % h, 2, 7);
        }
      } else {
        // Tuxedo charcoal & cream coat
        ctx.fillStyle = '#27272a';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(w * 0.32, h * 0.45, w * 0.36, h * 0.55);
        for (let i = 0; i < 600; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.18)';
          ctx.fillRect((i * 41) % w, (i * 29) % h, 2, 7);
        }
      }
    },
    [variant],
    256,
    256,
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (bounceTimerRef.current > 0) {
      bounceTimerRef.current = Math.max(0, bounceTimerRef.current - delta);
    }
    const happyBoost = bounceTimerRef.current > 0 ? 1 : 0;

    if (catRef.current) {
      const hop = happyBoost > 0 ? Math.abs(Math.sin(t * 14)) * 0.08 : 0;
      catRef.current.position.y = hop;
    }
    if (tailRef.current) {
      const wagSpeed = happyBoost > 0 ? 9.5 : 2.6;
      tailRef.current.rotation.z = Math.sin(t * wagSpeed) * (happyBoost > 0 ? 0.52 : 0.28);
    }
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 1.4 + (variant === 'tabby' ? 0 : 2)) * 0.07;
      headRef.current.rotation.y = Math.sin(t * 0.85) * 0.14;
    }
    const blink = (t + (variant === 'tabby' ? 0 : 1.7)) % 4.2 > 4.05 ? 0.15 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = blink;
      rightEyeRef.current.scale.y = blink;
    }
  });

  const primaryCol = variant === 'tabby' ? '#f59e0b' : '#27272a';
  const accentCol = variant === 'tabby' ? '#fef3c7' : '#f8fafc';
  const collarCol = variant === 'tabby' ? '#ef4444' : '#4ECDC4';

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (!canTriggerClick(e.delta)) return;
        const nextCount = petCount + 1;
        setPetCount(nextCount);
        bounceTimerRef.current = 1.6;
        const msg =
          variant === 'tabby'
            ? lang === 'id'
              ? `Meow~ ${name} senang dielus! (${nextCount}x)`
              : `Meow~ ${name} loves pets! (${nextCount}x)`
            : lang === 'id'
              ? `Prrr~ ${name} nemenin ngopi! (${nextCount}x)`
              : `Prrr~ ${name} purrs happily! (${nextCount}x)`;
        setBubble(variant === 'tabby' ? 'Meow~' : 'Prrr~');
        onActionToast(msg);
        window.setTimeout(() => setBubble(null), 2600);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Generous invisible hitbox so mobile thumbs tap the cat reliably */}
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.72, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Woven Rattan Cat Bed Cushion */}
      <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.39, 0.09, 24]} />
        <meshStandardMaterial
          map={pbr.wovenRattan.map}
          bumpMap={pbr.wovenRattan.bumpMap}
          bumpScale={0.018}
          roughness={0.85}
        />
      </mesh>
      <mesh position={[0, 0.085, 0]} receiveShadow>
        <cylinderGeometry args={[0.29, 0.3, 0.04, 22]} />
        <meshStandardMaterial
          color={variant === 'tabby' ? '#bae6fd' : '#fde68a'}
          map={pbr.quiltedFabric.map}
          bumpMap={pbr.quiltedFabric.bumpMap}
          roughness={0.88}
        />
      </mesh>

      <group ref={catRef} position={[0, 0.09, 0]}>
        {/* Sculpted Sitting Cat Body */}
        <mesh position={[0, 0.18, -0.02]} scale={[0.92, 1.08, 1.15]} castShadow>
          <sphereGeometry args={[0.165, 22, 18]} />
          <meshStandardMaterial
            map={furTex}
            bumpMap={pbr.cottonKnit.bumpMap}
            bumpScale={0.015}
            roughness={0.84}
          />
        </mesh>
        {/* Fluffy Cream Chest Ruff */}
        <mesh position={[0, 0.17, 0.12]} scale={[0.85, 0.95, 0.65]} castShadow>
          <sphereGeometry args={[0.11, 16, 14]} />
          <meshStandardMaterial color={accentCol} bumpMap={pbr.cottonKnit.bumpMap} roughness={0.86} />
        </mesh>
        {/* Front Tucked Paws */}
        {([-0.068, 0.068] as const).map((px) => (
          <mesh key={px} position={[px, 0.045, 0.145]} scale={[0.95, 0.72, 1.25]} castShadow>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color={accentCol} roughness={0.85} />
          </mesh>
        ))}

        {/* Collar + Shiny Gold Bell */}
        <mesh position={[0, 0.31, 0.03]} rotation={[Math.PI / 2 + 0.15, 0, 0]}>
          <torusGeometry args={[0.115, 0.018, 10, 20]} />
          <meshStandardMaterial color={collarCol} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.285, 0.145]} castShadow>
          <sphereGeometry args={[0.028, 12, 12]} />
          <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.18} />
        </mesh>

        {/* Expressive Cat Head */}
        <group ref={headRef} position={[0, 0.42, 0.05]}>
          <mesh scale={[1.08, 0.94, 0.98]} castShadow>
            <sphereGeometry args={[0.145, 22, 18]} />
            <meshStandardMaterial
              map={furTex}
              bumpMap={pbr.cottonKnit.bumpMap}
              bumpScale={0.014}
              roughness={0.84}
            />
          </mesh>
          {/* Cute Muzzle Cheeks */}
          {([-0.036, 0.036] as const).map((mx) => (
            <mesh key={mx} position={[mx, -0.025, 0.128]}>
              <sphereGeometry args={[0.038, 12, 12]} />
              <meshStandardMaterial color={accentCol} roughness={0.82} />
            </mesh>
          ))}
          {/* Tiny Pink Nose */}
          <mesh position={[0, -0.005, 0.154]}>
            <sphereGeometry args={[0.018, 10, 10]} />
            <meshStandardMaterial color="#fb7185" roughness={0.4} />
          </mesh>
          {/* Glossy Cat Eyes + Catchlights */}
          {(
            [
              [-0.054, leftEyeRef],
              [0.054, rightEyeRef],
            ] as const
          ).map(([ex, ref], ei) => (
            <group key={ei} position={[ex, 0.025, 0.125]}>
              <mesh ref={ref} scale={[0.9, 1.15, 0.55]}>
                <sphereGeometry args={[0.025, 12, 12]} />
                <meshPhysicalMaterial color="#18181b" roughness={0.06} clearcoat={1} />
              </mesh>
              <mesh position={[0.007, 0.009, 0.014]}>
                <sphereGeometry args={[0.007, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
          {/* Pointed Cat Ears with Pink Inner Ear */}
          {([-1, 1] as const).map((side) => (
            <group key={side} position={[side * 0.095, 0.125, -0.01]} rotation={[0.1, 0, -side * 0.28]}>
              <mesh castShadow>
                <coneGeometry args={[0.052, 0.115, 4]} />
                <meshStandardMaterial color={primaryCol} bumpMap={pbr.cottonKnit.bumpMap} roughness={0.84} />
              </mesh>
              <mesh position={[0, -0.008, 0.022]} scale={[0.6, 0.65, 0.5]}>
                <coneGeometry args={[0.045, 0.09, 4]} />
                <meshStandardMaterial color="#fda4af" roughness={0.75} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Gently Swaying Tail */}
        <group ref={tailRef} position={[0, 0.11, -0.18]}>
          <mesh position={[0, 0.12, -0.07]} rotation={[-0.65, 0, 0]} castShadow>
            <capsuleGeometry args={[0.032, 0.22, 6, 12]} />
            <meshStandardMaterial color={primaryCol} bumpMap={pbr.cottonKnit.bumpMap} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.23, -0.14]} castShadow>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color={accentCol} roughness={0.85} />
          </mesh>
        </group>
      </group>

      {/* Ceramic Food Bowl beside Cat Bed */}
      <group position={[0.46, 0.04, 0.14]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.075, 16]} />
          <meshStandardMaterial map={pbr.terrazzoStone.map} color={collarCol} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.02, 14]} />
          <meshStandardMaterial color="#92400e" roughness={0.9} />
        </mesh>
      </group>

      {bubble && (
        <NpcSpeechBillboard
          text={bubble}
          accent={variant === 'tabby' ? '#FFE66D' : '#4ECDC4'}
          position={[0, 0.98, 0]}
        />
      )}
    </group>
  );
}

/** Real-Time Animated 3D Analog Wall Clock */
function StudioWallClock({ pbr }: { pbr: StudioPbrLibrary }) {
  const hourRef = useRef<THREE.Group>(null);
  const minRef = useRef<THREE.Group>(null);
  const secRef = useRef<THREE.Group>(null);

  const dialTex = useProceduralTexture(
    (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.arc(cx, cy, cx - 4, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.fillStyle = i % 3 === 0 ? '#18181b' : '#64748b';
        ctx.fillRect(-4, -cx + 14, 8, i % 3 === 0 ? 22 : 12);
        ctx.restore();
      }
      ctx.fillStyle = '#0f766e';
      ctx.font = '900 22px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('null.cloud', cx, cy + 56);
    },
    [],
    256,
    256,
  );

  useFrame(() => {
    const now = new Date();
    const s = now.getSeconds() + now.getMilliseconds() / 1000;
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    if (secRef.current) secRef.current.rotation.z = -(s / 60) * Math.PI * 2;
    if (minRef.current) minRef.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (hourRef.current) hourRef.current.rotation.z = -(h / 12) * Math.PI * 2;
  });

  return (
    <group position={[0, 2.38, -7.98]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.08, 28]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.55} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0, 0.044]}>
        <circleGeometry args={[0.37, 28]} />
        <meshBasicMaterial map={dialTex} />
      </mesh>
      <group ref={hourRef} position={[0, 0, 0.052]}>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.028, 0.2, 0.01]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
      </group>
      <group ref={minRef} position={[0, 0, 0.056]}>
        <mesh position={[0, 0.135, 0]}>
          <boxGeometry args={[0.02, 0.27, 0.01]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
      </group>
      <group ref={secRef} position={[0, 0, 0.06]}>
        <mesh position={[0, 0.145, 0]}>
          <boxGeometry args={[0.01, 0.3, 0.008]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.065]}>
        <sphereGeometry args={[0.024, 10, 10]} />
        <meshStandardMaterial color="#eab308" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

/** Dual Hi-Fi Studio Monitor Speakers with Subtle Pulsing Kevlar Cones */
function StudioHiFiSpeaker({ position, pbr }: { position: [number, number, number]; pbr: StudioPbrLibrary }) {
  const coneRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (coneRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 8.5) * 0.045;
      coneRef.current.scale.set(s, s, 1);
    }
  });
  return (
    <group position={position}>
      <RoundedBox args={[0.38, 0.72, 0.34]} radius={0.025} position={[0, 0.36, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.furnitureWalnut.map}
          bumpMap={pbr.furnitureWalnut.bumpMap}
          bumpScale={0.016}
          roughness={0.62}
        />
      </RoundedBox>
      <RoundedBox args={[0.32, 0.64, 0.03]} radius={0.01} position={[0, 0.36, 0.165]}>
        <meshStandardMaterial map={pbr.darkSlateGrain.map} color="#18181b" roughness={0.48} />
      </RoundedBox>
      <mesh ref={coneRef} position={[0, 0.26, 0.185]}>
        <circleGeometry args={[0.11, 20]} />
        <meshStandardMaterial color="#eab308" roughness={0.4} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.26, 0.192]}>
        <sphereGeometry args={[0.034, 12, 12]} />
        <meshStandardMaterial color="#18181b" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.52, 0.185]}>
        <circleGeometry args={[0.052, 16]} />
        <meshStandardMaterial color="#4ECDC4" roughness={0.35} metalness={0.35} />
      </mesh>
    </group>
  );
}

/** Sunlit Outdoor Bistro Cafe Table + 2 Clickable Woven-Rattan Chairs */
function OutdoorBistroCorner({
  lang,
  pbr,
  canTriggerClick,
  onSitAt,
  onActionToast,
}: {
  lang: Lang;
  pbr: StudioPbrLibrary;
  canTriggerClick: (deltaPx: number) => boolean;
  onSitAt: (seat: SeatTarget) => void;
  onActionToast: (message: string) => void;
}) {
  return (
    <group position={[5.25, 0, 4.35]}>
      {/* Round Terrazzo Stone Bistro Table */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.56, 0.06, 24]} />
        <meshStandardMaterial
          map={pbr.terrazzoStone.map}
          bumpMap={pbr.terrazzoStone.bumpMap}
          bumpScale={0.014}
          roughness={0.55}
        />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 0.72, 12]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.55} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.3, 0.05, 16]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.55} roughness={0.38} />
      </mesh>

      {/* Striped Bistro Parasol Umbrella — raycast disabled so clicks pass straight to chairs underneath! */}
      <mesh position={[0, 1.56, 0]} raycast={() => null} castShadow>
        <cylinderGeometry args={[0.025, 0.028, 1.75, 10]} />
        <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.38, 0]} raycast={() => null} castShadow>
        <coneGeometry args={[1.38, 0.44, 10]} />
        <meshStandardMaterial
          map={pbr.awningCanvas.map}
          bumpMap={pbr.awningCanvas.bumpMap}
          color="#4ECDC4"
          roughness={0.82}
        />
      </mesh>

      {/* Steaming Ceramic Coffee Cups + Croissant Plate on Bistro Table */}
      <group
        position={[-0.18, 0.79, 0.14]}
        onClick={(e) => {
          e.stopPropagation();
          if (!canTriggerClick(e.delta)) return;
          onActionToast(
            lang === 'id'
              ? 'Ngopi santai di teras null.cloud — nikmat!'
              : 'Enjoying artisan coffee on the null.cloud terrace!',
          );
        }}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.045, 0.038, 0.09, 12]} />
          <meshStandardMaterial map={pbr.terracottaClay.map} color="#fffbeb" roughness={0.36} />
        </mesh>
        <SteamWisps position={[0, 0.07, 0]} />
      </group>
      <mesh position={[0.18, 0.765, -0.1]} castShadow>
        <cylinderGeometry args={[0.11, 0.09, 0.02, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.32} />
      </mesh>
      <mesh position={[0.18, 0.795, -0.1]} rotation={[0, 0.4, 0]} castShadow>
        <torusGeometry args={[0.05, 0.024, 8, 14, Math.PI * 1.3]} />
        <meshStandardMaterial color="#d97706" roughness={0.65} />
      </mesh>

      {/* 2 Clickable Woven-Rattan Terrace Chairs */}
      {(
        [
          { id: 'bistro-chair-west', cx: -0.92, rotY: Math.PI / 2, yaw: Math.PI / 2, apX: 4.15, apZ: 4.95, labelId: 'Kursi Kafe Teras Kiri', labelEn: 'Terrace Cafe Chair L' },
          { id: 'bistro-chair-east', cx: 0.92, rotY: -Math.PI / 2, yaw: -Math.PI / 2, apX: 6.78, apZ: 4.35, labelId: 'Kursi Kafe Teras Kanan', labelEn: 'Terrace Cafe Chair R' },
        ] as const
      ).map((ch) => (
        <group
          key={ch.id}
          position={[ch.cx, 0, 0]}
          rotation={[0, ch.rotY, 0]}
          onClick={(e) => {
            e.stopPropagation();
            if (!canTriggerClick(e.delta)) return;
            onSitAt({
              id: ch.id,
              label: { id: ch.labelId, en: ch.labelEn },
              seatAt: { x: 5.25 + ch.cx, z: 4.35 },
              seatY: 0.14,
              approachAt: { x: ch.apX, z: ch.apZ },
              yaw: ch.yaw,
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
          {/* Enlarged invisible click hitbox for easy tapping */}
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[0.78, 0.96, 0.78]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          {([-0.18, 0.18] as const).map((lx) =>
            ([-0.18, 0.18] as const).map((lz) => (
              <mesh key={`${lx}-${lz}`} position={[lx, 0.22, lz]} castShadow>
                <cylinderGeometry args={[0.02, 0.018, 0.44, 8]} />
                <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.65} />
              </mesh>
            )),
          )}
          <RoundedBox args={[0.46, 0.07, 0.46]} radius={0.025} position={[0, 0.44, 0]} castShadow>
            <meshStandardMaterial
              map={pbr.wovenRattan.map}
              bumpMap={pbr.wovenRattan.bumpMap}
              bumpScale={0.02}
              roughness={0.82}
            />
          </RoundedBox>
          <RoundedBox args={[0.46, 0.44, 0.06]} radius={0.025} position={[0, 0.68, -0.2]} castShadow>
            <meshStandardMaterial
              map={pbr.wovenRattan.map}
              bumpMap={pbr.wovenRattan.bumpMap}
              bumpScale={0.02}
              roughness={0.82}
            />
          </RoundedBox>
        </group>
      ))}
    </group>
  );
}

/** Vintage Mint Studio Bicycle parked on the East Terrace */
function VintageBicycle({ pbr }: { pbr: StudioPbrLibrary }) {
  return (
    <group position={[8.25, 0, 3.85]} rotation={[0, -0.28, 0]}>
      {([-0.46, 0.46] as const).map((wx) => (
        <group key={wx} position={[wx, 0.32, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.3, 0.036, 10, 22]} />
            <meshStandardMaterial map={pbr.tireTread.map} color="#18181b" roughness={0.86} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.26, 0.014, 8, 20]} />
            <meshStandardMaterial map={pbr.brushedMetal.map} color="#cbd5e1" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {/* Frame Tubes */}
      <mesh position={[0, 0.56, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.72, 8]} />
        <meshStandardMaterial map={pbr.carMetallic.map} color="#4ECDC4" metalness={0.35} roughness={0.3} />
      </mesh>
      <mesh position={[0.38, 0.58, 0]} rotation={[0, 0, 0.22]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.56, 8]} />
        <meshStandardMaterial map={pbr.carMetallic.map} color="#4ECDC4" metalness={0.35} roughness={0.3} />
      </mesh>
      <mesh position={[-0.28, 0.52, 0]} rotation={[0, 0, -0.25]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.46, 8]} />
        <meshStandardMaterial map={pbr.carMetallic.map} color="#4ECDC4" metalness={0.35} roughness={0.3} />
      </mesh>
      {/* Leather Saddle & Rattan Front Basket */}
      <RoundedBox args={[0.2, 0.05, 0.12]} radius={0.02} position={[-0.3, 0.74, 0]} castShadow>
        <meshStandardMaterial map={pbr.leatherMatte.map} color="#78350f" roughness={0.68} />
      </RoundedBox>
      <mesh position={[0.34, 0.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.42, 8]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#94a3b8" metalness={0.75} />
      </mesh>
      <RoundedBox args={[0.22, 0.18, 0.26]} radius={0.02} position={[0.52, 0.72, 0]} castShadow>
        <meshStandardMaterial map={pbr.wovenRattan.map} bumpMap={pbr.wovenRattan.bumpMap} roughness={0.82} />
      </RoundedBox>
    </group>
  );
}

/**
 * Interactive 3D Anul Copy Centre Photocopier Machine & Standing X-Banner
 * Clicking runs an animated green scanner sweep + opens Anul Copy Centre showcase linking to https://anulcopycentre.vercel.app
 */
function AnulCopyCentreBooth({
  lang,
  nightMode,
  pbr,
  canTriggerClick,
  onOpenAnulCopy,
  onActionToast,
}: {
  lang: Lang;
  nightMode: boolean;
  pbr: StudioPbrLibrary;
  canTriggerClick: (deltaPx: number) => boolean;
  onOpenAnulCopy: () => void;
  onActionToast: (message: string) => void;
}) {
  const scanBarRef = useRef<THREE.Mesh>(null);
  const paperOutRef = useRef<THREE.Mesh>(null);
  const scanTimerRef = useRef(0);

  const bannerTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#FAF7EE';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#00983A';
      ctx.fillRect(0, 0, w, 152);
      ctx.strokeStyle = '#141210';
      ctx.lineWidth = 14;
      ctx.strokeRect(8, 8, w - 16, h - 16);

      ctx.fillStyle = '#FFE600';
      ctx.font = '900 42px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ANUL COPY', w / 2, 68);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 34px Nunito, sans-serif';
      ctx.fillText('CENTRE', w / 2, 118);

      ctx.fillStyle = '#141210';
      ctx.font = '900 24px Nunito, sans-serif';
      ctx.fillText('FOTOKOPI • PRINT', w / 2, 208);
      ctx.fillText('JILID • KARTU PVC', w / 2, 246);
      ctx.fillStyle = '#00983A';
      ctx.font = '800 21px JetBrains Mono, monospace';
      ctx.fillText('JATISARI & CIKALONG', w / 2, 302);

      ctx.fillStyle = '#FFE600';
      ctx.fillRect(28, 344, w - 56, 84);
      ctx.strokeStyle = '#141210';
      ctx.lineWidth = 8;
      ctx.strokeRect(28, 344, w - 56, 84);
      ctx.fillStyle = '#141210';
      ctx.font = '900 25px Nunito, sans-serif';
      ctx.fillText(lang === 'id' ? 'KLIK BUKA WEB →' : 'OPEN WEBSITE →', w / 2, 396);
    },
    [lang],
    320,
    480,
  );

  useFrame(({ clock }, delta) => {
    if (scanTimerRef.current > 0) {
      scanTimerRef.current = Math.max(0, scanTimerRef.current - delta);
    }
    const active = scanTimerRef.current > 0;
    const t = clock.getElapsedTime();
    if (scanBarRef.current) {
      scanBarRef.current.position.x = active
        ? Math.sin(t * 7.5) * 0.2
        : Math.sin(t * 1.4) * 0.16;
    }
    if (paperOutRef.current) {
      const slide = active ? 0.36 + (1 - scanTimerRef.current / 2.2) * 0.14 : 0.34;
      paperOutRef.current.position.x = slide;
    }
  });

  const handleInteract = (e: { stopPropagation: () => void; delta: number }) => {
    e.stopPropagation();
    if (!canTriggerClick(e.delta)) return;
    scanTimerRef.current = 2.2;
    onActionToast(
      lang === 'id'
        ? 'Anul Copy Centre: Fotokopi & Print siap — membuka info web!'
        : 'Anul Copy Centre: Photocopier scanning — opening website info!',
    );
    onOpenAnulCopy();
  };

  return (
    <group
      position={[2.78, 0.044, 3.58]}
      onClick={handleInteract}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Enlarged invisible hitbox covering both X-Banner & Photocopier */}
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[1.45, 1.75, 0.92]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Standing X-Banner (Left side of booth) */}
      <group position={[-0.38, 0, -0.02]} rotation={[0, -0.14, 0]}>
        {/* X-Stand Tripod Base */}
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[0.54, 0.04, 0.34]} />
          <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.55} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.86, -0.08]} rotation={[-0.08, 0, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.02, 1.66, 8]} />
          <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.6} roughness={0.32} />
        </mesh>
        {/* Crisp Printed Standing Banner Board */}
        <RoundedBox args={[0.68, 1.38, 0.04]} radius={0.015} position={[0, 0.96, 0]} rotation={[-0.08, 0, 0]} castShadow>
          <meshStandardMaterial color="#141210" roughness={0.45} />
        </RoundedBox>
        <mesh position={[0, 0.96, 0.024]} rotation={[-0.08, 0, 0]}>
          <planeGeometry args={[0.64, 1.32]} />
          <meshStandardMaterial
            map={bannerTex}
            emissive="#00983A"
            emissiveIntensity={nightMode ? 0.32 : 0.06}
            roughness={0.45}
          />
        </mesh>
      </group>

      {/* Commercial Multifunction Photocopier Machine (Right side of booth) */}
      <group position={[0.32, 0, 0.04]} rotation={[0, -0.18, 0]}>
        {/* Heavy Paper-Tray Base Cabinet */}
        <RoundedBox args={[0.64, 0.84, 0.56]} radius={0.035} position={[0, 0.42, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={pbr.terrazzoStone.map} color="#f8fafc" roughness={0.52} />
        </RoundedBox>
        {/* Anul Brand Green Accent Stripe */}
        <RoundedBox args={[0.66, 0.09, 0.57]} radius={0.015} position={[0, 0.72, 0]}>
          <meshStandardMaterial color="#00983A" roughness={0.42} />
        </RoundedBox>
        {/* 2 Recessed A4/F4 Paper Feed Drawers */}
        {([0.2, 0.46] as const).map((dy) => (
          <group key={dy} position={[0, dy, 0.285]}>
            <RoundedBox args={[0.52, 0.2, 0.025]} radius={0.01}>
              <meshStandardMaterial map={pbr.darkSlateGrain.map} color="#e2e8f0" roughness={0.55} />
            </RoundedBox>
            <RoundedBox args={[0.18, 0.03, 0.03]} radius={0.008} position={[0, 0.04, 0.018]}>
              <meshStandardMaterial color="#334155" roughness={0.4} />
            </RoundedBox>
          </group>
        ))}
        {/* Dark Scanner Deck + Glowing Green Scan Laser Bar */}
        <RoundedBox args={[0.66, 0.14, 0.56]} radius={0.025} position={[0, 0.9, 0]} castShadow>
          <meshStandardMaterial map={pbr.darkSlateGrain.map} color="#1e293b" roughness={0.45} />
        </RoundedBox>
        <mesh ref={scanBarRef} position={[0, 0.91, 0.285]}>
          <boxGeometry args={[0.05, 0.045, 0.02]} />
          <meshStandardMaterial color="#22c55e" emissive="#4ade80" emissiveIntensity={1.9} />
        </mesh>
        {/* Top ADF Document Feeder Hood */}
        <RoundedBox args={[0.58, 0.11, 0.46]} radius={0.03} position={[-0.02, 1.03, -0.02]} castShadow>
          <meshStandardMaterial color="#f1f5f9" roughness={0.46} />
        </RoundedBox>
        {/* Illuminated Control Panel + Green Start Copy Button */}
        <RoundedBox args={[0.24, 0.08, 0.14]} radius={0.015} position={[0.16, 1.01, 0.26]} rotation={[0.42, 0, 0]}>
          <meshStandardMaterial color="#0f172a" roughness={0.35} />
        </RoundedBox>
        <mesh position={[0.23, 1.03, 0.3]}>
          <cylinderGeometry args={[0.024, 0.024, 0.02, 12]} />
          <meshStandardMaterial color="#00983A" emissive="#22c55e" emissiveIntensity={1.3} />
        </mesh>
        {/* Side Paper Output Tray + Freshly Printed A4 Sheet */}
        <RoundedBox args={[0.24, 0.02, 0.34]} radius={0.008} position={[0.4, 0.78, 0]} rotation={[0, 0, -0.18]}>
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </RoundedBox>
        <mesh ref={paperOutRef} position={[0.36, 0.81, 0]} rotation={[0, 0, -0.12]} castShadow>
          <boxGeometry args={[0.22, 0.016, 0.28]} />
          <meshStandardMaterial color="#ffffff" roughness={0.65} />
        </mesh>
      </group>
    </group>
  );
}

export function StudioLivingProps({
  lang,
  nightMode,
  pbr,
  canTriggerClick,
  onSitAt,
  onOpenAnulCopy,
  onActionToast,
}: StudioLivingProps) {
  const posterTex1 = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#FFE66D';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 14;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.fillStyle = '#18181b';
      ctx.font = '900 44px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BUILD.', w / 2, 110);
      ctx.fillStyle = '#e11d48';
      ctx.fillText('SHIP.', w / 2, 180);
      ctx.fillStyle = '#0f766e';
      ctx.fillText('REPEAT.', w / 2, 250);
      ctx.fillStyle = '#18181b';
      ctx.font = '700 22px JetBrains Mono, monospace';
      ctx.fillText('null.cloud', w / 2, 330);
    },
    [],
    256,
    384,
  );

  const posterTex2 = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#4ECDC4';
      ctx.lineWidth = 12;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#4ECDC4';
      ctx.beginPath();
      ctx.arc(w / 2, 140, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE66D';
      ctx.font = '900 34px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COZY CODE', w / 2, 265);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 20px JetBrains Mono, monospace';
      ctx.fillText('EST. 2026', w / 2, 315);
    },
    [],
    256,
    384,
  );

  return (
    <group>
      {/* === 2 EXPRESSIVE PBR FUR-TEXTURED 3D STUDIO CATS === */}
      {/* 1. Mochi (Orange Tabby) lounging indoors near the Cinema Rug */}
      <StudioCat
        name="Mochi"
        variant="tabby"
        position={[4.55, 0.052, -2.55]}
        rotationY={-0.65}
        pbr={pbr}
        lang={lang}
        canTriggerClick={canTriggerClick}
        onActionToast={onActionToast}
      />

      {/* 2. Neko (Tuxedo Cat) welcoming guests near the Front Coffee Cart */}
      <StudioCat
        name="Neko"
        variant="tuxedo"
        position={[-3.25, 0.044, 5.1]}
        rotationY={0.45}
        pbr={pbr}
        lang={lang}
        canTriggerClick={canTriggerClick}
        onActionToast={onActionToast}
      />

      {/* === REAL-TIME ANALOG WALL CLOCK === */}
      <StudioWallClock pbr={pbr} />

      {/* === FRAMED STUDIO ART POSTERS ON NORTH WALL === */}
      <group position={[-2.15, 1.98, -7.98]}>
        <RoundedBox args={[0.78, 1.08, 0.05]} radius={0.015} castShadow>
          <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.55} />
        </RoundedBox>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.66, 0.96]} />
          <meshBasicMaterial map={posterTex1} />
        </mesh>
      </group>
      <group position={[2.15, 1.98, -7.98]}>
        <RoundedBox args={[0.78, 1.08, 0.05]} radius={0.015} castShadow>
          <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.55} />
        </RoundedBox>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.66, 0.96]} />
          <meshBasicMaterial map={posterTex2} />
        </mesh>
      </group>

      {/* === DUAL HI-FI STUDIO MONITOR SPEAKERS === */}
      <StudioHiFiSpeaker position={[-1.4, 0.052, -7.65]} pbr={pbr} />
      <StudioHiFiSpeaker position={[1.4, 0.052, -7.65]} pbr={pbr} />

      {/* === INDOOR COFFEE & WATER DISPENSER BAR (Interactive!) === */}
      <group
        position={[-3.5, 0.052, -7.55]}
        onClick={(e) => {
          e.stopPropagation();
          if (!canTriggerClick(e.delta)) return;
          onActionToast(
            lang === 'id'
              ? 'Isi ulang air mineral & snack studio — tetap terhidrasi!'
              : 'Refilled fresh water & studio snacks — stay hydrated!',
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
        <RoundedBox args={[1.18, 0.86, 0.62]} radius={0.03} position={[0, 0.43, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={pbr.furnitureWalnut.map}
            bumpMap={pbr.furnitureWalnut.bumpMap}
            bumpScale={0.016}
            roughness={0.62}
          />
        </RoundedBox>
        <RoundedBox args={[1.24, 0.07, 0.66]} radius={0.02} position={[0, 0.88, 0]} castShadow>
          <meshStandardMaterial
            map={pbr.terrazzoStone.map}
            bumpMap={pbr.terrazzoStone.bumpMap}
            roughness={0.48}
          />
        </RoundedBox>
        {/* Glossy Water Dispenser Jug */}
        <RoundedBox args={[0.3, 0.44, 0.3]} radius={0.03} position={[-0.3, 1.13, 0]} castShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </RoundedBox>
        <mesh position={[-0.3, 1.54, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 0.38, 18]} />
          <meshPhysicalMaterial
            color="#7dd3fc"
            transparent
            opacity={0.72}
            roughness={0.08}
            clearcoat={1}
          />
        </mesh>
        {/* Ceramic Snack Jar + 2 Mugs */}
        <mesh position={[0.25, 1.02, -0.05]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.22, 16]} />
          <meshStandardMaterial map={pbr.terracottaClay.map} color="#FFE66D" roughness={0.42} />
        </mesh>
        <mesh position={[0.05, 0.97, 0.14]} castShadow>
          <cylinderGeometry args={[0.042, 0.038, 0.1, 12]} />
          <meshStandardMaterial color="#4ECDC4" roughness={0.38} />
        </mesh>
      </group>

      {/* === LUSH INDOOR MONSTERA CORNER PLANTS === */}
      <PottedPlant
        position={[-9.25, 0.052, -7.25]}
        scale={1.15}
        potColor="#e2e8f0"
        clayTex={pbr.terrazzoStone}
        foliageTex={pbr.foliageLeaf}
      />
      <PottedPlant
        position={[3.45, 0.052, -7.45]}
        scale={0.95}
        potColor="#d97706"
        clayTex={pbr.terracottaClay}
        foliageTex={pbr.foliageLeaf}
      />

      {/* === SUNLIT OUTDOOR BISTRO CAFE TABLE + 2 CLICKABLE RATTAN CHAIRS === */}
      <OutdoorBistroCorner
        lang={lang}
        pbr={pbr}
        canTriggerClick={canTriggerClick}
        onSitAt={onSitAt}
        onActionToast={onActionToast}
      />

      {/* === ANUL COPY CENTRE 3D PHOTOCOPIER BOOTH & X-BANNER === */}
      <AnulCopyCentreBooth
        lang={lang}
        nightMode={nightMode}
        pbr={pbr}
        canTriggerClick={canTriggerClick}
        onOpenAnulCopy={onOpenAnulCopy}
        onActionToast={onActionToast}
      />

      {/* === VINTAGE MINT STUDIO BICYCLE ON EAST TERRACE === */}
      <VintageBicycle pbr={pbr} />

      {/* === CLASSIC STUDIO MAILBOX ON WEST TERRACE === */}
      <group
        position={[-7.85, 0.044, 4.95]}
        rotation={[0, 0.25, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (!canTriggerClick(e.delta)) return;
          onActionToast(
            lang === 'id'
              ? 'Kotak Surat null.cloud: 0 spam, siap terima proyek baru!'
              : 'null.cloud Mailbox: 0 spam, open for new projects!',
          );
        }}
      >
        <mesh position={[0, 0.56, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.05, 1.12, 10]} />
          <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.7} />
        </mesh>
        <RoundedBox args={[0.3, 0.26, 0.48]} radius={0.09} position={[0, 1.18, 0]} castShadow>
          <meshStandardMaterial
            map={pbr.carMetallic.map}
            color="#ef4444"
            metalness={0.3}
            roughness={0.36}
          />
        </RoundedBox>
        {/* Little red raised flag */}
        <RoundedBox args={[0.03, 0.16, 0.04]} radius={0.01} position={[0.17, 1.24, 0.06]}>
          <meshStandardMaterial color="#FFE66D" roughness={0.4} />
        </RoundedBox>
      </group>

      {nightMode && <pointLight position={[5.25, 2.0, 4.35]} color="#fef08a" intensity={1.8} distance={5.5} />}
    </group>
  );
}
