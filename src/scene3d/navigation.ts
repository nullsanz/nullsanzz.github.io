import type { ZoneId } from '../data/portfolioData';

export interface Vec2 {
  x: number;
  z: number;
}

export interface SeatTarget {
  id: string;
  label: { id: string; en: string };
  seatAt: Vec2;
  seatY: number;
  approachAt: Vec2;
  yaw: number;
}

export type CompanionId = 'lukman' | 'barista' | 'mochi' | 'neko';

export interface CompanionTarget {
  id: CompanionId;
  name: string;
  kind: 'npc' | 'cat';
  pos: Vec2;
  primaryLabel: { id: string; en: string };
  secondaryLabel?: { id: string; en: string };
}

export interface RectCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ZoneWaypoint {
  id: ZoneId;
  area: 'outdoor' | 'indoor';
  standAt: Vec2;
  lookAt: Vec2;
  label: { id: string; en: string };
  shortLabel: { id: string; en: string };
  emoji: string;
  accent: string;
}

export const DOOR_Z = 2.25;
export const DOOR_HALF_WIDTH = 1.35;
export const AVATAR_RADIUS = 0.38;

export const WORLD_BOUNDS: RectCollider = {
  minX: -9.55,
  maxX: 9.55,
  minZ: -7.55,
  maxZ: 5.95,
};

// Kotak kolisi furnitur & dinding agar karakter tidak menembus objek
export const OBSTACLE_RECTS: RectCollider[] = [
  // Dinding kaca pemisah luar <-> dalam kiri & kanan pintu utama
  { minX: -11.5, maxX: -1.55, minZ: 1.85, maxZ: 2.65 },
  { minX: 1.55, maxX: 11.5, minZ: 1.85, maxZ: 2.65 },
  // Gerobak kopi depan + A-frame
  { minX: -6.55, maxX: -3.45, minZ: 3.45, maxZ: 5.15 },
  // Tiang plang depan
  { minX: -2.95, maxX: -0.8, minZ: 3.3, maxZ: 4.12 },
  // Booth Fotokopi & X-Banner Anul Copy Centre (kanan pintu depan)
  { minX: 2.1, maxX: 3.45, minZ: 3.15, maxZ: 4.05 },
  // Meja bistro kafe teras timur (kursi bisa diduduki!)
  { minX: 4.75, maxX: 5.75, minZ: 3.9, maxZ: 4.8 },
  // Bar kopi & dispenser air indoor dinding utara kiri
  { minX: -4.15, maxX: -2.85, minZ: -8.1, maxZ: -7.05 },
  // Lemari arsip & kredenza binder dinding utara jauh-kiri
  { minX: -7.1, maxX: -5.1, minZ: -8.1, maxZ: -7.05 },
  // Bangku tunggu resepsionis + meja majalah kiri dalam pintu
  { minX: -4.6, maxX: -2.7, minZ: 0.6, maxZ: 1.55 },
  // Softbox & kamera tripod produksi dekat lounge media
  { minX: 3.05, maxX: 4.15, minZ: -5.1, maxZ: -4.15 },
  // Meja meeting & whiteboard kiri
  { minX: -9.3, maxX: -4.9, minZ: -5.4, maxZ: -2.7 },
  // Rak buku & mini server kiri
  { minX: -9.4, maxX: -7.1, minZ: -1.7, maxZ: 0.9 },
  // Klaster meja workstation software tengah + kursi depan
  { minX: -2.55, maxX: 2.55, minZ: -5.1, maxZ: -2.4 },
  // Sofa + TV + arcade lounge multimedia kanan depan
  { minX: 5.1, maxX: 9.5, minZ: -2.8, maxZ: 1.1 },
  // Kredenza dinding sertifikat kanan belakang
  { minX: 4.0, maxX: 7.6, minZ: -8.2, maxZ: -7.2 },
  // Meja terminal kanan belakang
  { minX: 7.4, maxX: 9.8, minZ: -7.0, maxZ: -4.1 },
];

export const ZONE_WAYPOINTS: Record<ZoneId, ZoneWaypoint> = {
  about: {
    id: 'about',
    area: 'outdoor',
    standAt: { x: -1.45, z: 4.85 },
    lookAt: { x: -1.8, z: 3.7 },
    label: { id: 'Teras Depan • Tentang Saya', en: 'Front Yard • About Me' },
    shortLabel: { id: 'Tentang', en: 'About' },
    emoji: '📌',
    accent: '#4ECDC4',
  },
  contact: {
    id: 'contact',
    area: 'outdoor',
    standAt: { x: -4.4, z: 5.75 },
    lookAt: { x: -4.9, z: 4.35 },
    label: { id: 'Kedai Kopi Teras • Kontak', en: 'Coffee Cart • Contact' },
    shortLabel: { id: 'Kontak', en: 'Contact' },
    emoji: '📬',
    accent: '#FF6B6B',
  },
  process: {
    id: 'process',
    area: 'indoor',
    standAt: { x: -4.05, z: -3.7 },
    lookAt: { x: -6.8, z: -4.1 },
    label: { id: 'Ruang Strategi • Proses Kerja', en: 'Strategy Lounge • Process' },
    shortLabel: { id: 'Proses', en: 'Process' },
    emoji: '⚙️',
    accent: '#FFE66D',
  },
  skills: {
    id: 'skills',
    area: 'indoor',
    standAt: { x: -6.1, z: -0.4 },
    lookAt: { x: -8.3, z: -0.4 },
    label: { id: 'Server & Rak • Keahlian', en: 'Server Corner • Skills' },
    shortLabel: { id: 'Keahlian', en: 'Skills' },
    emoji: '💻',
    accent: '#C4B5FD',
  },
  projects: {
    id: 'projects',
    area: 'indoor',
    standAt: { x: 0, z: -1.55 },
    lookAt: { x: 0, z: -3.8 },
    label: { id: 'Studio Utama • Software 8+', en: 'Main Studio • Software 8+' },
    shortLabel: { id: 'Software', en: 'Projects' },
    emoji: '🚀',
    accent: '#FF6B6B',
  },
  multimedia: {
    id: 'multimedia',
    area: 'indoor',
    standAt: { x: 4.2, z: -0.6 },
    lookAt: { x: 7.4, z: -0.6 },
    label: { id: 'Cinema Lounge • Multimedia 43', en: 'Media Lounge • 43 Works' },
    shortLabel: { id: 'Media (43)', en: 'Media (43)' },
    emoji: '🎬',
    accent: '#FFE66D',
  },
  certificates: {
    id: 'certificates',
    area: 'indoor',
    standAt: { x: 5.5, z: -5.9 },
    lookAt: { x: 5.8, z: -8.0 },
    label: { id: 'Dinding Prestasi • Sertifikat', en: 'Wall of Creds • Certificates' },
    shortLabel: { id: 'Sertifikat', en: 'Certs' },
    emoji: '📜',
    accent: '#4ECDC4',
  },
  terminal: {
    id: 'terminal',
    area: 'indoor',
    standAt: { x: 6.45, z: -5.0 },
    lookAt: { x: 8.6, z: -5.4 },
    label: { id: 'Pojok Hacker • Bash Terminal', en: 'Dev Desk • Bash Terminal' },
    shortLabel: { id: 'Terminal', en: 'Terminal' },
    emoji: '⚡',
    accent: '#6EE7B7',
  },
};

export const ORDERED_ZONES: ZoneWaypoint[] = [
  ZONE_WAYPOINTS.about,
  ZONE_WAYPOINTS.process,
  ZONE_WAYPOINTS.skills,
  ZONE_WAYPOINTS.projects,
  ZONE_WAYPOINTS.multimedia,
  ZONE_WAYPOINTS.certificates,
  ZONE_WAYPOINTS.terminal,
  ZONE_WAYPOINTS.contact,
];

export const ANUL_COPY_URL = 'https://anulcopycentre.vercel.app';
export const ANUL_BOOTH_POS: Vec2 = { x: 2.75, z: 3.55 };

/** Master registry of all 11 sit-able seats across studio & front terrace */
export const STUDIO_SEATS: SeatTarget[] = [
  {
    id: 'dev-chair-left',
    label: { id: 'Kursi Kerja Kiri', en: 'Left Dev Chair' },
    seatAt: { x: -1.3, z: -2.62 },
    seatY: 0.14,
    approachAt: { x: -1.3, z: -1.78 },
    yaw: Math.PI,
  },
  {
    id: 'dev-chair-mid',
    label: { id: 'Kursi Kerja Utama', en: 'Main Dev Chair' },
    seatAt: { x: 0, z: -2.62 },
    seatY: 0.14,
    approachAt: { x: 0, z: -1.78 },
    yaw: Math.PI,
  },
  {
    id: 'dev-chair-right',
    label: { id: 'Kursi Kerja Kanan', en: 'Right Dev Chair' },
    seatAt: { x: 1.3, z: -2.62 },
    seatY: 0.14,
    approachAt: { x: 1.3, z: -1.78 },
    yaw: Math.PI,
  },
  {
    id: 'stool-east',
    label: { id: 'Kursi Diskusi', en: 'Meeting Stool' },
    seatAt: { x: -5.48, z: -3.75 },
    seatY: 0.16,
    approachAt: { x: -4.4, z: -3.75 },
    yaw: -Math.PI / 2,
  },
  {
    id: 'stool-south',
    label: { id: 'Kursi Diskusi', en: 'Meeting Stool' },
    seatAt: { x: -6.7, z: -2.72 },
    seatY: 0.16,
    approachAt: { x: -6.25, z: -2.15 },
    yaw: Math.PI,
  },
  {
    id: 'stool-north',
    label: { id: 'Kursi Diskusi', en: 'Meeting Stool' },
    seatAt: { x: -6.7, z: -5.28 },
    seatY: 0.16,
    approachAt: { x: -6.7, z: -5.95 },
    yaw: 0,
  },
  {
    id: 'sofa-north',
    label: { id: 'Sofa Cinema Kiri', en: 'Left Cinema Sofa' },
    seatAt: { x: 6.07, z: -1.15 },
    seatY: 0.14,
    approachAt: { x: 4.55, z: -1.15 },
    yaw: Math.PI / 2,
  },
  {
    id: 'sofa-south',
    label: { id: 'Sofa Cinema Kanan', en: 'Right Cinema Sofa' },
    seatAt: { x: 6.07, z: -0.15 },
    seatY: 0.14,
    approachAt: { x: 4.55, z: -0.15 },
    yaw: Math.PI / 2,
  },
  {
    id: 'chair-terminal',
    label: { id: 'Kursi Terminal', en: 'Terminal Chair' },
    seatAt: { x: 7.52, z: -5.58 },
    seatY: 0.14,
    approachAt: { x: 6.4, z: -5.58 },
    yaw: Math.PI / 2,
  },
  {
    id: 'bistro-chair-west',
    label: { id: 'Kursi Kafe Teras', en: 'Terrace Cafe Chair' },
    seatAt: { x: 4.33, z: 4.35 },
    seatY: 0.14,
    approachAt: { x: 4.15, z: 4.95 },
    yaw: Math.PI / 2,
  },
  {
    id: 'bistro-chair-east',
    label: { id: 'Kursi Kafe Teras', en: 'Terrace Cafe Chair' },
    seatAt: { x: 6.17, z: 4.35 },
    seatY: 0.14,
    approachAt: { x: 6.78, z: 4.35 },
    yaw: -Math.PI / 2,
  },
  {
    id: 'waiting-bench',
    label: { id: 'Bangku Tunggu Studio', en: 'Studio Waiting Bench' },
    seatAt: { x: -3.65, z: 1.05 },
    seatY: 0.14,
    approachAt: { x: -3.65, z: 0.1 },
    yaw: Math.PI,
  },
];

export const STUDIO_COMPANIONS: CompanionTarget[] = [
  {
    id: 'lukman',
    name: 'Lukman',
    kind: 'npc',
    pos: { x: -0.08, z: 3.72 },
    primaryLabel: { id: 'Ngobrol sama Lukman', en: 'Chat with Lukman' },
  },
  {
    id: 'barista',
    name: 'Barista',
    kind: 'npc',
    pos: { x: -4.85, z: 5.45 },
    primaryLabel: { id: 'Pesan Kopi ke Barista', en: 'Order Coffee' },
  },
  {
    id: 'mochi',
    name: 'Mochi',
    kind: 'cat',
    pos: { x: 4.55, z: -2.55 },
    primaryLabel: { id: 'Elus Mochi', en: 'Pet Mochi' },
    secondaryLabel: { id: 'Beri Camilan', en: 'Give Treat' },
  },
  {
    id: 'neko',
    name: 'Neko',
    kind: 'cat',
    pos: { x: -3.25, z: 5.1 },
    primaryLabel: { id: 'Elus Neko', en: 'Pet Neko' },
    secondaryLabel: { id: 'Beri Camilan', en: 'Give Treat' },
  },
];

export function findNearestCompanion(pos: Vec2, maxDist = 2.45): CompanionTarget | null {
  let best: CompanionTarget | null = null;
  let bestD = maxDist;
  for (const c of STUDIO_COMPANIONS) {
    const d = Math.hypot(pos.x - c.pos.x, pos.z - c.pos.z);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

export function findNearestSeat(pos: Vec2, maxDist = 2.2): SeatTarget | null {
  let best: SeatTarget | null = null;
  let bestD = maxDist;
  for (const s of STUDIO_SEATS) {
    const d = Math.hypot(pos.x - s.seatAt.x, pos.z - s.seatAt.z);
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

function isBlockedPoint(x: number, z: number, margin = AVATAR_RADIUS): boolean {
  if (
    x < WORLD_BOUNDS.minX ||
    x > WORLD_BOUNDS.maxX ||
    z < WORLD_BOUNDS.minZ ||
    z > WORLD_BOUNDS.maxZ
  ) {
    return true;
  }
  for (const r of OBSTACLE_RECTS) {
    if (
      x > r.minX - margin &&
      x < r.maxX + margin &&
      z > r.minZ - margin &&
      z < r.maxZ + margin
    ) {
      return true;
    }
  }
  return false;
}

export function clampAvatarPosition(x: number, z: number, prevX = x, prevZ = z): Vec2 {
  let nx = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, x));
  let nz = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, z));

  for (const r of OBSTACLE_RECTS) {
    if (
      nx > r.minX - AVATAR_RADIUS &&
      nx < r.maxX + AVATAR_RADIUS &&
      nz > r.minZ - AVATAR_RADIUS &&
      nz < r.maxZ + AVATAR_RADIUS
    ) {
      const canSlideX = !(
        nx > r.minX - AVATAR_RADIUS &&
        nx < r.maxX + AVATAR_RADIUS &&
        prevZ > r.minZ - AVATAR_RADIUS &&
        prevZ < r.maxZ + AVATAR_RADIUS
      );
      if (canSlideX) {
        nz = prevZ;
        continue;
      }
      const canSlideZ = !(
        prevX > r.minX - AVATAR_RADIUS &&
        prevX < r.maxX + AVATAR_RADIUS &&
        nz > r.minZ - AVATAR_RADIUS &&
        nz < r.maxZ + AVATAR_RADIUS
      );
      if (canSlideZ) {
        nx = prevX;
        continue;
      }
      nx = prevX;
      nz = prevZ;
    }
  }
  return { x: nx, z: nz };
}

// === 2D A* GRID PATHFINDER WITH CORNER-CUT GUARD & LINE-OF-SIGHT SMOOTHING ===
const GRID_STEP = 0.35;
const PLAN_MARGIN = AVATAR_RADIUS + 0.12;
const GRID_COLS = Math.floor((WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX) / GRID_STEP) + 1;
const GRID_ROWS = Math.floor((WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ) / GRID_STEP) + 1;

const BLOCKED_GRID = new Uint8Array(GRID_COLS * GRID_ROWS);
for (let row = 0; row < GRID_ROWS; row++) {
  const z = WORLD_BOUNDS.minZ + row * GRID_STEP;
  for (let col = 0; col < GRID_COLS; col++) {
    const x = WORLD_BOUNDS.minX + col * GRID_STEP;
    BLOCKED_GRID[row * GRID_COLS + col] = isBlockedPoint(x, z, PLAN_MARGIN) ? 1 : 0;
  }
}

// Flood-fill dari pintu utama agar tidak ada kantong/celah terisolasi di belakang furnitur
{
  const seedCol = Math.max(
    0,
    Math.min(GRID_COLS - 1, Math.round((0 - WORLD_BOUNDS.minX) / GRID_STEP)),
  );
  const seedRow = Math.max(
    0,
    Math.min(GRID_ROWS - 1, Math.round((DOOR_Z - WORLD_BOUNDS.minZ) / GRID_STEP)),
  );
  const seedIdx = seedRow * GRID_COLS + seedCol;
  if (BLOCKED_GRID[seedIdx] === 0) {
    const reachable = new Uint8Array(GRID_COLS * GRID_ROWS);
    const bfs: number[] = [seedIdx];
    reachable[seedIdx] = 1;
    let head = 0;
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    while (head < bfs.length) {
      const cur = bfs[head++];
      const cCol = cur % GRID_COLS;
      const cRow = (cur - cCol) / GRID_COLS;
      for (const [dc, dr] of dirs) {
        const nc = cCol + dc;
        const nr = cRow + dr;
        if (nc < 0 || nc >= GRID_COLS || nr < 0 || nr >= GRID_ROWS) continue;
        const ni = nr * GRID_COLS + nc;
        if (reachable[ni] === 0 && BLOCKED_GRID[ni] === 0) {
          reachable[ni] = 1;
          bfs.push(ni);
        }
      }
    }
    for (let i = 0; i < BLOCKED_GRID.length; i++) {
      if (BLOCKED_GRID[i] === 0 && reachable[i] === 0) {
        BLOCKED_GRID[i] = 1;
      }
    }
  }
}

function toGrid(v: Vec2): { col: number; row: number } {
  const col = Math.max(
    0,
    Math.min(GRID_COLS - 1, Math.round((v.x - WORLD_BOUNDS.minX) / GRID_STEP)),
  );
  const row = Math.max(
    0,
    Math.min(GRID_ROWS - 1, Math.round((v.z - WORLD_BOUNDS.minZ) / GRID_STEP)),
  );
  return { col, row };
}

function fromGrid(col: number, row: number): Vec2 {
  return {
    x: WORLD_BOUNDS.minX + col * GRID_STEP,
    z: WORLD_BOUNDS.minZ + row * GRID_STEP,
  };
}

function isCellBlocked(col: number, row: number): boolean {
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return true;
  return BLOCKED_GRID[row * GRID_COLS + col] === 1;
}

function findNearestWalkableCell(col: number, row: number): { col: number; row: number } {
  if (!isCellBlocked(col, row)) return { col, row };
  for (let radius = 1; radius <= 28; radius++) {
    let best: { col: number; row: number } | null = null;
    let bestD = Infinity;
    for (let dr = -radius; dr <= radius; dr++) {
      for (let dc = -radius; dc <= radius; dc++) {
        if (Math.abs(dr) !== radius && Math.abs(dc) !== radius) continue;
        const nc = col + dc;
        const nr = row + dr;
        if (!isCellBlocked(nc, nr)) {
          const d = dc * dc + dr * dr;
          if (d < bestD) {
            bestD = d;
            best = { col: nc, row: nr };
          }
        }
      }
    }
    if (best) return best;
  }
  return { col, row };
}

function hasLineOfSight(a: Vec2, b: Vec2, margin = PLAN_MARGIN): boolean {
  const dist = Math.hypot(b.x - a.x, b.z - a.z);
  const steps = Math.max(2, Math.ceil(dist / 0.16));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = a.x + (b.x - a.x) * t;
    const pz = a.z + (b.z - a.z) * t;
    if (isBlockedPoint(px, pz, margin)) return false;
  }
  return true;
}

const NEIGHBORS: ReadonlyArray<readonly [number, number, number]> = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

/**
 * Menghitung jalur bebas rintangan dari posisi awal ke tujuan menggunakan
 * 8-directional A* + anti-corner-cut + line-of-sight path smoothing
 * agar karakter tidak pernah tersangkut di meja, sofa, plang, atau gerobak kopi.
 */
export function computeWalkPath(from: Vec2, to: Vec2): Vec2[] {
  const clampedGoal: Vec2 = {
    x: Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, to.x)),
    z: Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, to.z)),
  };

  // Fast path: straight unobstructed line of sight with safe clearance
  if (
    !isBlockedPoint(clampedGoal.x, clampedGoal.z, PLAN_MARGIN) &&
    hasLineOfSight(from, clampedGoal, PLAN_MARGIN)
  ) {
    return [clampedGoal];
  }

  const startCell = findNearestWalkableCell(toGrid(from).col, toGrid(from).row);
  const goalCell = findNearestWalkableCell(toGrid(clampedGoal).col, toGrid(clampedGoal).row);
  const startIdx = startCell.row * GRID_COLS + startCell.col;
  const goalIdx = goalCell.row * GRID_COLS + goalCell.col;

  const total = GRID_COLS * GRID_ROWS;
  const gScore = new Float32Array(total);
  gScore.fill(Infinity);
  const fScore = new Float32Array(total);
  fScore.fill(Infinity);
  const cameFrom = new Int32Array(total);
  cameFrom.fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);

  const openList: number[] = [startIdx];
  inOpen[startIdx] = 1;
  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(goalCell.col - startCell.col, goalCell.row - startCell.row);

  let found = false;

  while (openList.length > 0) {
    // Pick lowest fScore node from openList
    let bestPos = 0;
    let bestF = fScore[openList[0]];
    for (let i = 1; i < openList.length; i++) {
      const f = fScore[openList[i]];
      if (f < bestF) {
        bestF = f;
        bestPos = i;
      }
    }

    const current = openList[bestPos];
    openList[bestPos] = openList[openList.length - 1];
    openList.pop();
    inOpen[current] = 0;

    if (current === goalIdx) {
      found = true;
      break;
    }

    closed[current] = 1;
    const cCol = current % GRID_COLS;
    const cRow = (current - cCol) / GRID_COLS;

    for (const [dc, dr, cost] of NEIGHBORS) {
      const nCol = cCol + dc;
      const nRow = cRow + dr;
      if (isCellBlocked(nCol, nRow)) continue;
      // Prevent diagonal corner-cutting across obstacle corners
      if (dc !== 0 && dr !== 0) {
        if (isCellBlocked(cCol + dc, cRow) || isCellBlocked(cCol, cRow + dr)) {
          continue;
        }
      }

      const nIdx = nRow * GRID_COLS + nCol;
      if (closed[nIdx]) continue;

      const tentativeG = gScore[current] + cost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.hypot(goalCell.col - nCol, goalCell.row - nRow);
        if (!inOpen[nIdx]) {
          openList.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  if (!found) {
    const safeTarget = fromGrid(goalCell.col, goalCell.row);
    return [safeTarget];
  }

  // Reconstruct raw grid path
  const rawPoints: Vec2[] = [];
  let cur = goalIdx;
  while (cur !== -1) {
    const col = cur % GRID_COLS;
    const row = (cur - col) / GRID_COLS;
    rawPoints.push(fromGrid(col, row));
    if (cur === startIdx) break;
    cur = cameFrom[cur];
  }
  rawPoints.reverse();

  // Replace last point with exact requested goal only if cleanly reachable without scraping obstacles
  const goalGridPos = fromGrid(goalCell.col, goalCell.row);
  const canUseExactGoal =
    !isBlockedPoint(clampedGoal.x, clampedGoal.z, AVATAR_RADIUS + 0.04) &&
    hasLineOfSight(goalGridPos, clampedGoal, AVATAR_RADIUS + 0.04);
  const finalTarget = canUseExactGoal ? clampedGoal : goalGridPos;
  rawPoints[rawPoints.length - 1] = finalTarget;

  // Keep rawPoints[0] as safe grid node if avatar currently stands tight against a wall/furniture
  const startGridPos = fromGrid(startCell.col, startCell.row);
  const anchorPoints: Vec2[] = isBlockedPoint(from.x, from.z, PLAN_MARGIN)
    ? [from, startGridPos, ...rawPoints.slice(1)]
    : [from, ...rawPoints.slice(1)];

  // Line-of-sight string-pulling smoothing so walking paths are crisp & direct
  const smoothed: Vec2[] = [];
  let anchorIdx = 0;
  while (anchorIdx < anchorPoints.length - 1) {
    let furthest = anchorIdx + 1;
    for (let j = anchorPoints.length - 1; j > anchorIdx + 1; j--) {
      const margin = j === anchorPoints.length - 1 && canUseExactGoal ? AVATAR_RADIUS + 0.04 : PLAN_MARGIN;
      if (hasLineOfSight(anchorPoints[anchorIdx], anchorPoints[j], margin)) {
        furthest = j;
        break;
      }
    }
    smoothed.push(anchorPoints[furthest]);
    anchorIdx = furthest;
  }

  return smoothed.length > 0 ? smoothed : [finalTarget];
}

export function detectZoneLocationName(
  x: number,
  z: number,
  lang: 'id' | 'en',
): { badge: string; title: string; isIndoor: boolean } {
  if (z > DOOR_Z) {
    return {
      badge: lang === 'id' ? 'LUAR' : 'OUTDOOR',
      title: lang === 'id' ? 'Halaman Depan' : 'Front Terrace',
      isIndoor: false,
    };
  }
  if (x < -3.2) {
    return {
      badge: 'STUDIO',
      title: lang === 'id' ? 'Zona Proses & Keahlian' : 'Process & Skills Corner',
      isIndoor: true,
    };
  }
  if (x > 3.2 && z > -3.5) {
    return {
      badge: 'STUDIO',
      title: lang === 'id' ? 'Galeri Multimedia (43)' : 'Multimedia Lounge',
      isIndoor: true,
    };
  }
  if (x > 3.2 && z <= -3.5) {
    return {
      badge: 'STUDIO',
      title: lang === 'id' ? 'Sertifikat & Terminal' : 'Certificates & Terminal',
      isIndoor: true,
    };
  }
  return {
    badge: 'STUDIO',
    title: lang === 'id' ? 'Workspace Software (8+)' : 'Software Workspace',
    isIndoor: true,
  };
}
