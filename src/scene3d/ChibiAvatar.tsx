import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AvatarAppearance } from './avatarConfig';
import { useCottonKnitTexture, useProceduralTexture } from './pbrTextures';
import { NpcSpeechBillboard, RoundedBox } from './StudioPrimitives';

interface ChibiAvatarProps {
  appearance: AvatarAppearance;
  walking?: boolean;
  bubbleText?: string;
  bubbleAccent?: string;
  onClick?: () => void;
}

export function ChibiAvatar({
  appearance,
  walking = false,
  bubbleText,
  bubbleAccent = '#FFE66D',
  onClick,
}: ChibiAvatarProps) {
  const bodyGroup = useRef<THREE.Group>(null);
  const headGroup = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftEye = useRef<THREE.Group>(null);
  const rightEye = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const fabric = useCottonKnitTexture();

  // Procedural airbrushed face texture mapped cleanly to +Z (head mesh rotated -PI/2 around Y)
  const faceTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = appearance.skin;
      ctx.fillRect(0, 0, w, h);

      // Subtle warm subsurface tone gradient on cheeks & forehead
      const cx = w * 0.5;
      const cy = h * 0.5;

      // Airbrushed rosy blush left & right (no floating mesh blobs)
      ([-54, 54] as const).forEach((bx) => {
        const g = ctx.createRadialGradient(cx + bx, cy + 20, 4, cx + bx, cy + 20, 26);
        g.addColorStop(0, 'rgba(244, 114, 132, 0.42)');
        g.addColorStop(0.65, 'rgba(244, 114, 132, 0.14)');
        g.addColorStop(1, 'rgba(244, 114, 132, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx + bx, cy + 20, 26, 0, Math.PI * 2);
        ctx.fill();
      });

      // Soft curved eyebrows
      ctx.strokeStyle = appearance.hairColor;
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx - 32, cy - 18, 15, Math.PI * 1.15, Math.PI * 1.82);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 32, cy - 18, 15, Math.PI * 1.18, Math.PI * 1.85);
      ctx.stroke();

      // Cute tiny nose shadow dot
      ctx.fillStyle = 'rgba(130, 74, 48, 0.25)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 12, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Friendly expressive smile
      ctx.strokeStyle = '#7c3f34';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + 20, 14, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
    },
    [appearance.skin, appearance.hairColor],
    512,
    256,
  );

  // Procedural hair-strand sheen texture
  const hairTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = appearance.hairColor;
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
        ctx.fillRect(x, 0, 2, h);
      }
      // Subtle soft halo sheen band
      const g = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.45);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.12)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, h * 0.2, w, h * 0.25);
    },
    [appearance.hairColor],
    256,
    256,
  );

  // Procedural clothing texture (stitched hoodie fleece or woven polo pique)
  const outfitTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = appearance.shirtColor;
      ctx.fillRect(0, 0, w, h);
      // Subtle knit ribbing
      for (let y = 0; y < h; y += 6) {
        ctx.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
        ctx.fillRect(0, y, w, 2);
      }
      // Bottom ribbed waist hem band
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(0, h - 34, w, 34);
      for (let x = 0; x < w; x += 8) {
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(x, h - 34, 2, 34);
      }
      // Subtle minimalist studio chest badge on front (+Z = u 0.5)
      if (appearance.shirtStyle === 'hoodie') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fillRect(w * 0.46, h * 0.34, 22, 7);
        ctx.fillStyle = '#FFE66D';
        ctx.fillRect(w * 0.46, h * 0.38, 14, 5);
      } else {
        // Polo contrast chest trim
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 3;
        ctx.strokeRect(w * 0.56, h * 0.35, 22, 24);
      }
    },
    [appearance.shirtColor, appearance.shirtStyle],
    256,
    256,
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Smooth walking limb swing
    const swing = walking ? Math.sin(t * 11.5) * 0.52 : 0;
    if (leftLeg.current && rightLeg.current) {
      leftLeg.current.rotation.x = THREE.MathUtils.lerp(leftLeg.current.rotation.x, swing, 0.25);
      rightLeg.current.rotation.x = THREE.MathUtils.lerp(rightLeg.current.rotation.x, -swing, 0.25);
    }
    if (leftArm.current && rightArm.current) {
      leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, -swing * 0.82, 0.25);
      rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, swing * 0.82, 0.25);
    }

    if (bodyGroup.current) {
      const targetY = walking ? Math.abs(Math.sin(t * 11.5)) * 0.05 : Math.sin(t * 2.1) * 0.012;
      bodyGroup.current.position.y = THREE.MathUtils.lerp(bodyGroup.current.position.y, targetY, 0.25);
    }
    if (headGroup.current && !walking) {
      headGroup.current.rotation.z = Math.sin(t * 1.3) * 0.025;
      headGroup.current.rotation.y = Math.sin(t * 0.75) * 0.05;
    } else if (headGroup.current && walking) {
      headGroup.current.rotation.z = THREE.MathUtils.lerp(headGroup.current.rotation.z, 0, 0.2);
      headGroup.current.rotation.y = THREE.MathUtils.lerp(headGroup.current.rotation.y, 0, 0.2);
    }

    const blinkCycle = t % 4.1;
    const eyeScaleY = blinkCycle > 3.94 ? 0.12 : 1;
    if (leftEye.current && rightEye.current) {
      leftEye.current.scale.y = eyeScaleY;
      rightEye.current.scale.y = eyeScaleY;
    }
  });

  const isHijab = appearance.hairStyle === 'hijab';
  const isHoodie = appearance.shirtStyle === 'hoodie';

  return (
    <group
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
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
        {/* Soft Ground Contact Shadow */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <circleGeometry args={[0.31, 24]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.22} depthWrite={false} />
        </mesh>

        {/* Sculpted Legs + Detailed 2-Tone Sneakers */}
        {(
          [
            [-0.095, leftLeg],
            [0.095, rightLeg],
          ] as const
        ).map(([lx, legRef], idx) => (
          <group key={idx} ref={legRef} position={[lx, 0.26, 0]}>
            <mesh position={[0, -0.09, 0]} castShadow>
              <capsuleGeometry args={[0.068, 0.11, 8, 14]} />
              <meshStandardMaterial
                color={appearance.pantsColor}
                bumpMap={fabric.bumpMap}
                bumpScale={0.012}
                roughnessMap={fabric.roughnessMap}
                roughness={0.86}
              />
            </mesh>
            {/* Sneaker Upper */}
            <RoundedBox args={[0.132, 0.072, 0.195]} radius={0.032} position={[0, -0.195, 0.03]} castShadow>
              <meshStandardMaterial
                color="#27272a"
                bumpMap={fabric.bumpMap}
                bumpScale={0.008}
                roughness={0.62}
              />
            </RoundedBox>
            {/* White Toe Cap + Laces */}
            <RoundedBox args={[0.118, 0.035, 0.06]} radius={0.016} position={[0, -0.205, 0.11]}>
              <meshStandardMaterial color="#f8fafc" roughness={0.48} />
            </RoundedBox>
            <RoundedBox args={[0.065, 0.012, 0.055]} radius={0.005} position={[0, -0.158, 0.058]}>
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </RoundedBox>
            {/* Cushioned White Sole */}
            <RoundedBox args={[0.142, 0.032, 0.205]} radius={0.014} position={[0, -0.23, 0.03]}>
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </RoundedBox>
          </group>
        ))}

        {/* Torso with Textured Hoodie / Polo + Smooth Neck */}
        <group position={[0, 0.52, 0]}>
          <mesh rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.205, 0.18, 10, 22]} />
            <meshStandardMaterial
              map={outfitTex}
              bumpMap={fabric.bumpMap}
              bumpScale={0.015}
              roughnessMap={fabric.roughnessMap}
              roughness={0.8}
            />
          </mesh>

          {/* Smooth Neck Connecting Torso to Head */}
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.078, 0.095, 0.12, 14]} />
            <meshStandardMaterial color={appearance.skin} roughness={0.55} />
          </mesh>

          {isHoodie ? (
            <>
              {/* Stitched Rounded Kangaroo Pocket */}
              <RoundedBox args={[0.22, 0.115, 0.065]} radius={0.028} position={[0, -0.075, 0.178]} castShadow>
                <meshStandardMaterial
                  color={appearance.shirtColor}
                  bumpMap={fabric.bumpMap}
                  bumpScale={0.014}
                  roughness={0.82}
                />
              </RoundedBox>
              {/* Soft Draped Hood Collar */}
              <mesh position={[0, 0.175, -0.035]} rotation={[0.28, 0, 0]} castShadow>
                <torusGeometry args={[0.165, 0.048, 10, 22]} />
                <meshStandardMaterial
                  color={appearance.shirtColor}
                  bumpMap={fabric.bumpMap}
                  bumpScale={0.014}
                  roughness={0.82}
                />
              </mesh>
              {/* Drawstrings */}
              {([-0.042, 0.042] as const).map((dx) => (
                <mesh key={dx} position={[dx, 0.075, 0.2]}>
                  <cylinderGeometry args={[0.007, 0.007, 0.115, 6]} />
                  <meshStandardMaterial color="#fffbeb" roughness={0.6} />
                </mesh>
              ))}
            </>
          ) : (
            <>
              {/* Woven Polo Collar & 2 Tiny Buttons */}
              <mesh position={[0, 0.175, 0.02]} rotation={[Math.PI / 2.25, 0, 0]} castShadow>
                <torusGeometry args={[0.135, 0.03, 10, 20]} />
                <meshStandardMaterial color="#ffffff" bumpMap={fabric.bumpMap} roughness={0.62} />
              </mesh>
              <RoundedBox args={[0.046, 0.125, 0.025]} radius={0.01} position={[0, 0.11, 0.198]}>
                <meshStandardMaterial color="#ffffff" roughness={0.58} />
              </RoundedBox>
              {([0.135, 0.085] as const).map((by) => (
                <mesh key={by} position={[0, by, 0.212]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.009, 0.009, 0.006, 8]} />
                  <meshStandardMaterial color="#334155" roughness={0.4} />
                </mesh>
              ))}
            </>
          )}
        </group>

        {/* Seamless Rounded Shoulders + Sleeves + Cuffs + Hands */}
        {(
          [
            [-0.225, leftArm, 0.18, -0.02],
            [0.225, rightArm, -0.18, 0.02],
          ] as const
        ).map(([ax, armRef, rotZ, handX], idx) => (
          <group key={idx} ref={armRef} position={[ax, 0.61, 0]}>
            {/* Shoulder cap connecting smoothly to torso */}
            <mesh position={[0, 0, 0]} castShadow>
              <sphereGeometry args={[0.068, 12, 12]} />
              <meshStandardMaterial
                color={appearance.shirtColor}
                bumpMap={fabric.bumpMap}
                bumpScale={0.012}
                roughness={0.8}
              />
            </mesh>
            {/* Sleeve */}
            <mesh position={[handX * 0.6, -0.095, 0]} rotation={[0, 0, rotZ]} castShadow>
              <capsuleGeometry args={[0.056, 0.14, 8, 12]} />
              <meshStandardMaterial
                color={appearance.shirtColor}
                bumpMap={fabric.bumpMap}
                bumpScale={0.012}
                roughness={0.8}
              />
            </mesh>
            {/* Sleeve Cuff */}
            <mesh position={[handX * 1.1, -0.17, 0]} rotation={[0, 0, rotZ]}>
              <cylinderGeometry args={[0.052, 0.048, 0.028, 12]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.7} />
            </mesh>
            {/* Rounded Chibi Hand */}
            <mesh position={[handX * 1.25, -0.215, 0.01]} castShadow>
              <sphereGeometry args={[0.054, 14, 14]} />
              <meshStandardMaterial color={appearance.skin} roughness={0.52} />
            </mesh>
          </group>
        ))}

        {/* Expressive Sculpted Chibi Head (Textured Face + Glossy Eyes + Smooth Hair/Hijab) */}
        <group ref={headGroup} position={[0, 1.01, 0]}>
          {/* Head Sphere (rotated -PI/2 so faceTex u=0.5 faces +Z cleanly) */}
          <mesh rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow>
            <sphereGeometry args={[0.308, 32, 24]} />
            <meshStandardMaterial map={faceTex} roughness={0.52} />
          </mesh>

          {/* Cute Rounded Ears */}
          {!isHijab && (
            <>
              <mesh position={[-0.302, -0.02, 0]} scale={[0.52, 0.85, 0.72]} castShadow>
                <sphereGeometry args={[0.066, 12, 12]} />
                <meshStandardMaterial color={appearance.skin} roughness={0.55} />
              </mesh>
              <mesh position={[0.302, -0.02, 0]} scale={[0.52, 0.85, 0.72]} castShadow>
                <sphereGeometry args={[0.066, 12, 12]} />
                <meshStandardMaterial color={appearance.skin} roughness={0.55} />
              </mesh>
            </>
          )}

          {/* Expressive Glossy Oval Eyes with Dual Specular Sparkle */}
          {(
            [
              [-0.098, leftEye],
              [0.098, rightEye],
            ] as const
          ).map(([ex, eyeRef], ei) => (
            <group key={ei} ref={eyeRef} position={[ex, 0.018, 0.278]}>
              <mesh scale={[0.88, 1.12, 0.45]}>
                <sphereGeometry args={[0.044, 14, 14]} />
                <meshPhysicalMaterial color="#18151e" roughness={0.1} clearcoat={1.0} />
              </mesh>
              <mesh position={[0.013, 0.017, 0.021]}>
                <sphereGeometry args={[0.014, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[-0.012, -0.013, 0.019]}>
                <sphereGeometry args={[0.007, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}

          {/* Sleek Metallic Eyeglasses with Translucent Lenses */}
          {appearance.glasses && (
            <group position={[0, 0.02, 0.302]}>
              {([-0.1, 0.1] as const).map((gx) => (
                <group key={gx} position={[gx, 0, 0]}>
                  <mesh>
                    <torusGeometry args={[0.068, 0.01, 10, 24]} />
                    <meshStandardMaterial color="#1f242d" metalness={0.65} roughness={0.25} />
                  </mesh>
                  <mesh position={[0, 0, -0.002]}>
                    <circleGeometry args={[0.062, 18]} />
                    <meshPhysicalMaterial
                      color="#e0f2fe"
                      transparent
                      opacity={0.2}
                      roughness={0.05}
                      clearcoat={1}
                    />
                  </mesh>
                </group>
              ))}
              <mesh position={[0, 0.008, 0]}>
                <boxGeometry args={[0.066, 0.011, 0.011]} />
                <meshStandardMaterial color="#1f242d" metalness={0.65} roughness={0.25} />
              </mesh>
            </group>
          )}

          {/* Smooth Sculpted Hairstyles / Draped Hijab */}
          {isHijab ? (
            <group>
              {/* Inner Underscarf Rim (tucked cleanly beneath hijab crown, peeking softly at forehead) */}
              <mesh position={[0, 0.01, 0.016]}>
                <sphereGeometry args={[0.318, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.48]} />
                <meshStandardMaterial color="#f8fafc" bumpMap={fabric.bumpMap} roughness={0.82} />
              </mesh>
              {/* Main Woven Hijab Wrap */}
              <mesh position={[0, 0.028, -0.024]} castShadow>
                <sphereGeometry args={[0.342, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.7]} />
                <meshStandardMaterial
                  color={appearance.hijabColor}
                  bumpMap={fabric.bumpMap}
                  bumpScale={0.014}
                  roughnessMap={fabric.roughnessMap}
                  roughness={0.82}
                />
              </mesh>
              <mesh position={[0, -0.025, -0.085]} castShadow>
                <sphereGeometry args={[0.33, 22, 22]} />
                <meshStandardMaterial
                  color={appearance.hijabColor}
                  bumpMap={fabric.bumpMap}
                  bumpScale={0.014}
                  roughness={0.82}
                />
              </mesh>
              {/* Soft Curved Shoulder Shawl Drape */}
              <mesh position={[0, -0.305, 0.035]} rotation={[0.14, 0, 0]} castShadow>
                <coneGeometry args={[0.275, 0.34, 24]} />
                <meshStandardMaterial
                  color={appearance.hijabColor}
                  bumpMap={fabric.bumpMap}
                  bumpScale={0.014}
                  roughness={0.82}
                />
              </mesh>
              {/* Subtle Gold Hijab Brooch Pin */}
              <mesh position={[0.11, -0.22, 0.215]}>
                <sphereGeometry args={[0.02, 10, 10]} />
                <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
              </mesh>
            </group>
          ) : (
            <group>
              {/* Sleek Contoured Hair Crown Dome */}
              <mesh position={[0, 0.042, -0.018]} rotation={[0.18, 0, 0]} castShadow>
                <sphereGeometry args={[0.326, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshStandardMaterial map={hairTex} roughness={0.58} />
              </mesh>
              {/* Smooth Back Hair Volume */}
              <mesh position={[0, 0.005, -0.072]} castShadow>
                <sphereGeometry args={[0.314, 24, 20]} />
                <meshStandardMaterial map={hairTex} roughness={0.58} />
              </mesh>
              {/* Sleek Side-Parted Tapered Bangs (Flush with Forehead Curve) */}
              <mesh position={[-0.08, 0.165, 0.205]} rotation={[0.35, -0.25, 0.32]} scale={[1.3, 0.65, 0.72]} castShadow>
                <sphereGeometry args={[0.14, 18, 14]} />
                <meshStandardMaterial map={hairTex} roughness={0.58} />
              </mesh>
              <mesh position={[0.11, 0.175, 0.195]} rotation={[0.3, 0.3, -0.35]} scale={[1.15, 0.62, 0.7]} castShadow>
                <sphereGeometry args={[0.13, 18, 14]} />
                <meshStandardMaterial map={hairTex} roughness={0.58} />
              </mesh>

              {/* Soft Sideburns Framing Cheeks */}
              <mesh position={[-0.275, 0.02, 0.075]} rotation={[0.08, 0, 0.14]} scale={[0.75, 1.35, 0.85]} castShadow>
                <sphereGeometry args={[0.068, 12, 12]} />
                <meshStandardMaterial map={hairTex} roughness={0.58} />
              </mesh>
              <mesh position={[0.275, 0.02, 0.075]} rotation={[0.08, 0, -0.14]} scale={[0.75, 1.35, 0.85]} castShadow>
                <sphereGeometry args={[0.068, 12, 12]} />
                <meshStandardMaterial map={hairTex} roughness={0.58} />
              </mesh>

              {/* Stylized Swept Tufts for 'jabrik' */}
              {appearance.hairStyle === 'jabrik' && (
                <group position={[0, 0.295, 0.02]}>
                  <mesh position={[-0.1, 0.025, 0.04]} rotation={[0.22, 0, 0.45]} castShadow>
                    <coneGeometry args={[0.075, 0.17, 12]} />
                    <meshStandardMaterial map={hairTex} roughness={0.58} />
                  </mesh>
                  <mesh position={[0.01, 0.055, 0.02]} rotation={[0.18, 0, -0.18]} castShadow>
                    <coneGeometry args={[0.082, 0.2, 12]} />
                    <meshStandardMaterial map={hairTex} roughness={0.58} />
                  </mesh>
                  <mesh position={[0.12, 0.025, 0.01]} rotation={[0.14, 0, -0.5]} castShadow>
                    <coneGeometry args={[0.072, 0.16, 12]} />
                    <meshStandardMaterial map={hairTex} roughness={0.58} />
                  </mesh>
                </group>
              )}

              {/* Smooth Contoured Back & Side Waves for 'panjang' */}
              {appearance.hairStyle === 'panjang' && (
                <group>
                  <mesh position={[0, -0.17, -0.14]} scale={[1.05, 1.25, 0.65]} castShadow>
                    <sphereGeometry args={[0.29, 22, 18]} />
                    <meshStandardMaterial map={hairTex} roughness={0.58} />
                  </mesh>
                  <mesh position={[-0.24, -0.14, 0.02]} rotation={[0, 0, 0.08]} castShadow>
                    <capsuleGeometry args={[0.072, 0.26, 8, 14]} />
                    <meshStandardMaterial map={hairTex} roughness={0.58} />
                  </mesh>
                  <mesh position={[0.24, -0.14, 0.02]} rotation={[0, 0, -0.08]} castShadow>
                    <capsuleGeometry args={[0.072, 0.26, 8, 14]} />
                    <meshStandardMaterial map={hairTex} roughness={0.58} />
                  </mesh>
                </group>
              )}
            </group>
          )}

          {/* Studio Over-Ear Headset */}
          {appearance.headset && (
            <group position={[0, 0.025, 0]}>
              <mesh position={[0, 0.03, 0]} castShadow>
                <torusGeometry args={[0.358, 0.024, 10, 28, Math.PI]} />
                <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.4} />
              </mesh>
              {([-0.358, 0.358] as const).map((ex) => (
                <group key={ex} position={[ex, 0.0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.095, 0.095, 0.068, 18]} />
                    <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.4} />
                  </mesh>
                  <mesh position={[0, ex > 0 ? -0.036 : 0.036, 0]}>
                    <cylinderGeometry args={[0.068, 0.068, 0.018, 16]} />
                    <meshStandardMaterial color="#4ECDC4" emissive="#4ECDC4" emissiveIntensity={0.4} />
                  </mesh>
                </group>
              ))}
            </group>
          )}
        </group>
      </group>

      {bubbleText && (
        <NpcSpeechBillboard text={bubbleText} accent={bubbleAccent} position={[0, 1.98, 0]} />
      )}
    </group>
  );
}
