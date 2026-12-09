import { Suspense, useCallback, useEffect, useState } from 'react';
import type { Lang, ZoneId } from './data/portfolioData';
import { loadSavedAvatar, saveAvatar } from './scene3d/avatarConfig';
import type { AvatarAppearance } from './scene3d/avatarConfig';
import { WorldCanvas } from './scene3d/WorldScene';
import type { DpadVector, FastTravelRequest } from './scene3d/WorldScene';
import { AvatarCreatorModal } from './components/AvatarCreatorModal';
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

  const [appearance, setAppearance] = useState<AvatarAppearance>(() => loadSavedAvatar());
  const [showCreator, setShowCreator] = useState<boolean>(true);
  const [activeZone, setActiveZone] = useState<ZoneId | null>(null);
  const [nearbyZone, setNearbyZone] = useState<ZoneId | null>(null);
  const [currentLocation, setCurrentLocation] = useState<string>('Halaman Depan');
  const [fastTravelRequest, setFastTravelRequest] = useState<FastTravelRequest | null>(null);
  const [dpadVector, setDpadVector] = useState<DpadVector>({ x: 0, z: 0 });
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [sceneReady, setSceneReady] = useState<boolean>(false);

  useEffect(() => {
    setCurrentLocation(lang === 'id' ? 'Halaman Depan' : 'Front Courtyard');
  }, [lang]);

  const handleAppearanceChange = (next: AvatarAppearance) => {
    setAppearance(next);
    saveAvatar(next);
  };

  const handleConfirmCreator = () => {
    saveAvatar(appearance);
    setShowCreator(false);
  };

  const handleFastTravel = useCallback((zoneId: ZoneId) => {
    setActiveZone(null);
    setFastTravelRequest({ zoneId, nonce: Date.now() });
  }, []);

  const handleOpenZone = useCallback((zoneId: ZoneId) => {
    setActiveZone(zoneId);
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
              appearance={appearance}
              lang={lang}
              nightMode={nightMode}
              activeZone={activeZone}
              fastTravelRequest={fastTravelRequest}
              dpadVector={dpadVector}
              onOpenZone={handleOpenZone}
              onNearbyZoneChange={setNearbyZone}
              onLocationChange={setCurrentLocation}
              onSceneReady={() => setSceneReady(true)}
            />
          </Suspense>

          <HudOverlay
            lang={lang}
            nightMode={nightMode}
            currentLocation={currentLocation}
            nearbyZone={nearbyZone}
            activeZone={activeZone}
            onToggleLang={() => setLang((l) => (l === 'id' ? 'en' : 'id'))}
            onToggleNight={() => setNightMode((n) => !n)}
            onOpenCreator={() => setShowCreator(true)}
            onSwitchTo2D={() => setViewMode('2d')}
            onFastTravel={handleFastTravel}
            onOpenNearby={handleOpenZone}
            onDpadChange={setDpadVector}
          />

          {showCreator && (
            <AvatarCreatorModal
              lang={lang}
              appearance={appearance}
              onChange={handleAppearanceChange}
              onConfirm={handleConfirmCreator}
              onSkip={() => setShowCreator(false)}
            />
          )}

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
