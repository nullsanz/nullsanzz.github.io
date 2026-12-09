export type TimePhase = 'fajar' | 'pagi' | 'siang' | 'sore' | 'senja' | 'malam';
export type TimeMode = 'auto' | TimePhase;

export interface SolarState {
  phase: TimePhase;
  isAuto: boolean;
  hourFloat: number;
  label: { id: string; en: string };
  lampsOn: boolean;
  isNight: boolean;
  showStars: boolean;
  showMoon: boolean;
  showSun: boolean;
  /** Directional light & celestial body world direction (East = +X, West = -X) */
  sunPosition: [number, number, number];
  /** Sky disc position scaled out to sky dome radius */
  celestialPos: [number, number, number];
  skyTop: string;
  skyHorizon: string;
  skyBottom: string;
  fogColor: string;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  envIntensity: number;
  ambientTint: {
    lawn: string;
    road: string;
    paver: string;
    parquet: string;
    wall: string;
    roof: string;
    wood: string;
  };
}

export const TIME_CYCLE_ORDER: readonly TimeMode[] = [
  'auto',
  'fajar',
  'pagi',
  'siang',
  'sore',
  'senja',
  'malam',
];

const PHASE_CANONICAL_HOUR: Record<TimePhase, number> = {
  fajar: 5.55,
  pagi: 8.5,
  siang: 12.5,
  sore: 16.1,
  senja: 17.8,
  malam: 21.0,
};

export function detectPhaseFromHour(hourFloat: number): TimePhase {
  const h = ((hourFloat % 24) + 24) % 24;
  if (h >= 4.5 && h < 6.5) return 'fajar';
  if (h >= 6.5 && h < 10.5) return 'pagi';
  if (h >= 10.5 && h < 15.0) return 'siang';
  if (h >= 15.0 && h < 17.25) return 'sore';
  if (h >= 17.25 && h < 18.5) return 'senja';
  return 'malam';
}

export function computeSolarState(now: Date, mode: TimeMode): SolarState {
  const actualHour = now.getHours() + now.getMinutes() / 60;
  const hourFloat = mode === 'auto' ? actualHour : PHASE_CANONICAL_HOUR[mode];
  const phase: TimePhase = mode === 'auto' ? detectPhaseFromHour(actualHour) : mode;

  // Compute physical sun arc: rises East (+X) around 05:15, overhead at 11:45, sets West (-X) around 18:15
  const isDaylightArc = hourFloat >= 4.75 && hourFloat <= 18.5;
  let sunPosition: [number, number, number];
  let celestialPos: [number, number, number];

  if (isDaylightArc) {
    const progress = Math.max(0.02, Math.min(0.98, (hourFloat - 5.0) / 13.5));
    const angle = progress * Math.PI; // 0 = East (+X), PI/2 = Zenith, PI = West (-X)
    const eastWest = Math.cos(angle);
    const elevation = Math.sin(angle);

    sunPosition = [
      Number((eastWest * 26).toFixed(2)),
      Number((6.2 + elevation * 20.5).toFixed(2)),
      Number((10.5 + (1 - elevation) * 6.5).toFixed(2)),
    ];
    celestialPos = [eastWest * 78, 8 + elevation * 56, -42];
  } else {
    // Moon arc gently moving across the night sky
    const nightHour = hourFloat >= 18.5 ? hourFloat - 18.5 : hourFloat + 5.5;
    const moonProgress = Math.max(0.08, Math.min(0.92, nightHour / 10.25));
    const angle = moonProgress * Math.PI;
    const eastWest = Math.cos(angle);
    const elevation = Math.sin(angle);
    sunPosition = [
      Number((eastWest * 18).toFixed(2)),
      Number((12 + elevation * 10).toFixed(2)),
      11,
    ];
    celestialPos = [eastWest * 72, 16 + elevation * 44, -46];
  }

  switch (phase) {
    case 'fajar':
      return {
        phase,
        isAuto: mode === 'auto',
        hourFloat,
        label: { id: 'Fajar', en: 'Dawn' },
        lampsOn: true,
        isNight: false,
        showStars: true,
        showMoon: false,
        showSun: true,
        sunPosition,
        celestialPos,
        skyTop: '#312e81',
        skyHorizon: '#fda4af',
        skyBottom: '#6b7280',
        fogColor: '#f5b8be',
        sunColor: '#fdba74',
        sunIntensity: 1.05,
        hemiSky: '#fbcfe8',
        hemiGround: '#5d7c66',
        hemiIntensity: 0.78,
        envIntensity: 0.24,
        ambientTint: {
          lawn: '#b8c4a8',
          road: '#a7a3b4',
          paver: '#f2dad8',
          parquet: '#e6cfc8',
          wall: '#f0d8d8',
          roof: '#d9b5b2',
          wood: '#e2c2b6',
        },
      };
    case 'pagi':
      return {
        phase,
        isAuto: mode === 'auto',
        hourFloat,
        label: { id: 'Pagi', en: 'Morning' },
        lampsOn: false,
        isNight: false,
        showStars: false,
        showMoon: false,
        showSun: true,
        sunPosition,
        celestialPos,
        skyTop: '#56a8e8',
        skyHorizon: '#dff4ff',
        skyBottom: '#b4dda6',
        fogColor: '#dbf1fc',
        sunColor: '#fff7d6',
        sunIntensity: 1.48,
        hemiSky: '#e0f2fe',
        hemiGround: '#8cd175',
        hemiIntensity: 0.96,
        envIntensity: 0.34,
        ambientTint: {
          lawn: '#ffffff',
          road: '#ffffff',
          paver: '#fffef8',
          parquet: '#fffef8',
          wall: '#ffffff',
          roof: '#ffffff',
          wood: '#ffffff',
        },
      };
    case 'siang':
      return {
        phase,
        isAuto: mode === 'auto',
        hourFloat,
        label: { id: 'Siang', en: 'Midday' },
        lampsOn: false,
        isNight: false,
        showStars: false,
        showMoon: false,
        showSun: true,
        sunPosition,
        celestialPos,
        skyTop: '#3b9be0',
        skyHorizon: '#cde9f8',
        skyBottom: '#a6d294',
        fogColor: '#d0eaf8',
        sunColor: '#fffbeb',
        sunIntensity: 1.62,
        hemiSky: '#e0f2fe',
        hemiGround: '#86c96c',
        hemiIntensity: 1.0,
        envIntensity: 0.36,
        ambientTint: {
          lawn: '#ffffff',
          road: '#ffffff',
          paver: '#ffffff',
          parquet: '#ffffff',
          wall: '#ffffff',
          roof: '#ffffff',
          wood: '#ffffff',
        },
      };
    case 'sore':
      return {
        phase,
        isAuto: mode === 'auto',
        hourFloat,
        label: { id: 'Sore', en: 'Afternoon' },
        lampsOn: false,
        isNight: false,
        showStars: false,
        showMoon: false,
        showSun: true,
        sunPosition,
        celestialPos,
        skyTop: '#4c86c4',
        skyHorizon: '#fed7aa',
        skyBottom: '#9fb882',
        fogColor: '#f7d8b5',
        sunColor: '#fcd34d',
        sunIntensity: 1.42,
        hemiSky: '#fde68a',
        hemiGround: '#7ca864',
        hemiIntensity: 0.92,
        envIntensity: 0.32,
        ambientTint: {
          lawn: '#f5ecc8',
          road: '#dfd5c6',
          paver: '#fff1db',
          parquet: '#ffeed4',
          wall: '#fff3e0',
          roof: '#f5d9bf',
          wood: '#f7dec3',
        },
      };
    case 'senja':
      return {
        phase,
        isAuto: mode === 'auto',
        hourFloat,
        label: { id: 'Senja', en: 'Sunset' },
        lampsOn: true,
        isNight: false,
        showStars: true,
        showMoon: false,
        showSun: true,
        sunPosition,
        celestialPos,
        skyTop: '#3b1d5e',
        skyHorizon: '#fb7185',
        skyBottom: '#4b3b52',
        fogColor: '#e9968a',
        sunColor: '#fb923c',
        sunIntensity: 1.12,
        hemiSky: '#fdba74',
        hemiGround: '#594e5a',
        hemiIntensity: 0.74,
        envIntensity: 0.22,
        ambientTint: {
          lawn: '#998972',
          road: '#8a7b8c',
          paver: '#e0b8ab',
          parquet: '#d9b5a2',
          wall: '#dfb8b0',
          roof: '#c98f82',
          wood: '#cfa492',
        },
      };
    case 'malam':
    default:
      return {
        phase: 'malam',
        isAuto: mode === 'auto',
        hourFloat,
        label: { id: 'Malam', en: 'Night' },
        lampsOn: true,
        isNight: true,
        showStars: true,
        showMoon: true,
        showSun: false,
        sunPosition,
        celestialPos,
        skyTop: '#070c1c',
        skyHorizon: '#182442',
        skyBottom: '#101828',
        fogColor: '#16213c',
        sunColor: '#93c5fd',
        sunIntensity: 0.72,
        hemiSky: '#64748b',
        hemiGround: '#243044',
        hemiIntensity: 0.78,
        envIntensity: 0.16,
        ambientTint: {
          lawn: '#415d46',
          road: '#5c6b80',
          paver: '#7d808a',
          parquet: '#887b6b',
          wall: '#64748b',
          roof: '#7c655c',
          wood: '#8b7766',
        },
      };
  }
}
