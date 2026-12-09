import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { Lang, ZoneId } from './data/portfolioData';
import type { SeatTarget } from './scene3d/navigation';
import { WorldCanvas } from './scene3d/WorldScene';
import type { CameraCommand, DpadVector, FastTravelRequest } from './scene3d/WorldScene';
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
  const [nightMode, setNightMode] = useState<boolean>(false);
  const [forceOpenRoof, setForceOpenRoof] = useState<boolean>(false);

  const [activeZone, setActiveZone] = useState<ZoneId | null>(null);
  const [nearbyZone, setNearbyZone] = useState<ZoneId | null>(null);
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null);
  const [walkingToZone, setWalkingToZone] = useState<ZoneId | null>(null);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [currentLocation, setCurrentLocation] = useState<string>('LUAR · Halaman Depan');
  const [fastTravelRequest, setFastTravelRequest] = useState<FastTravelRequest | null>(null);
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const [sittingSeat, setSittingSeat] = useState<SeatTarget | null>(null);
  const [standUpNonce, setStandUpNonce] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [sceneReady, setSceneReady] = useState<boolean>(false);

  const handleActionToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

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
            <div className="fixed inset-0 z-10 flex flex-col items-center justify-center bg-[#FFFDF7] pointer-events-none">
              <div className="px-4 py-2 rounded-xl border-[2.5px] border-black bg-[#FFE66D] nb-shadow-sm font-black text-sm">
                {lang === 'id' ? 'Memuat Kantor Virtual 3D...' : 'Loading 3D Virtual Studio...'}
              </div>
            </div>
          )}

          <Suspense fallback={null}>
            <WorldCanvas
              lang={lang}
              nightMode={nightMode}
              forceOpenRoof={forceOpenRoof}
              activeZone={activeZone}
              fastTravelRequest={fastTravelRequest}
              cameraCommand={cameraCommand}
              standUpNonce={standUpNonce}
              analogRef={analogRef}
              onOpenZone={handleOpenZone}
              onNearbyZoneChange={setNearbyZone}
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
            nightMode={nightMode}
            forceOpenRoof={forceOpenRoof}
            currentLocation={currentLocation}
            nearbyZone={nearbyZone}
            hoveredZone={hoveredZone}
            walkingToZone={walkingToZone}
            activeZone={activeZone}
            sittingSeat={sittingSeat}
            toastMessage={toastMessage}
            hasInteracted={hasInteracted}
            analogRef={analogRef}
            onToggleLang={() => setLang((l) => (l === 'id' ? 'en' : 'id'))}
            onToggleNight={() => setNightMode((n) => !n)}
            onToggleRoof={() => setForceOpenRoof((r) => !r)}
            onSwitchTo2D={() => setViewMode('2d')}
            onFastTravel={handleFastTravel}
            onOpenZoneNow={handleOpenZone}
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
