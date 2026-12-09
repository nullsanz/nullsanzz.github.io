import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function makeSeededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to initialize 2D canvas context');
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createParquetWoodSet(repeatX = 5, repeatY = 3): PbrTextureSet {
  const size = 512;
  const rand = makeSeededRand(104729);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#d8b78e';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#c8c8c8';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#9a9a9a';
  ctxR.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  const plankTones = ['#dfb98f', '#d5ad82', '#cca277', '#e2c199', '#cfa77c'];

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * (size * 0.35) + (r % 3) * 42;
    const cols = 3;
    const colW = size / cols;

    for (let c = -1; c <= cols; c++) {
      const x = c * colW + (offset % colW);
      const tone = plankTones[Math.floor(rand() * plankTones.length)];
      ctxM.fillStyle = tone;
      ctxM.fillRect(x, y, colW, rowH);

      // Subtle roughness variation per plank (satin finish)
      const rv = 115 + Math.floor(rand() * 45);
      ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctxR.fillRect(x, y, colW, rowH);

      // Fine wood grain fibers
      for (let g = 0; g < 18; g++) {
        const gy = y + 3 + rand() * (rowH - 6);
        const alpha = 0.05 + rand() * 0.08;
        ctxM.strokeStyle = rand() > 0.5 ? `rgba(110, 68, 32, ${alpha})` : `rgba(255, 240, 215, ${alpha * 0.7})`;
        ctxM.lineWidth = 1 + rand() * 1.4;
        ctxM.beginPath();
        ctxM.moveTo(x + 2, gy);
        ctxM.bezierCurveTo(
          x + colW * 0.33,
          gy + (rand() - 0.5) * 4,
          x + colW * 0.66,
          gy + (rand() - 0.5) * 4,
          x + colW - 2,
          gy,
        );
        ctxM.stroke();

        ctxB.strokeStyle = `rgba(165, 165, 165, 0.35)`;
        ctxB.lineWidth = 1;
        ctxB.beginPath();
        ctxB.moveTo(x + 2, gy);
        ctxB.lineTo(x + colW - 2, gy);
        ctxB.stroke();
      }

      // Plank seams (albedo dark groove + recessed bump + matte roughness)
      ctxM.strokeStyle = 'rgba(92, 58, 28, 0.45)';
      ctxM.lineWidth = 2;
      ctxM.strokeRect(x, y, colW, rowH);

      ctxB.strokeStyle = '#303030';
      ctxB.lineWidth = 3;
      ctxB.strokeRect(x, y, colW, rowH);

      ctxR.strokeStyle = '#e5e5e5';
      ctxR.lineWidth = 3;
      ctxR.strokeRect(x, y, colW, rowH);
    }
  }

  const map = finalizeTexture(cMap, repeatX, repeatY, true);
  const bumpMap = finalizeTexture(cBump, repeatX, repeatY, false);
  const roughnessMap = finalizeTexture(cRough, repeatX, repeatY, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createPaverStoneSet(repeatX = 9, repeatY = 2): PbrTextureSet {
  const size = 512;
  const rand = makeSeededRand(22901);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#ddd4c3';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#cfcfcf';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#cfcfcf';
  ctxR.fillRect(0, 0, size, size);

  const tiles = 4;
  const tile = size / tiles;
  const tones = ['#ebe3d4', '#e3dac8', '#dfd5c3', '#ede6d8', '#d9cebc'];

  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const x = tx * tile;
      const y = ty * tile;
      ctxM.fillStyle = tones[Math.floor(rand() * tones.length)];
      ctxM.fillRect(x + 3, y + 3, tile - 6, tile - 6);

      // Terrazzo / limestone subtle mineral speckles
      for (let i = 0; i < 65; i++) {
        const sx = x + 6 + rand() * (tile - 12);
        const sy = y + 6 + rand() * (tile - 12);
        const r = 0.8 + rand() * 1.8;
        ctxM.fillStyle = rand() > 0.5 ? 'rgba(130,118,98,0.16)' : 'rgba(255,255,250,0.28)';
        ctxM.beginPath();
        ctxM.arc(sx, sy, r, 0, Math.PI * 2);
        ctxM.fill();

        ctxB.fillStyle = rand() > 0.5 ? 'rgba(180,180,180,0.35)' : 'rgba(235,235,235,0.35)';
        ctxB.fillRect(sx, sy, 2, 2);
      }

      // Grout joints
      ctxM.strokeStyle = 'rgba(125, 114, 97, 0.42)';
      ctxM.lineWidth = 4;
      ctxM.strokeRect(x + 2, y + 2, tile - 4, tile - 4);

      ctxB.strokeStyle = '#3b3b3b';
      ctxB.lineWidth = 5;
      ctxB.strokeRect(x + 2, y + 2, tile - 4, tile - 4);

      ctxR.strokeStyle = '#efefef';
      ctxR.lineWidth = 5;
      ctxR.strokeRect(x + 2, y + 2, tile - 4, tile - 4);
    }
  }

  const map = finalizeTexture(cMap, repeatX, repeatY, true);
  const bumpMap = finalizeTexture(cBump, repeatX, repeatY, false);
  const roughnessMap = finalizeTexture(cRough, repeatX, repeatY, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createAsphaltRoadSet(repeatX = 12, repeatY = 1): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(55123);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#47515e';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#d4d4d4';
  ctxR.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 1.8;
    const v = 55 + Math.floor(rand() * 48);
    ctxM.fillStyle = `rgba(${v}, ${v + 6}, ${v + 15}, 0.42)`;
    ctxM.fillRect(x, y, s, s);

    const bv = 90 + Math.floor(rand() * 80);
    ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxB.fillRect(x, y, s, s);

    const rv = 185 + Math.floor(rand() * 55);
    ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctxR.fillRect(x, y, s, s);
  }

  const map = finalizeTexture(cMap, repeatX, repeatY, true);
  const bumpMap = finalizeTexture(cBump, repeatX, repeatY, false);
  const roughnessMap = finalizeTexture(cRough, repeatX, repeatY, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createPlasterWallSet(repeatX = 6, repeatY = 1): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(9931);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#f5efe3';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#a0a0a0';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#dcdcdc';
  ctxR.fillRect(0, 0, size, size);

  // Subtle architectural plaster grain
  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 2.5;
    ctxM.fillStyle = rand() > 0.5 ? 'rgba(218, 207, 188, 0.16)' : 'rgba(255, 255, 255, 0.18)';
    ctxM.fillRect(x, y, r, r);

    const bv = 135 + Math.floor(rand() * 35);
    ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxB.fillRect(x, y, r, r);
  }

  // Soft vertical wall panel seam
  ctxM.strokeStyle = 'rgba(180, 168, 150, 0.28)';
  ctxM.lineWidth = 2;
  ctxM.beginPath();
  ctxM.moveTo(size / 2, 0);
  ctxM.lineTo(size / 2, size);
  ctxM.stroke();

  ctxB.strokeStyle = '#686868';
  ctxB.lineWidth = 2;
  ctxB.beginPath();
  ctxB.moveTo(size / 2, 0);
  ctxB.lineTo(size / 2, size);
  ctxB.stroke();

  const map = finalizeTexture(cMap, repeatX, repeatY, true);
  const bumpMap = finalizeTexture(cBump, repeatX, repeatY, false);
  const roughnessMap = finalizeTexture(cRough, repeatX, repeatY, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createStylizedLawnSet(repeatX = 14, repeatY = 11): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(7741);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#7ec262';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#909090';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#e5e5e5';
  ctxR.fillRect(0, 0, size, size);

  // Soft organic grass tone patches
  for (let i = 0; i < 48; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 14 + rand() * 36;
    ctxM.fillStyle = rand() > 0.5 ? 'rgba(104, 178, 79, 0.22)' : 'rgba(155, 214, 118, 0.22)';
    ctxM.beginPath();
    ctxM.arc(x, y, rad, 0, Math.PI * 2);
    ctxM.fill();
  }

  // Stylized grass tufts
  for (let i = 0; i < 520; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctxM.fillStyle = rand() > 0.5 ? 'rgba(78, 146, 56, 0.35)' : 'rgba(176, 224, 134, 0.35)';
    ctxM.fillRect(x, y, 2, 5);
    ctxB.fillStyle = rand() > 0.5 ? '#b8b8b8' : '#707070';
    ctxB.fillRect(x, y, 2, 5);
  }

  const map = finalizeTexture(cMap, repeatX, repeatY, true);
  const bumpMap = finalizeTexture(cBump, repeatX, repeatY, false);
  const roughnessMap = finalizeTexture(cRough, repeatX, repeatY, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createWovenFabricSet(baseHex: string, repeatX = 4, repeatY = 4): PbrTextureSet {
  const size = 128;
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = baseHex;
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#909090';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#e0e0e0';
  ctxR.fillRect(0, 0, size, size);

  const step = 8;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const alt = ((x + y) / step) % 2 === 0;
      ctxM.fillStyle = alt ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
      ctxM.fillRect(x, y, step - 1, step - 1);
      ctxB.fillStyle = alt ? '#c0c0c0' : '#787878';
      ctxB.fillRect(x, y, step - 1, step - 1);
    }
  }

  const map = finalizeTexture(cMap, repeatX, repeatY, true);
  const bumpMap = finalizeTexture(cBump, repeatX, repeatY, false);
  const roughnessMap = finalizeTexture(cRough, repeatX, repeatY, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function useStudioPbrTextures() {
  const textures = useMemo(() => {
    return {
      parquet: createParquetWoodSet(5, 3),
      paver: createPaverStoneSet(9, 2),
      asphalt: createAsphaltRoadSet(14, 1.5),
      plaster: createPlasterWallSet(6, 1),
      lawn: createStylizedLawnSet(14, 11),
      rug: createWovenFabricSet('#f2e4cc', 6, 5),
      sofa: createWovenFabricSet('#e97d8e', 5, 4),
    };
  }, []);

  useEffect(() => {
    return () => {
      textures.parquet.dispose();
      textures.paver.dispose();
      textures.asphalt.dispose();
      textures.plaster.dispose();
      textures.lawn.dispose();
      textures.rug.dispose();
      textures.sofa.dispose();
    };
  }, [textures]);

  return textures;
}

export function useProceduralTexture(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  deps: readonly unknown[],
  width = 512,
  height = 256,
): THREE.CanvasTexture {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      draw(ctx, width, height);
    }
    const created = new THREE.CanvasTexture(canvas);
    created.colorSpace = THREE.SRGBColorSpace;
    created.anisotropy = 4;
    created.needsUpdate = true;
    return created;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}
