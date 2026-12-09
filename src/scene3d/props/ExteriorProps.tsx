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
        <dodecahedronGeometry args={[0.88, 2]} />
        <meshStandardMaterial
          map={pbr.foliageLeaf.map}
          bumpMap={pbr.foliageLeaf.bumpMap}
          bumpScale={0.028}
          color="#58a64c"
          roughness={0.84}
        />
      </mesh>
      <mesh position={[0.46, 1.38, 0.3]} castShadow>
        <dodecahedronGeometry args={[0.56, 2]} />
        <meshStandardMaterial
          map={pbr.foliageLeaf.map}
          bumpMap={pbr.foliageLeaf.bumpMap}
          bumpScale={0.025}
          color="#72c161"
          roughness={0.84}
        />
      </mesh>
      <mesh position={[-0.44, 1.46, -0.24]} castShadow>
        <dodecahedronGeometry args={[0.54, 2]} />
        <meshStandardMaterial
          map={pbr.foliageLeaf.map}
          bumpMap={pbr.foliageLeaf.bumpMap}
          bumpScale={0.025}
          color="#488c3e"
          roughness={0.84}
        />
      </mesh>
      <mesh position={[0.1, 2.22, -0.1]} castShadow>
        <dodecahedronGeometry args={[0.5, 2]} />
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
    { pos: [-22, 0, -14] as [number, number, number], size: [9, 5.2, 7] as [number, number, number], wall: '#f1e4cf', roof: '#c96d53', useBrick: false },
    { pos: [22, 0, -13] as [number, number, number], size: [8.5, 4.8, 7.5] as [number, number, number], wall: '#e2ecf5', roof: '#5b7fa6', useBrick: true },
    { pos: [-2, 0, -24] as [number, number, number], size: [12, 5.8, 8] as [number, number, number], wall: '#f6ebd9', roof: '#c86648', useBrick: false },
    { pos: [16, 0, -25] as [number, number, number], size: [9, 5.2, 7] as [number, number, number], wall: '#e8efe2', roof: '#5c8c61', useBrick: true },
    { pos: [-20, 0, 20] as [number, number, number], size: [10, 4.9, 7] as [number, number, number], wall: '#f3e5d0', roof: '#a86446', useBrick: false },
    { pos: [2, 0, 22] as [number, number, number], size: [11, 5.4, 7.5] as [number, number, number], wall: '#e9eef6', roof: '#64748b', useBrick: true },
    { pos: [21, 0, 20] as [number, number, number], size: [9.5, 4.8, 7] as [number, number, number], wall: '#f5e8dc', roof: '#c96d53', useBrick: false },
    { pos: [-30, 0, 1] as [number, number, number], size: [8.5, 4.8, 7] as [number, number, number], wall: '#f1e4cf', roof: '#b55639', useBrick: true },
    { pos: [30, 0, 1] as [number, number, number], size: [8.5, 5.0, 7] as [number, number, number], wall: '#e6eff5', roof: '#5b7fa6', useBrick: false },
  ];

  // 360-degree rolling textured horizon hills so no flat ground edge ever shows
  const horizonHills = Array.from({ length: 14 }, (_, i) => {
    const ang = (i / 14) * Math.PI * 2;
    const dist = 54 + (i % 3) * 6;
    return {
      pos: [Math.cos(ang) * dist, -1.2, Math.sin(ang) * dist] as [number, number, number],
      scale: [22 + (i % 2) * 6, 4.8 + (i % 3) * 1.4, 16 + (i % 2) * 5] as [number, number, number],
      color: i % 2 === 0 ? '#6ab054' : '#5ca348',
    };
  });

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

      {/* Cozy Park Benches across the Street */}
      {([-8.5, 8.5] as const).map((bx) => (
        <group key={bx} position={[bx, 0, 12.6]} rotation={[0, Math.PI, 0]}>
          <RoundedBox args={[1.8, 0.08, 0.48]} radius={0.02} position={[0, 0.44, 0]} castShadow>
            <meshStandardMaterial map={pbr.furnitureWalnut.map} bumpMap={pbr.furnitureWalnut.bumpMap} roughness={0.7} />
          </RoundedBox>
          <RoundedBox args={[1.8, 0.36, 0.07]} radius={0.02} position={[0, 0.68, -0.22]} rotation={[-0.15, 0, 0]} castShadow>
            <meshStandardMaterial map={pbr.furnitureWalnut.map} bumpMap={pbr.furnitureWalnut.bumpMap} roughness={0.7} />
          </RoundedBox>
          {([-0.72, 0.72] as const).map((lx) => (
            <mesh key={lx} position={[lx, 0.22, 0]} castShadow>
              <boxGeometry args={[0.08, 0.44, 0.42]} />
              <meshStandardMaterial map={pbr.brushedMetal.map} color="#334155" metalness={0.5} roughness={0.45} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Extended Surrounding Trees */}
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
          [-26, 0, 3.5, 1.35],
          [26, 0, 3.2, 1.35],
        ] as const
      ).map(([tx, ty, tz, sc], idx) => (
        <TreeProp key={idx} position={[tx, ty, tz]} scale={sc} pbr={pbr} />
      ))}

      {/* Opposite Avenue Street Lamps */}
      <StreetLamp position={[-11.5, 0, 11.4]} nightMode={nightMode} pbr={pbr} />
      <StreetLamp position={[11.5, 0, 11.4]} nightMode={nightMode} pbr={pbr} />

      {/* Textured Cozy Neighborhood Houses with Pitched Shingle Roofs */}
      {neighborBuildings.map((b, idx) => (
        <group key={idx} position={b.pos}>
          <RoundedBox args={b.size} radius={0.14} position={[0, b.size[1] / 2, 0]} receiveShadow>
            <meshStandardMaterial
              map={b.useBrick ? pbr.brickWall.map : pbr.plaster.map}
              bumpMap={b.useBrick ? pbr.brickWall.bumpMap : pbr.plaster.bumpMap}
              bumpScale={0.02}
              color={nightMode ? '#526075' : b.useBrick ? '#e8c4b4' : b.wall}
              roughness={0.88}
            />
          </RoundedBox>
          {/* Pitched Shingled Roof */}
          <RoundedBox
            args={[b.size[0] + 0.7, 0.24, b.size[2] * 0.64]}
            radius={0.05}
            position={[0, b.size[1] + 0.72, b.size[2] * 0.25]}
            rotation={[0.38, 0, 0]}
          >
            <meshStandardMaterial
              map={pbr.roofShingles.map}
              bumpMap={pbr.roofShingles.bumpMap}
              color={nightMode ? '#4b5563' : b.roof}
              roughness={0.85}
            />
          </RoundedBox>
          <RoundedBox
            args={[b.size[0] + 0.7, 0.24, b.size[2] * 0.64]}
            radius={0.05}
            position={[0, b.size[1] + 0.72, -b.size[2] * 0.25]}
            rotation={[-0.38, 0, 0]}
          >
            <meshStandardMaterial
              map={pbr.roofShingles.map}
              bumpMap={pbr.roofShingles.bumpMap}
              color={nightMode ? '#4b5563' : b.roof}
              roughness={0.85}
            />
          </RoundedBox>
          {/* Warm Framed Windows */}
          {([-2.2, 0, 2.2] as const).map((wx) =>
            ([1.9, 3.6] as const).map((wy) => (
              <mesh
                key={`${wx}-${wy}`}
                position={[wx, wy, b.pos[2] < 0 ? b.size[2] / 2 + 0.03 : -b.size[2] / 2 - 0.03]}
                rotation={[0, b.pos[2] < 0 ? 0 : Math.PI, 0]}
              >
                <planeGeometry args={[1.1, 1.0]} />
                <meshStandardMaterial
                  color={nightMode ? '#fde68a' : '#bae6fd'}
                  emissive={nightMode ? '#f59e0b' : '#000000'}
                  emissiveIntensity={nightMode ? 0.65 : 0}
                  roughness={0.2}
                />
              </mesh>
            )),
          )}
        </group>
      ))}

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
