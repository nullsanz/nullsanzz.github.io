import type { Lang } from '../../data/portfolioData';
import { useProceduralTexture } from '../pbrTextures';
import { PottedPlant, RoundedBox, SteamWisps } from '../StudioPrimitives';

export function SignPostProp({ lang }: { lang: Lang }) {
  const signTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(0, 0, w, h);
      // Top yellow banner header
      ctx.fillStyle = '#FFE66D';
      ctx.fillRect(0, 0, w, 175);
      // Crisp frame border
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 18;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.beginPath();
      ctx.moveTo(12, 175);
      ctx.lineTo(w - 12, 175);
      ctx.stroke();

      ctx.fillStyle = '#18181b';
      ctx.font = '900 84px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NULLSANZ.DEV', w / 2, 118);

      ctx.fillStyle = '#0f766e';
      ctx.font = '800 40px Nunito, sans-serif';
      ctx.fillText(
        lang === 'id' ? 'KANTOR PORTOFOLIO VIRTUAL' : 'VIRTUAL PORTFOLIO STUDIO',
        w / 2,
        255,
      );

      // Pill CTA inside board
      ctx.fillStyle = '#4ECDC4';
      ctx.fillRect(150, 315, w - 300, 96);
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 10;
      ctx.strokeRect(150, 315, w - 300, 96);
      ctx.fillStyle = '#18181b';
      ctx.font = '900 38px Nunito, sans-serif';
      ctx.fillText(
        lang === 'id' ? 'KLIK UNTUK PROFIL LUKMAN' : 'CLICK FOR LUKMAN PROFILE',
        w / 2,
        376,
      );
    },
    [lang],
    1024,
    512,
  );

  return (
    <group position={[-1.85, 0, 3.6]}>
      {/* Wooden Timber Posts with Stone Bases */}
      {([-0.82, 0.82] as const).map((px) => (
        <group key={px} position={[px, 0, 0]}>
          <RoundedBox args={[0.22, 0.14, 0.22]} radius={0.03} position={[0, 0.07, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#94a3b8" roughness={0.85} />
          </RoundedBox>
          <mesh position={[0, 1.05, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.076, 2.0, 14]} />
            <meshStandardMaterial color="#7c4d2b" roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Mini Pitched Protective Roof Overhang */}
      <RoundedBox
        args={[2.22, 0.1, 0.44]}
        radius={0.025}
        position={[0, 2.06, 0.08]}
        rotation={[0.24, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color="#5c3a21" roughness={0.78} />
      </RoundedBox>
      <RoundedBox
        args={[2.22, 0.1, 0.44]}
        radius={0.025}
        position={[0, 2.06, -0.08]}
        rotation={[-0.24, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color="#5c3a21" roughness={0.78} />
      </RoundedBox>

      {/* Main Board Frame */}
      <RoundedBox args={[2.0, 1.04, 0.14]} radius={0.04} position={[0, 1.46, 0]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.55} />
      </RoundedBox>
      <mesh position={[0, 1.46, 0.074]}>
        <planeGeometry args={[1.86, 0.92]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
      <mesh position={[0, 1.46, -0.074]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.86, 0.92]} />
        <meshBasicMaterial map={signTex} />
      </mesh>

      {/* Cozy Wooden Planter Box at Base */}
      <RoundedBox args={[1.45, 0.24, 0.34]} radius={0.03} position={[0, 0.12, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#a47148" roughness={0.78} />
      </RoundedBox>
      {([-0.45, 0, 0.45] as const).map((bx, i) => (
        <group key={bx} position={[bx, 0.28, 0]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.13, 1]} />
            <meshStandardMaterial color={i === 1 ? '#57b058' : '#6cc268'} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.1, 0.05]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color={i === 1 ? '#FFE66D' : '#fb7185'} roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function CoffeeCart({ lang, nightMode }: { lang: Lang; nightMode: boolean }) {
  const menuTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, w, 130);
      ctx.fillStyle = '#FFE66D';
      ctx.font = '900 58px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOCAL BASE COFFEE', w / 2, 84);

      ctx.fillStyle = '#18181b';
      ctx.font = '800 38px Nunito, sans-serif';
      ctx.fillText(lang === 'id' ? 'NGOBROL & KOLABORASI' : 'CHAT & COLLABORATE', w / 2, 206);

      ctx.fillStyle = '#15803d';
      ctx.font = '900 40px JetBrains Mono, monospace';
      ctx.fillText('WA +62 857-1853-2060', w / 2, 286);

      ctx.fillStyle = '#2563eb';
      ctx.font = '800 34px JetBrains Mono, monospace';
      ctx.fillText('tsanlikar701@gmail.com', w / 2, 355);

      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 14;
      ctx.strokeRect(10, 10, w - 20, h - 20);
    },
    [lang],
    1024,
    460,
  );

  const aFrameTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 14;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.fillStyle = '#FFE66D';
      ctx.font = '900 44px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OPEN', w / 2, 92);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 28px Nunito, sans-serif';
      ctx.fillText('ESPRESSO', w / 2, 152);
      ctx.fillText('LATTE ART', w / 2, 198);
      ctx.fillStyle = '#4ECDC4';
      ctx.font = '800 26px Nunito, sans-serif';
      ctx.fillText(lang === 'id' ? 'KLIK KONTAK' : 'CLICK CONTACT', w / 2, 266);
    },
    [lang],
    256,
    320,
  );

  return (
    <group position={[-4.9, 0, 4.35]}>
      {/* Main Cart Cabinet (Rounded) */}
      <RoundedBox args={[2.35, 0.9, 1.12]} radius={0.06} position={[0, 0.56, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#f6efe2" roughness={0.68} />
      </RoundedBox>
      {/* Decorative Terracotta Waist Trim */}
      <RoundedBox args={[2.38, 0.14, 1.15]} radius={0.03} position={[0, 0.24, 0]}>
        <meshStandardMaterial color="#d97757" roughness={0.6} />
      </RoundedBox>
      {/* Warm Walnut Countertop */}
      <RoundedBox args={[2.52, 0.11, 1.28]} radius={0.04} position={[0, 1.04, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#9c6644" roughness={0.48} />
      </RoundedBox>

      {/* Crisp Front Menu Board */}
      <mesh position={[0, 0.62, 0.57]}>
        <planeGeometry args={[1.64, 0.72]} />
        <meshBasicMaterial map={menuTex} />
      </mesh>

      {/* Spoked Cart Wheels */}
      {([-0.88, 0.88] as const).map((wx) => (
        <group key={wx} position={[wx, 0.18, 0.54]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.18, 0.18, 0.1, 18]} />
            <meshStandardMaterial color="#27272a" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.055, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.02, 14]} />
            <meshStandardMaterial color="#d4a373" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Detailed 2-Group Brushed Steel Espresso Machine */}
      <group position={[-0.68, 1.09, -0.14]}>
        <RoundedBox args={[0.56, 0.44, 0.4]} radius={0.04} position={[0, 0.22, 0]} castShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.3} />
        </RoundedBox>
        <RoundedBox args={[0.52, 0.12, 0.14]} radius={0.02} position={[0, 0.36, 0.22]} castShadow>
          <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.4} />
        </RoundedBox>
        {/* Twin Pressure Gauges */}
        {([-0.14, 0.14] as const).map((gx) => (
          <mesh key={gx} position={[gx, 0.25, 0.205]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.015, 14]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.4} />
          </mesh>
        ))}
        {/* Drip Tray */}
        <RoundedBox args={[0.5, 0.04, 0.16]} radius={0.01} position={[0, 0.02, 0.22]}>
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.35} />
        </RoundedBox>
      </group>

      {/* Glass Pastry Showcase + Croissants */}
      <group position={[0.16, 1.09, -0.05]}>
        <RoundedBox args={[0.62, 0.36, 0.42]} radius={0.03} position={[0, 0.18, 0]}>
          <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.36} roughness={0.12} />
        </RoundedBox>
        <RoundedBox args={[0.64, 0.035, 0.44]} radius={0.01} position={[0, 0.02, 0]}>
          <meshStandardMaterial color="#7c4d2b" roughness={0.6} />
        </RoundedBox>
        {([-0.15, 0.02, 0.17] as const).map((cx) => (
          <mesh key={cx} position={[cx, 0.09, 0]} rotation={[0, 0.3, 0]} castShadow>
            <capsuleGeometry args={[0.048, 0.07, 6, 10]} />
            <meshStandardMaterial color="#d9822b" roughness={0.65} />
          </mesh>
        ))}
      </group>

      {/* Coffee Cups + Animated Steam */}
      <group position={[0.84, 1.18, 0.14]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.068, 0.052, 0.17, 14]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
        <SteamWisps position={[0, 0.11, 0]} />
      </group>
      <mesh position={[0.98, 1.17, -0.1]} castShadow>
        <cylinderGeometry args={[0.064, 0.05, 0.16, 14]} />
        <meshStandardMaterial color="#FFE66D" roughness={0.35} />
      </mesh>

      {/* Canopy Support Poles */}
      {([-1.12, 1.12] as const).map((px) =>
        ([-0.48, 0.48] as const).map((pz) => (
          <mesh key={`${px}-${pz}`} position={[px, 1.72, pz]} castShadow>
            <cylinderGeometry args={[0.036, 0.036, 1.38, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.45} />
          </mesh>
        )),
      )}

      {/* Striped Awning Canopy with Scalloped Front Edge */}
      <group position={[0, 2.42, 0]} rotation={[0.08, 0, 0]}>
        {([-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05] as const).map((sx, idx) => (
          <group key={sx} position={[sx, 0, 0]}>
            <RoundedBox args={[0.35, 0.12, 1.52]} radius={0.03} castShadow>
              <meshStandardMaterial color={idx % 2 === 0 ? '#d97706' : '#fef3c7'} roughness={0.65} />
            </RoundedBox>
            {/* Front Valance Scallop */}
            <mesh position={[0, -0.1, 0.74]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.05, 14]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#d97706' : '#fef3c7'} roughness={0.65} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Side A-Frame Chalkboard */}
      <group position={[-1.48, 0, 0.42]} rotation={[0, 0.42, 0]}>
        <RoundedBox args={[0.56, 0.76, 0.06]} radius={0.02} position={[0, 0.38, 0.07]} rotation={[-0.14, 0, 0]} castShadow>
          <meshStandardMaterial color="#7c4d2b" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[0.56, 0.76, 0.06]} radius={0.02} position={[0, 0.38, -0.07]} rotation={[0.14, 0, 0]} castShadow>
          <meshStandardMaterial color="#7c4d2b" roughness={0.75} />
        </RoundedBox>
        <mesh position={[0, 0.39, 0.105]} rotation={[-0.14, 0, 0]}>
          <planeGeometry args={[0.48, 0.66]} />
          <meshBasicMaterial map={aFrameTex} />
        </mesh>
      </group>

      {/* Warm Cafe Under-Canopy Light */}
      {nightMode && (
        <pointLight position={[0, 2.15, 0.45]} color="#fde68a" intensity={2.6} distance={6.5} />
      )}
    </group>
  );
}

export function ParkCar({
  position = [4.8, 0, 7.65],
  bodyColor = '#60a5fa',
  cabinColor = '#93c5fd',
  nightMode = false,
}: {
  position?: [number, number, number];
  bodyColor?: string;
  cabinColor?: string;
  nightMode?: boolean;
}) {
  return (
    <group position={position} rotation={[0, -0.05, 0]}>
      {/* Lower Bumper Skirt */}
      <RoundedBox args={[2.68, 0.24, 1.38]} radius={0.06} position={[0, 0.28, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </RoundedBox>
      {/* Main Sculpted Chassis */}
      <RoundedBox args={[2.62, 0.46, 1.36]} radius={0.12} position={[0, 0.54, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={bodyColor} roughness={0.32} metalness={0.18} />
      </RoundedBox>
      {/* Rounded Cabin Roof */}
      <RoundedBox args={[1.48, 0.46, 1.16]} radius={0.14} position={[0.14, 0.92, 0]} castShadow>
        <meshStandardMaterial color={cabinColor} roughness={0.28} metalness={0.12} />
      </RoundedBox>
      {/* Glossy Tinted Window Band */}
      <RoundedBox args={[1.52, 0.3, 1.1]} radius={0.06} position={[0.14, 0.91, 0]}>
        <meshPhysicalMaterial color="#1e293b" roughness={0.12} metalness={0.25} clearcoat={0.6} />
      </RoundedBox>
      {/* Side Mirrors */}
      {([-0.68, 0.68] as const).map((mz) => (
        <RoundedBox key={mz} args={[0.1, 0.08, 0.14]} radius={0.025} position={[-0.45, 0.78, mz]} castShadow>
          <meshStandardMaterial color={bodyColor} roughness={0.35} />
        </RoundedBox>
      ))}
      {/* Front Grille + Warm Headlights */}
      <RoundedBox args={[0.04, 0.16, 0.52]} radius={0.015} position={[-1.31, 0.46, 0]}>
        <meshStandardMaterial color="#18181b" roughness={0.5} />
      </RoundedBox>
      {([-0.44, 0.44] as const).map((lz) => (
        <RoundedBox key={lz} args={[0.05, 0.14, 0.22]} radius={0.025} position={[-1.3, 0.54, lz]}>
          <meshStandardMaterial
            color="#fef9c3"
            emissive="#fde047"
            emissiveIntensity={nightMode ? 1.4 : 0.35}
          />
        </RoundedBox>
      ))}
      {/* Rear Taillights */}
      {([-0.44, 0.44] as const).map((lz) => (
        <RoundedBox key={lz} args={[0.05, 0.13, 0.22]} radius={0.02} position={[1.3, 0.54, lz]}>
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={nightMode ? 1.1 : 0.25}
          />
        </RoundedBox>
      ))}
      {/* Two-Layer Alloy Wheels */}
      {([-0.82, 0.82] as const).map((wx) =>
        ([-0.68, 0.68] as const).map((wz) => (
          <group key={`${wx}-${wz}`} position={[wx, 0.24, wz]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.24, 0.24, 0.15, 20]} />
              <meshStandardMaterial color="#18181b" roughness={0.82} />
            </mesh>
            <mesh position={[0, wz > 0 ? 0.08 : -0.08, 0]}>
              <cylinderGeometry args={[0.13, 0.13, 0.02, 16]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.65} roughness={0.25} />
            </mesh>
          </group>
        )),
      )}
    </group>
  );
}

export function TreeProp({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {/* Root Flare & Tapered Trunk */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.3, 0.24, 12]} />
        <meshStandardMaterial color="#7c4d2b" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.21, 1.15, 12]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.86} />
      </mesh>
      {/* Layered Cozy Canopy */}
      <mesh position={[0, 1.72, 0]} castShadow>
        <dodecahedronGeometry args={[0.88, 2]} />
        <meshStandardMaterial color="#58a64c" roughness={0.82} />
      </mesh>
      <mesh position={[0.46, 1.38, 0.3]} castShadow>
        <dodecahedronGeometry args={[0.56, 2]} />
        <meshStandardMaterial color="#72c161" roughness={0.82} />
      </mesh>
      <mesh position={[-0.44, 1.46, -0.24]} castShadow>
        <dodecahedronGeometry args={[0.54, 2]} />
        <meshStandardMaterial color="#488c3e" roughness={0.82} />
      </mesh>
      <mesh position={[0.1, 2.22, -0.1]} castShadow>
        <dodecahedronGeometry args={[0.5, 2]} />
        <meshStandardMaterial color="#7dd069" roughness={0.82} />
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
      {/* Pedestal Base */}
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.16, 0.36, 12]} />
        <meshStandardMaterial color="#334155" roughness={0.55} />
      </mesh>
      {/* Main Pole */}
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.08, 2.75, 12]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* Decorative Lantern Collar & Cap */}
      <mesh position={[0, 2.86, 0]}>
        <cylinderGeometry args={[0.18, 0.08, 0.12, 14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} />
      </mesh>
      <mesh position={[0, 3.04, 0]} castShadow>
        <sphereGeometry args={[0.21, 16, 16]} />
        <meshStandardMaterial
          color={nightMode ? '#fef08a' : '#fffbeb'}
          emissive="#fde047"
          emissiveIntensity={nightMode ? 1.5 : 0.22}
        />
      </mesh>
      {/* Lantern Hat */}
      <mesh position={[0, 3.24, 0]} castShadow>
        <coneGeometry args={[0.28, 0.16, 16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} />
      </mesh>
      {nightMode && <pointLight position={[0, 2.85, 0]} color="#fef08a" intensity={3.8} distance={9} />}
    </group>
  );
}

export function EntranceDecor() {
  return (
    <>
      <PottedPlant position={[-1.95, 0.04, 2.75]} scale={1.08} potColor="#d97757" />
      <PottedPlant position={[1.95, 0.04, 2.75]} scale={1.08} potColor="#4ECDC4" />
    </>
  );
}
