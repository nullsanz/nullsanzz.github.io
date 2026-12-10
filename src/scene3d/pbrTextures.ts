import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface StudioPbrLibrary {
  parquet: PbrTextureSet;
  paver: PbrTextureSet;
  asphalt: PbrTextureSet;
  plaster: PbrTextureSet;
  lawn: PbrTextureSet;
  rug: PbrTextureSet;
  sofa: PbrTextureSet;
  furnitureOak: PbrTextureSet;
  furnitureWalnut: PbrTextureSet;
  brushedMetal: PbrTextureSet;
  serverGrille: PbrTextureSet;
  awningCanvas: PbrTextureSet;
  terracottaClay: PbrTextureSet;
  treeBark: PbrTextureSet;
  foliageLeaf: PbrTextureSet;
  leatherMatte: PbrTextureSet;
  tireTread: PbrTextureSet;
  carMetallic: PbrTextureSet;
  cottonKnit: PbrTextureSet;
  roofShingles: PbrTextureSet;
  exteriorWoodSiding: PbrTextureSet;
  exteriorWoodSidingNarrow: PbrTextureSet;
  brickWall: PbrTextureSet;
  terrazzoStone: PbrTextureSet;
  wovenRattan: PbrTextureSet;
  quiltedFabric: PbrTextureSet;
  darkSlateGrain: PbrTextureSet;
  aoGradient: THREE.CanvasTexture;
  dispose: () => void;
}

export function makeSeededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(width: number, height = width): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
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

function packSet(
  cMap: HTMLCanvasElement,
  cBump: HTMLCanvasElement,
  cRough: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
): PbrTextureSet {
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

export function createParquetWoodSet(repeatX = 6, repeatY = 3.5): PbrTextureSet {
  const size = 512;
  const rand = makeSeededRand(104729);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#d8b78e';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#c8c8c8';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#929292';
  ctxR.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  const plankTones = ['#e1bc93', '#d7af83', '#cea478', '#e5c49c', '#d1a97d', '#dcb78c'];

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * (size * 0.35) + (r % 3) * 44;
    const cols = 3;
    const colW = size / cols;

    for (let c = -1; c <= cols; c++) {
      const x = c * colW + (offset % colW);
      const tone = plankTones[Math.floor(rand() * plankTones.length)];
      ctxM.fillStyle = tone;
      ctxM.fillRect(x, y, colW, rowH);

      // Subtle bevel top highlight & bottom shade inside each plank
      ctxM.fillStyle = 'rgba(255,248,232,0.16)';
      ctxM.fillRect(x + 2, y + 2, colW - 4, 4);
      ctxM.fillStyle = 'rgba(92,58,28,0.12)';
      ctxM.fillRect(x + 2, y + rowH - 5, colW - 4, 3);

      const rv = 102 + Math.floor(rand() * 44);
      ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctxR.fillRect(x, y, colW, rowH);

      // Layered oak grain curves + occasional small wood knot
      for (let g = 0; g < 22; g++) {
        const gy = y + 4 + rand() * (rowH - 8);
        const alpha = 0.055 + rand() * 0.09;
        ctxM.strokeStyle =
          rand() > 0.45 ? `rgba(104, 62, 26, ${alpha})` : `rgba(255, 242, 218, ${alpha * 0.8})`;
        ctxM.lineWidth = 0.9 + rand() * 1.5;
        ctxM.beginPath();
        ctxM.moveTo(x + 2, gy);
        ctxM.bezierCurveTo(
          x + colW * 0.33,
          gy + (rand() - 0.5) * 4.5,
          x + colW * 0.66,
          gy + (rand() - 0.5) * 4.5,
          x + colW - 2,
          gy,
        );
        ctxM.stroke();

        ctxB.strokeStyle = 'rgba(170,170,170,0.38)';
        ctxB.lineWidth = 1;
        ctxB.beginPath();
        ctxB.moveTo(x + 2, gy);
        ctxB.lineTo(x + colW - 2, gy);
        ctxB.stroke();
      }

      if (rand() > 0.72) {
        const kx = x + 22 + rand() * (colW - 44);
        const ky = y + 12 + rand() * (rowH - 24);
        ctxM.fillStyle = 'rgba(95, 58, 28, 0.25)';
        ctxM.beginPath();
        ctxM.ellipse(kx, ky, 7, 3, 0, 0, Math.PI * 2);
        ctxM.fill();
      }

      // Plank bevel seam
      ctxM.strokeStyle = 'rgba(84, 52, 24, 0.5)';
      ctxM.lineWidth = 2;
      ctxM.strokeRect(x, y, colW, rowH);

      ctxB.strokeStyle = '#242424';
      ctxB.lineWidth = 3;
      ctxB.strokeRect(x, y, colW, rowH);

      ctxR.strokeStyle = '#ececec';
      ctxR.lineWidth = 3;
      ctxR.strokeRect(x, y, colW, rowH);
    }
  }

  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function createFurnitureWoodSet(
  baseHex: string,
  grainRgba: string,
  highlightRgba: string,
  seed: number,
  repeatX = 2,
  repeatY = 2,
): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(seed);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = baseHex;
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#b4b4b4';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#9e9e9e';
  ctxR.fillRect(0, 0, size, size);

  for (let i = 0; i < 65; i++) {
    const y = rand() * size;
    const isLight = rand() > 0.65;
    ctxM.strokeStyle = isLight ? highlightRgba : grainRgba;
    ctxM.lineWidth = 1 + rand() * 2.4;
    ctxM.beginPath();
    ctxM.moveTo(0, y);
    ctxM.bezierCurveTo(
      size * 0.3,
      y + (rand() - 0.5) * 8,
      size * 0.7,
      y + (rand() - 0.5) * 8,
      size,
      y,
    );
    ctxM.stroke();

    ctxB.strokeStyle = isLight ? 'rgba(210,210,210,0.45)' : 'rgba(130,130,130,0.45)';
    ctxB.lineWidth = 1.2;
    ctxB.beginPath();
    ctxB.moveTo(0, y);
    ctxB.lineTo(size, y);
    ctxB.stroke();

    const rv = 115 + Math.floor(rand() * 45);
    ctxR.strokeStyle = `rgb(${rv},${rv},${rv})`;
    ctxR.lineWidth = 2;
    ctxR.beginPath();
    ctxR.moveTo(0, y);
    ctxR.lineTo(size, y);
    ctxR.stroke();
  }

  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function createPaverStoneSet(repeatX = 9, repeatY = 2): PbrTextureSet {
  const size = 512;
  const rand = makeSeededRand(22901);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#d4cbb8';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#cbcbcb';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#d2d2d2';
  ctxR.fillRect(0, 0, size, size);

  const tiles = 4;
  const tile = size / tiles;
  const tones = ['#ece4d6', '#e4dbc9', '#dfd5c3', '#efe8db', '#dad0be'];

  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const x = tx * tile;
      const y = ty * tile;
      ctxM.fillStyle = tones[Math.floor(rand() * tones.length)];
      ctxM.fillRect(x + 3, y + 3, tile - 6, tile - 6);

      // Stone chamfer rim highlight
      ctxM.strokeStyle = 'rgba(255,255,250,0.45)';
      ctxM.lineWidth = 2;
      ctxM.strokeRect(x + 5, y + 5, tile - 10, tile - 10);

      for (let i = 0; i < 85; i++) {
        const sx = x + 6 + rand() * (tile - 12);
        const sy = y + 6 + rand() * (tile - 12);
        const r = 0.7 + rand() * 2.1;
        ctxM.fillStyle = rand() > 0.48 ? 'rgba(120,108,88,0.18)' : 'rgba(255,255,248,0.3)';
        ctxM.beginPath();
        ctxM.arc(sx, sy, r, 0, Math.PI * 2);
        ctxM.fill();

        ctxB.fillStyle = rand() > 0.5 ? 'rgba(175,175,175,0.4)' : 'rgba(235,235,235,0.4)';
        ctxB.fillRect(sx, sy, 2.2, 2.2);
      }

      ctxM.strokeStyle = 'rgba(116, 105, 88, 0.48)';
      ctxM.lineWidth = 4;
      ctxM.strokeRect(x + 2, y + 2, tile - 4, tile - 4);

      ctxB.strokeStyle = '#303030';
      ctxB.lineWidth = 5;
      ctxB.strokeRect(x + 2, y + 2, tile - 4, tile - 4);

      ctxR.strokeStyle = '#f2f2f2';
      ctxR.lineWidth = 5;
      ctxR.strokeRect(x + 2, y + 2, tile - 4, tile - 4);
    }
  }

  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function createAsphaltRoadSet(repeatX = 44, repeatY = 1.5): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(55123);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#444e5b';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#d4d4d4';
  ctxR.fillRect(0, 0, size, size);

  // Subtle darker wheel-path wear bands
  ctxM.fillStyle = 'rgba(28, 34, 42, 0.22)';
  ctxM.fillRect(0, 46, size, 38);
  ctxM.fillRect(0, 168, size, 38);
  ctxR.fillStyle = '#b4b4b4';
  ctxR.fillRect(0, 46, size, 38);
  ctxR.fillRect(0, 168, size, 38);

  for (let i = 0; i < 4800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 1.9;
    const v = 50 + Math.floor(rand() * 54);
    ctxM.fillStyle = `rgba(${v}, ${v + 6}, ${v + 15}, 0.44)`;
    ctxM.fillRect(x, y, s, s);

    const bv = 80 + Math.floor(rand() * 96);
    ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxB.fillRect(x, y, s, s);

    const rv = 175 + Math.floor(rand() * 65);
    ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctxR.fillRect(x, y, s, s);
  }

  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function createPlasterWallSet(repeatX = 8, repeatY = 1.5): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(9931);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#f5efe3';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#a4a4a4';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#dcdcdc';
  ctxR.fillRect(0, 0, size, size);

  for (let i = 0; i < 2200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 2.6;
    ctxM.fillStyle = rand() > 0.5 ? 'rgba(212, 200, 180, 0.18)' : 'rgba(255, 255, 255, 0.22)';
    ctxM.fillRect(x, y, r, r);

    const bv = 132 + Math.floor(rand() * 44);
    ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxB.fillRect(x, y, r, r);
  }

  ctxM.strokeStyle = 'rgba(176, 162, 144, 0.3)';
  ctxM.lineWidth = 2;
  ctxM.beginPath();
  ctxM.moveTo(size / 2, 0);
  ctxM.lineTo(size / 2, size);
  ctxM.stroke();

  ctxB.strokeStyle = '#626262';
  ctxB.lineWidth = 2;
  ctxB.beginPath();
  ctxB.moveTo(size / 2, 0);
  ctxB.lineTo(size / 2, size);
  ctxB.stroke();

  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function createStylizedLawnSet(repeatX = 46, repeatY = 40): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(7741);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#7ec262';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#909090';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#e6e6e6';
  ctxR.fillRect(0, 0, size, size);

  for (let i = 0; i < 56; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 16 + rand() * 40;
    ctxM.fillStyle = rand() > 0.5 ? 'rgba(100, 174, 74, 0.2)' : 'rgba(154, 214, 114, 0.2)';
    ctxM.beginPath();
    ctxM.arc(x, y, rad, 0, Math.PI * 2);
    ctxM.fill();
  }

  for (let i = 0; i < 620; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctxM.fillStyle = rand() > 0.5 ? 'rgba(72, 138, 52, 0.36)' : 'rgba(176, 224, 134, 0.36)';
    ctxM.fillRect(x, y, 2, 5);
    ctxB.fillStyle = rand() > 0.5 ? '#c0c0c0' : '#6c6c6c';
    ctxB.fillRect(x, y, 2, 5);
  }

  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function createWovenFabricSet(
  baseHex: string,
  repeatX = 4,
  repeatY = 4,
  step = 6,
): PbrTextureSet {
  const size = 128;
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = baseHex;
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#929292';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#e0e0e0';
  ctxR.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const alt = ((x + y) / step) % 2 === 0;
      ctxM.fillStyle = alt ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
      ctxM.fillRect(x, y, step - 1, step - 1);
      ctxB.fillStyle = alt ? '#cacaca' : '#6c6c6c';
      ctxB.fillRect(x, y, step - 1, step - 1);
    }
  }

  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function createBrushedMetalSet(repeatX = 2, repeatY = 2): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(31337);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#cbd5e1';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#a0a0a0';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#6e6e6e';
  ctxR.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const shade = 188 + Math.floor(rand() * 34);
    ctxM.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
    ctxM.fillRect(0, y, size, 1);

    const b = 135 + Math.floor(rand() * 48);
    ctxB.fillStyle = `rgb(${b},${b},${b})`;
    ctxB.fillRect(0, y, size, 1);

    const r = 82 + Math.floor(rand() * 46);
    ctxR.fillStyle = `rgb(${r},${r},${r})`;
    ctxR.fillRect(0, y, size, 1);
  }

  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function createServerGrilleSet(): PbrTextureSet {
  const size = 256;
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#1e293b';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#d8d8d8';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#909090';
  ctxR.fillRect(0, 0, size, size);

  // Perforated honeycomb ventilation holes
  for (let y = 10; y < size; y += 12) {
    const off = (Math.floor(y / 12) % 2) * 6;
    for (let x = 8 + off; x < size - 6; x += 12) {
      ctxM.fillStyle = '#090d16';
      ctxM.beginPath();
      ctxM.arc(x, y, 3.2, 0, Math.PI * 2);
      ctxM.fill();

      ctxB.fillStyle = '#202020';
      ctxB.beginPath();
      ctxB.arc(x, y, 3.4, 0, Math.PI * 2);
      ctxB.fill();

      ctxR.fillStyle = '#f0f0f0';
      ctxR.beginPath();
      ctxR.arc(x, y, 3.4, 0, Math.PI * 2);
      ctxR.fill();
    }
  }

  return packSet(cMap, cBump, cRough, 1, 2);
}

export function createTerracottaSet(): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(4481);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#ffffff';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#a8a8a8';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#c4c4c4';
  ctxR.fillRect(0, 0, size, size);

  // Subtle horizontal wheel-thrown ceramic rings
  for (let y = 0; y < size; y += 5) {
    ctxM.fillStyle = y % 10 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.06)';
    ctxM.fillRect(0, y, size, 2);
    ctxB.fillStyle = y % 10 === 0 ? '#909090' : '#c0c0c0';
    ctxB.fillRect(0, y, size, 2);
  }
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctxM.fillStyle = rand() > 0.5 ? 'rgba(110,60,40,0.12)' : 'rgba(255,245,235,0.15)';
    ctxM.fillRect(x, y, 2, 2);
  }

  return packSet(cMap, cBump, cRough, 2, 2);
}

export function createTreeBarkSet(): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(8812);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#7c4d2b';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#989898';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#dcdcdc';
  ctxR.fillRect(0, 0, size, size);

  for (let i = 0; i < 95; i++) {
    const x = rand() * size;
    const w = 2 + rand() * 7;
    const dark = rand() > 0.42;
    ctxM.fillStyle = dark ? 'rgba(56, 32, 16, 0.42)' : 'rgba(156, 108, 68, 0.3)';
    ctxM.fillRect(x, 0, w, size);

    ctxB.fillStyle = dark ? '#3c3c3c' : '#d2d2d2';
    ctxB.fillRect(x, 0, w, size);
  }

  return packSet(cMap, cBump, cRough, 2, 3);
}

export function createFoliageLeafSet(): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(6623);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#ffffff';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#888888';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#d8d8d8';
  ctxR.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 6 + rand() * 12;
    const ry = 4 + rand() * 8;
    const rot = rand() * Math.PI;
    const bright = rand() > 0.48;

    ctxM.save();
    ctxM.translate(x, y);
    ctxM.rotate(rot);
    ctxM.fillStyle = bright ? 'rgba(255,255,255,0.22)' : 'rgba(25,75,30,0.18)';
    ctxM.beginPath();
    ctxM.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctxM.fill();
    ctxM.restore();

    ctxB.save();
    ctxB.translate(x, y);
    ctxB.rotate(rot);
    ctxB.fillStyle = bright ? '#d8d8d8' : '#585858';
    ctxB.beginPath();
    ctxB.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctxB.fill();
    ctxB.restore();
  }

  return packSet(cMap, cBump, cRough, 3, 3);
}

export function createLeatherMatteSet(): PbrTextureSet {
  const size = 128;
  const rand = makeSeededRand(1942);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#ffffff';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#969696';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#c8c8c8';
  ctxR.fillRect(0, 0, size, size);

  for (let i = 0; i < 950; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 1.8;
    ctxM.fillStyle = rand() > 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.07)';
    ctxM.beginPath();
    ctxM.arc(x, y, r, 0, Math.PI * 2);
    ctxM.fill();

    ctxB.fillStyle = rand() > 0.5 ? '#bdbdbd' : '#727272';
    ctxB.beginPath();
    ctxB.arc(x, y, r, 0, Math.PI * 2);
    ctxB.fill();
  }

  return packSet(cMap, cBump, cRough, 2, 2);
}

export function createTireTreadSet(): PbrTextureSet {
  const size = 128;
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#1f2329';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#c8c8c8';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#dadada';
  ctxR.fillRect(0, 0, size, size);

  // Repeating rubber tread ribs
  for (let x = 0; x < size; x += 16) {
    ctxM.fillStyle = '#101216';
    ctxM.fillRect(x, 0, 6, size);
    ctxB.fillStyle = '#252525';
    ctxB.fillRect(x, 0, 6, size);
  }
  ctxM.fillStyle = '#12151a';
  ctxM.fillRect(0, 42, size, 8);
  ctxM.fillRect(0, 78, size, 8);
  ctxB.fillStyle = '#282828';
  ctxB.fillRect(0, 42, size, 8);
  ctxB.fillRect(0, 78, size, 8);

  return packSet(cMap, cBump, cRough, 6, 1);
}

export function createCarMetallicSet(): PbrTextureSet {
  const size = 128;
  const rand = makeSeededRand(90210);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#ffffff';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#525252';
  ctxR.fillRect(0, 0, size, size);

  for (let i = 0; i < 1200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctxM.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)';
    ctxM.fillRect(x, y, 1.5, 1.5);
    const rv = 68 + Math.floor(rand() * 34);
    ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctxR.fillRect(x, y, 1.5, 1.5);
  }

  return packSet(cMap, cBump, cRough, 4, 4);
}

export function createRoofShinglesSet(repeatX = 10, repeatY = 5): PbrTextureSet {
  const size = 512;
  const rand = makeSeededRand(70711);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#c46446';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#909090';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#c8c8c8';
  ctxR.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 8;
  const rowH = size / rows;
  const colW = size / cols;
  const tones = ['#cb6a4b', '#be5e41', '#d47455', '#b55639', '#c86648'];

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const xOff = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + xOff;
      ctxM.fillStyle = tones[Math.floor(rand() * tones.length)];
      ctxM.fillRect(x + 2, y + 2, colW - 4, rowH - 3);

      // Curved bottom overlap shadow & top highlight per clay roof shingle
      ctxM.fillStyle = 'rgba(255, 224, 200, 0.22)';
      ctxM.fillRect(x + 3, y + 3, colW - 6, 8);
      ctxM.fillStyle = 'rgba(56, 22, 12, 0.36)';
      ctxM.fillRect(x + 1, y + rowH - 8, colW - 2, 7);

      ctxB.fillStyle = '#dcdcdc';
      ctxB.fillRect(x + 3, y + 4, colW - 6, rowH - 12);
      ctxB.fillStyle = '#282828';
      ctxB.fillRect(x, y + rowH - 6, colW, 6);
      ctxB.fillRect(x, y, 3, rowH);

      const rv = 175 + Math.floor(rand() * 45);
      ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctxR.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
    }
  }

  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function createExteriorWoodSidingSet(repeatX = 6, repeatY = 1): PbrTextureSet {
  const size = 512;
  const rand = makeSeededRand(50523);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#c89b6e';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#c8c8c8';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#aeaeae';
  ctxR.fillRect(0, 0, size, size);

  const slats = 10;
  const sw = size / slats;
  const tones = ['#cf9f72', '#c59466', '#d6a97d', '#be8c5e', '#cca074'];

  for (let i = 0; i < slats; i++) {
    const x = i * sw;
    const baseTone = tones[i % tones.length];

    // Smooth beveled vertical cedar plank with subtle lighting gradient across each slat
    const grad = ctxM.createLinearGradient(x, 0, x + sw, 0);
    grad.addColorStop(0, '#7c5334');
    grad.addColorStop(0.08, baseTone);
    grad.addColorStop(0.86, baseTone);
    grad.addColorStop(0.95, '#e2be96');
    grad.addColorStop(1, '#6b4528');
    ctxM.fillStyle = grad;
    ctxM.fillRect(x, 0, sw, size);

    // Organic fine vertical wood grain fibers along each slat
    for (let g = 0; g < 16; g++) {
      const gx = x + 4 + rand() * (sw - 8);
      ctxM.fillStyle = rand() > 0.5 ? 'rgba(92, 54, 24, 0.08)' : 'rgba(255, 240, 218, 0.07)';
      ctxM.fillRect(gx, 0, 1.5, size);
    }

    // Crisp recessed groove in bump map (continuous full height — ZERO ugly horizontal splices)
    ctxB.fillStyle = '#262626';
    ctxB.fillRect(x, 0, 4, size);
    ctxB.fillStyle = '#dcdcdc';
    ctxB.fillRect(x + 4, 0, sw - 5, size);

    const rv = 138 + Math.floor(rand() * 34);
    ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctxR.fillRect(x + 3, 0, sw - 4, size);
  }

  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function createBrickWallSet(repeatX = 6, repeatY = 2): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(61613);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#d6cfc2';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#383838';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#efefef';
  ctxR.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const rowH = size / rows;
  const colW = size / cols;
  const tones = ['#c87b64', '#be7058', '#d2866e', '#b56750', '#c4755d'];

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const xOff = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + xOff;
      ctxM.fillStyle = tones[Math.floor(rand() * tones.length)];
      ctxM.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

      ctxB.fillStyle = '#d0d0d0';
      ctxB.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

      const rv = 185 + Math.floor(rand() * 45);
      ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctxR.fillRect(x + 3, y + 3, colW - 6, rowH - 6);
    }
  }

  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function createAoGradientTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(64, 64);
  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, 'rgba(20, 16, 12, 0.34)');
  grad.addColorStop(0.55, 'rgba(20, 16, 12, 0.1)');
  grad.addColorStop(1, 'rgba(20, 16, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function useStudioPbrTextures(): StudioPbrLibrary {
  const lib = useMemo<StudioPbrLibrary>(() => {
    const parquet = createParquetWoodSet(6, 3.5);
    const paver = createPaverStoneSet(9, 2);
    const asphalt = createAsphaltRoadSet(44, 1.5);
    const plaster = createPlasterWallSet(8, 1.5);
    const lawn = createStylizedLawnSet(46, 40);
    const rug = createWovenFabricSet('#f2e4cc', 6, 5, 6);
    const sofa = createWovenFabricSet('#e97d8e', 5, 4, 5);
    const furnitureOak = createFurnitureWoodSet(
      '#e2c59c',
      'rgba(128, 86, 44, 0.22)',
      'rgba(255, 246, 224, 0.25)',
      20261,
      2,
      2,
    );
    const furnitureWalnut = createFurnitureWoodSet(
      '#9c6644',
      'rgba(58, 30, 14, 0.32)',
      'rgba(220, 175, 130, 0.2)',
      20262,
      2,
      2,
    );
    const brushedMetal = createBrushedMetalSet(2, 2);
    const serverGrille = createServerGrilleSet();
    const awningCanvas = createWovenFabricSet('#ffffff', 2, 3, 5);
    const terracottaClay = createTerracottaSet();
    const treeBark = createTreeBarkSet();
    const foliageLeaf = createFoliageLeafSet();
    const leatherMatte = createLeatherMatteSet();
    const tireTread = createTireTreadSet();
    const carMetallic = createCarMetallicSet();
    const cottonKnit = createWovenFabricSet('#ffffff', 4, 4, 4);
    const roofShingles = createRoofShinglesSet(9, 4);
    // Matched world-space cedar slat density: 6 repeats on 20.45m wall == 2.48 repeats on 8.46m cheek!
    const exteriorWoodSiding = createExteriorWoodSidingSet(6, 1);
    const exteriorWoodSidingNarrow = createExteriorWoodSidingSet(2.48, 1);
    const brickWall = createBrickWallSet(8, 2);
    const terrazzoStone = createTerrazzoStoneSet(2, 2);
    const wovenRattan = createWovenRattanSet(3, 3);
    const quiltedFabric = createQuiltedFabricSet(3, 3);
    const darkSlateGrain = createDarkSlateGrainSet(2, 2);
    const aoGradient = createAoGradientTexture();

    const sets = [
      parquet,
      paver,
      asphalt,
      plaster,
      lawn,
      rug,
      sofa,
      furnitureOak,
      furnitureWalnut,
      brushedMetal,
      serverGrille,
      awningCanvas,
      terracottaClay,
      treeBark,
      foliageLeaf,
      leatherMatte,
      tireTread,
      carMetallic,
      cottonKnit,
      roofShingles,
      exteriorWoodSiding,
      exteriorWoodSidingNarrow,
      brickWall,
      terrazzoStone,
      wovenRattan,
      quiltedFabric,
      darkSlateGrain,
    ];

    return {
      parquet,
      paver,
      asphalt,
      plaster,
      lawn,
      rug,
      sofa,
      furnitureOak,
      furnitureWalnut,
      brushedMetal,
      serverGrille,
      awningCanvas,
      terracottaClay,
      treeBark,
      foliageLeaf,
      leatherMatte,
      tireTread,
      carMetallic,
      cottonKnit,
      roofShingles,
      exteriorWoodSiding,
      exteriorWoodSidingNarrow,
      brickWall,
      terrazzoStone,
      wovenRattan,
      quiltedFabric,
      darkSlateGrain,
      aoGradient,
      dispose: () => {
        sets.forEach((s) => s.dispose());
        aoGradient.dispose();
      },
    };
  }, []);

  useEffect(() => () => lib.dispose(), [lib]);
  return lib;
}

function createTerrazzoStoneSet(repeatX = 2, repeatY = 2): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(90112);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#f5f0e6';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#c8c8c8';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#787878';
  ctxR.fillRect(0, 0, size, size);

  const chipColors = ['#d4a373', '#94a3b8', '#4ECDC4', '#e07a5f', '#475569', '#e9d8a6'];
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 7;
    const sides = 4 + Math.floor(rand() * 3);
    const col = chipColors[Math.floor(rand() * chipColors.length)];
    ctxM.fillStyle = col;
    ctxB.fillStyle = rand() > 0.5 ? '#dedede' : '#b2b2b2';
    ctxR.fillStyle = '#525252';
    for (const ctx of [ctxM, ctxB, ctxR]) {
      ctx.beginPath();
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * Math.PI * 2 + rand() * 0.4;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

function createWovenRattanSet(repeatX = 3, repeatY = 3): PbrTextureSet {
  const size = 256;
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#9c6f3e';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#606060';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#b4b4b4';
  ctxR.fillRect(0, 0, size, size);

  const step = 32;
  for (let row = 0; row < size / step; row++) {
    for (let col = 0; col < size / step; col++) {
      const x = col * step;
      const y = row * step;
      const horiz = (row + col) % 2 === 0;
      const g = horiz
        ? ctxM.createLinearGradient(x, y, x, y + step)
        : ctxM.createLinearGradient(x, y, x + step, y);
      g.addColorStop(0, '#b5844e');
      g.addColorStop(0.5, '#dfb37c');
      g.addColorStop(1, '#9b6c39');
      ctxM.fillStyle = g;
      ctxM.fillRect(x + 2, y + 2, step - 4, step - 4);
      ctxB.fillStyle = horiz ? '#e4e4e4' : '#c6c6c6';
      ctxB.fillRect(x + 3, y + 3, step - 6, step - 6);
      ctxR.fillStyle = '#969696';
      ctxR.fillRect(x + 3, y + 3, step - 6, step - 6);
    }
  }
  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

function createQuiltedFabricSet(repeatX = 3, repeatY = 3): PbrTextureSet {
  const size = 256;
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#ffffff';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#d6d6d6';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#c8c8c8';
  ctxR.fillRect(0, 0, size, size);

  // Subtle fabric micro-weave
  for (let i = 0; i < size; i += 4) {
    ctxM.fillStyle = i % 8 === 0 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.04)';
    ctxM.fillRect(0, i, size, 2);
    ctxM.fillRect(i, 0, 2, size);
  }

  // Diamond tufted seams + recessed stitch buttons
  const cell = 64;
  ctxM.strokeStyle = 'rgba(0,0,0,0.14)';
  ctxM.lineWidth = 2;
  ctxB.strokeStyle = '#686868';
  ctxB.lineWidth = 3;
  for (let i = -size; i <= size * 2; i += cell) {
    for (const ctx of [ctxM, ctxB]) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i, size);
      ctx.lineTo(i + size, 0);
      ctx.stroke();
    }
  }
  for (let y = 0; y <= size; y += cell / 2) {
    for (let x = (y % cell === 0 ? 0 : cell / 2); x <= size; x += cell) {
      ctxM.fillStyle = 'rgba(0,0,0,0.22)';
      ctxM.beginPath();
      ctxM.arc(x, y, 4, 0, Math.PI * 2);
      ctxM.fill();
      ctxB.fillStyle = '#383838';
      ctxB.beginPath();
      ctxB.arc(x, y, 5, 0, Math.PI * 2);
      ctxB.fill();
    }
  }
  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

function createDarkSlateGrainSet(repeatX = 2, repeatY = 2): PbrTextureSet {
  const size = 256;
  const rand = makeSeededRand(77421);
  const [cMap, ctxM] = makeCanvas(size);
  const [cBump, ctxB] = makeCanvas(size);
  const [cRough, ctxR] = makeCanvas(size);

  ctxM.fillStyle = '#242c3c';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#8e8e8e';
  ctxR.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 10 + rand() * 44;
    const h = 1.5 + rand() * 3;
    const shade = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.09)';
    ctxM.fillStyle = shade;
    ctxM.fillRect(x, y, w, h);
    ctxB.fillStyle = rand() > 0.5 ? '#969696' : '#6c6c6c';
    ctxB.fillRect(x, y, w, h);
    ctxR.fillStyle = rand() > 0.5 ? '#a2a2a2' : '#767676';
    ctxR.fillRect(x, y, w, h);
  }
  return packSet(cMap, cBump, cRough, repeatX, repeatY);
}

export function useCottonKnitTexture(): PbrTextureSet {
  const set = useMemo(() => createWovenFabricSet('#ffffff', 4, 4, 4), []);
  useEffect(() => () => set.dispose(), [set]);
  return set;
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
