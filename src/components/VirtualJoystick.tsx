import { useRef, useState } from 'react';
import type { DpadVector } from '../scene3d/WorldScene';

interface VirtualJoystickProps {
  onChange: (vec: DpadVector) => void;
  ariaLabel: string;
}

const MAX_RADIUS = 32;
const DEADZONE = 0.12;

export function VirtualJoystick({ onChange, ariaLabel }: VirtualJoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rawDx = clientX - cx;
    const rawDy = clientY - cy;
    const dist = Math.hypot(rawDx, rawDy);
    const clampedDist = Math.min(dist, MAX_RADIUS);
    const angle = Math.atan2(rawDy, rawDx);

    const kx = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const ky = dist > 0 ? Math.sin(angle) * clampedDist : 0;
    setKnobOffset({ x: kx, y: ky });

    const normMag = clampedDist / MAX_RADIUS;
    if (normMag < DEADZONE) {
      onChange({ x: 0, z: 0 });
      return;
    }
    const scaled = (normMag - DEADZONE) / (1 - DEADZONE);
    onChange({
      x: Math.cos(angle) * scaled,
      z: Math.sin(angle) * scaled,
    });
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setActive(false);
    setKnobOffset({ x: 0, y: 0 });
    onChange({ x: 0, z: 0 });
  };

  return (
    <div
      ref={baseRef}
      role="slider"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round((Math.hypot(knobOffset.x, knobOffset.y) / MAX_RADIUS) * 100)}
      tabIndex={0}
      onPointerDown={(e) => {
        e.stopPropagation();
        e.preventDefault();
        pointerIdRef.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        setActive(true);
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        e.stopPropagation();
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        e.stopPropagation();
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        resetStick();
      }}
      onPointerCancel={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        resetStick();
      }}
      className="relative w-[96px] h-[96px] sm:w-[104px] sm:h-[104px] rounded-full border-[2.5px] border-black bg-[#FFFDF7]/88 backdrop-blur-md nb-shadow select-none touch-none flex items-center justify-center cursor-grab active:cursor-grabbing"
    >
      {/* Subtle 360-degree inner guide ring & cardinal dots */}
      <div className="pointer-events-none absolute inset-2.5 rounded-full border border-dashed border-black/25" />
      <span className="pointer-events-none absolute top-1.5 w-1.5 h-1.5 rounded-full bg-black/35" />
      <span className="pointer-events-none absolute bottom-1.5 w-1.5 h-1.5 rounded-full bg-black/35" />
      <span className="pointer-events-none absolute left-1.5 w-1.5 h-1.5 rounded-full bg-black/35" />
      <span className="pointer-events-none absolute right-1.5 w-1.5 h-1.5 rounded-full bg-black/35" />

      {/* Draggable Analog Thumb Knob */}
      <div
        style={{
          transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
        }}
        className={`pointer-events-none w-11 h-11 rounded-full border-[2.5px] border-black flex items-center justify-center transition-colors ${
          active ? 'bg-[#4ECDC4] scale-95' : 'bg-[#FFE66D]'
        } nb-shadow-sm`}
      >
        <span className="w-3.5 h-3.5 rounded-full bg-black/15 border border-black/30" />
      </div>
    </div>
  );
}
