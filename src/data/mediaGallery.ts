export interface VideoWork {
  id: string;
  title: string;
  subtitle: string;
  orientation: 'landscape' | 'portrait';
  embedUrl: string;
  thumbUrl?: string;
  accentBg?: string;
}

export interface ImageWork {
  id: string;
  title: string;
  subtitle: string;
  subcategory: 'banner' | 'branding' | 'foto';
  thumbUrl: string;
  fullUrl: string;
  lightboxTitle: string;
}

export const VIDEO_WORKS: VideoWork[] = [
  {
    id: 'yt-1',
    title: '🎬 KARYA VIDEOGRAFI UTAMA #1 (YOUTUBE HD)',
    subtitle: 'VIDEOGRAFI • EDITING AUDIO VISUAL',
    orientation: 'landscape',
    embedUrl: 'https://www.youtube.com/embed/xGbmQe617Xw?autoplay=1',
    thumbUrl: 'https://img.youtube.com/vi/xGbmQe617Xw/hqdefault.jpg',
  },
  {
    id: 'yt-2',
    title: '🎬 KARYA VIDEOGRAFI UTAMA #2 (YOUTUBE HD)',
    subtitle: 'VIDEOGRAFI • EDITING AUDIO VISUAL',
    orientation: 'landscape',
    embedUrl: 'https://www.youtube.com/embed/iEj0qhwJE_o?autoplay=1',
    thumbUrl: 'https://img.youtube.com/vi/iEj0qhwJE_o/hqdefault.jpg',
  },
  {
    id: 'short-1',
    title: '📱 SHORT VIDEO #1',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/1_cEn1Bi15IiVYutag5ot6hniX_DqFVKN/preview',
    accentBg: '#FF6B6B',
  },
  {
    id: 'short-2',
    title: '📱 SHORT VIDEO #2',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/1S3RNSAkVxOw3Z1lX2U-E1rjJChUWQHFf/preview',
    accentBg: '#4ECDC4',
  },
  {
    id: 'short-3',
    title: '📱 SHORT VIDEO #3',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/1ku3nDOPixVM75ANnLt4xdlJ9q8BF7g_p/preview',
    accentBg: '#FFE66D',
  },
  {
    id: 'short-4',
    title: '📱 SHORT VIDEO #4',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/1cbl2k5zb30bPL7-oUVjefZItZBOb1DaQ/preview',
    accentBg: '#C4B5FD',
  },
  {
    id: 'short-5',
    title: '📱 SHORT VIDEO #5',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/11J9xzPDkvwIykoB4NiN9AwQvmDMypPTE/preview',
    accentBg: '#FF9F1C',
  },
  {
    id: 'short-6',
    title: '📱 SHORT VIDEO #6',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/1RUN8IE5jYh-b7Lb5q7t-Wnu-N2A_cVDz/preview',
    accentBg: '#6EE7B7',
  },
  {
    id: 'short-7',
    title: '📱 SHORT VIDEO #7',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/1LyJHWgci85rmfNC-H2UCSqpTXfR6K2dc/preview',
    accentBg: '#CBF3F0',
  },
  {
    id: 'short-8',
    title: '📱 SHORT VIDEO #8',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/13xospYaLM_3wBDvojVJstTMcxr2AlJbN/preview',
    accentBg: '#FF6B6B',
  },
  {
    id: 'short-9',
    title: '📱 SHORT VIDEO #9',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/1u0clY7jz8DCgQ13XKD3X-D-jwu20OQM1/preview',
    accentBg: '#FFE66D',
  },
  {
    id: 'short-10',
    title: '📱 SHORT VIDEO #10',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/1Ro3IO-PyvQUco0W9gPZ3N860PA51RJJ9/preview',
    accentBg: '#4ECDC4',
  },
  {
    id: 'short-11',
    title: '📱 SHORT VIDEO #11',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/1DCwwCMq7WaoDFGqg1tBSIyrmILCkaJyV/preview',
    accentBg: '#C4B5FD',
  },
  {
    id: 'short-12',
    title: '📱 SHORT VIDEO #12',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/1VBFu3iuw1PLmVhDvm9IwTmi3sRGhc6UC/preview',
    accentBg: '#FF9F1C',
  },
  {
    id: 'short-13',
    title: '📱 SHORT VIDEO #13',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/1jVP2j8MmnAxaV0Mzr3IM1-rb57K5--qU/preview',
    accentBg: '#6EE7B7',
  },
  {
    id: 'short-14',
    title: '📱 SHORT VIDEO #14',
    subtitle: 'VERTICAL REELS / SHORTS',
    orientation: 'portrait',
    embedUrl: 'https://drive.google.com/file/d/11-PE9M9hL6tSsJ2cPLTC-J5hXtgHwicb/preview',
    accentBg: '#CBF3F0',
  },
];

const cloudImg = (slug: string, w: number) =>
  `https://res.cloudinary.com/s6fg76lj/image/upload/f_auto,q_auto:good,w_${w},c_limit/nullsanz-portfolio/${slug}`;

export const DESIGN_WORKS: ImageWork[] = [
  {
    id: 'banner-seblak',
    title: 'Banner Seblak Prasmanan',
    subtitle: 'DESAIN BANNER KULINER',
    subcategory: 'banner',
    thumbUrl: cloudImg('portfolio/seblak', 600),
    fullUrl: cloudImg('portfolio/seblak', 1400),
    lightboxTitle: 'Desain Banner Seblak Prasmanan',
  },
  {
    id: 'banner-busana',
    title: 'Banner Butik Busana',
    subtitle: 'DESAIN BANNER FASHION',
    subcategory: 'banner',
    thumbUrl: cloudImg('portfolio/busana', 600),
    fullUrl: cloudImg('portfolio/busana', 1400),
    lightboxTitle: 'Desain Banner Butik Busana',
  },
  {
    id: 'banner-seblak-2',
    title: 'Banner Seblak #2',
    subtitle: 'DESAIN BANNER PROMOSI',
    subcategory: 'banner',
    thumbUrl: cloudImg('portfolio/seblak_2', 600),
    fullUrl: cloudImg('portfolio/seblak_2', 1400),
    lightboxTitle: 'Desain Banner Seblak Pedas #2',
  },
  {
    id: 'banner-seblak-3',
    title: 'Banner Seblak #3',
    subtitle: 'DESAIN BANNER PROMOSI',
    subcategory: 'banner',
    thumbUrl: cloudImg('portfolio/seblak_3', 600),
    fullUrl: cloudImg('portfolio/seblak_3', 1400),
    lightboxTitle: 'Desain Banner Seblak Prasmanan #3',
  },
  {
    id: 'banner-ciken',
    title: 'Banner Fried Chicken',
    subtitle: 'DESAIN BANNER KULINER',
    subcategory: 'banner',
    thumbUrl: cloudImg('portfolio/ciken', 600),
    fullUrl: cloudImg('portfolio/ciken', 1400),
    lightboxTitle: 'Desain Banner Fried Chicken',
  },
  {
    id: 'banner-baklor',
    title: 'Banner Kuliner Baklor',
    subtitle: 'DESAIN STREET FOOD',
    subcategory: 'banner',
    thumbUrl: cloudImg('portfolio/baklor', 600),
    fullUrl: cloudImg('portfolio/baklor', 1400),
    lightboxTitle: 'Desain Banner Kuliner Baklor',
  },
  {
    id: 'banner-haji',
    title: 'Banner Tasyakur Haji',
    subtitle: 'DESAIN ACARA RESMI',
    subcategory: 'banner',
    thumbUrl: cloudImg('portfolio/haji', 600),
    fullUrl: cloudImg('portfolio/haji', 1400),
    lightboxTitle: 'Desain Banner Walimatussafar Haji',
  },
  {
    id: 'banner-khitan',
    title: 'Banner Walimatul Khitan',
    subtitle: 'DESAIN ACARA KELUARGA',
    subcategory: 'banner',
    thumbUrl: cloudImg('portfolio/khitan', 600),
    fullUrl: cloudImg('portfolio/khitan', 1400),
    lightboxTitle: 'Desain Banner Walimatul Khitan',
  },
  {
    id: 'poster-adventure',
    title: 'Poster Adventure Visual',
    subtitle: 'POSTER & ARTWORK',
    subcategory: 'banner',
    thumbUrl: 'https://res.cloudinary.com/s6fg76lj/image/upload/w_600,f_auto,q_auto/nullsanz-portfolio/blog/adventure-backpack-climb-868097',
    fullUrl: 'https://res.cloudinary.com/s6fg76lj/image/upload/f_auto,q_auto/nullsanz-portfolio/blog/adventure-backpack-climb-868097',
    lightboxTitle: 'Visual Banner Poster Adventure',
  },
  {
    id: 'branding-kalender',
    title: 'Desain Kalender Dinding',
    subtitle: 'PERCETAKAN & BRANDING',
    subcategory: 'branding',
    thumbUrl: cloudImg('portfolio/kalender', 600),
    fullUrl: cloudImg('portfolio/kalender', 1400),
    lightboxTitle: 'Desain Layout Kalender Dinding',
  },
  {
    id: 'branding-nt1',
    title: 'Name Tag Identitas #1',
    subtitle: 'IDENTITAS & ID CARD',
    subcategory: 'branding',
    thumbUrl: cloudImg('portfolio/nt1', 600),
    fullUrl: cloudImg('portfolio/nt1', 1400),
    lightboxTitle: 'Desain Name Tag Identitas Organisasi #1',
  },
  {
    id: 'branding-nt2',
    title: 'Name Tag Identitas #2',
    subtitle: 'IDENTITAS & ID CARD',
    subcategory: 'branding',
    thumbUrl: cloudImg('portfolio/nt2', 600),
    fullUrl: cloudImg('portfolio/nt2', 1400),
    lightboxTitle: 'Desain Name Tag Identitas #2',
  },
  {
    id: 'branding-nt3',
    title: 'Name Tag Identitas #3',
    subtitle: 'IDENTITAS & ID CARD',
    subcategory: 'branding',
    thumbUrl: cloudImg('portfolio/nt3', 600),
    fullUrl: cloudImg('portfolio/nt3', 1400),
    lightboxTitle: 'Desain Name Tag Identitas #3',
  },
  {
    id: 'branding-nt4',
    title: 'Name Tag Identitas #4',
    subtitle: 'IDENTITAS & ID CARD',
    subcategory: 'branding',
    thumbUrl: cloudImg('portfolio/nt4', 600),
    fullUrl: cloudImg('portfolio/nt4', 1400),
    lightboxTitle: 'Desain Name Tag Identitas #4',
  },
  {
    id: 'branding-nt5',
    title: 'Name Tag Identitas #5 & #6',
    subtitle: 'IDENTITAS & ID CARD',
    subcategory: 'branding',
    thumbUrl: cloudImg('portfolio/nt5', 600),
    fullUrl: cloudImg('portfolio/nt5', 1400),
    lightboxTitle: 'Desain Name Tag Identitas #5 & #6',
  },
];

export const PHOTO_WORKS: ImageWork[] = [
  { id: 'ft1', title: 'Portrait Photography #1', subtitle: 'STUDIO LIGHTING', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft1', 600), fullUrl: cloudImg('portfolio/ft1', 1400), lightboxTitle: 'Fotografi Portrait Studio #1' },
  { id: 'ft2', title: 'Portrait Photography #2', subtitle: 'STUDIO LIGHTING', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft2', 600), fullUrl: cloudImg('portfolio/ft2', 1400), lightboxTitle: 'Fotografi Portrait Studio #2' },
  { id: 'ft3', title: 'Portrait Photography #3', subtitle: 'STUDIO LIGHTING', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft3', 600), fullUrl: cloudImg('portfolio/ft3', 1400), lightboxTitle: 'Fotografi Portrait Studio #3' },
  { id: 'ft4', title: 'Portrait Photography #4', subtitle: 'STUDIO LIGHTING', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft4', 600), fullUrl: cloudImg('portfolio/ft4', 1400), lightboxTitle: 'Fotografi Portrait Studio #4' },
  { id: 'ft5', title: 'Portrait Photography #5', subtitle: 'STUDIO LIGHTING', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft5', 600), fullUrl: cloudImg('portfolio/ft5', 1400), lightboxTitle: 'Fotografi Portrait Studio #5' },
  { id: 'ft6', title: 'Portrait Photography #6', subtitle: 'STUDIO LIGHTING', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft6', 600), fullUrl: cloudImg('portfolio/ft6', 1400), lightboxTitle: 'Fotografi Portrait Studio #6' },
  { id: 'ft7', title: 'Portrait Photography #7', subtitle: 'STUDIO LIGHTING', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft7', 600), fullUrl: cloudImg('portfolio/ft7', 1400), lightboxTitle: 'Fotografi Portrait Studio #7' },
  { id: 'ft8', title: 'Fashion Photography #8', subtitle: 'MODEL & FASHION', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft8', 600), fullUrl: cloudImg('portfolio/ft8', 1400), lightboxTitle: 'Fotografi Model Fashion #8' },
  { id: 'ft9', title: 'Fashion Photography #9', subtitle: 'MODEL & FASHION', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft9', 600), fullUrl: cloudImg('portfolio/ft9', 1400), lightboxTitle: 'Fotografi Model Fashion #9' },
  { id: 'ft10', title: 'Outdoor Portrait #10', subtitle: 'NATURAL LIGHTING', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft10', 600), fullUrl: cloudImg('portfolio/ft10', 1400), lightboxTitle: 'Fotografi Outdoor & Natural #10' },
  { id: 'ft11', title: 'Outdoor Portrait #11', subtitle: 'NATURAL LIGHTING', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft11', 600), fullUrl: cloudImg('portfolio/ft11', 1400), lightboxTitle: 'Fotografi Outdoor & Natural #11' },
  { id: 'ft12', title: 'Portrait Photography #12', subtitle: 'STUDIO LIGHTING', subcategory: 'foto', thumbUrl: cloudImg('portfolio/ft12', 600), fullUrl: cloudImg('portfolio/ft12', 1400), lightboxTitle: 'Fotografi Portrait Studio #12' },
];
