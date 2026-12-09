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
  shirtColor: '#FFE66D',
  pantsColor: '#222733',
  glasses: true,
};

export const LUKMAN_NPC_AVATAR: AvatarAppearance = {
  skin: '#F2BE94',
  hairStyle: 'pendek',
  hairColor: '#1E1B24',
  hijabColor: '#1F9E89',
  shirtStyle: 'hoodie',
  shirtColor: '#FF6B6B',
  pantsColor: '#222733',
  glasses: true,
};

export const BARISTA_NPC_AVATAR: AvatarAppearance = {
  skin: '#FAD4B8',
  hairStyle: 'hijab',
  hairColor: '#1E1B24',
  hijabColor: '#1F9E89',
  shirtStyle: 'polo',
  shirtColor: '#E66B54',
  pantsColor: '#4A3B31',
  glasses: false,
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
    glasses: Math.random() > 0.45,
  };
}

const STORAGE_KEY = 'nullsanz_virtual_avatar_v1';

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
    // Abaikan jika storage diblokir browser private
  }
}
