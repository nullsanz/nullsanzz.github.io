import type { ZoneId } from '../data/portfolioData';

export interface Vec2 {
  x: number;
  z: number;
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

export const WORLD_BOUNDS: RectCollider = {
  minX: -10.8,
  maxX: 10.8,
  minZ: -7.9,
  maxZ: 8.6,
};

// Kotak kolisi furnitur, mobil, & dinding agar karakter tidak menembus objek
export const OBSTACLE_RECTS: RectCollider[] = [
  // Dinding kaca pemisah luar <-> dalam kiri & kanan pintu utama
  { minX: -11.5, maxX: -1.55, minZ: 1.85, maxZ: 2.65 },
  { minX: 1.55, maxX: 11.5, minZ: 1.85, maxZ: 2.65 },
  // 2 Mobil parkir depan mengapit zebra cross pintu masuk
  { minX: -5.7, maxX: -2.6, minZ: 6.55, maxZ: 8.8 },
  { minX: 3.0, maxX: 6.1, minZ: 6.55, maxZ: 8.8 },
  // Gerobak kopi depan
  { minX: -6.35, maxX: -3.45, minZ: 3.45, maxZ: 5.2 },
  // Tiang plang depan
  { minX: -2.4, maxX: -1.3, minZ: 3.35, maxZ: 4.15 },
  // Meja meeting & whiteboard kiri
  { minX: -9.3, maxX: -4.9, minZ: -5.4, maxZ: -2.7 },
  // Rak buku & mini server kiri
  { minX: -9.4, maxX: -7.1, minZ: -1.7, maxZ: 0.9 },
  // Klaster meja workstation software tengah
  { minX: -2.55, maxX: 2.55, minZ: -5.1, maxZ: -2.55 },
  // Sofa + TV lounge multimedia kanan depan
  { minX: 5.1, maxX: 9.5, minZ: -2.8, maxZ: 1.1 },
  // Meja terminal & dinding sertifikat kanan belakang
  { minX: 7.4, maxX: 9.8, minZ: -7.0, maxZ: -4.1 },
];

export const ZONE_WAYPOINTS: Record<ZoneId, ZoneWaypoint> = {
  about: {
    id: 'about',
    area: 'outdoor',
    standAt: { x: -1.45, z: 4.75 },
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
    standAt: { x: 0, z: -1.65 },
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
    standAt: { x: 6.5, z: -5.0 },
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

export function clampAvatarPosition(x: number, z: number, prevX = x, prevZ = z): Vec2 {
  let nx = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, x));
  let nz = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, z));

  const radius = 0.38;
  for (const r of OBSTACLE_RECTS) {
    if (
      nx > r.minX - radius &&
      nx < r.maxX + radius &&
      nz > r.minZ - radius &&
      nz < r.maxZ + radius
    ) {
      // Coba geser hanya di sumbu X dulu, lalu Z, agar gerakan menyusur dinding tetap mulus
      const canSlideX =
        !(
          nx > r.minX - radius &&
          nx < r.maxX + radius &&
          prevZ > r.minZ - radius &&
          prevZ < r.maxZ + radius
        );
      if (canSlideX) {
        nz = prevZ;
        continue;
      }
      const canSlideZ =
        !(
          prevX > r.minX - radius &&
          prevX < r.maxX + radius &&
          nz > r.minZ - radius &&
          nz < r.maxZ + radius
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

/**
 * Menghitung daftar titik jalan antara posisi awal & tujuan,
 * otomatis melewati pintu kaca depan jika menyeberang antara luar dan dalam ruangan.
 */
export function computeWalkPath(from: Vec2, to: Vec2): Vec2[] {
  const safeTarget = clampAvatarPosition(to.x, to.z, from.x, from.z);
  const fromOutdoor = from.z > DOOR_Z;
  const toOutdoor = safeTarget.z > DOOR_Z;

  if (fromOutdoor === toOutdoor) {
    return [safeTarget];
  }

  const doorApproachOut: Vec2 = { x: 0, z: DOOR_Z + 0.95 };
  const doorApproachIn: Vec2 = { x: 0, z: DOOR_Z - 0.95 };
  if (fromOutdoor && !toOutdoor) {
    return [doorApproachOut, doorApproachIn, safeTarget];
  }
  return [doorApproachIn, doorApproachOut, safeTarget];
}

export function detectZoneLocationName(
  x: number,
  z: number,
  lang: 'id' | 'en'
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
      badge: lang === 'id' ? 'STUDIO' : 'STUDIO',
      title: lang === 'id' ? 'Zona Proses & Keahlian' : 'Process & Skills Corner',
      isIndoor: true,
    };
  }
  if (x > 3.2 && z > -3.5) {
    return {
      badge: lang === 'id' ? 'STUDIO' : 'STUDIO',
      title: lang === 'id' ? 'Galeri Multimedia (43)' : 'Multimedia Lounge',
      isIndoor: true,
    };
  }
  if (x > 3.2 && z <= -3.5) {
    return {
      badge: lang === 'id' ? 'STUDIO' : 'STUDIO',
      title: lang === 'id' ? 'Sertifikat & Terminal' : 'Certificates & Terminal',
      isIndoor: true,
    };
  }
  return {
    badge: lang === 'id' ? 'STUDIO' : 'STUDIO',
    title: lang === 'id' ? 'Workspace Software (8+)' : 'Software Workspace',
    isIndoor: true,
  };
}
