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
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/88 backdrop-blur-xl p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full bg-slate-950/95 ring-1 ring-white/15 rounded-3xl overflow-hidden shadow-2xl animate-soft-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3 bg-slate-900/80 border-b border-white/10 text-white">
          <div className="text-xs sm:text-sm font-bold truncate">
            {current.title}{' '}
            {hasMany && (
              <span className="text-slate-400 font-mono-tech ml-2">
                ({state.index + 1}/{state.items.length})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-500 text-white flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close lightbox"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative bg-black/95 flex items-center justify-center min-h-[260px] max-h-[75vh]">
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
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/18 hover:bg-white/30 backdrop-blur-md text-white ring-1 ring-white/25 flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate((state.index + 1) % state.items.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/18 hover:bg-white/30 backdrop-blur-md text-white ring-1 ring-white/25 flex items-center justify-center cursor-pointer transition-colors"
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
      {/* Hero Identity Bento Card */}
      <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start glass-card rounded-2xl p-5">
        <img
          src={PROFILE_INFO.avatarUrl}
          alt={PROFILE_INFO.name}
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover ring-4 ring-white shadow-md shrink-0 bg-amber-50"
        />
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 ring-1 ring-teal-500/25 text-[11px] font-extrabold tracking-wide">
              {PROFILE_INFO.alias.toUpperCase()}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              {PROFILE_INFO.location}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
            {PROFILE_INFO.name}
          </h3>
          <div className="mt-1.5 inline-flex items-center px-3 py-1 rounded-full bg-slate-900 text-teal-300 font-mono-tech text-[11px] font-semibold">
            {PROFILE_INFO.roles[roleIdx]}
          </div>
          <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            {PROFILE_INFO.bioSummary[lang]}
          </p>
        </div>
      </div>

      {/* Soft Tinted Bento Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {PROFILE_INFO.metrics.map((m) => (
          <div
            key={m.label.en}
            style={{
              background: `linear-gradient(145deg, ${m.bg}28 0%, rgba(255,255,255,0.95) 85%)`,
            }}
            className="glass-card rounded-2xl p-3.5 text-center"
          >
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {m.value}
            </div>
            <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wide mt-0.5">
              {m.label[lang]}
            </div>
          </div>
        ))}
      </div>

      {/* Background Story */}
      <div className="glass-card rounded-2xl p-5 space-y-2.5">
        <h4 className="font-extrabold text-xs uppercase tracking-widest text-teal-700">
          {isId ? 'Latar Belakang & Fokus' : 'Background & Focus'}
        </h4>
        {PROFILE_INFO.aboutStory[lang].map((p, i) => (
          <p key={i} className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {p}
          </p>
        ))}
      </div>

      {/* 3 Core Specializations */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {PROFILE_INFO.specializations.map((spec) => (
          <div
            key={spec.num}
            className="glass-card glass-card-hover rounded-2xl p-4 flex flex-col justify-between"
          >
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 font-mono-tech text-[11px] font-bold">
                {spec.num}
              </span>
              <h5 className="font-extrabold text-sm mt-2.5 text-slate-900">{spec.title}</h5>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{spec.desc[lang]}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <a
          href={PROFILE_INFO.cvUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <FileText className="w-4 h-4 text-teal-300" />
          {isId ? 'Unduh CV (PDF)' : 'Download Resume (PDF)'}
        </a>
        {PROFILE_INFO.socials.map((soc) => (
          <a
            key={soc.label}
            href={soc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card glass-card-hover inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-slate-700 hover:text-slate-900 font-bold text-xs"
          >
            <span>{soc.label}</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-slate-200/60">
        {PROCESS_STEPS.map((step) => {
          const isCurrent = step.id === current.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveTab(step.id)}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold text-left cursor-pointer transition-all ${
                isCurrent
                  ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/5'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              {step.tabLabel}
            </button>
          );
        })}
      </div>

      <div
        style={{
          background: `linear-gradient(135deg, ${current.bg}26 0%, rgba(255,255,255,0.96) 75%)`,
        }}
        className="glass-card rounded-2xl p-6"
      >
        <div className="flex items-center gap-2.5 text-xs font-mono-tech font-bold uppercase tracking-widest text-slate-500 mb-2">
          <span
            style={{ backgroundColor: `${current.bg}40` }}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-900"
          >
            {current.id === 'Idea' && <Lightbulb className="w-4 h-4" />}
            {current.id === 'Design' && <Palette className="w-4 h-4" />}
            {current.id === 'Code' && <Code2 className="w-4 h-4" />}
            {current.id === 'Ship' && <Rocket className="w-4 h-4" />}
          </span>
          <span>STEP · {current.tabLabel}</span>
        </div>
        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
          {current.title[lang]}
        </h3>
        <p className="mt-2.5 text-sm text-slate-600 leading-relaxed font-medium">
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
          className="glass-card glass-card-hover rounded-2xl p-4 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2.5">
            <span
              style={{ backgroundColor: `${group.iconBg}38` }}
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-slate-900"
            >
              {renderSkillIcon(group.id)}
            </span>
            <h4 className="font-extrabold text-sm text-slate-900 leading-tight">{group.title}</h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {group.items.map((item) => (
              <span
                key={item}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-teal-50 text-[11px] font-semibold text-slate-700 transition-colors"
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
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
              filter === f.id
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-50 hover:text-slate-900'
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
            className="glass-card glass-card-hover rounded-2xl p-4.5 flex flex-col justify-between gap-3.5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span
                  style={{ backgroundColor: `${proj.badgeBg}45` }}
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide text-slate-900"
                >
                  {proj.badge}
                </span>
                <span className="font-mono-tech text-[11px] font-semibold text-slate-400 truncate">
                  {proj.runtimeLabel}
                </span>
              </div>
              <h4 className="font-extrabold text-base text-slate-900 leading-snug tracking-tight">
                {proj.title}
              </h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                {proj.description[lang]}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {proj.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-md bg-slate-100 font-mono-tech text-[10px] font-semibold text-slate-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {proj.communityLinks && proj.communityLinks.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {proj.communityLinks.map((cl, ci) => (
                    <a
                      key={cl.label}
                      href={cl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 text-sky-800 text-[10px] font-bold transition-colors"
                    >
                      {ci === 0 ? <Radio className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                      {cl.label}
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="font-mono-tech text-[11px] font-semibold text-slate-400 truncate">
                {proj.footerDomain}
              </span>
              <a
                href={proj.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900 hover:bg-teal-600 text-white text-xs font-bold transition-colors"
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
      {/* 3 Clean Segmented Pillars */}
      <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-2xl bg-slate-200/60">
        <button
          type="button"
          onClick={() => setPillar('video')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
            pillar === 'video'
              ? 'bg-white text-rose-600 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Video className="w-4 h-4" />
          {isId ? 'Videografi' : 'Videography'} ({VIDEO_WORKS.length})
        </button>
        <button
          type="button"
          onClick={() => setPillar('design')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
            pillar === 'design'
              ? 'bg-white text-amber-600 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Palette className="w-4 h-4" />
          {isId ? 'Desain Grafis' : 'Graphic Design'} ({DESIGN_WORKS.length})
        </button>
        <button
          type="button"
          onClick={() => setPillar('photo')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
            pillar === 'photo'
              ? 'bg-white text-teal-600 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Camera className="w-4 h-4" />
          {isId ? 'Fotografi' : 'Photography'} ({PHOTO_WORKS.length})
        </button>
      </div>

      {/* VIDEO PILLAR */}
      {pillar === 'video' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {VIDEO_WORKS.map((v, vIdx) => {
            const isPlaying = playingId === v.id;
            const isPortrait = v.orientation === 'portrait';
            const reelNum = String(vIdx - 1).padStart(2, '0');
            return (
              <div
                key={v.id}
                className="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col"
              >
                <div
                  style={{ backgroundColor: v.accentBg ?? '#18181b' }}
                  className={`relative w-full ${
                    isPortrait ? 'aspect-[9/13] max-h-72' : 'aspect-video'
                  } bg-slate-900 flex items-center justify-center overflow-hidden`}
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
                      className="w-full h-full relative flex flex-col items-center justify-center gap-2.5 p-3 text-center cursor-pointer group"
                    >
                      {v.thumbUrl ? (
                        <img
                          src={v.thumbUrl}
                          alt={v.title}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                        />
                      ) : (
                        <>
                          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/15 via-transparent to-slate-950/35" />
                          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-950/70 backdrop-blur-md text-white font-mono-tech text-[10px] font-semibold inline-flex items-center gap-1">
                            <Film className="w-3 h-3" />
                            9:16 REEL
                          </span>
                          <span className="absolute right-3 bottom-3 font-extrabold text-5xl text-slate-900/12 select-none leading-none font-mono-tech">
                            #{reelNum}
                          </span>
                        </>
                      )}
                      <span className="relative z-10 w-12 h-12 rounded-full bg-white/90 backdrop-blur-md shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-slate-900 text-slate-900 ml-0.5" />
                      </span>
                      <span className="relative z-10 px-3 py-1 rounded-full bg-slate-950/75 backdrop-blur-md text-white text-[11px] font-semibold">
                        {isId ? 'Putar Video' : 'Play Video'}
                      </span>
                    </button>
                  )}
                </div>
                <div className="p-3.5 bg-white">
                  <div className="font-extrabold text-xs text-slate-900 truncate">{v.title}</div>
                  <div className="text-[11px] font-medium text-slate-500 mt-0.5">{v.subtitle}</div>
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
                className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                  designFilter === sub.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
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
                className="group text-left glass-card glass-card-hover rounded-2xl overflow-hidden cursor-pointer"
              >
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={item.thumbUrl}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-slate-800">
                    <ZoomIn className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="p-3">
                  <div className="font-bold text-xs text-slate-900 truncate">{item.title}</div>
                  <div className="text-[11px] font-medium text-slate-500 truncate">{item.subtitle}</div>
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
              className="group text-left glass-card glass-card-hover rounded-2xl overflow-hidden cursor-pointer"
            >
              <div className="relative aspect-square bg-slate-100 overflow-hidden">
                <img
                  src={item.thumbUrl}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-slate-800">
                  <ZoomIn className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="p-2.5">
                <div className="font-bold text-xs text-slate-800 truncate">{item.title}</div>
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
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {CERTIFICATES.map((cert, idx) => (
        <div
          key={cert.id}
          className="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col justify-between"
        >
          <button
            type="button"
            onClick={() =>
              onOpenLightbox({
                items: CERTIFICATES.map((c) => ({ src: c.imageUrl, title: c.lightboxTitle })),
                index: idx,
              })
            }
            className="group relative aspect-[16/10] bg-slate-100 overflow-hidden cursor-pointer"
          >
            <img
              src={cert.imageUrl}
              alt={cert.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-950/75 backdrop-blur-md text-white text-[11px] font-semibold">
              <ZoomIn className="w-3.5 h-3.5" />
              Preview
            </span>
          </button>
          <div className="p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span
                style={{ backgroundColor: `${cert.badgeBg}45` }}
                className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold text-slate-900"
              >
                {cert.badge}
              </span>
              <span className="font-mono-tech text-[10px] font-semibold text-slate-400">
                {cert.period}
              </span>
            </div>
            <h4 className="font-extrabold text-sm text-slate-900">{cert.title}</h4>
            <p className="text-xs text-slate-600 leading-relaxed">{cert.description[lang]}</p>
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
      <div className="glass-card rounded-2xl p-6 bg-gradient-to-br from-teal-50/80 via-white to-amber-50/70">
        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
          {isId ? 'Siap kolaborasi atau konsultasi sistem?' : 'Ready to collaborate or build together?'}
        </h3>
        <p className="mt-1.5 text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
          {isId
            ? 'Tersedia untuk proyek Fullstack Web, Otomasi Bot WhatsApp Baileys, Integrasi AI Gemini, Pengolahan Video FFmpeg, & DevOps VPS.'
            : 'Available for Fullstack Web apps, WhatsApp Baileys automation, Gemini AI systems, FFmpeg media workflows, and Linux VPS operations.'}
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <a
            href={`https://wa.me/${PROFILE_INFO.whatsapp}?text=${encodeURIComponent(
              isId ? 'Halo Lukman! Saya ingin berdiskusi tentang proyek.' : 'Hi Lukman! Let us discuss a project.',
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 hover:brightness-105 text-white font-bold text-xs sm:text-sm shadow-[0_8px_20px_-4px_rgba(16,185,129,0.45)] transition-transform hover:-translate-y-0.5"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            WhatsApp ({PROFILE_INFO.whatsappDisplay})
          </a>
          <a
            href={`mailto:${PROFILE_INFO.email}`}
            className="glass-card glass-card-hover inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-slate-800 font-bold text-xs sm:text-sm"
          >
            <Mail className="w-4 h-4 text-teal-600" />
            {PROFILE_INFO.email}
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-900 hover:bg-teal-600 text-white font-bold text-xs sm:text-sm cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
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
            className="glass-card glass-card-hover flex items-center justify-between px-4 py-3 rounded-2xl text-slate-800 font-bold text-xs"
          >
            <span>{soc.label}</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>
        ))}
      </div>
    </div>
  );
}
