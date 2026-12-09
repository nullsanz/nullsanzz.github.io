export type HairStyle = 'pendek' | 'jabrik' | 'panjang' | 'hijab';
export type ShirtStyle = 'hoodie' | 'polo';

export interface AvatarAppearance {
  skin: string;
  hairStyle: HairStyle;
  hairColor: string;
  hijabColor: string;
  shirtStyle: ShirtStyle;
  shirtColor: string;
  pantsColor: string;
  glasses: boolean;
  headset: boolean;
}

export const SKIN_COLORS = ['#FAD4B8', '#F2BE94', '#D99B66', '#B57845', '#7D4E2D'];
export const HAIR_COLORS = ['#1E1B24', '#4A3123', '#7A4928', '#C68B59'];
export const HIJAB_COLORS = ['#E86F8A', '#1F9E89', '#3B82C4', '#8B68BD', '#EAB344', '#63483A'];
export const SHIRT_COLORS = ['#1F9E89', '#E66B54', '#EAB344', '#3B82C4', '#8B68BD', '#E86F8A', '#34A86B', '#F3EEE4'];
export const PANTS_COLORS = ['#222733', '#2E3A4D', '#4A3B31', '#546E8C'];

export const DEFAULT_AVATAR: AvatarAppearance = {
  skin: '#F2BE94',
  hairStyle: 'jabrik',
  hairColor: '#1E1B24',
  hijabColor: '#E86F8A',
  shirtStyle: 'hoodie',
  shirtColor: '#1F9E89',
  pantsColor: '#222733',
  glasses: true,
  headset: false,
};

export interface AvatarPreset {
  id: string;
  label: { id: string; en: string };
  appearance: AvatarAppearance;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: 'dev',
    label: { id: 'Developer', en: 'Developer' },
    appearance: {
      skin: '#F2BE94',
      hairStyle: 'jabrik',
      hairColor: '#1E1B24',
      hijabColor: '#1F9E89',
      shirtStyle: 'hoodie',
      shirtColor: '#3B82C4',
      pantsColor: '#222733',
      glasses: true,
      headset: true,
    },
  },
  {
    id: 'hijab',
    label: { id: 'Kreator Hijab', en: 'Hijab Creator' },
    appearance: {
      skin: '#FAD4B8',
      hairStyle: 'hijab',
      hairColor: '#1E1B24',
      hijabColor: '#E86F8A',
      shirtStyle: 'hoodie',
      shirtColor: '#F3EEE4',
      pantsColor: '#4A3B31',
      glasses: false,
      headset: false,
    },
  },
  {
    id: 'casual',
    label: { id: 'Tamu Kasual', en: 'Casual Guest' },
    appearance: {
      skin: '#D99B66',
      hairStyle: 'pendek',
      hairColor: '#4A3123',
      hijabColor: '#EAB344',
      shirtStyle: 'polo',
      shirtColor: '#EAB344',
      pantsColor: '#2E3A4D',
      glasses: false,
      headset: false,
    },
  },
];

export const LUKMAN_NPC_AVATAR: AvatarAppearance = {
  skin: '#F2BE94',
  hairStyle: 'pendek',
  hairColor: '#1E1B24',
  hijabColor: '#1F9E89',
  shirtStyle: 'hoodie',
  shirtColor: '#E66B54',
  pantsColor: '#222733',
  glasses: true,
  headset: true,
};

export const BARISTA_NPC_AVATAR: AvatarAppearance = {
  skin: '#FAD4B8',
  hairStyle: 'hijab',
  hairColor: '#1E1B24',
  hijabColor: '#1F9E89',
  shirtStyle: 'polo',
  shirtColor: '#EAB344',
  pantsColor: '#4A3B31',
  glasses: false,
  headset: false,
};

export function randomizeAvatar(): AvatarAppearance {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const hairStyles: HairStyle[] = ['pendek', 'jabrik', 'panjang', 'hijab'];
  const shirtStyles: ShirtStyle[] = ['hoodie', 'polo'];
  return {
    skin: pick(SKIN_COLORS),
    hairStyle: pick(hairStyles),
    hairColor: pick(HAIR_COLORS),
    hijabColor: pick(HIJAB_COLORS),
    shirtStyle: pick(shirtStyles),
    shirtColor: pick(SHIRT_COLORS),
    pantsColor: pick(PANTS_COLORS),
    glasses: Math.random() > 0.5,
    headset: Math.random() > 0.65,
  };
}

const STORAGE_KEY = 'nullsanz_virtual_avatar_v2';

export function loadSavedAvatar(): AvatarAppearance {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_AVATAR;
    const parsed = JSON.parse(raw) as Partial<AvatarAppearance>;
    return { ...DEFAULT_AVATAR, ...parsed };
  } catch {
    return DEFAULT_AVATAR;
  }
}

export function saveAvatar(avatar: AvatarAppearance): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(avatar));
  } catch {
    // Ignore when private mode blocks localStorage
  }
}
