import { useEffect, useState } from 'react';
import {
  Bot,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Film,
  Lightbulb,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Play,
  Radio,
  Rocket,
  Settings,
  Tv,
  Users,
  Video,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  CERTIFICATES,
  PROCESS_STEPS,
  PROFILE_INFO,
  SKILL_GROUPS,
  SOFTWARE_PROJECTS,
} from '../data/portfolioData';
import type { Lang } from '../data/portfolioData';
import { DESIGN_WORKS, PHOTO_WORKS, VIDEO_WORKS } from '../data/mediaGallery';
import type { ImageWork } from '../data/mediaGallery';

export interface LightboxState {
  items: Array<{ src: string; title: string }>;
  index: number;
}

export function LightboxModal({
  state,
  onClose,
  onNavigate,
}: {
  state: LightboxState;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}) {
  const current = state.items[state.index];
  const hasMany = state.items.length > 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (hasMany && e.key === 'ArrowLeft') {
        onNavigate((state.index - 1 + state.items.length) % state.items.length);
      }
      if (hasMany && e.key === 'ArrowRight') {
        onNavigate((state.index + 1) % state.items.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hasMany, onClose, onNavigate, state.index, state.items.length]);

  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full bg-[#18181b] border-[3px] border-white rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-zinc-900 border-b border-zinc-700 text-white">
          <div className="text-xs sm:text-sm font-bold truncate">
            {current.title}{' '}
            {hasMany && (
              <span className="text-zinc-400 font-mono-tech ml-2">
                ({state.index + 1}/{state.items.length})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-[#FF6B6B] hover:text-black flex items-center justify-center cursor-pointer"
            aria-label="Close lightbox"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative bg-black flex items-center justify-center min-h-[260px] max-h-[75vh]">
          <img
            src={current.src}
            alt={current.title}
            className="max-h-[74vh] w-auto max-w-full object-contain select-none"
          />
          {hasMany && (
            <>
              <button
                type="button"
                onClick={() => onNavigate((state.index - 1 + state.items.length) % state.items.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-[#FFE66D] text-black border-2 border-black flex items-center justify-center cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate((state.index + 1) % state.items.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-[#FFE66D] text-black border-2 border-black flex items-center justify-center cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function AboutSection({ lang }: { lang: Lang }) {
  const isId = lang === 'id';
  const [roleIdx, setRoleIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % PROFILE_INFO.roles.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="space-y-5">
      {/* Hero identity card */}
      <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start bg-[#FFFDF7] border-2 border-black rounded-2xl p-4 nb-shadow-sm">
        <img
          src={PROFILE_INFO.avatarUrl}
          alt={PROFILE_INFO.name}
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-[2.5px] border-black shrink-0 bg-[#FFE66D]"
        />
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#FFE66D] border-2 border-black text-xs font-black">
              {PROFILE_INFO.alias.toUpperCase()}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-zinc-600">
              <MapPin className="w-3.5 h-3.5 text-[#FF6B6B]" />
              {PROFILE_INFO.location}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-zinc-900 mt-1.5">{PROFILE_INFO.name}</h3>
          <div className="mt-1 inline-block px-3 py-1 rounded-lg bg-[#18181b] text-[#4ECDC4] font-mono-tech text-xs font-bold">
            {PROFILE_INFO.roles[roleIdx]}
          </div>
          <p className="mt-2.5 text-xs sm:text-sm text-zinc-700 leading-relaxed font-medium">
            {PROFILE_INFO.bioSummary[lang]}
          </p>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {PROFILE_INFO.metrics.map((m) => (
          <div
            key={m.label.en}
            style={{ backgroundColor: m.bg }}
            className="border-2 border-black rounded-xl p-3 nb-shadow-sm text-center"
          >
            <div className="text-xl sm:text-2xl font-black text-zinc-900">{m.value}</div>
            <div className="text-[11px] font-extrabold text-zinc-900 uppercase tracking-wide">
              {m.label[lang]}
            </div>
          </div>
        ))}
      </div>

      {/* Background Story */}
      <div className="bg-white border-2 border-black rounded-xl p-4 space-y-2">
        <h4 className="font-black text-sm uppercase tracking-wide text-zinc-900">
          {isId ? 'Latar Belakang & Fokus' : 'Background & Focus'}
        </h4>
        {PROFILE_INFO.aboutStory[lang].map((p, i) => (
          <p key={i} className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
            {p}
          </p>
        ))}
      </div>

      {/* 3 Core Specializations */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {PROFILE_INFO.specializations.map((spec) => (
          <div
            key={spec.num}
            className="bg-white border-2 border-black rounded-xl p-3.5 nb-shadow-sm flex flex-col justify-between"
          >
            <div>
              <span className="inline-block px-2 py-0.5 rounded bg-[#4ECDC4] border border-black font-mono-tech text-[11px] font-black">
                {spec.num}
              </span>
              <h5 className="font-black text-sm mt-2 text-zinc-900">{spec.title}</h5>
              <p className="text-xs text-zinc-600 mt-1 leading-relaxed">{spec.desc[lang]}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        <a
          href={PROFILE_INFO.cvUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-black bg-[#FFE66D] hover:bg-[#facc15] font-black text-xs sm:text-sm nb-shadow-sm"
        >
          <FileText className="w-4 h-4" />
          {isId ? 'Unduh CV (PDF)' : 'Download Resume (PDF)'}
        </a>
        {PROFILE_INFO.socials.map((soc) => (
          <a
            key={soc.label}
            href={soc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-black bg-white hover:bg-zinc-100 font-extrabold text-xs nb-shadow-sm"
          >
            <span>{soc.label}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ))}
      </div>
    </div>
  );
}

export function ProcessSection({ lang }: { lang: Lang }) {
  const [activeTab, setActiveTab] = useState(PROCESS_STEPS[0].id);
  const current = PROCESS_STEPS.find((s) => s.id === activeTab) ?? PROCESS_STEPS[0];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {PROCESS_STEPS.map((step) => {
          const isCurrent = step.id === current.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveTab(step.id)}
              style={{ backgroundColor: isCurrent ? step.bg : '#ffffff' }}
              className={`px-3 py-2.5 rounded-xl border-2 border-black text-xs font-black text-left cursor-pointer transition-transform ${
                isCurrent ? 'nb-shadow-sm -translate-y-0.5' : 'hover:bg-zinc-50'
              }`}
            >
              {step.tabLabel}
            </button>
          );
        })}
      </div>

      <div
        style={{ backgroundColor: current.bg }}
        className="border-[2.5px] border-black rounded-2xl p-5 nb-shadow"
      >
        <div className="flex items-center gap-2 text-xs font-mono-tech font-bold uppercase tracking-wider text-zinc-800 mb-1.5">
          <span className="w-7 h-7 rounded-lg border-2 border-black bg-white flex items-center justify-center">
            {current.id === 'Idea' && <Lightbulb className="w-4 h-4" />}
            {current.id === 'Design' && <Palette className="w-4 h-4" />}
            {current.id === 'Code' && <Code2 className="w-4 h-4" />}
            {current.id === 'Ship' && <Rocket className="w-4 h-4" />}
          </span>
          <span>STEP · {current.tabLabel}</span>
        </div>
        <h3 className="text-lg sm:text-xl font-black text-zinc-900">{current.title[lang]}</h3>
        <p className="mt-2.5 text-sm text-zinc-900 leading-relaxed font-semibold">
          {current.description[lang]}
        </p>
      </div>
    </div>
  );
}

export function SkillsSection() {
  const renderSkillIcon = (id: string) => {
    switch (id) {
      case 'frontend':
        return <Code2 className="w-4 h-4" />;
      case 'backend':
        return <Settings className="w-4 h-4" />;
      case 'cloud':
        return <Cloud className="w-4 h-4" />;
      case 'ai':
        return <Bot className="w-4 h-4" />;
      case 'mobile':
        return <Tv className="w-4 h-4" />;
      default:
        return <Palette className="w-4 h-4" />;
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
      {SKILL_GROUPS.map((group) => (
        <div
          key={group.id}
          className="bg-white border-2 border-black rounded-xl p-4 nb-shadow-sm flex flex-col gap-2.5"
        >
          <div className="flex items-center gap-2.5">
            <span
              style={{ backgroundColor: group.iconBg }}
              className="w-9 h-9 rounded-lg border-2 border-black flex items-center justify-center shrink-0"
            >
              {renderSkillIcon(group.id)}
            </span>
            <h4 className="font-black text-sm text-zinc-900 leading-tight">{group.title}</h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {group.items.map((item) => (
              <span
                key={item}
                className="px-2 py-0.5 rounded-md border border-black bg-[#FAF8F2] text-[11px] font-bold text-zinc-800"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

type ProjectFilter = 'all' | 'web' | 'bot' | 'ai' | 'media';

export function ProjectsSection({ lang }: { lang: Lang }) {
  const [filter, setFilter] = useState<ProjectFilter>('all');
  const filtered =
    filter === 'all'
      ? SOFTWARE_PROJECTS
      : SOFTWARE_PROJECTS.filter((p) => p.categories.includes(filter));

  const filters: Array<{ id: ProjectFilter; label: string }> = [
    { id: 'all', label: `ALL (${SOFTWARE_PROJECTS.length})` },
    { id: 'web', label: 'WEB & SAAS' },
    { id: 'bot', label: 'WA BOT' },
    { id: 'ai', label: 'AI SYSTEM' },
    { id: 'media', label: 'VIDEO & MEDIA' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-xl border-2 border-black text-xs font-black cursor-pointer ${
              filter === f.id ? 'bg-[#FFE66D] nb-shadow-sm' : 'bg-white hover:bg-zinc-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((proj) => (
          <div
            key={proj.id}
            className="bg-white border-2 border-black rounded-2xl p-4 nb-shadow-sm flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  style={{ backgroundColor: proj.badgeBg }}
                  className="px-2.5 py-0.5 rounded-md border border-black text-[11px] font-black uppercase"
                >
                  {proj.badge}
                </span>
                <span className="font-mono-tech text-[11px] font-bold text-zinc-500 truncate">
                  {proj.runtimeLabel}
                </span>
              </div>
              <h4 className="font-black text-base text-zinc-900 leading-snug">{proj.title}</h4>
              <p className="mt-1.5 text-xs text-zinc-700 leading-relaxed">
                {proj.description[lang]}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1">
                {proj.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded bg-zinc-100 border border-zinc-300 font-mono-tech text-[10px] font-bold text-zinc-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {proj.communityLinks && proj.communityLinks.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {proj.communityLinks.map((cl, ci) => (
                    <a
                      key={cl.label}
                      href={cl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-black bg-[#E0F2FE] hover:bg-[#bae6fd] text-[10px] font-extrabold"
                    >
                      {ci === 0 ? <Radio className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                      {cl.label}
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2.5 border-t border-zinc-200 flex items-center justify-between gap-2">
              <span className="font-mono-tech text-[11px] font-bold text-zinc-500 truncate">
                {proj.footerDomain}
              </span>
              <a
                href={proj.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundColor: proj.ctaBg }}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-black text-xs font-black nb-shadow-sm hover:brightness-95"
              >
                <span>{proj.ctaLabel[lang]}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type MediaPillar = 'video' | 'design' | 'photo';
type DesignFilter = 'all' | 'banner' | 'branding';

export function MultimediaSection({
  lang,
  onOpenLightbox,
}: {
  lang: Lang;
  onOpenLightbox: (state: LightboxState) => void;
}) {
  const isId = lang === 'id';
  const [pillar, setPillar] = useState<MediaPillar>('video');
  const [designFilter, setDesignFilter] = useState<DesignFilter>('all');
  const [playingId, setPlayingId] = useState<string | null>(null);

  const visibleDesign =
    designFilter === 'all'
      ? DESIGN_WORKS
      : DESIGN_WORKS.filter((d) => d.subcategory === designFilter);

  const openImageList = (items: ImageWork[], startIndex: number) => {
    onOpenLightbox({
      items: items.map((x) => ({ src: x.fullUrl, title: x.lightboxTitle })),
      index: startIndex,
    });
  };

  return (
    <div className="space-y-4">
      {/* 3 Pillars */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setPillar('video')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-black text-xs font-black cursor-pointer ${
            pillar === 'video' ? 'bg-[#FF6B6B] text-white nb-shadow-sm' : 'bg-white'
          }`}
        >
          <Video className="w-4 h-4" />
          {isId ? 'Videografi' : 'Videography'} ({VIDEO_WORKS.length})
        </button>
        <button
          type="button"
          onClick={() => setPillar('design')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-black text-xs font-black cursor-pointer ${
            pillar === 'design' ? 'bg-[#FFE66D] nb-shadow-sm' : 'bg-white'
          }`}
        >
          <Palette className="w-4 h-4" />
          {isId ? 'Desain Grafis' : 'Graphic Design'} ({DESIGN_WORKS.length})
        </button>
        <button
          type="button"
          onClick={() => setPillar('photo')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-black text-xs font-black cursor-pointer ${
            pillar === 'photo' ? 'bg-[#4ECDC4] nb-shadow-sm' : 'bg-white'
          }`}
        >
          <Camera className="w-4 h-4" />
          {isId ? 'Fotografi' : 'Photography'} ({PHOTO_WORKS.length})
        </button>
      </div>

      {/* VIDEO PILLAR (Lazy iframe facade + Rich Filmstrip Poster for Vertical Reels) */}
      {pillar === 'video' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {VIDEO_WORKS.map((v, vIdx) => {
            const isPlaying = playingId === v.id;
            const isPortrait = v.orientation === 'portrait';
            const reelNum = String(vIdx - 1).padStart(2, '0');
            return (
              <div
                key={v.id}
                className="bg-white border-2 border-black rounded-2xl overflow-hidden nb-shadow-sm flex flex-col"
              >
                <div
                  style={{ backgroundColor: v.accentBg ?? '#18181b' }}
                  className={`relative w-full ${
                    isPortrait ? 'aspect-[9/13] max-h-72' : 'aspect-video'
                  } bg-zinc-900 flex items-center justify-center overflow-hidden`}
                >
                  {isPlaying ? (
                    <iframe
                      src={v.embedUrl}
                      title={v.title}
                      className="w-full h-full border-0"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlayingId(v.id)}
                      className="w-full h-full relative flex flex-col items-center justify-center gap-2 p-3 text-center cursor-pointer group"
                    >
                      {v.thumbUrl ? (
                        <img
                          src={v.thumbUrl}
                          alt={v.title}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                        />
                      ) : (
                        <>
                          {/* Styled Filmstrip Poster Background */}
                          <div
                            className="absolute inset-0 opacity-20"
                            style={{
                              backgroundImage:
                                'radial-gradient(circle at 2px 2px, #000000 1.5px, transparent 0)',
                              backgroundSize: '16px 16px',
                            }}
                          />
                          <div className="absolute top-0 inset-x-0 h-5 bg-zinc-900/90 flex items-center justify-around px-2">
                            {Array.from({ length: 8 }).map((_, i) => (
                              <span key={i} className="w-2.5 h-2 rounded-xs bg-[#FFFDF7]/85" />
                            ))}
                          </div>
                          <div className="absolute bottom-0 inset-x-0 h-5 bg-zinc-900/90 flex items-center justify-around px-2">
                            {Array.from({ length: 8 }).map((_, i) => (
                              <span key={i} className="w-2.5 h-2 rounded-xs bg-[#FFFDF7]/85" />
                            ))}
                          </div>
                          <span className="absolute top-7 left-3 px-2 py-0.5 rounded bg-black text-white font-mono-tech text-[10px] font-bold inline-flex items-center gap-1">
                            <Film className="w-3 h-3" />
                            9:16 REEL
                          </span>
                          <span className="absolute right-3 bottom-6 font-black text-5xl text-black/15 select-none leading-none font-mono-tech">
                            #{reelNum}
                          </span>
                        </>
                      )}
                      <span className="relative z-10 w-12 h-12 rounded-full bg-[#FFE66D] border-2 border-black flex items-center justify-center nb-shadow-sm group-hover:scale-105 transition-transform">
                        <Play className="w-5 h-5 fill-black text-black ml-0.5" />
                      </span>
                      <span className="relative z-10 px-3 py-0.5 rounded-full bg-black/90 text-white text-[11px] font-bold">
                        {isId ? 'Putar Video' : 'Play Video'}
                      </span>
                    </button>
                  )}
                </div>
                <div className="p-3 bg-white border-t-2 border-black">
                  <div className="font-black text-xs text-zinc-900 truncate">{v.title}</div>
                  <div className="text-[10px] font-bold text-zinc-500 mt-0.5">{v.subtitle}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DESIGN PILLAR */}
      {pillar === 'design' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `ALL (${DESIGN_WORKS.length})` },
                { id: 'banner', label: 'BANNER (9)' },
                { id: 'branding', label: 'BRANDING & PRINT (6)' },
              ] as const
            ).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setDesignFilter(sub.id)}
                className={`px-2.5 py-1 rounded-lg border-2 border-black text-[11px] font-black cursor-pointer ${
                  designFilter === sub.id ? 'bg-black text-white' : 'bg-white'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {visibleDesign.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openImageList(visibleDesign, idx)}
                className="group text-left bg-white border-2 border-black rounded-xl overflow-hidden nb-shadow-sm cursor-pointer"
              >
                <div className="relative aspect-[4/3] bg-zinc-100 overflow-hidden">
                  <img
                    src={item.thumbUrl}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-white/90 border border-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="p-2.5 border-t-2 border-black">
                  <div className="font-black text-xs truncate">{item.title}</div>
                  <div className="text-[10px] font-bold text-zinc-500 truncate">{item.subtitle}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* PHOTO PILLAR */}
      {pillar === 'photo' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {PHOTO_WORKS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openImageList(PHOTO_WORKS, idx)}
              className="group text-left bg-white border-2 border-black rounded-xl overflow-hidden nb-shadow-sm cursor-pointer"
            >
              <div className="relative aspect-square bg-zinc-100 overflow-hidden">
                <img
                  src={item.thumbUrl}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <span className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-white/90 border border-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="p-2 border-t-2 border-black">
                <div className="font-black text-xs truncate">{item.title}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function CertificatesSection({
  lang,
  onOpenLightbox,
}: {
  lang: Lang;
  onOpenLightbox: (state: LightboxState) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {CERTIFICATES.map((cert, idx) => (
        <div
          key={cert.id}
          className="bg-white border-2 border-black rounded-2xl overflow-hidden nb-shadow-sm flex flex-col justify-between"
        >
          <button
            type="button"
            onClick={() =>
              onOpenLightbox({
                items: CERTIFICATES.map((c) => ({ src: c.imageUrl, title: c.lightboxTitle })),
                index: idx,
              })
            }
            className="group relative aspect-[16/10] bg-zinc-100 border-b-2 border-black overflow-hidden cursor-pointer"
          >
            <img
              src={cert.imageUrl}
              alt={cert.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/85 text-white text-[11px] font-bold">
              <ZoomIn className="w-3.5 h-3.5" />
              Preview
            </span>
          </button>
          <div className="p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span
                style={{ backgroundColor: cert.badgeBg }}
                className="px-2 py-0.5 rounded border border-black text-[10px] font-black"
              >
                {cert.badge}
              </span>
              <span className="font-mono-tech text-[10px] font-bold text-zinc-500">
                {cert.period}
              </span>
            </div>
            <h4 className="font-black text-sm text-zinc-900">{cert.title}</h4>
            <p className="text-xs text-zinc-600 leading-relaxed">{cert.description[lang]}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ContactSection({ lang }: { lang: Lang }) {
  const isId = lang === 'id';
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(PROFILE_INFO.email).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      },
      () => undefined,
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#FFE66D] border-2 border-black rounded-2xl p-5 nb-shadow-sm">
        <h3 className="text-lg sm:text-xl font-black text-zinc-900">
          {isId ? 'Siap kolaborasi atau konsultasi sistem?' : 'Ready to collaborate or build together?'}
        </h3>
        <p className="mt-1.5 text-xs sm:text-sm font-semibold text-zinc-800 leading-relaxed">
          {isId
            ? 'Tersedia untuk proyek Fullstack Web, Otomasi Bot WhatsApp Baileys, Integrasi AI Gemini, Pengolahan Video FFmpeg, & DevOps VPS.'
            : 'Available for Fullstack Web apps, WhatsApp Baileys automation, Gemini AI systems, FFmpeg media workflows, and Linux VPS operations.'}
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href={`https://wa.me/${PROFILE_INFO.whatsapp}?text=${encodeURIComponent(
              isId ? 'Halo Lukman! Saya ingin berdiskusi tentang proyek.' : 'Hi Lukman! Let us discuss a project.',
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-black bg-[#25D366] hover:bg-[#1fb959] font-black text-xs sm:text-sm nb-shadow-sm"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            WhatsApp ({PROFILE_INFO.whatsappDisplay})
          </a>
          <a
            href={`mailto:${PROFILE_INFO.email}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-zinc-100 font-black text-xs sm:text-sm nb-shadow-sm"
          >
            <Mail className="w-4 h-4" />
            {PROFILE_INFO.email}
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border-2 border-black bg-[#4ECDC4] hover:bg-[#3cbdb4] font-black text-xs sm:text-sm nb-shadow-sm cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? (isId ? 'Disalin!' : 'Copied!') : isId ? 'Salin Email' : 'Copy Email'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {PROFILE_INFO.socials.map((soc) => (
          <a
            key={soc.label}
            href={soc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-zinc-100 font-black text-xs nb-shadow-sm"
          >
            <span>{soc.label}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ))}
      </div>
    </div>
  );
}
