import { Dices, Glasses, Headphones, Play, Sparkles, X } from 'lucide-react';
import type { Lang } from '../data/portfolioData';
import {
  AVATAR_PRESETS,
  HAIR_COLORS,
  HIJAB_COLORS,
  PANTS_COLORS,
  SHIRT_COLORS,
  SKIN_COLORS,
  randomizeAvatar,
} from '../scene3d/avatarConfig';
import type { AvatarAppearance, HairStyle, ShirtStyle } from '../scene3d/avatarConfig';
import { AvatarPreviewCanvas } from '../scene3d/WorldScene';

interface AvatarCreatorModalProps {
  lang: Lang;
  appearance: AvatarAppearance;
  onChange: (next: AvatarAppearance) => void;
  onConfirm: () => void;
  onSkip: () => void;
}

const HAIR_OPTIONS: Array<{ id: HairStyle; label: { id: string; en: string } }> = [
  { id: 'pendek', label: { id: 'Pendek', en: 'Short' } },
  { id: 'jabrik', label: { id: 'Jabrik', en: 'Spiky' } },
  { id: 'panjang', label: { id: 'Panjang', en: 'Long' } },
  { id: 'hijab', label: { id: 'Hijab', en: 'Hijab' } },
];

const SHIRT_OPTIONS: Array<{ id: ShirtStyle; label: { id: string; en: string } }> = [
  { id: 'hoodie', label: { id: 'Hoodie', en: 'Hoodie' } },
  { id: 'polo', label: { id: 'Polo', en: 'Polo' } },
];

export function AvatarCreatorModal({
  lang,
  appearance,
  onChange,
  onConfirm,
  onSkip,
}: AvatarCreatorModalProps) {
  const isId = lang === 'id';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={isId ? 'Buat karaktermu' : 'Create your character'}
    >
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto nb-scroll bg-[#FFFDF7] border-[3px] border-black nb-shadow rounded-2xl p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFE66D] border-2 border-black text-xs font-extrabold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              NULLSANZ.DEV · 3D STUDIO
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-zinc-900 mt-1.5">
              {isId ? 'Buat karaktermu dulu yuk!' : 'Customize your visitor avatar'}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 font-semibold">
              {isId
                ? 'Jelajahi kantor virtual Lukmanul Hakim sambil kenalan dengan 8+ software & 43 karya multimedia.'
                : 'Walk around Lukmanul Hakim’s virtual studio to explore 8+ flagship apps & 43 multimedia works.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="shrink-0 w-9 h-9 rounded-lg border-2 border-black bg-white hover:bg-zinc-100 flex items-center justify-center nb-shadow-sm cursor-pointer"
            title={isId ? 'Lewati' : 'Skip'}
            aria-label={isId ? 'Lewati kustomisasi' : 'Skip customization'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* Live 3D Chibi Preview */}
          <div className="md:col-span-5 flex flex-col">
            <div className="relative h-56 sm:h-72 md:h-full min-h-[225px] rounded-xl border-[2.5px] border-black overflow-hidden bg-[#edf6ec]">
              <AvatarPreviewCanvas appearance={appearance} />
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/95 border-2 border-black text-[11px] font-extrabold tracking-wide whitespace-nowrap">
                {isId ? 'Preview Karakter 3D' : '3D Character Preview'}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="md:col-span-7 space-y-3 text-sm">
            {/* 1-Click Presets */}
            <div>
              <div className="font-extrabold text-zinc-800 text-xs mb-1.5 uppercase tracking-wide">
                {isId ? 'Preset Cepat 1-Klik' : 'Quick 1-Click Presets'}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onChange({ ...preset.appearance })}
                    className="py-1.5 px-2 rounded-lg border-2 border-black bg-[#FAF8F2] hover:bg-[#FFE66D] font-extrabold text-xs cursor-pointer transition-colors"
                  >
                    {preset.label[lang]}
                  </button>
                ))}
              </div>
            </div>

            {/* Skin */}
            <div>
              <div className="font-extrabold text-zinc-800 mb-1.5">
                {isId ? 'Warna kulit' : 'Skin tone'}
              </div>
              <div className="flex flex-wrap gap-2">
                {SKIN_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChange({ ...appearance, skin: c })}
                    style={{ backgroundColor: c }}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                      appearance.skin === c
                        ? 'border-black scale-110 ring-2 ring-[#4ECDC4]'
                        : 'border-black/40 hover:scale-105'
                    }`}
                    aria-label={`Skin color ${c}`}
                  />
                ))}
              </div>
            </div>

            {/* Hair / Hijab style */}
            <div>
              <div className="font-extrabold text-zinc-800 mb-1.5">
                {isId ? 'Rambut & Hijab' : 'Hair & Hijab'}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {HAIR_OPTIONS.map((opt) => {
                  const active = appearance.hairStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ ...appearance, hairStyle: opt.id })}
                      className={`py-1.5 px-2 rounded-lg border-2 border-black font-extrabold text-xs cursor-pointer transition-colors ${
                        active ? 'bg-[#FFE66D] nb-shadow-sm' : 'bg-white hover:bg-zinc-50'
                      }`}
                    >
                      {opt.label[lang]}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 flex flex-wrap gap-2 items-center">
                <span className="text-xs font-bold text-zinc-500 mr-1">
                  {appearance.hairStyle === 'hijab'
                    ? isId
                      ? 'Warna hijab:'
                      : 'Hijab:'
                    : isId
                      ? 'Warna rambut:'
                      : 'Hair:'}
                </span>
                {(appearance.hairStyle === 'hijab' ? HIJAB_COLORS : HAIR_COLORS).map((c) => {
                  const current =
                    appearance.hairStyle === 'hijab' ? appearance.hijabColor : appearance.hairColor;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        onChange(
                          appearance.hairStyle === 'hijab'
                            ? { ...appearance, hijabColor: c }
                            : { ...appearance, hairColor: c },
                        )
                      }
                      style={{ backgroundColor: c }}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                        current === c
                          ? 'border-black scale-110 ring-2 ring-[#4ECDC4]'
                          : 'border-black/40'
                      }`}
                      aria-label={`Head color ${c}`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Shirt style & colors */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-extrabold text-zinc-800">
                  {isId ? 'Atasan & Celana' : 'Outfit & Pants'}
                </span>
                <div className="flex gap-1.5">
                  {SHIRT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ ...appearance, shirtStyle: opt.id })}
                      className={`px-2.5 py-0.5 rounded-md border-2 border-black text-xs font-extrabold cursor-pointer ${
                        appearance.shirtStyle === opt.id ? 'bg-[#4ECDC4]' : 'bg-white'
                      }`}
                    >
                      {opt.label[lang]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 items-center mb-2">
                <span className="text-xs font-bold text-zinc-500 w-12">
                  {isId ? 'Baju:' : 'Top:'}
                </span>
                {SHIRT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChange({ ...appearance, shirtColor: c })}
                    style={{ backgroundColor: c }}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      appearance.shirtColor === c
                        ? 'border-black scale-110 ring-2 ring-[#FF6B6B]'
                        : 'border-black/40'
                    }`}
                    aria-label={`Shirt color ${c}`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-bold text-zinc-500 w-12">
                  {isId ? 'Celana:' : 'Pants:'}
                </span>
                {PANTS_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChange({ ...appearance, pantsColor: c })}
                    style={{ backgroundColor: c }}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      appearance.pantsColor === c
                        ? 'border-black scale-110 ring-2 ring-[#FFE66D]'
                        : 'border-black/40'
                    }`}
                    aria-label={`Pants color ${c}`}
                  />
                ))}
              </div>
            </div>

            {/* Accessories: Glasses & Studio Headset */}
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center justify-between p-2.5 rounded-xl border-2 border-black bg-white cursor-pointer select-none">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-zinc-800 text-xs">
                  <Glasses className="w-4 h-4 shrink-0" />
                  {isId ? 'Kacamata' : 'Glasses'}
                </span>
                <input
                  type="checkbox"
                  checked={appearance.glasses}
                  onChange={(e) => onChange({ ...appearance, glasses: e.target.checked })}
                  className="w-4 h-4 accent-black cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl border-2 border-black bg-white cursor-pointer select-none">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-zinc-800 text-xs">
                  <Headphones className="w-4 h-4 shrink-0" />
                  {isId ? 'Headset' : 'Headset'}
                </span>
                <input
                  type="checkbox"
                  checked={appearance.headset}
                  onChange={(e) => onChange({ ...appearance, headset: e.target.checked })}
                  className="w-4 h-4 accent-black cursor-pointer"
                />
              </label>
            </div>

            {/* Bottom actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onChange(randomizeAvatar())}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-zinc-100 font-extrabold text-xs sm:text-sm nb-shadow-sm cursor-pointer"
              >
                <Dices className="w-4 h-4" />
                {isId ? 'Acak' : 'Random'}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border-2 border-black bg-[#4ECDC4] hover:bg-[#3dbdb4] text-black font-black text-sm nb-shadow-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {isId ? 'Masuk ke Kantor 3D' : 'Enter 3D Studio'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
