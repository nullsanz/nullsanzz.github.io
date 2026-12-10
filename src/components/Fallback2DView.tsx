import { Box, ExternalLink, FileText, Globe, Printer } from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';
import type { Lang } from '../data/portfolioData';
import { ANUL_COPY_URL } from '../scene3d/navigation';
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

interface Fallback2DViewProps {
  lang: Lang;
  webglSupported: boolean;
  onToggleLang: () => void;
  onSwitchTo3D: () => void;
  onOpenLightbox: (state: LightboxState) => void;
}

export function Fallback2DView({
  lang,
  webglSupported,
  onToggleLang,
  onSwitchTo3D,
  onOpenLightbox,
}: Fallback2DViewProps) {
  const isId = lang === 'id';

  const anchors = [
    { id: 'sec-about', label: isId ? 'Profil' : 'About' },
    { id: 'sec-process', label: isId ? 'Proses' : 'Process' },
    { id: 'sec-skills', label: 'Skills' },
    { id: 'sec-projects', label: isId ? 'Software (8)' : 'Projects (8)' },
    { id: 'sec-media', label: isId ? 'Multimedia (43)' : 'Media (43)' },
    { id: 'sec-certs', label: isId ? 'Sertifikat' : 'Certificates' },
    { id: 'sec-terminal', label: 'Terminal' },
    { id: 'sec-contact', label: isId ? 'Kontak' : 'Contact' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900">
      {/* Frosted Sticky Editorial Header */}
      <header className="sticky top-0 z-30 bg-white/82 backdrop-blur-xl border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white font-extrabold text-xs sm:text-sm tracking-tight">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {PROFILE_INFO.brand}
            </span>
            <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
              {isId ? 'Mode Ringkas 2D' : '2D Summary View'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <a
              href={ANUL_COPY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#00983A] hover:bg-[#008031] text-white text-xs font-bold transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-[#FFE600]" />
              Anul Copy
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              {lang.toUpperCase()}
            </button>
            {webglSupported && (
              <button
                type="button"
                onClick={onSwitchTo3D}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <Box className="w-3.5 h-3.5" />
                {isId ? 'Buka Kantor 3D' : 'Enter 3D Studio'}
              </button>
            )}
            <a
              href={PROFILE_INFO.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-teal-300" />
              CV
            </a>
            <a
              href="/classic.html"
              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition-colors"
            >
              Classic
            </a>
          </div>
        </div>

        {/* Clean Pill Sub-nav */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {anchors.map((a) => (
            <a
              key={a.id}
              href={`#${a.id}`}
              className="shrink-0 px-3 py-1 rounded-full bg-slate-100/80 hover:bg-teal-50 hover:text-teal-700 text-slate-600 text-[11px] font-bold whitespace-nowrap transition-colors"
            >
              {a.label}
            </a>
          ))}
        </div>
      </header>

      {!webglSupported && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5">
          <div className="rounded-2xl bg-amber-50 ring-1 ring-amber-200 p-3.5 text-xs font-semibold text-amber-900">
            {isId
              ? 'Browser/perangkat ini menonaktifkan WebGL, menampilkan mode Ringkas 2D secara otomatis.'
              : 'WebGL is unavailable on this browser, displaying clean 2D Summary mode automatically.'}
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        <section id="sec-about" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mb-4">
            <ZoneIcon zoneId="about" className="w-5 h-5 text-teal-600" />
            {isId ? 'Profil & Pengalaman' : 'Profile & Experience'}
          </h2>
          <AboutSection lang={lang} />
        </section>

        <section id="sec-process" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mb-4">
            <ZoneIcon zoneId="process" className="w-5 h-5 text-amber-500" />
            {isId ? 'Proses Kerja (Idea → Ship)' : 'Workflow (Idea → Ship)'}
          </h2>
          <ProcessSection lang={lang} />
        </section>

        <section id="sec-skills" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mb-4">
            <ZoneIcon zoneId="skills" className="w-5 h-5 text-violet-600" />
            {isId ? 'Stack Teknologi & Keahlian' : 'Tech Stack & Capabilities'}
          </h2>
          <SkillsSection />
        </section>

        <section id="sec-projects" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mb-4">
            <ZoneIcon zoneId="projects" className="w-5 h-5 text-rose-500" />
            {isId ? 'Proyek Software & Otomasi (8)' : 'Flagship Software Projects (8)'}
          </h2>
          <ProjectsSection lang={lang} />
        </section>

        <section id="sec-media" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mb-4">
            <ZoneIcon zoneId="multimedia" className="w-5 h-5 text-amber-500" />
            {isId ? 'Galeri Multimedia & Fotografi (43)' : 'Multimedia & Photography Vault (43)'}
          </h2>
          <MultimediaSection lang={lang} onOpenLightbox={onOpenLightbox} />
        </section>

        <section id="sec-certs" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mb-4">
            <ZoneIcon zoneId="certificates" className="w-5 h-5 text-teal-600" />
            {isId ? 'Sertifikat & Pencapaian' : 'Certificates & Achievements'}
          </h2>
          <CertificatesSection lang={lang} onOpenLightbox={onOpenLightbox} />
        </section>

        <section id="sec-terminal" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mb-4">
            <ZoneIcon zoneId="terminal" className="w-5 h-5 text-emerald-600" />
            {isId ? 'Terminal Interaktif' : 'Interactive Bash Terminal'}
          </h2>
          <TerminalModal lang={lang} />
        </section>

        <section id="sec-contact" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mb-4">
            <ZoneIcon zoneId="contact" className="w-5 h-5 text-rose-500" />
            {isId ? 'Kontak & Kolaborasi' : 'Contact & Collaboration'}
          </h2>
          <ContactSection lang={lang} />
        </section>
      </main>
    </div>
  );
}
