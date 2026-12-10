import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Lang, ZoneId } from './data/portfolioData';
import type { CompanionId, CompanionTarget, SeatTarget } from './scene3d/navigation';
import type { CompanionSignal } from './scene3d/props/StudioLivingProps';
import { TIME_CYCLE_ORDER, computeSolarState } from './scene3d/timeOfDay';
import type { TimeMode } from './scene3d/timeOfDay';
import { WorldCanvas } from './scene3d/WorldScene';
import type { CameraCommand, DpadVector, FastTravelRequest, SitSeatRequest } from './scene3d/WorldScene';
import { AnulCopyModal } from './components/AnulCopyModal';
import { Fallback2DView } from './components/Fallback2DView';
import { HudOverlay } from './components/HudOverlay';
import { LightboxModal } from './components/PortfolioSections';
import type { LightboxState } from './components/PortfolioSections';
import { ShowcaseModal } from './components/ShowcaseModal';

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function App() {
  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(() =>
    detectWebGLSupport() ? '3d' : '2d',
  );
  const [lang, setLang] = useState<Lang>('id');
  const [timeMode, setTimeMode] = useState<TimeMode>('auto');
  const [clockNow, setClockNow] = useState<Date>(() => new Date());
  const [forceOpenRoof, setForceOpenRoof] = useState<boolean>(false);

  const [activeZone, setActiveZone] = useState<ZoneId | null>(null);
  const [showAnulModal, setShowAnulModal] = useState<boolean>(false);
  const [nearbyZone, setNearbyZone] = useState<ZoneId | null>(null);
  const [nearbySeat, setNearbySeat] = useState<SeatTarget | null>(null);
  const [nearbyCompanion, setNearbyCompanion] = useState<CompanionTarget | null>(null);
  const [nearAnulBooth, setNearAnulBooth] = useState<boolean>(false);
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null);
  const [walkingToZone, setWalkingToZone] = useState<ZoneId | null>(null);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [currentLocation, setCurrentLocation] = useState<string>('LUAR · Halaman Depan');
  const [fastTravelRequest, setFastTravelRequest] = useState<FastTravelRequest | null>(null);
  const [sitSeatRequest, setSitSeatRequest] = useState<SitSeatRequest | null>(null);
  const [companionSignal, setCompanionSignal] = useState<CompanionSignal | null>(null);
  const [holdingCoffee, setHoldingCoffee] = useState<boolean>(false);
  const [playerHappyPulse, setPlayerHappyPulse] = useState<number>(0);
  const coffeeTimerRef = useRef<number | null>(null);
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const [sittingSeat, setSittingSeat] = useState<SeatTarget | null>(null);
  const [standUpNonce, setStandUpNonce] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [sceneReady, setSceneReady] = useState<boolean>(false);

  // Sync live solar clock every 30s so sky & sun arc track actual local time automatically
  useEffect(() => {
    const id = window.setInterval(() => setClockNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const solar = useMemo(() => computeSolarState(clockNow, timeMode), [clockNow, timeMode]);

  const handleActionToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

  const handleCycleTimeMode = useCallback(() => {
    setHasInteracted(true);
    setTimeMode((prev) => {
      const idx = TIME_CYCLE_ORDER.indexOf(prev);
      const next = TIME_CYCLE_ORDER[(idx + 1) % TIME_CYCLE_ORDER.length];
      const preview = computeSolarState(new Date(), next);
      handleActionToast(
        next === 'auto'
          ? lang === 'id'
            ? `Waktu Otomatis (Jam Aktual: ${preview.label.id})`
            : `Auto Real-Time (${preview.label.en})`
          : lang === 'id'
            ? `Pratinjau Suasana: ${preview.label.id}`
            : `Preview Lighting: ${preview.label.en}`,
      );
      return next;
    });
  }, [handleActionToast, lang]);

  const handleSitSeatNow = useCallback((seat: SeatTarget) => {
    setHasInteracted(true);
    setSitSeatRequest({ seat, nonce: Date.now() });
  }, []);

  const handleInteractCompanion = useCallback((id: CompanionId, action: 'primary' | 'secondary') => {
    setHasInteracted(true);
    setCompanionSignal({ id, action, nonce: Date.now() });
    if (id === 'lukman') {
      setPlayerHappyPulse((p) => p + 1);
    }
  }, []);

  const handleServeCoffee = useCallback(
    (drinkName: string) => {
      setHoldingCoffee(true);
      handleActionToast(
        lang === 'id'
          ? `Barista menyajikan ${drinkName} hangat! Selamat menikmati!`
          : `Barista served fresh ${drinkName}! Enjoy your coffee!`,
      );
      if (coffeeTimerRef.current) window.clearTimeout(coffeeTimerRef.current);
      coffeeTimerRef.current = window.setTimeout(() => setHoldingCoffee(false), 16000);
    },
    [handleActionToast, lang],
  );

  // Zero-lag mutable ref shared between Free Fire-style Analog Joystick & 3D World loop
  const analogRef = useRef<DpadVector>({ x: 0, z: 0 });

  useEffect(() => {
    setCurrentLocation(lang === 'id' ? 'LUAR · Halaman Depan' : 'OUTDOOR · Front Terrace');
  }, [lang]);

  const handleFastTravel = useCallback((zoneId: ZoneId) => {
    setActiveZone(null);
    setHasInteracted(true);
    setFastTravelRequest({ zoneId, nonce: Date.now() });
  }, []);

  const handleOpenZone = useCallback((zoneId: ZoneId) => {
    setWalkingToZone(null);
    setHasInteracted(true);
    setActiveZone(zoneId);
  }, []);

  const handleCameraAction = useCallback((type: 'reset' | 'zoomIn' | 'zoomOut') => {
    setHasInteracted(true);
    setCameraCommand({ type, nonce: Date.now() });
  }, []);

  const handleFirstInteraction = useCallback(() => {
    setHasInteracted(true);
  }, []);

  return (
    <>
      {viewMode === '2d' ? (
        <Fallback2DView
          lang={lang}
          webglSupported={webglSupported}
          onToggleLang={() => setLang((l) => (l === 'id' ? 'en' : 'id'))}
          onSwitchTo3D={() => setViewMode('3d')}
          onOpenLightbox={setLightbox}
        />
      ) : (
        <div className="relative w-screen h-screen overflow-hidden bg-[#9ed4ef]">
          {!sceneReady && (
            <div className="fixed inset-0 z-10 flex flex-col items-center justify-center bg-gradient-to-b from-sky-50 to-slate-100 pointer-events-none">
              <div className="glass-hud inline-flex items-center gap-3 px-5 py-3 rounded-2xl text-slate-800 font-bold text-sm">
                <span className="w-4 h-4 rounded-full border-2 border-teal-500 border-t-transparent animate-spin" />
                <span>{lang === 'id' ? 'Memuat Kantor Virtual 3D...' : 'Loading 3D Virtual Studio...'}</span>
              </div>
            </div>
          )}

          <Suspense fallback={null}>
            <WorldCanvas
              lang={lang}
              solar={solar}
              forceOpenRoof={forceOpenRoof}
              activeZone={activeZone}
              fastTravelRequest={fastTravelRequest}
              sitSeatRequest={sitSeatRequest}
              companionSignal={companionSignal}
              holdingCoffee={holdingCoffee}
              playerHappyPulse={playerHappyPulse}
              cameraCommand={cameraCommand}
              standUpNonce={standUpNonce}
              analogRef={analogRef}
              onOpenZone={handleOpenZone}
              onOpenAnulCopy={() => {
                setHasInteracted(true);
                setShowAnulModal(true);
              }}
              onServeCoffee={handleServeCoffee}
              onNearbyZoneChange={setNearbyZone}
              onNearbySeatChange={setNearbySeat}
              onNearbyCompanionChange={setNearbyCompanion}
              onNearAnulChange={setNearAnulBooth}
              onHoverZoneChange={setHoveredZone}
              onWalkingToZoneChange={setWalkingToZone}
              onLocationChange={setCurrentLocation}
              onSittingChange={setSittingSeat}
              onActionToast={handleActionToast}
              onFirstInteraction={handleFirstInteraction}
              onSceneReady={() => setSceneReady(true)}
            />
          </Suspense>

          <HudOverlay
            lang={lang}
            solar={solar}
            forceOpenRoof={forceOpenRoof}
            currentLocation={currentLocation}
            nearbyZone={nearbyZone}
            nearbySeat={nearbySeat}
            nearbyCompanion={nearbyCompanion}
            nearAnulBooth={nearAnulBooth}
            hoveredZone={hoveredZone}
            walkingToZone={walkingToZone}
            activeZone={activeZone}
            sittingSeat={sittingSeat}
            toastMessage={toastMessage}
            hasInteracted={hasInteracted}
            analogRef={analogRef}
            onToggleLang={() => setLang((l) => (l === 'id' ? 'en' : 'id'))}
            onCycleTimeMode={handleCycleTimeMode}
            onToggleRoof={() => setForceOpenRoof((r) => !r)}
            onSwitchTo2D={() => setViewMode('2d')}
            onFastTravel={handleFastTravel}
            onOpenZoneNow={handleOpenZone}
            onOpenAnulCopy={() => {
              setHasInteracted(true);
              setShowAnulModal(true);
            }}
            onInteractCompanion={handleInteractCompanion}
            onSitSeatNow={handleSitSeatNow}
            onStandUp={() => setStandUpNonce((n) => n + 1)}
            onCameraAction={handleCameraAction}
            onFirstInteraction={handleFirstInteraction}
          />

          {activeZone && (
            <ShowcaseModal
              zoneId={activeZone}
              lang={lang}
              onClose={() => setActiveZone(null)}
              onSelectZone={handleOpenZone}
              onOpenLightbox={setLightbox}
            />
          )}

          {showAnulModal && (
            <AnulCopyModal lang={lang} onClose={() => setShowAnulModal(false)} />
          )}
        </div>
      )}

      {lightbox && (
        <LightboxModal
          state={lightbox}
          onClose={() => setLightbox(null)}
          onNavigate={(nextIndex) => setLightbox((prev) => (prev ? { ...prev, index: nextIndex } : null))}
        />
      )}
    </>
  );
}

export default App;
