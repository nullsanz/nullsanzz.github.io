import { useEffect, useState } from 'react';
import type { MutableRefObject } from 'react';
import {
  Armchair,
  Compass,
  Eye,
  EyeOff,
  FileText,
  Layers,
  MapPin,
  MessageCircle,
  Moon,
  Printer,
  RotateCcw,
  Sun,
  Sunrise,
  Sunset,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';
import type { Lang, ZoneId } from '../data/portfolioData';
import { ORDERED_ZONES, ZONE_WAYPOINTS } from '../scene3d/navigation';
import type { SeatTarget } from '../scene3d/navigation';
import type { SolarState } from '../scene3d/timeOfDay';
import type { DpadVector } from '../scene3d/WorldScene';
import { VirtualJoystick } from './VirtualJoystick';
import { ZoneIcon } from './ZoneIcon';

interface HudOverlayProps {
  lang: Lang;
  solar: SolarState;
  forceOpenRoof: boolean;
  currentLocation: string;
  nearbyZone: ZoneId | null;
  nearbySeat: SeatTarget | null;
  nearAnulBooth: boolean;
  hoveredZone: ZoneId | null;
  walkingToZone: ZoneId | null;
  activeZone: ZoneId | null;
  sittingSeat: SeatTarget | null;
  toastMessage: string | null;
  hasInteracted: boolean;
  analogRef: MutableRefObject<DpadVector>;
  onToggleLang: () => void;
  onCycleTimeMode: () => void;
  onToggleRoof: () => void;
  onSwitchTo2D: () => void;
  onFastTravel: (zoneId: ZoneId) => void;
  onOpenZoneNow: (zoneId: ZoneId) => void;
  onOpenAnulCopy: () => void;
  onSitSeatNow: (seat: SeatTarget) => void;
  onStandUp: () => void;
  onCameraAction: (type: 'reset' | 'zoomIn' | 'zoomOut') => void;
  onFirstInteraction: () => void;
}

function formatClock(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}.${m}`;
}

export function HudOverlay({
  lang,
  solar,
  forceOpenRoof,
  currentLocation,
  nearbyZone,
  nearbySeat,
  nearAnulBooth,
  hoveredZone,
  walkingToZone,
  activeZone,
  sittingSeat,
  toastMessage,
  hasInteracted,
  analogRef,
  onToggleLang,
  onCycleTimeMode,
  onToggleRoof,
  onSwitchTo2D,
  onFastTravel,
  onOpenZoneNow,
  onOpenAnulCopy,
  onSitSeatNow,
  onStandUp,
  onCameraAction,
  onFirstInteraction,
}: HudOverlayProps) {
  const [clockText, setClockText] = useState(formatClock);

  useEffect(() => {
    const timer = window.setInterval(() => setClockText(formatClock()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const isId = lang === 'id';
  const nearbyMeta = nearbyZone ? ZONE_WAYPOINTS[nearbyZone] : null;
  const hoveredMeta = hoveredZone ? ZONE_WAYPOINTS[hoveredZone] : null;
  const walkingMeta = walkingToZone ? ZONE_WAYPOINTS[walkingToZone] : null;

  return (
    <>
      {/* TOP-LEFT: Studio Identity + Location + Day/Night Switch */}
      <div className="fixed top-3 left-3 z-20 flex flex-col gap-1.5 max-w-[46vw] sm:max-w-xs pointer-events-none">
        <div className="pointer-events-auto bg-[#FFFDF7]/95 backdrop-blur-md border-2 border-black nb-shadow-sm rounded-xl px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#22c55e] border border-black shrink-0" />
            <span className="font-black text-xs sm:text-sm tracking-tight text-zinc-900 truncate">
              {PROFILE_INFO.brand}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-zinc-600 truncate mt-0.5">
            <MapPin className="w-3 h-3 text-[#FF6B6B] shrink-0" />
            <span className="truncate">{currentLocation}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onCycleTimeMode}
          className="pointer-events-auto self-start inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border-2 border-black bg-[#FFFDF7]/95 hover:bg-[#FFE66D] text-[11px] font-extrabold nb-shadow-sm cursor-pointer transition-colors"
          title={
            isId
              ? 'Waktu mengikuti jam aktual (klik untuk coba Fajar/Pagi/Siang/Sore/Senja/Malam)'
              : 'Synced to real local time (click to preview Dawn/Morning/Midday/Afternoon/Sunset/Night)'
          }
        >
          {solar.phase === 'malam' ? (
            <Moon className="w-3.5 h-3.5 text-indigo-700" />
          ) : solar.phase === 'fajar' ? (
            <Sunrise className="w-3.5 h-3.5 text-rose-500" />
          ) : solar.phase === 'senja' ? (
            <Sunset className="w-3.5 h-3.5 text-orange-500" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-amber-500" />
          )}
          <span>{solar.label[lang]}</span>
          <span className="font-mono-tech text-zinc-500">· {clockText}</span>
          {solar.isAuto && (
            <span className="px-1 rounded bg-[#4ECDC4]/35 border border-black/30 text-[9px] font-black text-teal-900">
              AUTO
            </span>
          )}
        </button>
      </div>

      {/* TOP-CENTER: Hover Zone Tooltip Pill OR First-Visit Gesture Hint (Desktop/Tablet) */}
      {!activeZone && hoveredMeta && (
        <div className="hidden md:flex fixed top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div
            style={{ backgroundColor: hoveredMeta.accent }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-2 border-black nb-shadow-sm text-xs font-black text-zinc-900 whitespace-nowrap"
          >
            <ZoneIcon zoneId={hoveredMeta.id} className="w-3.5 h-3.5" />
            <span>{hoveredMeta.label[lang]}</span>
            <span className="px-1.5 py-0.5 rounded bg-black/15 text-[10px] font-extrabold">
              {isId ? 'Klik untuk buka' : 'Click to open'}
            </span>
          </div>
        </div>
      )}

      {!activeZone && !hoveredMeta && !hasInteracted && (
        <div className="hidden lg:flex fixed top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-black bg-[#FFFDF7]/90 backdrop-blur-sm nb-shadow-sm text-[11px] font-extrabold text-zinc-700 whitespace-nowrap">
            <Compass className="w-3.5 h-3.5 text-[#0f766e]" />
            <span>
              {isId
                ? 'Drag putar kamera • Scroll zoom • Analog / WASD / Klik lantai untuk jalan'
                : 'Drag to orbit • Scroll zoom • Analog / WASD / Click floor to walk'}
            </span>
          </div>
        </div>
      )}

      {/* TOP-RIGHT: Anul Copy, Lang, 2D Summary, CV, Classic */}
      <div className="fixed top-3 right-3 z-20 flex flex-wrap justify-end gap-1.5 max-w-[50vw]">
        <button
          type="button"
          onClick={onOpenAnulCopy}
          className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border-2 border-black bg-[#00983A] hover:bg-[#007e30] text-white font-black text-xs nb-shadow-sm cursor-pointer"
          title="Anul Copy Centre — Fotokopi, Print, Jilid & ATK"
        >
          <Printer className="w-3.5 h-3.5 text-[#FFE600]" />
          <span>Anul Copy</span>
        </button>
        <button
          type="button"
          onClick={onToggleLang}
          className="px-2.5 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-[#FFE66D] text-xs font-black nb-shadow-sm cursor-pointer"
          aria-label="Toggle language"
        >
          {lang.toUpperCase()}
        </button>
        <button
          type="button"
          onClick={onSwitchTo2D}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border-2 border-black bg-[#4ECDC4] hover:bg-[#3cbdb4] text-xs font-black nb-shadow-sm cursor-pointer"
          title={isId ? 'Buka Mode Ringkas 2D' : 'Open 2D Summary Mode'}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{isId ? 'Ringkas 2D' : '2D View'}</span>
        </button>
        <a
          href={PROFILE_INFO.cvUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border-2 border-black bg-[#FFE66D] hover:bg-[#facc15] text-xs font-black nb-shadow-sm"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>CV</span>
        </a>
        <a
          href="/classic.html"
          className="hidden md:inline-flex items-center px-2.5 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-zinc-100 text-xs font-bold nb-shadow-sm"
        >
          Classic
        </a>
      </div>

      {/* LIVE FURNITURE / PET ACTION TOAST */}
      {!activeZone && toastMessage && (
        <div className="fixed top-[68px] sm:top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <div className="px-3.5 py-1.5 rounded-full border-2 border-black bg-[#FFE66D] text-zinc-900 font-black text-xs nb-shadow-sm whitespace-nowrap">
            {toastMessage}
          </div>
        </div>
      )}

      {/* CENTER-BOTTOM PROMPT: Sitting Capsule OR Fast-Travel Progress OR Nearby Interact Prompt */}
      {!activeZone && sittingSeat ? (
        <div className="fixed bottom-[174px] sm:bottom-[86px] left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
          <div className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-full border-2 border-black bg-[#FFFDF7]/95 backdrop-blur-sm nb-shadow text-xs font-extrabold text-zinc-900 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4ECDC4] border border-black" />
            <span>
              {isId ? 'Duduk:' : 'Seated:'} {sittingSeat.label[lang]}
            </span>
            <button
              type="button"
              onClick={onStandUp}
              className="px-2.5 py-1 rounded-full border-2 border-black bg-[#FFE66D] hover:bg-[#facc15] text-[11px] font-black cursor-pointer"
            >
              {isId ? 'Berdiri' : 'Stand Up'}
            </button>
          </div>
        </div>
      ) : !activeZone && walkingMeta ? (
        <div className="fixed bottom-[174px] sm:bottom-[86px] left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
          <div className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-full border-2 border-black bg-[#FFFDF7]/95 backdrop-blur-sm nb-shadow text-xs font-extrabold text-zinc-900 whitespace-nowrap">
            <ZoneIcon zoneId={walkingMeta.id} className="w-3.5 h-3.5 text-[#0f766e]" />
            <span>
              {isId ? 'Menuju' : 'Walking to'} {walkingMeta.shortLabel[lang]}...
            </span>
            <button
              type="button"
              onClick={() => onOpenZoneNow(walkingMeta.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 border-black bg-[#FFE66D] hover:bg-[#facc15] text-[11px] font-black cursor-pointer"
            >
              <Zap className="w-3 h-3 fill-current" />
              {isId ? 'Buka Langsung' : 'Open Now'}
            </button>
          </div>
        </div>
      ) : (
        !activeZone &&
        (nearbyMeta || nearbySeat || nearAnulBooth) && (
          <div className="fixed bottom-[174px] sm:bottom-[86px] left-1/2 -translate-x-1/2 z-20 pointer-events-auto flex flex-wrap items-center justify-center gap-2 max-w-[92vw]">
            {nearbySeat && (
              <button
                type="button"
                onClick={() => onSitSeatNow(nearbySeat)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border-2 border-black bg-[#4ECDC4] hover:bg-[#38bdb4] text-black font-black text-xs sm:text-sm nb-shadow cursor-pointer whitespace-nowrap"
              >
                <Armchair className="w-4 h-4 shrink-0" />
                <span>
                  {isId ? 'Duduk:' : 'Sit:'} {nearbySeat.label[lang]}
                </span>
              </button>
            )}
            {nearAnulBooth && (
              <button
                type="button"
                onClick={onOpenAnulCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border-2 border-black bg-[#00983A] hover:bg-[#007e30] text-white font-black text-xs sm:text-sm nb-shadow cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4 text-[#FFE600] shrink-0" />
                <span>Anul Copy Centre →</span>
              </button>
            )}
            {nearbyMeta && (
              <button
                type="button"
                onClick={() => onOpenZoneNow(nearbyMeta.id)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 border-black bg-[#FFE66D] hover:bg-[#facc15] text-black font-black text-xs sm:text-sm nb-shadow cursor-pointer animate-bounce whitespace-nowrap"
              >
                <span className="px-1.5 py-0.5 rounded bg-black text-white font-mono-tech text-[10px]">
                  E
                </span>
                <ZoneIcon zoneId={nearbyMeta.id} className="w-4 h-4 shrink-0" />
                <span>
                  {isId ? 'Buka' : 'Open'} {nearbyMeta.shortLabel[lang]} →
                </span>
              </button>
            )}
          </div>
        )
      )}

      {/* BOTTOM-LEFT: Free Fire-Style Floating 360° Virtual Analog Joystick */}
      <div className="fixed bottom-[66px] left-0 z-20">
        <VirtualJoystick
          analogRef={analogRef}
          onInteract={onFirstInteraction}
          ariaLabel={isId ? 'Analog arah jalan 360 derajat' : '360-degree movement analog stick'}
        />
      </div>

      {/* BOTTOM-RIGHT STACK: Compact Camera & Roof Controls + WhatsApp Direct CTA */}
      <div className="fixed bottom-[78px] right-3 z-20 flex flex-col items-end gap-2">
        <div className="flex flex-col gap-1 bg-[#FFFDF7]/92 backdrop-blur-sm border-2 border-black rounded-xl p-1 nb-shadow-sm">
          <button
            type="button"
            onClick={onToggleRoof}
            className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer ${
              forceOpenRoof ? 'bg-[#4ECDC4]' : 'hover:bg-[#FFE66D]'
            }`}
            title={
              forceOpenRoof
                ? isId
                  ? 'Atap Terbuka (Klik untuk Otomatis)'
                  : 'Roof Open (Click for Auto)'
                : isId
                  ? 'Intip Dalam Rumah (Buka Atap)'
                  : 'Peek Inside Studio (Open Roof)'
            }
            aria-label="Toggle roof cutaway"
          >
            {forceOpenRoof ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onCameraAction('zoomIn')}
            className="w-7 h-7 rounded-lg hover:bg-[#FFE66D] flex items-center justify-center cursor-pointer"
            title={isId ? 'Perbesar (Zoom In)' : 'Zoom In'}
            aria-label="Zoom in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onCameraAction('zoomOut')}
            className="w-7 h-7 rounded-lg hover:bg-[#FFE66D] flex items-center justify-center cursor-pointer"
            title={isId ? 'Perkecil (Zoom Out)' : 'Zoom Out'}
            aria-label="Zoom out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onCameraAction('reset')}
            className="w-7 h-7 rounded-lg hover:bg-[#4ECDC4] flex items-center justify-center cursor-pointer"
            title={isId ? 'Reset Sudut Kamera' : 'Reset Camera View'}
            aria-label="Reset camera"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <a
          href={`https://wa.me/${PROFILE_INFO.whatsapp}?text=${encodeURIComponent(
            isId
              ? 'Halo Lukman! Saya mengunjungi kantor virtual 3D null.cloud dan ingin diskusi project/kolaborasi.'
              : 'Hi Lukman! I visited null.cloud 3D virtual studio and would love to collaborate.',
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-black bg-[#25D366] hover:bg-[#1fb959] text-black font-black text-xs nb-shadow-sm"
        >
          <MessageCircle className="w-4 h-4 fill-current" />
          <span className="hidden sm:inline">WhatsApp</span>
          <span className="sm:hidden">WA</span>
        </a>
      </div>

      {/* BOTTOM: Fast-Travel Station Dock */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-20px)] max-w-4xl">
        <div className="bg-[#FFFDF7]/95 backdrop-blur-md border-2 border-black nb-shadow rounded-2xl p-1.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {ORDERED_ZONES.map((zone) => {
              const isSelected =
                activeZone === zone.id || nearbyZone === zone.id || walkingToZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onFastTravel(zone.id)}
                  style={{
                    backgroundColor: isSelected ? zone.accent : '#ffffff',
                  }}
                  className="shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border-2 border-black text-xs font-extrabold hover:brightness-95 transition-transform active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <ZoneIcon zoneId={zone.id} className="w-3.5 h-3.5 shrink-0" />
                  <span>{zone.shortLabel[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
