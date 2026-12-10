import { useEffect } from 'react';
import { ExternalLink, MapPin, Printer, Sparkles, X } from 'lucide-react';
import type { Lang } from '../data/portfolioData';
import { ANUL_COPY_URL } from '../scene3d/navigation';

interface AnulCopyModalProps {
  lang: Lang;
  onClose: () => void;
}

export function AnulCopyModal({ lang, onClose }: AnulCopyModalProps) {
  const isId = lang === 'id';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const services = isId
    ? [
        'Fotokopi & Print Hitam/Warna Kilat',
        'Jilid Skripsi Hardcover & Softcover',
        'Cetak Kartu PVC / ID Card / NPWP',
        'Laminating, Scan Dokumen & Pas Foto',
        'Alat Tulis Kantor (ATK) Lengkap',
        'Mitra Resmi Pengadaan SIPLah Sekolah',
      ]
    : [
        'Express B&W & Color Photocopy / Printing',
        'Thesis Hardcover & Softcover Binding',
        'PVC Card / ID Card Thermal Printing',
        'Laminating, Document Scanning & ID Photos',
        'Complete Stationery & Office Supplies',
        'Official SIPLah School Procurement Partner',
      ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Anul Copy Centre"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl glass-sheet overflow-hidden animate-soft-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modern Emerald Studio Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-[#00983A] to-emerald-600 text-white">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-white/18 backdrop-blur-sm ring-1 ring-white/30 text-[#FFE600] flex items-center justify-center shrink-0">
              <Printer className="w-5 h-5" />
            </span>
            <div>
              <div className="text-[10px] font-mono-tech font-bold uppercase tracking-widest text-emerald-100">
                {isId ? 'Toko Fotokopi & Percetakan • Bisnis Saya' : 'Print & Copy Shop • My Business'}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold leading-tight tracking-tight">
                Anul Copy Centre
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/18 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
            {isId
              ? 'Anul Copy Centre adalah toko fotokopi, percetakan dokumen, jilid buku, cetak kartu PVC, dan ATK yang saya miliki di Karawang. Mulai dari layanan cetak harian hingga website katalog dan sistem automasinya saya bangun langsung.'
              : 'Anul Copy Centre is my own photocopy, document printing, book binding, PVC ID card & stationery shop in Karawang — complete with its web catalog and print automation system that I built directly.'}
          </p>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 ring-1 ring-amber-300/60 text-amber-900 text-xs font-bold">
            <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              {isId ? '2 Cabang: Jatisari & Cikalongsari, Karawang' : '2 Branches: Jatisari & Cikalongsari, Karawang'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {services.map((srv) => (
              <div
                key={srv}
                className="flex items-start gap-2 px-3.5 py-2.5 rounded-2xl glass-card text-xs font-semibold text-slate-700"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#00983A] shrink-0 mt-0.5" />
                <span>{srv}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
            >
              {isId ? 'Tutup' : 'Close'}
            </button>
            <a
              href={ANUL_COPY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#00983A] to-emerald-600 hover:brightness-105 text-white font-bold text-xs sm:text-sm shadow-[0_10px_24px_-6px_rgba(0,152,58,0.5)] transition-transform hover:-translate-y-0.5"
            >
              <span>{isId ? 'Buka Web Anul Copy Centre' : 'Visit Anul Copy Centre'}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
