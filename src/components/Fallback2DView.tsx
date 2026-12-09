import { Box, FileText, Globe } from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';
import type { Lang } from '../data/portfolioData';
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
    { id: 'sec-skills', label: isId ? 'Skills' : 'Skills' },
    { id: 'sec-projects', label: isId ? 'Software (8)' : 'Projects (8)' },
    { id: 'sec-media', label: isId ? 'Multimedia (43)' : 'Media (43)' },
    { id: 'sec-certs', label: isId ? 'Sertifikat' : 'Certificates' },
    { id: 'sec-terminal', label: 'Terminal' },
    { id: 'sec-contact', label: isId ? 'Kontak' : 'Contact' },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F2] text-zinc-900">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#FFFDF7]/95 backdrop-blur-sm border-b-[3px] border-black">
        <div className="max-w-6xl mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#FFE66D] border-2 border-black font-black text-xs sm:text-sm">
              {PROFILE_INFO.brand}
            </span>
            <span className="text-xs font-extrabold text-zinc-600 hidden sm:inline">
              {isId ? 'Mode Ringkas 2D' : '2D Summary View'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-[#FFE66D] text-xs font-black nb-shadow-sm cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang.toUpperCase()}
            </button>
            {webglSupported && (
              <button
                type="button"
                onClick={onSwitchTo3D}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-black bg-[#4ECDC4] hover:bg-[#3cbdb4] text-xs font-black nb-shadow-sm cursor-pointer"
              >
                <Box className="w-3.5 h-3.5" />
                {isId ? 'Buka Kantor 3D' : 'Enter 3D Studio'}
              </button>
            )}
            <a
              href={PROFILE_INFO.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border-2 border-black bg-[#FFE66D] text-xs font-black nb-shadow-sm"
            >
              <FileText className="w-3.5 h-3.5" />
              CV
            </a>
            <a
              href="/classic.html"
              className="px-2.5 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-zinc-100 text-xs font-bold nb-shadow-sm"
            >
              Classic
            </a>
          </div>
        </div>

        {/* Sub-nav anchor bar */}
        <div className="max-w-6xl mx-auto px-3 sm:px-5 pb-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {anchors.map((a) => (
            <a
              key={a.id}
              href={`#${a.id}`}
              className="shrink-0 px-2.5 py-1 rounded-lg border border-black bg-white hover:bg-[#FFE66D] text-[11px] font-extrabold whitespace-nowrap"
            >
              {a.label}
            </a>
          ))}
        </div>
      </header>

      {!webglSupported && (
        <div className="max-w-6xl mx-auto px-3 sm:px-5 pt-4">
          <div className="bg-[#FFE66D] border-2 border-black rounded-xl p-3 text-xs font-bold">
            {isId
              ? 'Browser/perangkat ini menonaktifkan WebGL, menampilkan mode Ringkas 2D secara otomatis.'
              : 'WebGL is unavailable on this browser, displaying clean 2D Summary mode automatically.'}
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-3 sm:px-5 py-6 space-y-8">
        <section id="sec-about" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-black mb-3">
            <ZoneIcon zoneId="about" className="w-5 h-5" />
            {isId ? 'Profil & Pengalaman' : 'Profile & Experience'}
          </h2>
          <AboutSection lang={lang} />
        </section>

        <section id="sec-process" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-black mb-3">
            <ZoneIcon zoneId="process" className="w-5 h-5" />
            {isId ? 'Proses Kerja (Idea -> Ship)' : 'Workflow (Idea -> Ship)'}
          </h2>
          <ProcessSection lang={lang} />
        </section>

        <section id="sec-skills" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-black mb-3">
            <ZoneIcon zoneId="skills" className="w-5 h-5" />
            {isId ? 'Stack Teknologi & Keahlian' : 'Tech Stack & Capabilities'}
          </h2>
          <SkillsSection />
        </section>

        <section id="sec-projects" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-black mb-3">
            <ZoneIcon zoneId="projects" className="w-5 h-5" />
            {isId ? 'Proyek Software & Otomasi (8)' : 'Flagship Software Projects (8)'}
          </h2>
          <ProjectsSection lang={lang} />
        </section>

        <section id="sec-media" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-black mb-3">
            <ZoneIcon zoneId="multimedia" className="w-5 h-5" />
            {isId ? 'Galeri Multimedia & Fotografi (43)' : 'Multimedia & Photography Vault (43)'}
          </h2>
          <MultimediaSection lang={lang} onOpenLightbox={onOpenLightbox} />
        </section>

        <section id="sec-certs" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-black mb-3">
            <ZoneIcon zoneId="certificates" className="w-5 h-5" />
            {isId ? 'Sertifikasi Resmi (4)' : 'Verified Certificates (4)'}
          </h2>
          <CertificatesSection lang={lang} onOpenLightbox={onOpenLightbox} />
        </section>

        <section id="sec-terminal" className="scroll-mt-28">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-black mb-3">
            <ZoneIcon zoneId="terminal" className="w-5 h-5" />
            Interactive Bash Console
          </h2>
          <TerminalModal lang={lang} />
        </section>

        <section id="sec-contact" className="scroll-mt-28 pb-6">
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-black mb-3">
            <ZoneIcon zoneId="contact" className="w-5 h-5" />
            {isId ? 'Hubungi Lukman' : 'Contact Lukman'}
          </h2>
          <ContactSection lang={lang} />
        </section>
      </main>
    </div>
  );
}
