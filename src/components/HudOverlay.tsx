import { useEffect, useState } from 'react';
import type { MutableRefObject } from 'react';
import {
  Armchair,
  Coffee,
  Compass,
  Eye,
  EyeOff,
  FileText,
  Heart,
  Layers,
  MapPin,
  MessageCircle,
  Moon,
  Printer,
  RotateCcw,
  Sparkles,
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
import type { CompanionId, CompanionTarget, SeatTarget } from '../scene3d/navigation';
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
  nearbyCompanion: CompanionTarget | null;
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
  onInteractCompanion: (id: CompanionId, action: 'primary' | 'secondary') => void;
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
  nearbyCompanion,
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
  onInteractCompanion,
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
      {/* TOP-LEFT: Weightless Spatial Studio Identity + Live Solar Phase Pill */}
      <div className="fixed top-3.5 left-3.5 z-20 flex flex-col gap-2 max-w-[48vw] sm:max-w-xs pointer-events-none">
        <div className="pointer-events-auto glass-hud rounded-2xl px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="font-extrabold text-xs sm:text-sm tracking-tight text-slate-900 truncate">
              {PROFILE_INFO.brand}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 truncate mt-0.5">
            <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
            <span className="truncate">{currentLocation}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onCycleTimeMode}
          className="pointer-events-auto self-start glass-hud inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold text-slate-800 hover:bg-white/95 cursor-pointer transition-all hover:-translate-y-0.5"
          title={
            isId
              ? 'Waktu mengikuti jam aktual (klik untuk coba Fajar/Pagi/Siang/Sore/Senja/Malam)'
              : 'Synced to real local time (click to preview Dawn/Morning/Midday/Afternoon/Sunset/Night)'
          }
        >
          {solar.phase === 'malam' ? (
            <Moon className="w-3.5 h-3.5 text-indigo-600" />
          ) : solar.phase === 'fajar' ? (
            <Sunrise className="w-3.5 h-3.5 text-rose-500" />
          ) : solar.phase === 'senja' ? (
            <Sunset className="w-3.5 h-3.5 text-orange-500" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-amber-500" />
          )}
          <span>{solar.label[lang]}</span>
          <span className="font-mono-tech text-slate-400">· {clockText}</span>
          {solar.isAuto && (
            <span className="px-1.5 py-0.5 rounded-full bg-teal-500/15 text-[9px] font-extrabold text-teal-700 tracking-wide">
              AUTO
            </span>
          )}
        </button>
      </div>

      {/* TOP-CENTER: Hover Zone Glass Pill OR Gentle First-Visit Gesture Hint */}
      {!activeZone && hoveredMeta && (
        <div className="hidden md:flex fixed top-3.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none animate-soft-pop">
          <div className="glass-hud inline-flex items-center gap-2.5 pl-2.5 pr-3.5 py-1.5 rounded-full text-xs font-bold text-slate-900 whitespace-nowrap">
            <span
              style={{ backgroundColor: hoveredMeta.accent }}
              className="w-6 h-6 rounded-full flex items-center justify-center text-slate-900 shadow-xs"
            >
              <ZoneIcon zoneId={hoveredMeta.id} className="w-3.5 h-3.5" />
            </span>
            <span>{hoveredMeta.label[lang]}</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-900/8 text-[10px] font-bold text-slate-600">
              {isId ? 'Klik untuk buka' : 'Click to open'}
            </span>
          </div>
        </div>
      )}

      {!activeZone && !hoveredMeta && !hasInteracted && (
        <div className="hidden lg:flex fixed top-3.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="glass-hud inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-semibold text-slate-600 whitespace-nowrap">
            <Compass className="w-3.5 h-3.5 text-teal-600" />
            <span>
              {isId
                ? 'Drag putar kamera • Scroll zoom • Analog / WASD / Klik lantai untuk jalan'
                : 'Drag to orbit • Scroll zoom • Analog / WASD / Click floor to walk'}
            </span>
          </div>
        </div>
      )}

      {/* TOP-RIGHT: Clean Spatial Utility Cluster */}
      <div className="fixed top-3.5 right-3.5 z-20 flex flex-wrap justify-end items-center gap-1.5 max-w-[50vw]">
        <button
          type="button"
          onClick={onOpenAnulCopy}
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-gradient-to-r from-[#00983A] to-emerald-600 hover:brightness-105 text-white font-bold text-xs shadow-[0_8px_20px_-4px_rgba(0,152,58,0.45)] cursor-pointer transition-all hover:-translate-y-0.5"
          title="Anul Copy Centre — Fotokopi, Print, Jilid & ATK"
        >
          <Printer className="w-3.5 h-3.5 text-[#FFE600]" />
          <span>Anul Copy</span>
        </button>

        <div className="glass-hud rounded-full p-1 flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleLang}
            className="px-2.5 py-1 rounded-full hover:bg-slate-900/8 text-xs font-extrabold text-slate-800 cursor-pointer transition-colors"
            aria-label="Toggle language"
          >
            {lang.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={onSwitchTo2D}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            title={isId ? 'Buka Mode Ringkas 2D' : 'Open 2D Summary Mode'}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isId ? 'Ringkas 2D' : '2D View'}</span>
          </button>
          <a
            href={PROFILE_INFO.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full hover:bg-slate-900/8 text-slate-800 text-xs font-bold transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-amber-600" />
            CV
          </a>
        </div>
      </div>

      {/* LIVE FURNITURE / PET ACTION TOAST */}
      {!activeZone && toastMessage && (
        <div className="fixed top-[72px] sm:top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none animate-soft-pop">
          <div className="glass-hud inline-flex items-center gap-2 px-4 py-2 rounded-full text-slate-900 font-bold text-xs whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* CENTER-BOTTOM CONTEXTUAL ACTION PILLS: Sitting / Walking / Nearby Furniture & Zone */}
      {!activeZone && sittingSeat ? (
        <div className="fixed bottom-[174px] sm:bottom-[86px] left-1/2 -translate-x-1/2 z-20 pointer-events-auto animate-soft-pop">
          <div className="glass-hud inline-flex items-center gap-2.5 pl-3.5 pr-1.5 py-1.5 rounded-full text-xs font-bold text-slate-800 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.7)]" />
            <span>
              {isId ? 'Duduk:' : 'Seated:'} {sittingSeat.label[lang]}
            </span>
            <button
              type="button"
              onClick={onStandUp}
              className="px-3 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer transition-colors"
            >
              {isId ? 'Berdiri' : 'Stand Up'}
            </button>
          </div>
        </div>
      ) : !activeZone && walkingMeta ? (
        <div className="fixed bottom-[174px] sm:bottom-[86px] left-1/2 -translate-x-1/2 z-20 pointer-events-auto animate-soft-pop">
          <div className="glass-hud inline-flex items-center gap-2.5 pl-3.5 pr-1.5 py-1.5 rounded-full text-xs font-bold text-slate-800 whitespace-nowrap">
            <ZoneIcon zoneId={walkingMeta.id} className="w-3.5 h-3.5 text-teal-600" />
            <span>
              {isId ? 'Menuju' : 'Walking to'} {walkingMeta.shortLabel[lang]}...
            </span>
            <button
              type="button"
              onClick={() => onOpenZoneNow(walkingMeta.id)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold cursor-pointer transition-colors"
            >
              <Zap className="w-3 h-3 fill-current" />
              {isId ? 'Buka Langsung' : 'Open Now'}
            </button>
          </div>
        </div>
      ) : (
        !activeZone &&
        (nearbyMeta || nearbySeat || nearbyCompanion || nearAnulBooth) && (
          <div className="fixed bottom-[174px] sm:bottom-[86px] left-1/2 -translate-x-1/2 z-20 pointer-events-auto flex flex-wrap items-center justify-center gap-2 max-w-[92vw] animate-soft-pop">
            {nearbyCompanion && (
              <>
                <button
                  type="button"
                  onClick={() => onInteractCompanion(nearbyCompanion.id, 'primary')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap transition-transform hover:-translate-y-0.5 ${
                    nearbyCompanion.kind === 'cat'
                      ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-[0_10px_24px_-4px_rgba(244,63,94,0.45)]'
                      : nearbyCompanion.id === 'barista'
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-[0_10px_24px_-4px_rgba(245,158,11,0.45)]'
                        : 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-[0_10px_24px_-4px_rgba(99,102,241,0.45)]'
                  }`}
                >
                  {nearbyCompanion.kind === 'cat' ? (
                    <Heart className="w-3.5 h-3.5 fill-current shrink-0" />
                  ) : nearbyCompanion.id === 'barista' ? (
                    <Coffee className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{nearbyCompanion.primaryLabel[lang]}</span>
                </button>
                {nearbyCompanion.secondaryLabel && (
                  <button
                    type="button"
                    onClick={() => onInteractCompanion(nearbyCompanion.id, 'secondary')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 font-bold text-xs sm:text-sm shadow-[0_10px_20px_-4px_rgba(251,191,36,0.45)] cursor-pointer whitespace-nowrap transition-transform hover:-translate-y-0.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>{nearbyCompanion.secondaryLabel[lang]}</span>
                  </button>
                )}
              </>
            )}
            {nearbySeat && (
              <button
                type="button"
                onClick={() => onSitSeatNow(nearbySeat)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-105 text-white font-bold text-xs sm:text-sm shadow-[0_10px_24px_-4px_rgba(20,184,166,0.5)] cursor-pointer whitespace-nowrap transition-transform hover:-translate-y-0.5"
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#00983A] to-emerald-600 hover:brightness-105 text-white font-bold text-xs sm:text-sm shadow-[0_10px_24px_-4px_rgba(0,152,58,0.45)] cursor-pointer whitespace-nowrap transition-transform hover:-translate-y-0.5"
              >
                <Printer className="w-4 h-4 text-[#FFE600] shrink-0" />
                <span>Anul Copy Centre →</span>
              </button>
            )}
            {nearbyMeta && (
              <button
                type="button"
                onClick={() => onOpenZoneNow(nearbyMeta.id)}
                className="glass-hud inline-flex items-center gap-2 px-4 py-2 rounded-full hover:bg-white text-slate-900 font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap transition-transform hover:-translate-y-0.5"
              >
                <span className="px-1.5 py-0.5 rounded-md bg-slate-900 text-white font-mono-tech text-[10px]">
                  E
                </span>
                <ZoneIcon zoneId={nearbyMeta.id} className="w-4 h-4 text-teal-600 shrink-0" />
                <span>
                  {isId ? 'Buka' : 'Open'} {nearbyMeta.shortLabel[lang]} →
                </span>
              </button>
            )}
          </div>
        )
      )}

      {/* BOTTOM-LEFT: Sleek Translucent Free Fire-Style Analog Joystick */}
      <div className="fixed bottom-[66px] left-0 z-20">
        <VirtualJoystick
          analogRef={analogRef}
          onInteract={onFirstInteraction}
          ariaLabel={isId ? 'Analog arah jalan 360 derajat' : '360-degree movement analog stick'}
        />
      </div>

      {/* BOTTOM-RIGHT STACK: Frosted Camera Rail + Sleek WhatsApp Pill */}
      <div className="fixed bottom-[78px] right-3.5 z-20 flex flex-col items-end gap-2">
        <div className="glass-hud flex flex-col gap-1 rounded-2xl p-1.5">
          <button
            type="button"
            onClick={onToggleRoof}
            className={`w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
              forceOpenRoof
                ? 'bg-teal-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-900/8'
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
            {forceOpenRoof ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => onCameraAction('zoomIn')}
            className="w-8 h-8 rounded-xl text-slate-700 hover:bg-slate-900/8 flex items-center justify-center cursor-pointer transition-colors"
            title={isId ? 'Perbesar (Zoom In)' : 'Zoom In'}
            aria-label="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onCameraAction('zoomOut')}
            className="w-8 h-8 rounded-xl text-slate-700 hover:bg-slate-900/8 flex items-center justify-center cursor-pointer transition-colors"
            title={isId ? 'Perkecil (Zoom Out)' : 'Zoom Out'}
            aria-label="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onCameraAction('reset')}
            className="w-8 h-8 rounded-xl text-slate-700 hover:bg-slate-900/8 flex items-center justify-center cursor-pointer transition-colors"
            title={isId ? 'Reset Sudut Kamera' : 'Reset Camera View'}
            aria-label="Reset camera"
          >
            <RotateCcw className="w-4 h-4" />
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
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 hover:brightness-105 text-white font-bold text-xs shadow-[0_10px_22px_-4px_rgba(16,185,129,0.5)] transition-transform hover:-translate-y-0.5"
        >
          <MessageCircle className="w-4 h-4 fill-current" />
          <span className="hidden sm:inline">WhatsApp</span>
          <span className="sm:hidden">WA</span>
        </a>
      </div>

      {/* BOTTOM-CENTER: Floating Spatial Open-World Fast-Travel Dock */}
      <nav
        aria-label="Zona Kantor Virtual"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[95vw]"
      >
        <div className="glass-hud flex items-center gap-1 rounded-full px-2 py-1.5 overflow-x-auto no-scrollbar">
          {ORDERED_ZONES.map((z) => {
            const isActive = activeZone === z.id || walkingToZone === z.id;
            const isNear = nearbyZone === z.id;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => onFastTravel(z.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : isNear
                      ? 'bg-teal-500/15 text-teal-800 ring-1 ring-teal-500/35'
                      : 'text-slate-700 hover:bg-slate-900/6 hover:text-slate-900'
                }`}
              >
                <ZoneIcon
                  zoneId={z.id}
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-teal-300' : isNear ? 'text-teal-600' : 'text-slate-500'
                  }`}
                />
                <span>{z.shortLabel[lang]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
