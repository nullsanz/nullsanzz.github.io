import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useCottonKnitTexture, useProceduralTexture } from './pbrTextures';
import { NpcSpeechBillboard, RoundedBox } from './StudioPrimitives';

export type CharacterVariant = 'visitor' | 'lukman' | 'barista';

interface StudioCharacterProps {
  variant: CharacterVariant;
  walking?: boolean;
  sitting?: boolean;
  holdingCoffee?: boolean;
  happyPulse?: number;
  bubbleText?: string;
  bubbleAccent?: string;
  onClick?: (deltaPx: number) => void;
}

const VARIANT_PALETTE = {
  visitor: {
    skin: '#f3c39b',
    hair: '#1d1b24',
    top: '#2563eb',
    innerShirt: '#f8fafc',
    accent: '#FFE66D',
    pants: '#242b38',
    shoe: '#1e293b',
    shoeAccent: '#4ECDC4',
    hasGlasses: false,
    hasHeadset: true,
    hasBackpack: true,
    hasHijab: false,
    hasApron: false,
    waveIdle: false,
  },
  lukman: {
    skin: '#f2be94',
    hair: '#1a1821',
    top: '#e05a47',
    innerShirt: '#fffbeb',
    accent: '#FFE66D',
    pants: '#1f2430',
    shoe: '#18181b',
    shoeAccent: '#FF6B6B',
    hasGlasses: true,
    hasHeadset: true,
    hasBackpack: false,
    hasHijab: false,
    hasApron: false,
    waveIdle: true,
  },
  barista: {
    skin: '#f7cfb2',
    hair: '#2a211d',
    top: '#fef3c7',
    innerShirt: '#ffffff',
    accent: '#0f766e',
    pants: '#44372d',
    shoe: '#3f2e22',
    shoeAccent: '#d97706',
    hasGlasses: false,
    hasHeadset: false,
    hasBackpack: false,
    hasHijab: true,
    hasApron: true,
    waveIdle: false,
  },
} as const;

export function StudioCharacter({
  variant,
  walking = false,
  sitting = false,
  holdingCoffee = false,
  happyPulse = 0,
  bubbleText,
  bubbleAccent = '#FFE66D',
  onClick,
}: StudioCharacterProps) {
  const cfg = VARIANT_PALETTE[variant];
  const bodyGroup = useRef<THREE.Group>(null);
  const torsoGroup = useRef<THREE.Group>(null);
  const headGroup = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftEye = useRef<THREE.Group>(null);
  const rightEye = useRef<THREE.Group>(null);
  const hopTimerRef = useRef(0);
  const lastPulseRef = useRef(happyPulse);
  const [hovered, setHovered] = useState(false);

  const fabric = useCottonKnitTexture();

  // High-res stylized face texture (+Z aligned at u = 0.5 when sphere rotated -PI/2)
  const faceTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = cfg.skin;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      // Warm soft cheek blush
      ([-50, 50] as const).forEach((bx) => {
        const g = ctx.createRadialGradient(cx + bx, cy + 20, 3, cx + bx, cy + 20, 24);
        g.addColorStop(0, 'rgba(244, 114, 132, 0.36)');
        g.addColorStop(0.65, 'rgba(244, 114, 132, 0.12)');
        g.addColorStop(1, 'rgba(244, 114, 132, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx + bx, cy + 20, 24, 0, Math.PI * 2);
        ctx.fill();
      });

      // Clean sculpted eyebrows
      ctx.strokeStyle = cfg.hair;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx - 31, cy - 17, 14, Math.PI * 1.15, Math.PI * 1.82);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 31, cy - 17, 14, Math.PI * 1.18, Math.PI * 1.85);
      ctx.stroke();

      // Subtle nose shadow
      ctx.fillStyle = 'rgba(130, 74, 48, 0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 11, 4.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm confident smile
      ctx.strokeStyle = '#7c3f34';
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + 19, 13, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
    },
    [cfg.skin, cfg.hair],
    512,
    256,
  );

  // Brushed satin hair strand sheen texture
  const hairTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = cfg.hair;
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
        ctx.fillRect(x, 0, 2, h);
      }
      const g = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.45);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.14)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, h * 0.2, w, h * 0.25);
    },
    [cfg.hair],
    256,
    256,
  );

  // Bespoke jacket / hoodie / barista shirt texture
  const torsoTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = cfg.top;
      ctx.fillRect(0, 0, w, h);

      // Subtle woven fleece/cotton texture
      for (let y = 0; y < h; y += 5) {
        ctx.fillStyle = y % 10 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.04)';
        ctx.fillRect(0, y, w, 2);
      }

      if (variant === 'visitor') {
        // Open front zip jacket showing crisp white inner tee at u=0.5 (+Z front)
        ctx.fillStyle = cfg.innerShirt;
        ctx.fillRect(w * 0.43, 0, w * 0.14, h);
        // Zipper metallic trims along jacket opening
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(w * 0.422, 0, 4, h);
        ctx.fillRect(w * 0.568, 0, 4, h);
        // Minimalist yellow chest logo accent
        ctx.fillStyle = cfg.accent;
        ctx.fillRect(w * 0.47, h * 0.34, 16, 12);
      } else if (variant === 'lukman') {
        // Coral hoodie front studio emblem + ribbed waist hem
        ctx.fillStyle = '#FFFDF7';
        ctx.fillRect(w * 0.44, h * 0.32, 30, 8);
        ctx.fillStyle = '#FFE66D';
        ctx.fillRect(w * 0.44, h * 0.37, 20, 6);
      }

      // Ribbed bottom waist hem
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, h - 28, w, 28);
      for (let x = 0; x < w; x += 8) {
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(x, h - 28, 2, 28);
      }
    },
    [variant, cfg.top, cfg.innerShirt, cfg.accent],
    256,
    256,
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (happyPulse !== lastPulseRef.current) {
      lastPulseRef.current = happyPulse;
      hopTimerRef.current = 1.25;
    }
    if (hopTimerRef.current > 0) {
      hopTimerRef.current = Math.max(0, hopTimerRef.current - delta);
    }
    const isEmoting = hopTimerRef.current > 0;
    const stride = walking && !sitting ? Math.sin(t * 12) * 0.56 : 0;

    if (leftLeg.current && rightLeg.current) {
      const targetLeftLegX = sitting ? -1.42 : stride;
      const targetRightLegX = sitting ? -1.42 : -stride;
      const targetLegZ = sitting ? 0.08 : 0;
      leftLeg.current.rotation.x = THREE.MathUtils.lerp(leftLeg.current.rotation.x, targetLeftLegX, 0.25);
      rightLeg.current.rotation.x = THREE.MathUtils.lerp(rightLeg.current.rotation.x, targetRightLegX, 0.25);
      leftLeg.current.position.z = THREE.MathUtils.lerp(leftLeg.current.position.z, targetLegZ, 0.25);
      rightLeg.current.position.z = THREE.MathUtils.lerp(rightLeg.current.position.z, targetLegZ, 0.25);
    }

    if (leftArm.current && rightArm.current) {
      const targetLeftArmX = sitting ? -0.58 + Math.sin(t * 3.1) * 0.05 : -stride * 0.82;
      leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, targetLeftArmX, 0.25);
      if ((cfg.waveIdle || isEmoting) && !walking && !sitting && !holdingCoffee) {
        // Friendly wave animation (Lukman idle or any character on interaction!)
        const waveSpeed = isEmoting ? 10.5 : 5.2;
        rightArm.current.rotation.z = THREE.MathUtils.lerp(
          rightArm.current.rotation.z,
          2.45 + Math.sin(t * waveSpeed) * 0.34,
          0.22,
        );
        rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, 0.25, 0.2);
      } else if (holdingCoffee) {
        // Hold steaming coffee cup steadily in front with right hand
        rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, -0.06, 0.22);
        rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, -0.92, 0.22);
      } else {
        const targetRightArmX = sitting ? -0.58 - Math.sin(t * 3.1) * 0.05 : stride * 0.82;
        rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, 0, 0.2);
        rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, targetRightArmX, 0.25);
      }
    }

    if (bodyGroup.current) {
      const happyHop = isEmoting && !sitting ? Math.abs(Math.sin(t * 13)) * 0.11 : 0;
      const bounceY = sitting
        ? -0.14 + Math.sin(t * 2.0) * 0.006
        : walking
          ? Math.abs(Math.sin(t * 12)) * 0.052
          : Math.sin(t * 2.2) * 0.01 + happyHop;
      bodyGroup.current.position.y = THREE.MathUtils.lerp(bodyGroup.current.position.y, bounceY, 0.25);
    }

    if (torsoGroup.current) {
      // Natural slight forward lean & torso counter-twist while walking
      const targetLean = sitting ? 0.04 : walking ? 0.09 : 0;
      const targetTwist = walking && !sitting ? Math.sin(t * 12) * 0.07 : 0;
      torsoGroup.current.rotation.x = THREE.MathUtils.lerp(torsoGroup.current.rotation.x, targetLean, 0.2);
      torsoGroup.current.rotation.y = THREE.MathUtils.lerp(torsoGroup.current.rotation.y, targetTwist, 0.2);
    }

    if (headGroup.current) {
      const targetZ = walking ? 0 : Math.sin(t * 1.2) * 0.025;
      const targetY = walking ? 0 : Math.sin(t * 0.7) * 0.07;
      headGroup.current.rotation.z = THREE.MathUtils.lerp(headGroup.current.rotation.z, targetZ, 0.18);
      headGroup.current.rotation.y = THREE.MathUtils.lerp(headGroup.current.rotation.y, targetY, 0.18);
    }

    const blinkCycle = t % 4.0;
    const eyeScaleY = blinkCycle > 3.85 ? 0.12 : 1;
    if (leftEye.current && rightEye.current) {
      leftEye.current.scale.y = eyeScaleY;
      rightEye.current.scale.y = eyeScaleY;
    }
  });

  return (
    <group
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick(e.delta);
      }}
      onPointerOver={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (!onClick) return;
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      scale={hovered ? 1.04 : 1}
    >
      <group ref={bodyGroup}>
        {/* Grounded Soft Contact Shadow */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <circleGeometry args={[0.32, 24]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.24} depthWrite={false} />
        </mesh>

        {/* === ARTICULATED LEGS + DETAILED HIGH-TOP SNEAKERS (y: 0 -> 0.48) === */}
        {(
          [
            [-0.1, leftLeg],
            [0.1, rightLeg],
          ] as const
        ).map(([lx, legRef], idx) => (
          <group key={idx} ref={legRef} position={[lx, 0.44, 0]}>
            {/* Tapered Cargo/Chino Leg */}
            <mesh position={[0, -0.17, 0]} castShadow>
              <capsuleGeometry args={[0.072, 0.22, 8, 16]} />
              <meshStandardMaterial
                color={cfg.pants}
                bumpMap={fabric.bumpMap}
                bumpScale={0.014}
                roughnessMap={fabric.roughnessMap}
                roughness={0.86}
              />
            </mesh>
            {/* Rolled Ankle Cuff */}
            <mesh position={[0, -0.32, 0]}>
              <cylinderGeometry args={[0.076, 0.074, 0.036, 14]} />
              <meshStandardMaterial color={cfg.pants} roughness={0.88} />
            </mesh>
            {/* High-Top Sneaker Upper */}
            <RoundedBox args={[0.135, 0.088, 0.215]} radius={0.034} position={[0, -0.38, 0.035]} castShadow>
              <meshStandardMaterial color={cfg.shoe} bumpMap={fabric.bumpMap} roughness={0.6} />
            </RoundedBox>
            {/* Sneaker Accent Heel Tab */}
            <RoundedBox args={[0.138, 0.042, 0.055]} radius={0.016} position={[0, -0.37, -0.05]}>
              <meshStandardMaterial color={cfg.shoeAccent} roughness={0.5} />
            </RoundedBox>
            {/* White Rubber Toe-Cap & 3 Lace Bars */}
            <RoundedBox args={[0.122, 0.038, 0.068]} radius={0.018} position={[0, -0.395, 0.122]}>
              <meshStandardMaterial color="#f8fafc" roughness={0.45} />
            </RoundedBox>
            {([0.045, 0.072, 0.098] as const).map((lz, li) => (
              <mesh key={li} position={[0, -0.335 - li * 0.008, lz]}>
                <boxGeometry args={[0.062, 0.011, 0.014]} />
                <meshStandardMaterial color="#ffffff" roughness={0.5} />
              </mesh>
            ))}
            {/* Chunky White Midsole */}
            <RoundedBox args={[0.146, 0.036, 0.226]} radius={0.016} position={[0, -0.422, 0.035]}>
              <meshStandardMaterial color="#f8fafc" roughness={0.48} />
            </RoundedBox>
          </group>
        ))}

        {/* === UPPER BODY GROUP (Torso + Arms + Backpack/Apron + Head) === */}
        <group ref={torsoGroup} position={[0, 0.44, 0]}>
          {/* Sculpted Waist / Pelvis Join */}
          <RoundedBox args={[0.34, 0.12, 0.22]} radius={0.05} position={[0, 0.05, 0]} castShadow>
            <meshStandardMaterial color={cfg.pants} bumpMap={fabric.bumpMap} roughness={0.86} />
          </RoundedBox>

          {/* Sculpted Torso */}
          <mesh position={[0, 0.28, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.205, 0.24, 10, 24]} />
            <meshStandardMaterial
              map={torsoTex}
              bumpMap={fabric.bumpMap}
              bumpScale={0.016}
              roughnessMap={fabric.roughnessMap}
              roughness={0.8}
            />
          </mesh>

          {/* Layered Outfit Specifics */}
          {variant === 'visitor' && (
            <>
              {/* Street Jacket Collar */}
              <mesh position={[0, 0.5, -0.02]} rotation={[0.22, 0, 0]} castShadow>
                <torusGeometry args={[0.145, 0.036, 10, 22]} />
                <meshStandardMaterial color={cfg.top} bumpMap={fabric.bumpMap} roughness={0.78} />
              </mesh>
              {/* Detailed 3D Explorer Backpack (Hero 3rd-person view!) */}
              <group position={[0, 0.27, -0.24]}>
                <RoundedBox args={[0.31, 0.36, 0.15]} radius={0.055} castShadow>
                  <meshStandardMaterial color="#1e293b" bumpMap={fabric.bumpMap} bumpScale={0.016} roughness={0.76} />
                </RoundedBox>
                {/* Warm Tan Top Flap */}
                <RoundedBox args={[0.3, 0.13, 0.165]} radius={0.04} position={[0, 0.125, -0.005]} castShadow>
                  <meshStandardMaterial color="#d97706" bumpMap={fabric.bumpMap} roughness={0.68} />
                </RoundedBox>
                {/* Front Pocket + Gold Buckle */}
                <RoundedBox args={[0.24, 0.14, 0.055]} radius={0.025} position={[0, -0.06, -0.08]} castShadow>
                  <meshStandardMaterial color="#334155" bumpMap={fabric.bumpMap} roughness={0.74} />
                </RoundedBox>
                <RoundedBox args={[0.055, 0.045, 0.02]} radius={0.008} position={[0, 0.06, -0.09]}>
                  <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.25} />
                </RoundedBox>
                {/* Yellow Keychain Tag */}
                <RoundedBox args={[0.042, 0.075, 0.018]} radius={0.008} position={[0.12, -0.08, -0.105]} rotation={[0, 0, -0.2]}>
                  <meshStandardMaterial color="#FFE66D" roughness={0.45} />
                </RoundedBox>
                {/* Shoulder Straps hugging chest */}
                {([-0.12, 0.12] as const).map((sx) => (
                  <mesh key={sx} position={[sx, 0.04, 0.17]} rotation={[0.1, 0, 0]}>
                    <torusGeometry args={[0.16, 0.022, 8, 18, Math.PI * 1.15]} />
                    <meshStandardMaterial color="#1e293b" roughness={0.75} />
                  </mesh>
                ))}
              </group>
            </>
          )}

          {variant === 'lukman' && (
            <>
              {/* Stitched Hoodie Kangaroo Pocket & Hood */}
              <RoundedBox args={[0.23, 0.12, 0.065]} radius={0.028} position={[0, 0.18, 0.178]} castShadow>
                <meshStandardMaterial color={cfg.top} bumpMap={fabric.bumpMap} roughness={0.82} />
              </RoundedBox>
              <mesh position={[0, 0.49, -0.04]} rotation={[0.3, 0, 0]} castShadow>
                <torusGeometry args={[0.165, 0.048, 10, 22]} />
                <meshStandardMaterial color={cfg.top} bumpMap={fabric.bumpMap} roughness={0.82} />
              </mesh>
              {([-0.042, 0.042] as const).map((dx) => (
                <mesh key={dx} position={[dx, 0.35, 0.205]}>
                  <cylinderGeometry args={[0.007, 0.007, 0.12, 6]} />
                  <meshStandardMaterial color="#fffbeb" roughness={0.6} />
                </mesh>
              ))}
            </>
          )}

          {cfg.hasApron && (
            /* Forest-Teal Barista Canvas Apron */
            <group position={[0, 0.2, 0.02]}>
              <RoundedBox args={[0.32, 0.36, 0.16]} radius={0.04} position={[0, -0.02, 0.13]} castShadow>
                <meshStandardMaterial
                  color="#0f766e"
                  bumpMap={fabric.bumpMap}
                  bumpScale={0.016}
                  roughness={0.84}
                />
              </RoundedBox>
              {/* Front Order Pocket + White Notepad */}
              <RoundedBox args={[0.18, 0.11, 0.03]} radius={0.015} position={[0, -0.08, 0.215]}>
                <meshStandardMaterial color="#115e59" roughness={0.86} />
              </RoundedBox>
              <RoundedBox args={[0.065, 0.08, 0.015]} radius={0.006} position={[0.04, -0.03, 0.222]} rotation={[0, 0, -0.1]}>
                <meshStandardMaterial color="#fffbeb" roughness={0.6} />
              </RoundedBox>
            </group>
          )}

          {/* Smooth Tapered Neck */}
          <mesh position={[0, 0.54, 0]} castShadow>
            <cylinderGeometry args={[0.072, 0.09, 0.12, 16]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.52} />
          </mesh>

          {/* === ARTICULATED ARMS WITH SHOULDERS, CUFFS & HANDS === */}
          {(
            [
              [-0.235, leftArm, 0.15, -0.02],
              [0.235, rightArm, -0.15, 0.02],
            ] as const
          ).map(([ax, armRef, rotZ, handX], idx) => (
            <group key={idx} ref={armRef} position={[ax, 0.44, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.072, 14, 14]} />
                <meshStandardMaterial color={cfg.top} bumpMap={fabric.bumpMap} roughness={0.8} />
              </mesh>
              <mesh position={[handX * 0.8, -0.12, 0]} rotation={[0, 0, rotZ]} castShadow>
                <capsuleGeometry args={[0.056, 0.18, 8, 14]} />
                <meshStandardMaterial color={cfg.top} bumpMap={fabric.bumpMap} roughness={0.8} />
              </mesh>
              {/* Ribbed Sleeve Cuff */}
              <mesh position={[handX * 1.4, -0.225, 0]} rotation={[0, 0, rotZ]}>
                <cylinderGeometry args={[0.052, 0.048, 0.032, 12]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.68} />
              </mesh>
              {/* Sculpted Hand */}
              <mesh position={[handX * 1.55, -0.275, 0.012]} castShadow>
                <sphereGeometry args={[0.054, 14, 14]} />
                <meshStandardMaterial color={cfg.skin} roughness={0.5} />
              </mesh>
              {/* Steaming Takeaway Coffee Cup held in right hand when served by Barista! */}
              {holdingCoffee && idx === 1 && (
                <group position={[handX * 1.65, -0.26, 0.085]} rotation={[0.92, 0, 0]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.044, 0.034, 0.115, 12]} />
                    <meshStandardMaterial color="#fffbeb" roughness={0.45} />
                  </mesh>
                  <mesh position={[0, -0.005, 0]}>
                    <cylinderGeometry args={[0.043, 0.039, 0.046, 12]} />
                    <meshStandardMaterial color="#b45309" roughness={0.75} />
                  </mesh>
                  <mesh position={[0, 0.064, 0]}>
                    <cylinderGeometry args={[0.047, 0.046, 0.018, 12]} />
                    <meshStandardMaterial color="#1e293b" roughness={0.4} />
                  </mesh>
                </group>
              )}
            </group>
          ))}

          {/* === EXPRESSIVE SCULPTED STYLIZED HEAD (y: 0.84 -> ~1.54 world) === */}
          <group ref={headGroup} position={[0, 0.84, 0]}>
            <mesh rotation={[0, -Math.PI / 2, 0]} scale={[0.95, 1.03, 0.96]} castShadow receiveShadow>
              <sphereGeometry args={[0.295, 32, 24]} />
              <meshStandardMaterial map={faceTex} roughness={0.5} />
            </mesh>

            {/* Ears (when non-hijab) */}
            {!cfg.hasHijab && (
              <>
                <mesh position={[-0.285, -0.02, 0]} scale={[0.5, 0.82, 0.7]} castShadow>
                  <sphereGeometry args={[0.062, 12, 12]} />
                  <meshStandardMaterial color={cfg.skin} roughness={0.52} />
                </mesh>
                <mesh position={[0.285, -0.02, 0]} scale={[0.5, 0.82, 0.7]} castShadow>
                  <sphereGeometry args={[0.062, 12, 12]} />
                  <meshStandardMaterial color={cfg.skin} roughness={0.52} />
                </mesh>
              </>
            )}

            {/* Glossy Stylized Eyes + Dual Specular Catchlights */}
            {(
              [
                [-0.092, leftEye],
                [0.092, rightEye],
              ] as const
            ).map(([ex, eyeRef], ei) => (
              <group key={ei} ref={eyeRef} position={[ex, 0.016, 0.266]}>
                <mesh scale={[0.88, 1.14, 0.45]}>
                  <sphereGeometry args={[0.042, 14, 14]} />
                  <meshPhysicalMaterial color="#18151e" roughness={0.08} clearcoat={1.0} />
                </mesh>
                <mesh position={[0.012, 0.016, 0.02]}>
                  <sphereGeometry args={[0.013, 8, 8]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                <mesh position={[-0.011, -0.012, 0.018]}>
                  <sphereGeometry args={[0.0065, 8, 8]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            ))}

            {/* Metallic Glasses with Translucent Lenses */}
            {cfg.hasGlasses && (
              <group position={[0, 0.018, 0.292]}>
                {([-0.094, 0.094] as const).map((gx) => (
                  <group key={gx} position={[gx, 0, 0]}>
                    <mesh>
                      <torusGeometry args={[0.064, 0.0095, 10, 24]} />
                      <meshStandardMaterial color="#1f242d" metalness={0.7} roughness={0.22} />
                    </mesh>
                    <mesh position={[0, 0, -0.002]}>
                      <circleGeometry args={[0.058, 18]} />
                      <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.18} roughness={0.05} clearcoat={1} />
                    </mesh>
                  </group>
                ))}
                <mesh position={[0, 0.008, 0]}>
                  <boxGeometry args={[0.062, 0.01, 0.01]} />
                  <meshStandardMaterial color="#1f242d" metalness={0.7} roughness={0.22} />
                </mesh>
              </group>
            )}

            {/* Hair / Draped Hijab */}
            {cfg.hasHijab ? (
              <group>
                {/* Outer Woven Teal Hijab Hood tilted backward so front face opens cleanly */}
                <mesh position={[0, 0.032, -0.042]} rotation={[-0.44, 0, 0]} castShadow>
                  <sphereGeometry args={[0.326, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
                  <meshStandardMaterial
                    color={cfg.accent}
                    bumpMap={fabric.bumpMap}
                    bumpScale={0.014}
                    roughness={0.82}
                  />
                </mesh>
                {/* Back Hair Bun & Drape */}
                <mesh position={[0, -0.025, -0.105]} castShadow>
                  <sphereGeometry args={[0.312, 22, 22]} />
                  <meshStandardMaterial color={cfg.accent} bumpMap={fabric.bumpMap} roughness={0.82} />
                </mesh>
                {/* Cheek-framing Side Scarf Folds (stay behind face plane z <= 0.16) */}
                {([-0.235, 0.235] as const).map((hx) => (
                  <mesh key={hx} position={[hx, -0.075, 0.055]} rotation={[0.12, 0, hx < 0 ? 0.14 : -0.14]} scale={[0.78, 1.45, 0.95]} castShadow>
                    <sphereGeometry args={[0.115, 16, 14]} />
                    <meshStandardMaterial color={cfg.accent} bumpMap={fabric.bumpMap} roughness={0.82} />
                  </mesh>
                ))}
                {/* Flowing Hijab Shoulder Shawl */}
                <mesh position={[0, -0.295, -0.01]} rotation={[0.08, 0, 0]} castShadow>
                  <coneGeometry args={[0.275, 0.35, 24]} />
                  <meshStandardMaterial color={cfg.accent} bumpMap={fabric.bumpMap} roughness={0.82} />
                </mesh>
                {/* Gold Hijab Pin */}
                <mesh position={[0.095, -0.205, 0.215]}>
                  <sphereGeometry args={[0.019, 10, 10]} />
                  <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
                </mesh>
              </group>
            ) : (
              <group>
                {/* Sleek Layered Hair Crown tilted backward so forehead, eyes & glasses stay 100% clear */}
                <mesh position={[0, 0.048, -0.032]} rotation={[-0.26, 0, 0]} castShadow>
                  <sphereGeometry args={[0.314, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
                  <meshStandardMaterial map={hairTex} roughness={0.56} />
                </mesh>
                {/* Back Hair Volume */}
                <mesh position={[0, 0.005, -0.075]} castShadow>
                  <sphereGeometry args={[0.302, 24, 20]} />
                  <meshStandardMaterial map={hairTex} roughness={0.56} />
                </mesh>
                {/* Stylish Side-Parted Swept Bangs high on forehead (well above eyes & glasses) */}
                <mesh position={[-0.085, 0.215, 0.172]} rotation={[0.12, -0.24, 0.34]} scale={[1.22, 0.56, 0.65]} castShadow>
                  <sphereGeometry args={[0.128, 18, 14]} />
                  <meshStandardMaterial map={hairTex} roughness={0.56} />
                </mesh>
                <mesh position={[0.108, 0.222, 0.165]} rotation={[0.1, 0.28, -0.34]} scale={[1.08, 0.52, 0.62]} castShadow>
                  <sphereGeometry args={[0.118, 18, 14]} />
                  <meshStandardMaterial map={hairTex} roughness={0.56} />
                </mesh>
                {/* Clean Sideburns / Side Locks */}
                <mesh position={[-0.262, 0.03, 0.055]} rotation={[0.06, 0, 0.14]} scale={[0.7, 1.24, 0.78]} castShadow>
                  <sphereGeometry args={[0.062, 12, 12]} />
                  <meshStandardMaterial map={hairTex} roughness={0.56} />
                </mesh>
                <mesh position={[0.262, 0.03, 0.055]} rotation={[0.06, 0, -0.14]} scale={[0.7, 1.24, 0.78]} castShadow>
                  <sphereGeometry args={[0.062, 12, 12]} />
                  <meshStandardMaterial map={hairTex} roughness={0.56} />
                </mesh>
                {variant === 'visitor' && (
                  /* Stylish Swept Top Hair Accent */
                  <group position={[0, 0.285, 0.015]}>
                    <mesh position={[-0.08, 0.02, 0.035]} rotation={[0.14, 0, 0.42]} castShadow>
                      <coneGeometry args={[0.066, 0.145, 12]} />
                      <meshStandardMaterial map={hairTex} roughness={0.56} />
                    </mesh>
                    <mesh position={[0.02, 0.042, 0.02]} rotation={[0.1, 0, -0.22]} castShadow>
                      <coneGeometry args={[0.072, 0.165, 12]} />
                      <meshStandardMaterial map={hairTex} roughness={0.56} />
                    </mesh>
                  </group>
                )}
              </group>
            )}

            {/* Studio Over-Ear Headphones */}
            {cfg.hasHeadset && (
              <group position={[0, 0.025, 0]}>
                <mesh position={[0, 0.03, 0]} castShadow>
                  <torusGeometry args={[0.34, 0.023, 10, 28, Math.PI]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.34} metalness={0.42} />
                </mesh>
                {([-0.34, 0.34] as const).map((ex) => (
                  <group key={ex} position={[ex, 0.0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <mesh castShadow>
                      <cylinderGeometry args={[0.09, 0.09, 0.064, 18]} />
                      <meshStandardMaterial color="#1e293b" roughness={0.34} metalness={0.42} />
                    </mesh>
                    <mesh position={[0, ex > 0 ? -0.034 : 0.034, 0]}>
                      <cylinderGeometry args={[0.064, 0.064, 0.016, 16]} />
                      <meshStandardMaterial color="#4ECDC4" emissive="#4ECDC4" emissiveIntensity={0.45} />
                    </mesh>
                  </group>
                ))}
              </group>
            )}
          </group>
        </group>
      </group>

      {bubbleText && (
        <NpcSpeechBillboard text={bubbleText} accent={bubbleAccent} position={[0, 2.08, 0]} />
      )}
    </group>
  );
}
