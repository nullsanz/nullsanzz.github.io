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
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={meta.label[lang]}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col bg-[#FFFDF7] border-[3px] border-black nb-shadow rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div
          style={{ backgroundColor: meta.accent }}
          className="flex items-center justify-between gap-2 px-4 py-3 border-b-[3px] border-black shrink-0"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl border-2 border-black bg-white flex items-center justify-center shrink-0">
              <ZoneIcon zoneId={zoneId} className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-[10px] font-mono-tech font-bold uppercase tracking-wider text-zinc-900/80">
                {meta.area === 'outdoor'
                  ? lang === 'id'
                    ? 'Area Luar Kantor'
                    : 'Outdoor Area'
                  : lang === 'id'
                    ? 'Ruang Dalam Studio'
                    : 'Inside Studio'}
              </div>
              <h2 className="text-base sm:text-lg font-black text-zinc-900 truncate">
                {meta.label[lang]}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectZone(prevZone)}
              className="w-8 h-8 rounded-lg border-2 border-black bg-white hover:bg-zinc-100 flex items-center justify-center cursor-pointer"
              title={ZONE_WAYPOINTS[prevZone].shortLabel[lang]}
              aria-label="Previous station"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectZone(nextZone)}
              className="w-8 h-8 rounded-lg border-2 border-black bg-white hover:bg-zinc-100 flex items-center justify-center cursor-pointer"
              title={ZONE_WAYPOINTS[nextZone].shortLabel[lang]}
              aria-label="Next station"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg border-2 border-black bg-white hover:bg-[#FF6B6B] hover:text-white flex items-center justify-center cursor-pointer"
              aria-label="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto nb-scroll p-4 sm:p-5">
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
