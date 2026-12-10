import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Lang } from '../../data/portfolioData';
import type { StudioPbrLibrary } from '../pbrTextures';
import { useProceduralTexture } from '../pbrTextures';
import { PottedPlant, RoundedBox, SteamWisps } from '../StudioPrimitives';

export function SignPostProp({ lang, pbr }: { lang: Lang; pbr: StudioPbrLibrary }) {
  const signTex = useProceduralTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#FFE66D';
      ctx.fillRect(0, 0, w, 175);
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 18;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.beginPath();
      ctx.moveTo(12, 175);
      ctx.lineTo(w - 12, 175);
      ctx.stroke();

      ctx.fillStyle = '#18181b';
      ctx.font = '900 92px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('null.cloud', w / 2, 118);

      ctx.fillStyle = '#0f766e';
      ctx.font = '800 40px Nunito, sans-serif';
      ctx.fillText(
        lang === 'id' ? 'KANTOR PORTOFOLIO VIRTUAL' : 'VIRTUAL PORTFOLIO STUDIO',
        w / 2,
        255,
      );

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
      {([-0.82, 0.82] as const).map((px) => (
        <group key={px} position={[px, 0, 0]}>
          <RoundedBox args={[0.22, 0.14, 0.22]} radius={0.03} position={[0, 0.07, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={pbr.paver.map}
              bumpMap={pbr.paver.bumpMap}
              bumpScale={0.015}
              color="#cbd5e1"
              roughness={0.85}
            />
          </RoundedBox>
          <mesh position={[0, 1.05, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.076, 2.0, 14]} />
            <meshStandardMaterial
              map={pbr.furnitureWalnut.map}
              bumpMap={pbr.furnitureWalnut.bumpMap}
              bumpScale={0.018}
              roughnessMap={pbr.furnitureWalnut.roughnessMap}
              roughness={0.76}
            />
          </mesh>
        </group>
      ))}

      {/* Pitched Walnut Roof Overhang */}
      <RoundedBox
        args={[2.22, 0.1, 0.44]}
        radius={0.025}
        position={[0, 2.06, 0.08]}
        rotation={[0.24, 0, 0]}
        castShadow
      >
        <meshStandardMaterial
          map={pbr.furnitureWalnut.map}
          bumpMap={pbr.furnitureWalnut.bumpMap}
          bumpScale={0.018}
          color="#a88a74"
          roughness={0.72}
        />
      </RoundedBox>
      <RoundedBox
        args={[2.22, 0.1, 0.44]}
        radius={0.025}
        position={[0, 2.06, -0.08]}
        rotation={[-0.24, 0, 0]}
        castShadow
      >
        <meshStandardMaterial
          map={pbr.furnitureWalnut.map}
          bumpMap={pbr.furnitureWalnut.bumpMap}
          bumpScale={0.018}
          color="#a88a74"
          roughness={0.72}
        />
      </RoundedBox>

      {/* Main Board Frame */}
      <RoundedBox args={[2.0, 1.04, 0.14]} radius={0.04} position={[0, 1.46, 0]} castShadow>
        <meshStandardMaterial
          map={pbr.brushedMetal.map}
          color="#1e293b"
          roughness={0.48}
          metalness={0.35}
        />
      </RoundedBox>
      <mesh position={[0, 1.46, 0.074]}>
        <planeGeometry args={[1.86, 0.92]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
      <mesh position={[0, 1.46, -0.074]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.86, 0.92]} />
        <meshBasicMaterial map={signTex} />
      </mesh>

      {/* Wooden Planter Box */}
      <RoundedBox args={[1.45, 0.24, 0.34]} radius={0.03} position={[0, 0.12, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.furnitureOak.map}
          bumpMap={pbr.furnitureOak.bumpMap}
          bumpScale={0.016}
          color="#d4a373"
          roughness={0.74}
        />
      </RoundedBox>
      {([-0.45, 0, 0.45] as const).map((bx, i) => (
        <group key={bx} position={[bx, 0.28, 0]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.13, 1]} />
            <meshStandardMaterial
              map={pbr.foliageLeaf.map}
              bumpMap={pbr.foliageLeaf.bumpMap}
              bumpScale={0.02}
              color={i === 1 ? '#57b058' : '#6cc268'}
              roughness={0.8}
            />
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

export function CoffeeCart({
  lang,
  nightMode,
  pbr,
}: {
  lang: Lang;
  nightMode: boolean;
  pbr: StudioPbrLibrary;
}) {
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
      {/* Main Cart Cabinet (Textured Plaster Cream) */}
      <RoundedBox args={[2.35, 0.9, 1.12]} radius={0.06} position={[0, 0.56, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.plaster.map}
          bumpMap={pbr.plaster.bumpMap}
          bumpScale={0.012}
          color="#fdf6ea"
          roughness={0.68}
        />
      </RoundedBox>
      <RoundedBox args={[2.38, 0.14, 1.15]} radius={0.03} position={[0, 0.24, 0]}>
        <meshStandardMaterial
          map={pbr.terracottaClay.map}
          bumpMap={pbr.terracottaClay.bumpMap}
          bumpScale={0.01}
          color="#d97757"
          roughness={0.6}
        />
      </RoundedBox>
      {/* Walnut Grain Countertop */}
      <RoundedBox args={[2.52, 0.11, 1.28]} radius={0.04} position={[0, 1.04, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.furnitureWalnut.map}
          bumpMap={pbr.furnitureWalnut.bumpMap}
          bumpScale={0.016}
          roughnessMap={pbr.furnitureWalnut.roughnessMap}
          roughness={0.48}
        />
      </RoundedBox>

      <mesh position={[0, 0.62, 0.57]}>
        <planeGeometry args={[1.64, 0.72]} />
        <meshBasicMaterial map={menuTex} />
      </mesh>

      {/* Rubber Tread Wheels */}
      {([-0.88, 0.88] as const).map((wx) => (
        <group key={wx} position={[wx, 0.18, 0.54]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.18, 0.18, 0.1, 18]} />
            <meshStandardMaterial map={pbr.tireTread.map} bumpMap={pbr.tireTread.bumpMap} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.055, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.02, 14]} />
            <meshStandardMaterial map={pbr.furnitureOak.map} roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Brushed Stainless Steel 2-Group Espresso Machine */}
      <group position={[-0.68, 1.09, -0.14]}>
        <RoundedBox args={[0.56, 0.44, 0.4]} radius={0.04} position={[0, 0.22, 0]} castShadow>
          <meshStandardMaterial
            map={pbr.brushedMetal.map}
            bumpMap={pbr.brushedMetal.bumpMap}
            bumpScale={0.01}
            roughnessMap={pbr.brushedMetal.roughnessMap}
            metalness={0.68}
            roughness={0.28}
          />
        </RoundedBox>
        <RoundedBox args={[0.52, 0.12, 0.14]} radius={0.02} position={[0, 0.36, 0.22]} castShadow>
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.35} />
        </RoundedBox>
        {([-0.14, 0.14] as const).map((gx) => (
          <mesh key={gx} position={[gx, 0.25, 0.205]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.015, 14]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.35} />
          </mesh>
        ))}
        <RoundedBox args={[0.5, 0.04, 0.16]} radius={0.01} position={[0, 0.02, 0.22]}>
          <meshStandardMaterial map={pbr.brushedMetal.map} color="#64748b" metalness={0.7} roughness={0.3} />
        </RoundedBox>
      </group>

      {/* Reflective Glass Pastry Showcase */}
      <group position={[0.16, 1.09, -0.05]}>
        <RoundedBox args={[0.62, 0.36, 0.42]} radius={0.03} position={[0, 0.18, 0]}>
          <meshPhysicalMaterial
            color="#e0f2fe"
            transparent
            opacity={0.32}
            roughness={0.08}
            clearcoat={0.9}
          />
        </RoundedBox>
        <RoundedBox args={[0.64, 0.035, 0.44]} radius={0.01} position={[0, 0.02, 0]}>
          <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.58} />
        </RoundedBox>
        {([-0.15, 0.02, 0.17] as const).map((cx) => (
          <mesh key={cx} position={[cx, 0.09, 0]} rotation={[0, 0.3, 0]} castShadow>
            <capsuleGeometry args={[0.048, 0.07, 6, 10]} />
            <meshStandardMaterial color="#d9822b" roughness={0.62} />
          </mesh>
        ))}
      </group>

      {/* Steaming Coffee Cups */}
      <group position={[0.84, 1.18, 0.14]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.068, 0.052, 0.17, 14]} />
          <meshStandardMaterial map={pbr.terracottaClay.map} color="#ffffff" roughness={0.32} />
        </mesh>
        <SteamWisps position={[0, 0.11, 0]} />
      </group>
      <mesh position={[0.98, 1.17, -0.1]} castShadow>
        <cylinderGeometry args={[0.064, 0.05, 0.16, 14]} />
        <meshStandardMaterial map={pbr.terracottaClay.map} color="#FFE66D" roughness={0.32} />
      </mesh>

      {/* Brushed Steel Canopy Poles */}
      {([-1.12, 1.12] as const).map((px) =>
        ([-0.48, 0.48] as const).map((pz) => (
          <mesh key={`${px}-${pz}`} position={[px, 1.72, pz]} castShadow>
            <cylinderGeometry args={[0.036, 0.036, 1.38, 10]} />
            <meshStandardMaterial
              map={pbr.brushedMetal.map}
              color="#475569"
              metalness={0.55}
              roughness={0.38}
            />
          </mesh>
        )),
      )}

      {/* Woven Canvas Striped Scalloped Awning */}
      <group position={[0, 2.42, 0]} rotation={[0.08, 0, 0]}>
        {([-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05] as const).map((sx, idx) => (
          <group key={sx} position={[sx, 0, 0]}>
            <RoundedBox args={[0.35, 0.12, 1.52]} radius={0.03} castShadow>
              <meshStandardMaterial
                map={pbr.awningCanvas.map}
                bumpMap={pbr.awningCanvas.bumpMap}
                bumpScale={0.015}
                color={idx % 2 === 0 ? '#d97706' : '#fef3c7'}
                roughness={0.78}
              />
            </RoundedBox>
            <mesh position={[0, -0.1, 0.74]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.05, 14]} />
              <meshStandardMaterial
                map={pbr.awningCanvas.map}
                bumpMap={pbr.awningCanvas.bumpMap}
                bumpScale={0.012}
                color={idx % 2 === 0 ? '#d97706' : '#fef3c7'}
                roughness={0.78}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Side A-Frame Walnut Chalkboard */}
      <group position={[-1.48, 0, 0.42]} rotation={[0, 0.42, 0]}>
        <RoundedBox args={[0.56, 0.76, 0.06]} radius={0.02} position={[0, 0.38, 0.07]} rotation={[-0.14, 0, 0]} castShadow>
          <meshStandardMaterial map={pbr.furnitureWalnut.map} bumpMap={pbr.furnitureWalnut.bumpMap} roughness={0.72} />
        </RoundedBox>
        <RoundedBox args={[0.56, 0.76, 0.06]} radius={0.02} position={[0, 0.38, -0.07]} rotation={[0.14, 0, 0]} castShadow>
          <meshStandardMaterial map={pbr.furnitureWalnut.map} bumpMap={pbr.furnitureWalnut.bumpMap} roughness={0.72} />
        </RoundedBox>
        <mesh position={[0, 0.39, 0.105]} rotation={[-0.14, 0, 0]}>
          <planeGeometry args={[0.48, 0.66]} />
          <meshBasicMaterial map={aFrameTex} />
        </mesh>
      </group>

      {nightMode && (
        <pointLight position={[0, 2.15, 0.45]} color="#fde68a" intensity={2.6} distance={6.5} />
      )}
    </group>
  );
}

export function TreeProp({
  position,
  scale = 1,
  pbr,
}: {
  position: [number, number, number];
  scale?: number;
  pbr: StudioPbrLibrary;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.3, 0.24, 12]} />
        <meshStandardMaterial
          map={pbr.treeBark.map}
          bumpMap={pbr.treeBark.bumpMap}
          bumpScale={0.03}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.21, 1.15, 12]} />
        <meshStandardMaterial
          map={pbr.treeBark.map}
          bumpMap={pbr.treeBark.bumpMap}
          bumpScale={0.03}
          roughness={0.88}
        />
      </mesh>
      <mesh position={[0, 1.72, 0]} castShadow>
        <dodecahedronGeometry args={[0.88, 1]} />
        <meshStandardMaterial
          map={pbr.foliageLeaf.map}
          bumpMap={pbr.foliageLeaf.bumpMap}
          bumpScale={0.028}
          color="#58a64c"
          roughness={0.84}
        />
      </mesh>
      <mesh position={[0.46, 1.38, 0.3]} castShadow>
        <dodecahedronGeometry args={[0.56, 1]} />
        <meshStandardMaterial
          map={pbr.foliageLeaf.map}
          bumpMap={pbr.foliageLeaf.bumpMap}
          bumpScale={0.025}
          color="#72c161"
          roughness={0.84}
        />
      </mesh>
      <mesh position={[-0.44, 1.46, -0.24]} castShadow>
        <dodecahedronGeometry args={[0.54, 1]} />
        <meshStandardMaterial
          map={pbr.foliageLeaf.map}
          bumpMap={pbr.foliageLeaf.bumpMap}
          bumpScale={0.025}
          color="#488c3e"
          roughness={0.84}
        />
      </mesh>
      <mesh position={[0.1, 2.22, -0.1]} castShadow>
        <dodecahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial
          map={pbr.foliageLeaf.map}
          bumpMap={pbr.foliageLeaf.bumpMap}
          bumpScale={0.025}
          color="#7dd069"
          roughness={0.84}
        />
      </mesh>
    </group>
  );
}

export function StreetLamp({
  position,
  nightMode,
  pbr,
}: {
  position: [number, number, number];
  nightMode: boolean;
  pbr: StudioPbrLibrary;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.16, 0.36, 12]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.45} roughness={0.48} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.08, 2.75, 12]} />
        <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.5} roughness={0.42} />
      </mesh>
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
      <mesh position={[0, 3.24, 0]} castShadow>
        <coneGeometry args={[0.28, 0.16, 16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} />
      </mesh>
      {nightMode && <pointLight position={[0, 2.85, 0]} color="#fef08a" intensity={3.8} distance={9} />}
    </group>
  );
}

export function EntranceDecor({ pbr }: { pbr: StudioPbrLibrary }) {
  return (
    <>
      <PottedPlant
        position={[-1.95, 0.04, 2.75]}
        scale={1.08}
        potColor="#d97757"
        clayTex={pbr.terracottaClay}
        foliageTex={pbr.foliageLeaf}
      />
      <PottedPlant
        position={[1.95, 0.04, 2.75]}
        scale={1.08}
        potColor="#4ECDC4"
        clayTex={pbr.terracottaClay}
        foliageTex={pbr.foliageLeaf}
      />
    </>
  );
}

/**
 * Diegetic natural boundary framing: low wooden garden fences, lush manicured hedges,
 * opposite-sidewalk avenue trees, park benches, and distant cozy neighborhood buildings
 * so the visitor never perceives an artificial floating ground edge.
 */
export function NeighborhoodPerimeter({
  pbr,
  nightMode,
}: {
  pbr: StudioPbrLibrary;
  nightMode: boolean;
}) {
  const hedgeColor = nightMode ? '#2f6033' : '#539e4b';

  const renderFenceRun = (
    pos: [number, number, number],
    rotY: number,
    length: number,
  ) => (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* Horizontal Oak Rails */}
      <RoundedBox args={[length, 0.08, 0.06]} radius={0.015} position={[0, 0.58, 0]} castShadow>
        <meshStandardMaterial map={pbr.furnitureOak.map} bumpMap={pbr.furnitureOak.bumpMap} roughness={0.72} />
      </RoundedBox>
      <RoundedBox args={[length, 0.08, 0.06]} radius={0.015} position={[0, 0.28, 0]} castShadow>
        <meshStandardMaterial map={pbr.furnitureOak.map} bumpMap={pbr.furnitureOak.bumpMap} roughness={0.72} />
      </RoundedBox>
      {/* Fence Posts */}
      {Array.from({ length: Math.max(2, Math.floor(length / 2.2) + 1) }).map((_, i, arr) => {
        const x = -length / 2 + (i / (arr.length - 1)) * length;
        return (
          <RoundedBox
            key={i}
            args={[0.11, 0.78, 0.11]}
            radius={0.02}
            position={[x, 0.39, 0]}
            castShadow
          >
            <meshStandardMaterial map={pbr.furnitureWalnut.map} bumpMap={pbr.furnitureWalnut.bumpMap} roughness={0.76} />
          </RoundedBox>
        );
      })}
    </group>
  );

  const renderHedgeStrip = (
    pos: [number, number, number],
    size: [number, number, number],
  ) => (
    <RoundedBox args={size} radius={0.28} position={pos} castShadow receiveShadow>
      <meshStandardMaterial
        map={pbr.foliageLeaf.map}
        bumpMap={pbr.foliageLeaf.bumpMap}
        bumpScale={0.03}
        color={hedgeColor}
        roughness={0.86}
      />
    </RoundedBox>
  );

  const neighborBuildings = [
    // Back & side neighborhood houses (strictly clear of road corridor z: 5..12)
    { pos: [-22, 0, -14] as [number, number, number], size: [9, 5.2, 7] as [number, number, number], wall: '#f1e4cf', roof: '#c96d53', siding: 'wood' as const },
    { pos: [22, 0, -13] as [number, number, number], size: [8.5, 4.8, 7.5] as [number, number, number], wall: '#e2ecf5', roof: '#5b7fa6', siding: 'brick' as const },
    { pos: [-2, 0, -24] as [number, number, number], size: [12, 5.8, 8] as [number, number, number], wall: '#f6ebd9', roof: '#c86648', siding: 'plaster' as const },
    { pos: [16, 0, -25] as [number, number, number], size: [9, 5.2, 7] as [number, number, number], wall: '#e8efe2', roof: '#5c8c61', siding: 'brick' as const },
    // Hero Front-Across-The-Street Houses (z = 19..21, rich architectural detail!)
    { pos: [-20, 0, 19.5] as [number, number, number], size: [10, 5.0, 7.2] as [number, number, number], wall: '#f3e5d0', roof: '#b45a3c', siding: 'wood' as const },
    { pos: [0.5, 0, 20.5] as [number, number, number], size: [11.2, 5.4, 7.6] as [number, number, number], wall: '#e9eef6', roof: '#475569', siding: 'brick' as const },
    { pos: [20.5, 0, 19.5] as [number, number, number], size: [9.8, 4.9, 7.2] as [number, number, number], wall: '#f5e8dc', roof: '#c96d53', siding: 'wood' as const },
    // Extended boulevard houses flanking far left & right (keep z <= -3 or z >= 19 so road stays 100% open!)
    { pos: [-34, 0, -3.5] as [number, number, number], size: [8.8, 4.9, 7] as [number, number, number], wall: '#f1e4cf', roof: '#b55639', siding: 'brick' as const },
    { pos: [34, 0, -3.5] as [number, number, number], size: [8.8, 5.0, 7] as [number, number, number], wall: '#e6eff5', roof: '#5b7fa6', siding: 'wood' as const },
    { pos: [-36, 0, 19.5] as [number, number, number], size: [9.2, 4.8, 7] as [number, number, number], wall: '#efe6d5', roof: '#5c8c61', siding: 'plaster' as const },
    { pos: [36, 0, 19.5] as [number, number, number], size: [9.2, 5.1, 7] as [number, number, number], wall: '#e8eff4', roof: '#c86648', siding: 'brick' as const },
  ];

  // Rolling horizon hills placed ONLY far North (z <= -42) & far South (z >= 46)
  // so East & West avenue ends stay 100% OPEN into horizon fog (cars NEVER hit hills!)
  const horizonHills: Array<{ pos: [number, number, number]; scale: [number, number, number]; color: string }> = [
    { pos: [-48, -1.6, -46], scale: [26, 5.6, 15], color: '#6ab054' },
    { pos: [-16, -1.6, -50], scale: [28, 6.2, 16], color: '#5ca348' },
    { pos: [18, -1.6, -50], scale: [28, 5.8, 16], color: '#6ab054' },
    { pos: [50, -1.6, -46], scale: [26, 5.4, 15], color: '#5ca348' },
    { pos: [-48, -1.6, 52], scale: [26, 5.4, 15], color: '#5ca348' },
    { pos: [-14, -1.6, 54], scale: [28, 5.8, 16], color: '#6ab054' },
    { pos: [20, -1.6, 54], scale: [28, 5.6, 16], color: '#5ca348' },
    { pos: [52, -1.6, 52], scale: [26, 5.2, 15], color: '#6ab054' },
  ];

  return (
    <group>
      {/* Textured Brick Garden Base Walls + Wooden Slat Fences + Leafy Hedges */}
      <RoundedBox args={[0.36, 0.55, 13.8]} radius={0.04} position={[-11.6, 0.28, -0.5]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.brickWall.map}
          bumpMap={pbr.brickWall.bumpMap}
          bumpScale={0.022}
          roughness={0.86}
        />
      </RoundedBox>
      <RoundedBox args={[0.36, 0.55, 13.8]} radius={0.04} position={[11.6, 0.28, -0.5]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.brickWall.map}
          bumpMap={pbr.brickWall.bumpMap}
          bumpScale={0.022}
          roughness={0.86}
        />
      </RoundedBox>
      <RoundedBox args={[23.6, 0.55, 0.36]} radius={0.04} position={[0, 0.28, -9.8]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.brickWall.map}
          bumpMap={pbr.brickWall.bumpMap}
          bumpScale={0.022}
          roughness={0.86}
        />
      </RoundedBox>
      {/* Brick Gate Piers Flanking Courtyard Entrance */}
      {([-11.6, 11.6] as const).map((gx) => (
        <group key={gx} position={[gx, 0, 5.95]}>
          <RoundedBox args={[0.62, 1.35, 0.62]} radius={0.04} position={[0, 0.68, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={pbr.brickWall.map} bumpMap={pbr.brickWall.bumpMap} roughness={0.86} />
          </RoundedBox>
          <RoundedBox args={[0.74, 0.14, 0.74]} radius={0.03} position={[0, 1.4, 0]} castShadow>
            <meshStandardMaterial map={pbr.paver.map} color="#e2e8f0" roughness={0.78} />
          </RoundedBox>
        </group>
      ))}

      {renderFenceRun([-11.6, 0.5, -0.5], Math.PI / 2, 13.4)}
      {renderFenceRun([11.6, 0.5, -0.5], Math.PI / 2, 13.4)}
      {renderFenceRun([0, 0.5, -9.8], 0, 23.2)}

      {renderHedgeStrip([-12.5, 0.65, -0.5], [1.2, 1.3, 14.2])}
      {renderHedgeStrip([12.5, 0.65, -0.5], [1.2, 1.3, 14.2])}
      {renderHedgeStrip([0, 0.65, -10.6], [25.6, 1.3, 1.2])}

      {/* Opposite Sidewalk Park Strip & Curb (z: 10.6 -> 13.8) */}
      <mesh position={[0, 0.022, 12.1]} receiveShadow>
        <boxGeometry args={[180, 0.044, 3.0]} />
        <meshStandardMaterial
          map={pbr.paver.map}
          bumpMap={pbr.paver.bumpMap}
          bumpScale={0.018}
          color={nightMode ? '#858078' : '#ffffff'}
          roughness={0.86}
        />
      </mesh>
      <RoundedBox args={[180, 0.09, 0.2]} radius={0.025} position={[0, 0.045, 10.65]} receiveShadow>
        <meshStandardMaterial map={pbr.paver.map} color={nightMode ? '#64748b' : '#cbd5e1'} roughness={0.8} />
      </RoundedBox>

      {/* Cozy Park Benches + Trash Bins + Flower Planters across the Street (lightweight box geometries for 60fps mobile) */}
      {([-22, -8.5, 0.2, 8.5, 22] as const).map((bx, idx) => (
        <group key={bx} position={[bx, 0, 12.6]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 0.44, 0]} castShadow>
            <boxGeometry args={[1.8, 0.08, 0.48]} />
            <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.68, -0.22]} rotation={[-0.15, 0, 0]} castShadow>
            <boxGeometry args={[1.8, 0.36, 0.07]} />
            <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.7} />
          </mesh>
          {([-0.72, 0.72] as const).map((lx) => (
            <mesh key={lx} position={[lx, 0.22, 0]} castShadow>
              <boxGeometry args={[0.08, 0.44, 0.42]} />
              <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.45} />
            </mesh>
          ))}
          {idx % 2 === 0 ? (
            <group position={[1.22, 0, 0.04]}>
              <mesh position={[0, 0.28, 0]}>
                <cylinderGeometry args={[0.17, 0.14, 0.56, 10]} />
                <meshStandardMaterial color="#0f766e" metalness={0.35} roughness={0.48} />
              </mesh>
              <mesh position={[0, 0.58, 0]}>
                <cylinderGeometry args={[0.19, 0.19, 0.06, 10]} />
                <meshStandardMaterial color="#1e293b" roughness={0.45} />
              </mesh>
            </group>
          ) : (
            <group position={[-1.25, 0, 0.02]}>
              <mesh position={[0, 0.17, 0]}>
                <boxGeometry args={[0.52, 0.34, 0.46]} />
                <meshStandardMaterial map={pbr.furnitureOak.map} roughness={0.74} />
              </mesh>
              <mesh position={[0, 0.42, 0]}>
                <dodecahedronGeometry args={[0.24, 0]} />
                <meshStandardMaterial map={pbr.foliageLeaf.map} color="#58a64c" roughness={0.84} />
              </mesh>
              <mesh position={[0.08, 0.55, 0.06]}>
                <sphereGeometry args={[0.055, 6, 6]} />
                <meshStandardMaterial color="#fb7185" roughness={0.55} />
              </mesh>
              <mesh position={[-0.09, 0.52, -0.04]}>
                <sphereGeometry args={[0.05, 6, 6]} />
                <meshStandardMaterial color="#FFE66D" roughness={0.55} />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Cozy Seated Neighbor relaxing on the Opposite Park Bench */}
      <SeatedNeighbor position={[8.25, 0.44, 12.56]} rotationY={Math.PI} shirtColor="#f97316" pantsColor="#334155" hairColor="#1e1b18" />
      <SeatedNeighbor position={[-8.75, 0.44, 12.56]} rotationY={Math.PI} shirtColor="#38bdf8" pantsColor="#1e293b" hairColor="#3b2820" />

      {/* Living Animated Pedestrians Strolling along the Opposite Boulevard Sidewalk */}
      <NeighborhoodStrollers />

      {/* Extended Surrounding Trees framing both sides of the open avenue & neighbor yards */}
      {(
        [
          [-15.5, 0, 4.8, 1.25],
          [15.5, 0, 4.5, 1.2],
          [-14.8, 0, -7.2, 1.3],
          [15.2, 0, -6.5, 1.22],
          [-6.5, 0, -13.2, 1.35],
          [7.2, 0, -13.5, 1.28],
          [-14.5, 0, 13.8, 1.25],
          [-3.2, 0, 14.2, 1.15],
          [4.2, 0, 14.0, 1.22],
          [14.8, 0, 13.8, 1.3],
          [-26, 0, 3.8, 1.32],
          [26, 0, 3.8, 1.32],
          [-44, 0, 4.1, 1.35],
          [44, 0, 4.1, 1.35],
          [-26, 0, 13.9, 1.28],
          [26, 0, 13.9, 1.28],
          [-44, 0, 13.9, 1.32],
          [44, 0, 13.9, 1.32],
          // Additional lush yard trees around flanking & opposite neighbor houses
          [-16.2, 0, -1.8, 1.05],
          [16.2, 0, -1.4, 1.08],
          [-27.8, 0, -10.5, 1.3],
          [27.8, 0, -10.2, 1.26],
          [-10.2, 0, 18.8, 1.18],
          [10.8, 0, 18.6, 1.22],
          [-28.5, 0, 19.2, 1.28],
          [28.5, 0, 19.2, 1.25],
          [-13.5, 0, -19.5, 1.32],
          [12.5, 0, -19.2, 1.3],
          [-33.5, 0, 3.6, 1.18],
          [33.5, 0, 3.6, 1.2],
        ] as const
      ).map(([tx, ty, tz, sc], idx) => (
        <TreeProp key={idx} position={[tx, ty, tz]} scale={sc} pbr={pbr} />
      ))}

      {/* Extended Boulevard Street Lamps along both sides into fog */}
      <StreetLamp position={[-11.5, 0, 11.4]} nightMode={nightMode} pbr={pbr} />
      <StreetLamp position={[11.5, 0, 11.4]} nightMode={nightMode} pbr={pbr} />
      <StreetLamp position={[-28, 0, 5.95]} nightMode={nightMode} pbr={pbr} />
      <StreetLamp position={[28, 0, 5.95]} nightMode={nightMode} pbr={pbr} />
      <StreetLamp position={[-28, 0, 11.4]} nightMode={nightMode} pbr={pbr} />
      <StreetLamp position={[28, 0, 11.4]} nightMode={nightMode} pbr={pbr} />

      {/* Richly Textured Neighborhood Houses with Brick Wainscot, Siding, Framed Windows, Doors & Shingled Roofs */}
      {neighborBuildings.map((b, idx) => {
        const frontDir = b.pos[2] < 8 ? 1 : -1;
        const frontZ = (b.size[2] / 2 + 0.04) * frontDir;
        const frontRotY = frontDir === 1 ? 0 : Math.PI;
        const wallTex =
          b.siding === 'brick'
            ? pbr.brickWall
            : b.siding === 'wood'
              ? pbr.exteriorWoodSiding
              : pbr.plaster;

        return (
          <group key={idx} position={b.pos}>
            {/* Main Textured House Body */}
            <RoundedBox args={b.size} radius={0.14} position={[0, b.size[1] / 2, 0]} receiveShadow>
              <meshStandardMaterial
                map={wallTex.map}
                bumpMap={wallTex.bumpMap}
                bumpScale={0.025}
                roughnessMap={wallTex.roughnessMap}
                color={nightMode ? '#526075' : b.siding === 'brick' ? '#e8c4b4' : b.wall}
                roughness={0.86}
              />
            </RoundedBox>
            {/* Textured Brick Foundation Wainscot Skirt */}
            <RoundedBox
              args={[b.size[0] + 0.14, 1.05, b.size[2] + 0.14]}
              radius={0.05}
              position={[0, 0.52, 0]}
              receiveShadow
            >
              <meshStandardMaterial
                map={pbr.brickWall.map}
                bumpMap={pbr.brickWall.bumpMap}
                bumpScale={0.025}
                color={nightMode ? '#4b5563' : '#d6a492'}
                roughness={0.88}
              />
            </RoundedBox>
            {/* Architectural Cornice Band */}
            <RoundedBox args={[b.size[0] + 0.36, 0.2, b.size[2] + 0.36]} radius={0.03} position={[0, b.size[1] - 0.02, 0]}>
              <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.4} roughness={0.48} />
            </RoundedBox>

            {/* Pitched Shingled Roof + Ridge Cap + Brick Chimney */}
            <RoundedBox
              args={[b.size[0] + 0.85, 0.24, b.size[2] * 0.64]}
              radius={0.05}
              position={[0, b.size[1] + 0.72, b.size[2] * 0.25]}
              rotation={[0.38, 0, 0]}
            >
              <meshStandardMaterial
                map={pbr.roofShingles.map}
                bumpMap={pbr.roofShingles.bumpMap}
                bumpScale={0.03}
                color={nightMode ? '#4b5563' : b.roof}
                roughness={0.84}
              />
            </RoundedBox>
            <RoundedBox
              args={[b.size[0] + 0.85, 0.24, b.size[2] * 0.64]}
              radius={0.05}
              position={[0, b.size[1] + 0.72, -b.size[2] * 0.25]}
              rotation={[-0.38, 0, 0]}
            >
              <meshStandardMaterial
                map={pbr.roofShingles.map}
                bumpMap={pbr.roofShingles.bumpMap}
                bumpScale={0.03}
                color={nightMode ? '#4b5563' : b.roof}
                roughness={0.84}
              />
            </RoundedBox>
            <RoundedBox args={[b.size[0] + 0.9, 0.22, 0.34]} radius={0.05} position={[0, b.size[1] + 1.56, 0]}>
              <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" roughness={0.5} />
            </RoundedBox>
            <RoundedBox args={[0.72, 1.35, 0.72]} radius={0.04} position={[b.size[0] * 0.28, b.size[1] + 1.4, -0.5]}>
              <meshStandardMaterial map={pbr.brickWall.map} bumpMap={pbr.brickWall.bumpMap} roughness={0.88} />
            </RoundedBox>

            {/* Walnut Front Door + Porch Canopy + Lively Front Yard Props facing the Street */}
            <group position={[0, 0, frontZ]} rotation={[0, frontRotY, 0]}>
              <RoundedBox args={[1.38, 2.28, 0.14]} radius={0.03} position={[0, 1.14, 0]}>
                <meshStandardMaterial map={pbr.furnitureWalnut.map} bumpMap={pbr.furnitureWalnut.bumpMap} roughness={0.68} />
              </RoundedBox>
              <RoundedBox args={[1.08, 2.04, 0.08]} radius={0.02} position={[0, 1.06, 0.06]}>
                <meshStandardMaterial map={pbr.furnitureOak.map} bumpMap={pbr.furnitureOak.bumpMap} color="#8a5a3b" roughness={0.62} />
              </RoundedBox>
              <mesh position={[0.38, 1.04, 0.12]}>
                <sphereGeometry args={[0.05, 8, 8]} />
                <meshStandardMaterial color="#eab308" metalness={0.82} roughness={0.22} />
              </mesh>
              <RoundedBox args={[1.95, 0.14, 0.78]} radius={0.03} position={[0, 2.42, 0.36]} rotation={[0.12, 0, 0]}>
                <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" metalness={0.45} roughness={0.42} />
              </RoundedBox>

              {/* Paved Stone Front Porch & Garden Walkway (lightweight boxGeometry for crisp 60fps!) */}
              <mesh position={[0, 0.03, 0.6]} receiveShadow>
                <boxGeometry args={[2.5, 0.06, 1.1]} />
                <meshStandardMaterial map={pbr.paver.map} color={nightMode ? '#7c7872' : '#e2e8f0'} roughness={0.86} />
              </mesh>
              <mesh position={[0, 0.02, 2.25]} receiveShadow>
                <boxGeometry args={[1.35, 0.04, 2.45]} />
                <meshStandardMaterial map={pbr.paver.map} color={nightMode ? '#76736d' : '#cbd5e1'} roughness={0.88} />
              </mesh>

              {/* Hero Front Yard Props on the 6 nearest visible neighborhood houses */}
              {Math.abs(b.pos[0]) <= 24 && (
                <>
                  {/* Porch Planter Pots */}
                  {([-1.08, 1.08] as const).map((px) => (
                    <group key={px} position={[px, 0.06, 0.56]}>
                      <mesh position={[0, 0.14, 0]}>
                        <cylinderGeometry args={[0.16, 0.12, 0.28, 10]} />
                        <meshStandardMaterial color={px < 0 ? '#d97757' : '#4ECDC4'} roughness={0.76} />
                      </mesh>
                      <mesh position={[0, 0.36, 0]}>
                        <dodecahedronGeometry args={[0.2, 0]} />
                        <meshStandardMaterial map={pbr.foliageLeaf.map} color="#58a64c" roughness={0.84} />
                      </mesh>
                    </group>
                  ))}

                  {/* Front Yard Wooden Patio Chair Set + Small Tea Table */}
                  <group position={[2.65, 0, 1.25]}>
                    <mesh position={[0, 0.44, 0]}>
                      <cylinderGeometry args={[0.36, 0.36, 0.05, 10]} />
                      <meshStandardMaterial map={pbr.furnitureOak.map} roughness={0.68} />
                    </mesh>
                    <mesh position={[0, 0.22, 0]}>
                      <cylinderGeometry args={[0.04, 0.05, 0.44, 8]} />
                      <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.45} />
                    </mesh>
                    {([-0.68, 0.68] as const).map((cx) => (
                      <group key={cx} position={[cx, 0, 0.04]} rotation={[0, cx < 0 ? 0.45 : -0.45, 0]}>
                        <mesh position={[0, 0.38, 0]}>
                          <boxGeometry args={[0.42, 0.06, 0.4]} />
                          <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.72} />
                        </mesh>
                        <mesh position={[0, 0.58, -0.18]}>
                          <boxGeometry args={[0.42, 0.38, 0.05]} />
                          <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.72} />
                        </mesh>
                        {([-0.16, 0.16] as const).map((lx) => (
                          <mesh key={lx} position={[lx, 0.19, 0]}>
                            <boxGeometry args={[0.045, 0.38, 0.32]} />
                            <meshStandardMaterial color="#334155" roughness={0.5} />
                          </mesh>
                        ))}
                      </group>
                    ))}
                  </group>

                  {/* Left Yard Flowering Shrub Hedge + Colorful Mailbox */}
                  <group position={[-2.65, 0, 1.1]}>
                    <mesh position={[0, 0.31, 0]}>
                      <boxGeometry args={[1.9, 0.62, 0.65]} />
                      <meshStandardMaterial map={pbr.foliageLeaf.map} color={hedgeColor} roughness={0.86} />
                    </mesh>
                    {([-0.55, 0.05, 0.58] as const).map((fx, fi) => (
                      <mesh key={fx} position={[fx, 0.62, 0.14]}>
                        <sphereGeometry args={[0.065, 6, 6]} />
                        <meshStandardMaterial color={fi === 1 ? '#FFE66D' : '#fb7185'} roughness={0.55} />
                      </mesh>
                    ))}
                  </group>
                  <group position={[-1.12, 0, 2.35]}>
                    <mesh position={[0, 0.52, 0]}>
                      <boxGeometry args={[0.08, 1.04, 0.08]} />
                      <meshStandardMaterial map={pbr.furnitureWalnut.map} roughness={0.74} />
                    </mesh>
                    <mesh position={[0, 1.08, 0.04]}>
                      <boxGeometry args={[0.24, 0.22, 0.38]} />
                      <meshStandardMaterial color={idx % 2 === 0 ? '#ef4444' : '#0ea5e9'} roughness={0.45} />
                    </mesh>
                  </group>
                </>
              )}
            </group>

            {/* Framed Mullion Windows with Glowing Night Interior */}
            {([-2.7, 2.7] as const).map((wx) =>
              ([1.85, 3.65] as const).map((wy) => (
                <group key={`${wx}-${wy}`} position={[wx, wy, frontZ]} rotation={[0, frontRotY, 0]}>
                  <RoundedBox args={[1.45, 1.24, 0.1]} radius={0.02}>
                    <meshStandardMaterial map={pbr.brushedMetal.map} color="#1e293b" roughness={0.46} />
                  </RoundedBox>
                  <mesh position={[0, 0, 0.056]}>
                    <planeGeometry args={[1.22, 1.02]} />
                    <meshStandardMaterial
                      color={nightMode ? '#fde68a' : '#bae6fd'}
                      emissive={nightMode ? '#f59e0b' : '#000000'}
                      emissiveIntensity={nightMode ? 0.72 : 0}
                      roughness={0.18}
                    />
                  </mesh>
                  <mesh position={[0, 0, 0.064]}>
                    <boxGeometry args={[0.06, 1.04, 0.02]} />
                    <meshStandardMaterial color="#1e293b" />
                  </mesh>
                  <mesh position={[0, 0, 0.064]}>
                    <boxGeometry args={[1.24, 0.06, 0.02]} />
                    <meshStandardMaterial color="#1e293b" />
                  </mesh>
                  {/* Stone Window Sill */}
                  <RoundedBox args={[1.56, 0.1, 0.18]} radius={0.02} position={[0, -0.64, 0.04]}>
                    <meshStandardMaterial map={pbr.paver.map} color="#e2e8f0" roughness={0.78} />
                  </RoundedBox>
                </group>
              )),
            )}
          </group>
        );
      })}

      {/* 360° Textured Rolling Horizon Hills (Seamless World Boundary) */}
      {horizonHills.map((h, i) => (
        <mesh key={i} position={h.pos} scale={h.scale}>
          <sphereGeometry args={[1, 18, 12]} />
          <meshStandardMaterial
            map={pbr.foliageLeaf.map}
            bumpMap={pbr.foliageLeaf.bumpMap}
            color={nightMode ? '#27422c' : h.color}
            roughness={0.94}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Cozy Low-Poly Seated Neighbor relaxing on Opposite-Street Park Benches */
function SeatedNeighbor({
  position,
  rotationY,
  shirtColor,
  pantsColor,
  hairColor,
}: {
  position: [number, number, number];
  rotationY: number;
  shirtColor: string;
  pantsColor: string;
  hairColor: string;
}) {
  const headRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.75 + position[0]) * 0.22;
    }
  });
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Seated Torso */}
      <mesh position={[0, 0.26, 0]}>
        <boxGeometry args={[0.34, 0.42, 0.22]} />
        <meshStandardMaterial color={shirtColor} roughness={0.78} />
      </mesh>
      {/* Bent Legs */}
      {([-0.09, 0.09] as const).map((lx) => (
        <group key={lx} position={[lx, 0.08, 0.14]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.18, 6, 8]} />
            <meshStandardMaterial color={pantsColor} roughness={0.82} />
          </mesh>
          <mesh position={[0, -0.18, 0.12]} castShadow>
            <capsuleGeometry args={[0.05, 0.2, 6, 8]} />
            <meshStandardMaterial color={pantsColor} roughness={0.82} />
          </mesh>
        </group>
      ))}
      {/* Resting Arms */}
      {([-0.21, 0.21] as const).map((ax) => (
        <mesh key={ax} position={[ax, 0.24, 0.06]} rotation={[0.4, 0, ax < 0 ? 0.12 : -0.12]} castShadow>
          <capsuleGeometry args={[0.048, 0.2, 6, 8]} />
          <meshStandardMaterial color={shirtColor} roughness={0.78} />
        </mesh>
      ))}
      {/* Gentle Looking Head */}
      <group ref={headRef} position={[0, 0.64, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.19, 16, 14]} />
          <meshStandardMaterial color="#f6cba8" roughness={0.76} />
        </mesh>
        <mesh position={[0, 0.05, -0.02]} castShadow>
          <sphereGeometry args={[0.205, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshStandardMaterial color={hairColor} roughness={0.68} />
        </mesh>
      </group>
    </group>
  );
}

interface StrollerSpec {
  startX: number;
  z: number;
  dir: 1 | -1;
  speed: number;
  shirt: string;
  pants: string;
  hair: string;
  bag?: string;
}

const STROLLERS: StrollerSpec[] = [
  { startX: -16, z: 11.4, dir: 1, speed: 1.55, shirt: '#ec4899', pants: '#1e293b', hair: '#18181b', bag: '#fde68a' },
  { startX: 12, z: 12.15, dir: -1, speed: 1.38, shirt: '#10b981', pants: '#334155', hair: '#3b2820', bag: '#f8fafc' },
  { startX: -38, z: 11.45, dir: 1, speed: 1.48, shirt: '#6366f1', pants: '#1e293b', hair: '#27272a' },
  { startX: 34, z: 12.1, dir: -1, speed: 1.62, shirt: '#f59e0b', pants: '#334155', hair: '#18181b', bag: '#38bdf8' },
];

function WalkingPedestrian({ spec }: { spec: StrollerSpec }) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const xRef = useRef(spec.startX);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    xRef.current += spec.dir * spec.speed * dt;
    if (spec.dir === 1 && xRef.current > 52) xRef.current = -52;
    if (spec.dir === -1 && xRef.current < -52) xRef.current = 52;

    const stride = clock.getElapsedTime() * spec.speed * 4.2 + spec.startX;
    const swing = Math.sin(stride) * 0.48;
    const bob = Math.abs(Math.sin(stride)) * 0.045;

    if (rootRef.current) {
      rootRef.current.position.set(xRef.current, 0.044 + bob, spec.z);
    }
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.78;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.78;
  });

  return (
    <group
      ref={rootRef}
      position={[spec.startX, 0.044, spec.z]}
      rotation={[0, spec.dir === 1 ? Math.PI / 2 : -Math.PI / 2, 0]}
    >
      {/* Articulated Legs */}
      <group ref={leftLegRef} position={[-0.085, 0.36, 0]}>
        <mesh position={[0, -0.17, 0]}>
          <capsuleGeometry args={[0.055, 0.24, 4, 8]} />
          <meshStandardMaterial color={spec.pants} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.32, 0.03]}>
          <boxGeometry args={[0.12, 0.08, 0.18]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.65} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.085, 0.36, 0]}>
        <mesh position={[0, -0.17, 0]}>
          <capsuleGeometry args={[0.055, 0.24, 4, 8]} />
          <meshStandardMaterial color={spec.pants} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.32, 0.03]}>
          <boxGeometry args={[0.12, 0.08, 0.18]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.65} />
        </mesh>
      </group>

      {/* Cozy Chibi Torso */}
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[0.35, 0.44, 0.23]} />
        <meshStandardMaterial color={spec.shirt} roughness={0.76} />
      </mesh>
      {spec.bag && (
        <mesh position={[0, 0.62, -0.15]}>
          <boxGeometry args={[0.24, 0.28, 0.12]} />
          <meshStandardMaterial color={spec.bag} roughness={0.72} />
        </mesh>
      )}

      {/* Swinging Arms */}
      <group ref={leftArmRef} position={[-0.22, 0.74, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <capsuleGeometry args={[0.048, 0.22, 6, 8]} />
          <meshStandardMaterial color={spec.shirt} roughness={0.76} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.22, 0.74, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <capsuleGeometry args={[0.048, 0.22, 6, 8]} />
          <meshStandardMaterial color={spec.shirt} roughness={0.76} />
        </mesh>
      </group>

      {/* Head & Hair Cap */}
      <group position={[0, 1.03, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.195, 16, 14]} />
          <meshStandardMaterial color="#f6cba8" roughness={0.76} />
        </mesh>
        <mesh position={[0, 0.05, -0.02]} castShadow>
          <sphereGeometry args={[0.21, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshStandardMaterial color={spec.hair} roughness={0.68} />
        </mesh>
      </group>
    </group>
  );
}

function NeighborhoodStrollers() {
  return (
    <group>
      {STROLLERS.map((s, i) => (
        <WalkingPedestrian key={i} spec={s} />
      ))}
    </group>
  );
}
