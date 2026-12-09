import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AvatarAppearance } from './avatarConfig';
import { useCottonKnitTexture } from './pbrTextures';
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
  const leftEye = useRef<THREE.Mesh>(null);
  const rightEye = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const fabric = useCottonKnitTexture();

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Ayunan langkah kaki & tangan
    const swing = walking ? Math.sin(t * 12) * 0.56 : 0;
    if (leftLeg.current && rightLeg.current) {
      leftLeg.current.rotation.x = THREE.MathUtils.lerp(leftLeg.current.rotation.x, swing, 0.25);
      rightLeg.current.rotation.x = THREE.MathUtils.lerp(rightLeg.current.rotation.x, -swing, 0.25);
    }
    if (leftArm.current && rightArm.current) {
      leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, -swing * 0.85, 0.25);
      rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, swing * 0.85, 0.25);
    }

    // Bobbing lembut saat jalan / idle
    if (bodyGroup.current) {
      const targetY = walking ? Math.abs(Math.sin(t * 12)) * 0.055 : Math.sin(t * 2.2) * 0.014;
      bodyGroup.current.position.y = THREE.MathUtils.lerp(bodyGroup.current.position.y, targetY, 0.25);
    }
    if (headGroup.current && !walking) {
      headGroup.current.rotation.z = Math.sin(t * 1.4) * 0.03;
    } else if (headGroup.current && walking) {
      headGroup.current.rotation.z = THREE.MathUtils.lerp(headGroup.current.rotation.z, 0, 0.2);
    }

    // Kedipan mata alami
    const blinkCycle = t % 4.1;
    const eyeScaleY = blinkCycle > 3.94 ? 0.14 : 1;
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
      scale={hovered ? 1.05 : 1}
    >
      <group ref={bodyGroup}>
        {/* Bayangan kontak lembut di lantai */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <circleGeometry args={[0.31, 24]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.2} depthWrite={false} />
        </mesh>

        {/* Kaki Kiri & Kanan + Sneaker Dua Warna */}
        <group ref={leftLeg} position={[-0.1, 0.25, 0]}>
          <mesh position={[0, -0.09, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.11, 6, 12]} />
            <meshStandardMaterial
              color={appearance.pantsColor}
              bumpMap={fabric.bumpMap}
              bumpScale={0.01}
              roughnessMap={fabric.roughnessMap}
              roughness={0.84}
            />
          </mesh>
          {/* Upper Sneaker */}
          <RoundedBox args={[0.135, 0.075, 0.19]} radius={0.03} position={[0, -0.195, 0.028]} castShadow>
            <meshStandardMaterial color="#27272a" roughness={0.65} />
          </RoundedBox>
          {/* White Sole */}
          <RoundedBox args={[0.142, 0.032, 0.2]} radius={0.014} position={[0, -0.228, 0.028]}>
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </RoundedBox>
        </group>

        <group ref={rightLeg} position={[0.1, 0.25, 0]}>
          <mesh position={[0, -0.09, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.11, 6, 12]} />
            <meshStandardMaterial
              color={appearance.pantsColor}
              bumpMap={fabric.bumpMap}
              bumpScale={0.01}
              roughnessMap={fabric.roughnessMap}
              roughness={0.84}
            />
          </mesh>
          <RoundedBox args={[0.135, 0.075, 0.19]} radius={0.03} position={[0, -0.195, 0.028]} castShadow>
            <meshStandardMaterial color="#27272a" roughness={0.65} />
          </RoundedBox>
          <RoundedBox args={[0.142, 0.032, 0.2]} radius={0.014} position={[0, -0.228, 0.028]}>
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </RoundedBox>
        </group>

        {/* Torso Baju (Hoodie / Polo) */}
        <group position={[0, 0.51, 0]}>
          <mesh castShadow receiveShadow>
            <capsuleGeometry args={[0.21, 0.18, 8, 18]} />
            <meshStandardMaterial
              color={appearance.shirtColor}
              bumpMap={fabric.bumpMap}
              bumpScale={0.014}
              roughnessMap={fabric.roughnessMap}
              roughness={0.78}
            />
          </mesh>

          {isHoodie ? (
            <>
              {/* Kantong Hoodie Rounded + Tali Drawstring */}
              <RoundedBox args={[0.24, 0.125, 0.075]} radius={0.032} position={[0, -0.08, 0.175]} castShadow>
                <meshStandardMaterial
                  color={appearance.shirtColor}
                  bumpMap={fabric.bumpMap}
                  bumpScale={0.012}
                  roughness={0.8}
                />
              </RoundedBox>
              <mesh position={[0, 0.175, -0.035]} rotation={[0.25, 0, 0]} castShadow>
                <torusGeometry args={[0.175, 0.052, 10, 20]} />
                <meshStandardMaterial
                  color={appearance.shirtColor}
                  bumpMap={fabric.bumpMap}
                  bumpScale={0.012}
                  roughness={0.8}
                />
              </mesh>
              <mesh position={[-0.045, 0.07, 0.205]}>
                <cylinderGeometry args={[0.008, 0.008, 0.12, 6]} />
                <meshStandardMaterial color="#fffbeb" roughness={0.6} />
              </mesh>
              <mesh position={[0.045, 0.07, 0.205]}>
                <cylinderGeometry args={[0.008, 0.008, 0.12, 6]} />
                <meshStandardMaterial color="#fffbeb" roughness={0.6} />
              </mesh>
            </>
          ) : (
            <>
              {/* Kerah Polo & Placket */}
              <mesh position={[0, 0.175, 0.035]} rotation={[Math.PI / 2.2, 0, 0]} castShadow>
                <torusGeometry args={[0.145, 0.032, 8, 18]} />
                <meshStandardMaterial color="#ffffff" roughness={0.55} />
              </mesh>
              <RoundedBox args={[0.048, 0.12, 0.025]} radius={0.01} position={[0, 0.11, 0.2]}>
                <meshStandardMaterial color="#ffffff" roughness={0.55} />
              </RoundedBox>
            </>
          )}
        </group>

        {/* Tangan Kiri & Kanan */}
        <group ref={leftArm} position={[-0.25, 0.59, 0]}>
          <mesh position={[0, -0.1, 0]} rotation={[0, 0, 0.2]} castShadow>
            <capsuleGeometry args={[0.058, 0.15, 6, 12]} />
            <meshStandardMaterial color={appearance.shirtColor} roughness={0.68} />
          </mesh>
          <mesh position={[-0.025, -0.22, 0]} castShadow>
            <sphereGeometry args={[0.056, 12, 12]} />
            <meshStandardMaterial color={appearance.skin} roughness={0.55} />
          </mesh>
        </group>

        <group ref={rightArm} position={[0.25, 0.59, 0]}>
          <mesh position={[0, -0.1, 0]} rotation={[0, 0, -0.2]} castShadow>
            <capsuleGeometry args={[0.058, 0.15, 6, 12]} />
            <meshStandardMaterial color={appearance.shirtColor} roughness={0.68} />
          </mesh>
          <mesh position={[0.025, -0.22, 0]} castShadow>
            <sphereGeometry args={[0.056, 12, 12]} />
            <meshStandardMaterial color={appearance.skin} roughness={0.55} />
          </mesh>
        </group>

        {/* Kepala Chibi + Telinga + Wajah + Rambut Organik / Hijab */}
        <group ref={headGroup} position={[0, 1.01, 0]}>
          {/* Kepala */}
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.31, 28, 28]} />
            <meshStandardMaterial color={appearance.skin} roughness={0.52} />
          </mesh>

          {/* Telinga Kiri & Kanan (tampak saat non-hijab) */}
          {!isHijab && (
            <>
              <mesh position={[-0.305, -0.015, 0]} scale={[0.55, 0.9, 0.75]} castShadow>
                <sphereGeometry args={[0.068, 12, 12]} />
                <meshStandardMaterial color={appearance.skin} roughness={0.55} />
              </mesh>
              <mesh position={[0.305, -0.015, 0]} scale={[0.55, 0.9, 0.75]} castShadow>
                <sphereGeometry args={[0.068, 12, 12]} />
                <meshStandardMaterial color={appearance.skin} roughness={0.55} />
              </mesh>
            </>
          )}

          {/* Mata Kiri & Kanan + Kilau Putih */}
          <mesh ref={leftEye} position={[-0.1, 0.015, 0.278]}>
            <sphereGeometry args={[0.043, 14, 14]} />
            <meshStandardMaterial color="#18151c" roughness={0.18} />
          </mesh>
          <mesh position={[-0.086, 0.032, 0.312]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          <mesh ref={rightEye} position={[0.1, 0.015, 0.278]}>
            <sphereGeometry args={[0.043, 14, 14]} />
            <meshStandardMaterial color="#18151c" roughness={0.18} />
          </mesh>
          <mesh position={[0.114, 0.032, 0.312]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          {/* Pipi Merona */}
          <mesh position={[-0.178, -0.048, 0.246]} scale={[1.2, 0.68, 0.55]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#ff9393" roughness={0.8} />
          </mesh>
          <mesh position={[0.178, -0.048, 0.246]} scale={[1.2, 0.68, 0.55]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#ff9393" roughness={0.8} />
          </mesh>

          {/* Senyum Mungil */}
          <mesh position={[0, -0.078, 0.288]} rotation={[0.1, 0, Math.PI]}>
            <torusGeometry args={[0.04, 0.011, 8, 14, Math.PI]} />
            <meshStandardMaterial color="#8c4c3e" roughness={0.5} />
          </mesh>

          {/* Kacamata Opsional */}
          {appearance.glasses && (
            <group position={[0, 0.02, 0.298]}>
              <mesh position={[-0.1, 0, 0]}>
                <torusGeometry args={[0.068, 0.011, 8, 22]} />
                <meshStandardMaterial color="#1f242d" metalness={0.4} roughness={0.28} />
              </mesh>
              <mesh position={[0.1, 0, 0]}>
                <torusGeometry args={[0.068, 0.011, 8, 22]} />
                <meshStandardMaterial color="#1f242d" metalness={0.4} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.005, 0]}>
                <boxGeometry args={[0.068, 0.013, 0.013]} />
                <meshStandardMaterial color="#1f242d" metalness={0.4} roughness={0.28} />
              </mesh>
            </group>
          )}

          {/* Gaya Rambut / Hijab (Sculpted Organik tanpa balok poni kotak) */}
          {isHijab ? (
            <group>
              <mesh position={[0, 0.02, -0.02]} castShadow>
                <sphereGeometry args={[0.338, 26, 26, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
                <meshStandardMaterial
                  color={appearance.hijabColor}
                  bumpMap={fabric.bumpMap}
                  bumpScale={0.012}
                  roughnessMap={fabric.roughnessMap}
                  roughness={0.8}
                />
              </mesh>
              <mesh position={[0, -0.02, -0.08]} castShadow>
                <sphereGeometry args={[0.332, 22, 22]} />
                <meshStandardMaterial
                  color={appearance.hijabColor}
                  bumpMap={fabric.bumpMap}
                  bumpScale={0.012}
                  roughness={0.8}
                />
              </mesh>
              {/* Inner ciput rim halus di kening */}
              <mesh position={[0, 0.14, 0.16]} rotation={[-0.45, 0, 0]}>
                <torusGeometry args={[0.24, 0.036, 10, 22, Math.PI]} />
                <meshStandardMaterial color={appearance.hijabColor} bumpMap={fabric.bumpMap} roughness={0.8} />
              </mesh>
              {/* Drape kerudung menutup leher/dada atas */}
              <mesh position={[0, -0.32, 0.05]} rotation={[0.15, 0, 0]} castShadow>
                <coneGeometry args={[0.275, 0.34, 20]} />
                <meshStandardMaterial
                  color={appearance.hijabColor}
                  bumpMap={fabric.bumpMap}
                  bumpScale={0.012}
                  roughness={0.8}
                />
              </mesh>
            </group>
          ) : (
            <group>
              {/* Dasar mahkota & bagian belakang rambut bulat halus */}
              <mesh position={[0, 0.045, -0.025]} castShadow>
                <sphereGeometry args={[0.33, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
                <meshStandardMaterial color={appearance.hairColor} roughness={0.76} />
              </mesh>
              <mesh position={[0, 0.01, -0.08]} castShadow>
                <sphereGeometry args={[0.318, 22, 22]} />
                <meshStandardMaterial color={appearance.hairColor} roughness={0.76} />
              </mesh>

              {/* Poni melengkung alami tersusun dari beberapa untaian kapsul halus */}
              {(
                [
                  [-0.17, 0.165, 0.215, 0.068, 0.09, 0.32, 0.28],
                  [-0.06, 0.185, 0.248, 0.074, 0.11, 0.15, 0.18],
                  [0.06, 0.185, 0.248, 0.074, 0.11, -0.15, 0.18],
                  [0.17, 0.165, 0.215, 0.068, 0.09, -0.32, 0.28],
                ] as const
              ).map(([px, py, pz, r, len, rz, rx], i) => (
                <mesh
                  key={i}
                  position={[px, py, pz]}
                  rotation={[rx, 0, rz]}
                  castShadow
                >
                  <capsuleGeometry args={[r, len, 6, 12]} />
                  <meshStandardMaterial color={appearance.hairColor} roughness={0.76} />
                </mesh>
              ))}

              {/* Sideburns halus dekat telinga */}
              <mesh position={[-0.275, 0.02, 0.085]} rotation={[0.1, 0, 0.15]} castShadow>
                <capsuleGeometry args={[0.052, 0.12, 6, 10]} />
                <meshStandardMaterial color={appearance.hairColor} roughness={0.76} />
              </mesh>
              <mesh position={[0.275, 0.02, 0.085]} rotation={[0.1, 0, -0.15]} castShadow>
                <capsuleGeometry args={[0.052, 0.12, 6, 10]} />
                <meshStandardMaterial color={appearance.hairColor} roughness={0.76} />
              </mesh>

              {appearance.hairStyle === 'jabrik' && (
                <group position={[0, 0.31, 0.02]}>
                  <mesh position={[-0.11, 0.03, 0.04]} rotation={[0.25, 0, 0.4]} castShadow>
                    <coneGeometry args={[0.082, 0.21, 12]} />
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.74} />
                  </mesh>
                  <mesh position={[0.01, 0.065, 0.02]} rotation={[0.18, 0, -0.06]} castShadow>
                    <coneGeometry args={[0.09, 0.24, 12]} />
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.74} />
                  </mesh>
                  <mesh position={[0.13, 0.03, 0.01]} rotation={[0.14, 0, -0.42]} castShadow>
                    <coneGeometry args={[0.078, 0.2, 12]} />
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.74} />
                  </mesh>
                </group>
              )}

              {appearance.hairStyle === 'panjang' && (
                <group>
                  <RoundedBox args={[0.56, 0.44, 0.24]} radius={0.11} position={[0, -0.17, -0.15]} castShadow>
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.76} />
                  </RoundedBox>
                  <mesh position={[-0.255, -0.12, 0.03]} castShadow>
                    <capsuleGeometry args={[0.074, 0.27, 8, 12]} />
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.76} />
                  </mesh>
                  <mesh position={[0.255, -0.12, 0.03]} castShadow>
                    <capsuleGeometry args={[0.074, 0.27, 8, 12]} />
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.76} />
                  </mesh>
                </group>
              )}
            </group>
          )}

          {/* Studio Over-Ear Headset Opsional */}
          {appearance.headset && (
            <group position={[0, 0.02, 0]}>
              <mesh position={[0, 0.03, 0]} rotation={[0, 0, 0]} castShadow>
                <torusGeometry args={[0.355, 0.024, 10, 28, Math.PI]} />
                <meshStandardMaterial color="#1e293b" roughness={0.38} metalness={0.35} />
              </mesh>
              {([-0.355, 0.355] as const).map((ex) => (
                <group key={ex} position={[ex, 0.0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.095, 0.095, 0.065, 18]} />
                    <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.35} />
                  </mesh>
                  <mesh position={[0, ex > 0 ? -0.036 : 0.036, 0]}>
                    <cylinderGeometry args={[0.068, 0.068, 0.018, 16]} />
                    <meshStandardMaterial color="#4ECDC4" emissive="#4ECDC4" emissiveIntensity={0.35} />
                  </mesh>
                </group>
              ))}
            </group>
          )}
        </group>
      </group>

      {/* Gelembung Teks NPC Nyata Menghadap Kamera */}
      {bubbleText && (
        <NpcSpeechBillboard text={bubbleText} accent={bubbleAccent} position={[0, 1.96, 0]} />
      )}
    </group>
  );
}
