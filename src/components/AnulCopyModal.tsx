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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border-[3px] border-black bg-[#FAF7EE] nb-shadow overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Bright Print Studio Signature Green Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-[#00983A] border-b-[3px] border-black text-white">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl border-2 border-black bg-[#FFE600] text-[#141210] flex items-center justify-center nb-shadow-sm shrink-0">
              <Printer className="w-5 h-5" />
            </span>
            <div>
              <div className="text-[10px] font-mono-tech font-extrabold uppercase tracking-wider text-[#FFE600]">
                {isId ? 'USAHA KELUARGA • PARTNER STUDIO' : 'FAMILY BUSINESS • STUDIO PARTNER'}
              </div>
              <h2 className="text-base sm:text-lg font-black leading-tight">Anul Copy Centre</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border-2 border-black bg-[#FAF7EE] text-black hover:bg-[#FFE600] flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <p className="text-xs sm:text-sm font-semibold text-zinc-800 leading-relaxed">
            {isId
              ? 'Pusat fotokopi, percetakan dokumen, jilid buku, cetak kartu PVC, dan ATK milik keluarga Lukman di Karawang. Website katalog, sistem layanan, serta automasi cetaknya dirancang langsung oleh Lukman.'
              : "Lukman's family-owned photocopy, document printing, book binding, PVC ID card & stationery centre in Karawang — with its web catalog and print automation built directly by Lukman."}
          </p>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-black bg-[#FFE600] text-[#141210] text-xs font-black">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{isId ? '2 Cabang: Jatisari & Cikalongsari, Karawang' : '2 Branches: Jatisari & Cikalongsari, Karawang'}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {services.map((srv) => (
              <div
                key={srv}
                className="flex items-start gap-2 px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-bold text-zinc-900"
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
              className="px-3.5 py-2 rounded-xl border-2 border-black bg-white hover:bg-zinc-100 text-xs font-black cursor-pointer"
            >
              {isId ? 'Tutup' : 'Close'}
            </button>
            <a
              href={ANUL_COPY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-black bg-[#00983A] hover:bg-[#007e30] text-white font-black text-xs sm:text-sm nb-shadow-sm"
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
