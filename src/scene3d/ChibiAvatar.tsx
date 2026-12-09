import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AvatarAppearance } from './avatarConfig';

interface ChibiAvatarProps {
  appearance: AvatarAppearance;
  walking?: boolean;
  bubbleText?: string;
  onClick?: () => void;
}

export function ChibiAvatar({
  appearance,
  walking = false,
  bubbleText,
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
  const bubbleRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Ayunan langkah kaki & tangan
    const swing = walking ? Math.sin(t * 11) * 0.58 : 0;
    if (leftLeg.current && rightLeg.current) {
      leftLeg.current.rotation.x = THREE.MathUtils.lerp(leftLeg.current.rotation.x, swing, 0.25);
      rightLeg.current.rotation.x = THREE.MathUtils.lerp(rightLeg.current.rotation.x, -swing, 0.25);
    }
    if (leftArm.current && rightArm.current) {
      leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, -swing * 0.85, 0.25);
      rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, swing * 0.85, 0.25);
    }

    // Bobbing halus saat berjalan atau bernafas santai
    if (bodyGroup.current) {
      const targetY = walking ? Math.abs(Math.sin(t * 11)) * 0.055 : Math.sin(t * 2.2) * 0.015;
      bodyGroup.current.position.y = THREE.MathUtils.lerp(bodyGroup.current.position.y, targetY, 0.25);
    }
    if (headGroup.current && !walking) {
      headGroup.current.rotation.z = Math.sin(t * 1.4) * 0.03;
    } else if (headGroup.current && walking) {
      headGroup.current.rotation.z = THREE.MathUtils.lerp(headGroup.current.rotation.z, 0, 0.2);
    }

    // Kedipan mata alami setiap ~4 detik
    const blinkCycle = t % 4.2;
    const eyeScaleY = blinkCycle > 4.02 ? 0.14 : 1;
    if (leftEye.current && rightEye.current) {
      leftEye.current.scale.y = eyeScaleY;
      rightEye.current.scale.y = eyeScaleY;
    }

    // Animasi gelembung di atas NPC
    if (bubbleRef.current) {
      bubbleRef.current.position.y = 1.66 + Math.sin(t * 3.0) * 0.04;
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
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <circleGeometry args={[0.31, 24]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.18} depthWrite={false} />
        </mesh>

        {/* Kaki Kiri & Kanan */}
        <group ref={leftLeg} position={[-0.1, 0.24, 0]}>
          <mesh position={[0, -0.09, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.12, 6, 12]} />
            <meshStandardMaterial color={appearance.pantsColor} roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.2, 0.025]} castShadow>
            <boxGeometry args={[0.13, 0.08, 0.18]} />
            <meshStandardMaterial color="#352823" roughness={0.7} />
          </mesh>
        </group>

        <group ref={rightLeg} position={[0.1, 0.24, 0]}>
          <mesh position={[0, -0.09, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.12, 6, 12]} />
            <meshStandardMaterial color={appearance.pantsColor} roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.2, 0.025]} castShadow>
            <boxGeometry args={[0.13, 0.08, 0.18]} />
            <meshStandardMaterial color="#352823" roughness={0.7} />
          </mesh>
        </group>

        {/* Torso Baju (Hoodie / Polo) */}
        <group position={[0, 0.5, 0]}>
          <mesh castShadow receiveShadow>
            <capsuleGeometry args={[0.21, 0.18, 8, 16]} />
            <meshStandardMaterial color={appearance.shirtColor} roughness={0.65} />
          </mesh>

          {isHoodie ? (
            <>
              {/* Kantong depan Hoodie & kerah hood */}
              <mesh position={[0, -0.08, 0.18]} castShadow>
                <boxGeometry args={[0.23, 0.13, 0.08]} />
                <meshStandardMaterial color={appearance.shirtColor} roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.17, -0.04]} rotation={[0.25, 0, 0]} castShadow>
                <torusGeometry args={[0.18, 0.055, 8, 18]} />
                <meshStandardMaterial color={appearance.shirtColor} roughness={0.7} />
              </mesh>
            </>
          ) : (
            <>
              {/* Kerah Polo & kancing */}
              <mesh position={[0, 0.17, 0.04]} rotation={[Math.PI / 2.2, 0, 0]} castShadow>
                <torusGeometry args={[0.145, 0.032, 6, 16]} />
                <meshStandardMaterial color="#ffffff" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.11, 0.205]}>
                <boxGeometry args={[0.04, 0.12, 0.02]} />
                <meshStandardMaterial color="#ffffff" roughness={0.5} />
              </mesh>
            </>
          )}
        </group>

        {/* Tangan Kiri & Kanan */}
        <group ref={leftArm} position={[-0.25, 0.58, 0]}>
          <mesh position={[0, -0.1, 0]} rotation={[0, 0, 0.2]} castShadow>
            <capsuleGeometry args={[0.058, 0.16, 6, 12]} />
            <meshStandardMaterial color={appearance.shirtColor} roughness={0.65} />
          </mesh>
          <mesh position={[-0.025, -0.22, 0]} castShadow>
            <sphereGeometry args={[0.058, 12, 12]} />
            <meshStandardMaterial color={appearance.skin} roughness={0.55} />
          </mesh>
        </group>

        <group ref={rightArm} position={[0.25, 0.58, 0]}>
          <mesh position={[0, -0.1, 0]} rotation={[0, 0, -0.2]} castShadow>
            <capsuleGeometry args={[0.058, 0.16, 6, 12]} />
            <meshStandardMaterial color={appearance.shirtColor} roughness={0.65} />
          </mesh>
          <mesh position={[0.025, -0.22, 0]} castShadow>
            <sphereGeometry args={[0.058, 12, 12]} />
            <meshStandardMaterial color={appearance.skin} roughness={0.55} />
          </mesh>
        </group>

        {/* Kepala Chibi + Wajah + Rambut / Hijab */}
        <group ref={headGroup} position={[0, 1.0, 0]}>
          {/* Kepala */}
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.31, 24, 24]} />
            <meshStandardMaterial color={appearance.skin} roughness={0.55} />
          </mesh>

          {/* Mata Kiri & Kanan + Kilau Putih */}
          <mesh ref={leftEye} position={[-0.1, 0.02, 0.275]}>
            <sphereGeometry args={[0.043, 12, 12]} />
            <meshStandardMaterial color="#1a171c" roughness={0.2} />
          </mesh>
          <mesh position={[-0.086, 0.036, 0.308]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          <mesh ref={rightEye} position={[0.1, 0.02, 0.275]}>
            <sphereGeometry args={[0.043, 12, 12]} />
            <meshStandardMaterial color="#1a171c" roughness={0.2} />
          </mesh>
          <mesh position={[0.114, 0.036, 0.308]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          {/* Pipi Merona */}
          <mesh position={[-0.175, -0.045, 0.245]} scale={[1.2, 0.7, 0.6]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#ff8f8f" roughness={0.8} />
          </mesh>
          <mesh position={[0.175, -0.045, 0.245]} scale={[1.2, 0.7, 0.6]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#ff8f8f" roughness={0.8} />
          </mesh>

          {/* Senyum mungil */}
          <mesh position={[0, -0.075, 0.285]} rotation={[0.1, 0, Math.PI]}>
            <torusGeometry args={[0.042, 0.011, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#8c4c3e" roughness={0.5} />
          </mesh>

          {/* Kacamata Opsional */}
          {appearance.glasses && (
            <group position={[0, 0.025, 0.295]}>
              <mesh position={[-0.1, 0, 0]}>
                <torusGeometry args={[0.068, 0.012, 8, 20]} />
                <meshStandardMaterial color="#1f242d" metalness={0.35} roughness={0.3} />
              </mesh>
              <mesh position={[0.1, 0, 0]}>
                <torusGeometry args={[0.068, 0.012, 8, 20]} />
                <meshStandardMaterial color="#1f242d" metalness={0.35} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.005, 0]}>
                <boxGeometry args={[0.07, 0.015, 0.015]} />
                <meshStandardMaterial color="#1f242d" />
              </mesh>
            </group>
          )}

          {/* Gaya Rambut / Hijab */}
          {isHijab ? (
            <group>
              {/* Kerudung membungkus bagian atas & belakang kepala */}
              <mesh position={[0, 0.02, -0.02]} castShadow>
                <sphereGeometry args={[0.338, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
                <meshStandardMaterial color={appearance.hijabColor} roughness={0.68} />
              </mesh>
              <mesh position={[0, -0.02, -0.09]} castShadow>
                <sphereGeometry args={[0.335, 20, 20]} />
                <meshStandardMaterial color={appearance.hijabColor} roughness={0.68} />
              </mesh>
              {/* Drape kerudung menutup leher/dada atas */}
              <mesh position={[0, -0.32, 0.05]} rotation={[0.15, 0, 0]} castShadow>
                <coneGeometry args={[0.27, 0.34, 18]} />
                <meshStandardMaterial color={appearance.hijabColor} roughness={0.68} />
              </mesh>
            </group>
          ) : (
            <group>
              {/* Dasar rambut atas + belakang */}
              <mesh position={[0, 0.05, -0.02]} castShadow>
                <sphereGeometry args={[0.328, 22, 22, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshStandardMaterial color={appearance.hairColor} roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.02, -0.08]} castShadow>
                <sphereGeometry args={[0.315, 20, 20]} />
                <meshStandardMaterial color={appearance.hairColor} roughness={0.75} />
              </mesh>

              {/* Poni depan */}
              <mesh position={[0, 0.16, 0.25]} rotation={[-0.35, 0, 0]} castShadow>
                <boxGeometry args={[0.42, 0.12, 0.12]} />
                <meshStandardMaterial color={appearance.hairColor} roughness={0.75} />
              </mesh>

              {appearance.hairStyle === 'jabrik' && (
                <group position={[0, 0.32, 0]}>
                  <mesh position={[-0.1, 0.04, 0.04]} rotation={[0.2, 0, 0.35]} castShadow>
                    <coneGeometry args={[0.08, 0.22, 10]} />
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.75} />
                  </mesh>
                  <mesh position={[0.02, 0.07, 0.02]} rotation={[0.15, 0, -0.08]} castShadow>
                    <coneGeometry args={[0.09, 0.25, 10]} />
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.75} />
                  </mesh>
                  <mesh position={[0.14, 0.03, 0.0]} rotation={[0.1, 0, -0.45]} castShadow>
                    <coneGeometry args={[0.075, 0.2, 10]} />
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.75} />
                  </mesh>
                </group>
              )}

              {appearance.hairStyle === 'panjang' && (
                <group>
                  <mesh position={[0, -0.18, -0.15]} castShadow>
                    <boxGeometry args={[0.56, 0.44, 0.25]} />
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.75} />
                  </mesh>
                  <mesh position={[-0.25, -0.12, 0.02]} castShadow>
                    <capsuleGeometry args={[0.075, 0.26, 6, 10]} />
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.75} />
                  </mesh>
                  <mesh position={[0.25, -0.12, 0.02]} castShadow>
                    <capsuleGeometry args={[0.075, 0.26, 6, 10]} />
                    <meshStandardMaterial color={appearance.hairColor} roughness={0.75} />
                  </mesh>
                </group>
              )}
            </group>
          )}
        </group>
      </group>

      {/* Gelembung Ikon Interaksi NPC di Atas Kepala */}
      {bubbleText && (
        <group ref={bubbleRef} position={[0, 1.66, 0]}>
          <mesh>
            <cylinderGeometry args={[0.18, 0.18, 0.04, 20]} />
            <meshStandardMaterial color="#fffaf0" />
          </mesh>
          <mesh position={[0, -0.14, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.05, 0.09, 8]} />
            <meshStandardMaterial color="#fffaf0" />
          </mesh>
        </group>
      )}
    </group>
  );
}
