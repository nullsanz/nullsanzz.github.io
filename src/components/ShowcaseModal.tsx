import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Lang, ZoneId } from '../data/portfolioData';
import { ORDERED_ZONES, ZONE_WAYPOINTS } from '../scene3d/navigation';
import {
  AboutSection,
  CertificatesSection,
  ContactSection,
  MultimediaSection,
  ProcessSection,
  ProjectsSection,
  SkillsSection,
} from './PortfolioSections';
import type { LightboxState } from './PortfolioSections';
import { TerminalModal } from './TerminalModal';
import { ZoneIcon } from './ZoneIcon';

interface ShowcaseModalProps {
  zoneId: ZoneId;
  lang: Lang;
  onClose: () => void;
  onSelectZone: (nextZone: ZoneId) => void;
  onOpenLightbox: (state: LightboxState) => void;
}

export function ShowcaseModal({
  zoneId,
  lang,
  onClose,
  onSelectZone,
  onOpenLightbox,
}: ShowcaseModalProps) {
  const meta = ZONE_WAYPOINTS[zoneId];
  const orderedIds = ORDERED_ZONES.map((z) => z.id);
  const idx = orderedIds.indexOf(zoneId);
  const prevZone = orderedIds[(idx - 1 + orderedIds.length) % orderedIds.length];
  const nextZone = orderedIds[(idx + 1) % orderedIds.length];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={meta.label[lang]}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col glass-sheet rounded-3xl overflow-hidden animate-soft-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Soft Tinted Frosted Header */}
        <div
          style={{
            background: `linear-gradient(135deg, ${meta.accent}28 0%, rgba(255,255,255,0.85) 68%)`,
          }}
          className="flex items-center justify-between gap-2 px-5 py-4 border-b border-slate-200/80 shrink-0"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              style={{ backgroundColor: `${meta.accent}30` }}
              className="w-10 h-10 rounded-2xl ring-1 ring-slate-900/10 flex items-center justify-center shrink-0 text-slate-900"
            >
              <ZoneIcon zoneId={zoneId} className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-[10px] font-mono-tech font-bold uppercase tracking-widest text-slate-500">
                {meta.area === 'outdoor'
                  ? lang === 'id'
                    ? 'Area Luar Studio'
                    : 'Outdoor Terrace'
                  : lang === 'id'
                    ? 'Ruang Dalam Studio'
                    : 'Inside Studio'}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 truncate tracking-tight">
                {meta.label[lang]}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectZone(prevZone)}
              className="w-8 h-8 rounded-full bg-white/80 hover:bg-white ring-1 ring-slate-900/10 text-slate-700 hover:text-slate-900 flex items-center justify-center cursor-pointer shadow-xs transition-colors"
              title={ZONE_WAYPOINTS[prevZone].shortLabel[lang]}
              aria-label="Previous station"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectZone(nextZone)}
              className="w-8 h-8 rounded-full bg-white/80 hover:bg-white ring-1 ring-slate-900/10 text-slate-700 hover:text-slate-900 flex items-center justify-center cursor-pointer shadow-xs transition-colors"
              title={ZONE_WAYPOINTS[nextZone].shortLabel[lang]}
              aria-label="Next station"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/80 hover:bg-rose-500 hover:text-white ring-1 ring-slate-900/10 text-slate-700 flex items-center justify-center cursor-pointer shadow-xs transition-colors"
              aria-label="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto glass-scroll p-4 sm:p-6 bg-slate-50/45">
          {zoneId === 'about' && <AboutSection lang={lang} />}
          {zoneId === 'process' && <ProcessSection lang={lang} />}
          {zoneId === 'skills' && <SkillsSection />}
          {zoneId === 'projects' && <ProjectsSection lang={lang} />}
          {zoneId === 'multimedia' && (
            <MultimediaSection lang={lang} onOpenLightbox={onOpenLightbox} />
          )}
          {zoneId === 'certificates' && (
            <CertificatesSection lang={lang} onOpenLightbox={onOpenLightbox} />
          )}
          {zoneId === 'terminal' && <TerminalModal lang={lang} />}
          {zoneId === 'contact' && <ContactSection lang={lang} />}
        </div>
      </div>
    </div>
  );
}
