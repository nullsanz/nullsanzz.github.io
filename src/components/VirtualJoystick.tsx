import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import type { DpadVector } from '../scene3d/WorldScene';

interface VirtualJoystickProps {
  analogRef: MutableRefObject<DpadVector>;
  onInteract?: () => void;
  ariaLabel: string;
}

const MAX_RADIUS = 38;
const DEADZONE = 0.06;

/**
 * Free Fire-style Floating Virtual Analog Joystick:
 * - Generous bottom-left touch/mouse zone (164x164px)
 * - Dynamic origin snaps smoothly to where your thumb lands
 * - Direct DOM transform + mutable ref writes (ZERO React re-renders at 60-120Hz!)
 * - Supports both mobile TouchEvent (passive: false) and desktop mouse drag
 */
export function VirtualJoystick({ analogRef, onInteract, ariaLabel }: VirtualJoystickProps) {
  const zoneRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);

  const activeTouchIdRef = useRef<number | null>(null);
  const mouseActiveRef = useRef(false);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const interactedRef = useRef(false);
  const onInteractRef = useRef(onInteract);
  onInteractRef.current = onInteract;

  useEffect(() => {
    const zone = zoneRef.current;
    const base = baseRef.current;
    const knob = knobRef.current;
    const arrow = arrowRef.current;
    if (!zone || !base || !knob || !arrow) return;

    const resetVisualAndVector = () => {
      activeTouchIdRef.current = null;
      mouseActiveRef.current = false;
      analogRef.current.x = 0;
      analogRef.current.z = 0;

      base.style.transform = 'translate3d(0px, 0px, 0)';
      base.style.opacity = '0.86';
      knob.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
      knob.style.backgroundColor = 'rgba(255, 255, 255, 0.92)';
      knob.style.boxShadow = '0 6px 18px rgba(15, 23, 42, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.95)';
      arrow.style.opacity = '0';
      zone.dataset.active = 'false';
      zone.dataset.mag = '0';
    };

    const startAt = (clientX: number, clientY: number) => {
      const rect = zone.getBoundingClientRect();
      // Default resting center of base inside the 164x164 zone (bottom-left aligned)
      const restCx = rect.left + 58;
      const restCy = rect.bottom - 58;

      // Clamp floating origin safely inside the zone so ring never clips offscreen
      const ox = Math.max(rect.left + 44, Math.min(rect.right - 44, clientX));
      const oy = Math.max(rect.top + 44, Math.min(rect.bottom - 44, clientY));
      originRef.current = { x: ox, y: oy };

      base.style.transform = `translate3d(${ox - restCx}px, ${oy - restCy}px, 0)`;
      base.style.opacity = '1';
      knob.style.transform = 'translate3d(0px, 0px, 0) scale(0.94)';
      knob.style.backgroundColor = '#14b8a6';
      knob.style.boxShadow = '0 0 20px rgba(20, 184, 166, 0.55), 0 4px 12px rgba(15, 23, 42, 0.2)';
      zone.dataset.active = 'true';

      if (!interactedRef.current) {
        interactedRef.current = true;
        onInteractRef.current?.();
      }
      moveAt(clientX, clientY);
    };

    const moveAt = (clientX: number, clientY: number) => {
      const rawDx = clientX - originRef.current.x;
      const rawDy = clientY - originRef.current.y;
      const dist = Math.hypot(rawDx, rawDy);
      const clamped = Math.min(dist, MAX_RADIUS);
      const angle = Math.atan2(rawDy, rawDx);

      const kx = dist > 0.001 ? Math.cos(angle) * clamped : 0;
      const ky = dist > 0.001 ? Math.sin(angle) * clamped : 0;
      knob.style.transform = `translate3d(${kx}px, ${ky}px, 0) scale(0.94)`;

      const normMag = clamped / MAX_RADIUS;
      zone.dataset.mag = String(Math.round(normMag * 100));

      if (normMag < DEADZONE) {
        analogRef.current.x = 0;
        analogRef.current.z = 0;
        arrow.style.opacity = '0';
        return;
      }

      // Smooth responsive analog curve (gentle precision near center, brisk sprint at edge)
      const lin = (normMag - DEADZONE) / (1 - DEADZONE);
      const curved = 0.25 * lin + 0.75 * lin * lin;
      analogRef.current.x = Math.cos(angle) * curved;
      analogRef.current.z = Math.sin(angle) * curved;

      const deg = (angle * 180) / Math.PI + 90;
      arrow.style.opacity = '1';
      arrow.style.transform = `rotate(${deg}deg)`;
    };

    // --- Native Touch Handlers (passive: false for zero mobile scroll lag) ---
    const onTouchStart = (e: TouchEvent) => {
      e.stopPropagation();
      e.preventDefault();
      if (activeTouchIdRef.current !== null) return;
      const touch = e.changedTouches[0];
      if (!touch) return;
      activeTouchIdRef.current = touch.identifier;
      startAt(touch.clientX, touch.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (activeTouchIdRef.current === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === activeTouchIdRef.current) {
          e.stopPropagation();
          e.preventDefault();
          moveAt(t.clientX, t.clientY);
          break;
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (activeTouchIdRef.current === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeTouchIdRef.current) {
          resetVisualAndVector();
          break;
        }
      }
    };

    // --- Desktop Mouse Handlers (isolated from 3D canvas camera orbit) ---
    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      mouseActiveRef.current = true;
      startAt(e.clientX, e.clientY);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!mouseActiveRef.current) return;
      e.stopPropagation();
      moveAt(e.clientX, e.clientY);
    };

    const onMouseUp = () => {
      if (!mouseActiveRef.current) return;
      resetVisualAndVector();
    };

    zone.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);

    zone.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('blur', resetVisualAndVector);

    return () => {
      zone.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);

      zone.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('blur', resetVisualAndVector);
      resetVisualAndVector();
    };
  }, [analogRef]);

  return (
    <div
      ref={zoneRef}
      onPointerDown={(e) => e.stopPropagation()}
      role="slider"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      data-active="false"
      data-mag="0"
      className="relative w-[156px] h-[156px] sm:w-[168px] sm:h-[168px] select-none touch-none cursor-grab active:cursor-grabbing"
    >
      {/* Sleek Translucent Frosted Game Analog Ring */}
      <div
        ref={baseRef}
        style={{ opacity: 0.86 }}
        className="pointer-events-none absolute left-3 bottom-3 w-[94px] h-[94px] rounded-full border border-white/75 bg-white/35 backdrop-blur-md shadow-[0_10px_28px_rgba(15,23,42,0.2),inset_0_1px_1px_rgba(255,255,255,0.85)] flex items-center justify-center will-change-transform"
      >
        {/* Subtle Inner Track Ring */}
        <div className="absolute inset-2.5 rounded-full border border-dashed border-slate-900/15" />

        {/* Live 360-Degree Directional Glow Indicator */}
        <div
          ref={arrowRef}
          style={{ opacity: 0 }}
          className="absolute inset-0 flex items-start justify-center pt-1 transition-opacity duration-75"
        >
          <span className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[7px] border-b-teal-500 drop-shadow-[0_0_4px_rgba(20,184,166,0.7)]" />
        </div>

        {/* Smooth Draggable Frosted Thumb Knob */}
        <div
          ref={knobRef}
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            boxShadow: '0 6px 18px rgba(15, 23, 42, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.95)',
          }}
          className="w-11 h-11 rounded-full border border-white/90 flex items-center justify-center will-change-transform transition-colors duration-100"
        >
          <span className="w-3.5 h-3.5 rounded-full bg-slate-900/10 ring-1 ring-slate-900/10" />
        </div>
      </div>
    </div>
  );
}
