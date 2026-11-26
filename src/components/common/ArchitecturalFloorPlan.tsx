import { useState } from 'react';
import { Compass, Layers } from 'lucide-react';
import type { FloorPlanLevel, FloorPlanRoom } from '@/types';
import { cn } from '@/utils/cn';

const ROOM_TONES: Record<
  NonNullable<FloorPlanRoom['tone']>,
  { fill: string; stroke: string; text: string; badge: string }
> = {
  living: {
    fill: '#F7F5EE',
    stroke: '#173F35',
    text: '#173F35',
    badge: 'bg-warm-white border-forest/30',
  },
  bedroom: {
    fill: '#EBF3EF',
    stroke: '#285C49',
    text: '#173F35',
    badge: 'bg-[#EBF3EF] border-emerald/30',
  },
  wet: {
    fill: '#E5EEF1',
    stroke: '#4B7482',
    text: '#24404A',
    badge: 'bg-[#E5EEF1] border-[#4B7482]/30',
  },
  outdoor: {
    fill: '#E4EFE8',
    stroke: '#285C49',
    text: '#1F5145',
    badge: 'bg-[#E4EFE8] border-emerald/30',
  },
  service: {
    fill: '#F4EFE3',
    stroke: '#BFA05E',
    text: '#5A4A24',
    badge: 'bg-[#F4EFE3] border-gold-dark/40',
  },
};

interface ArchitecturalFloorPlanProps {
  levels: FloorPlanLevel[];
  houseName: string;
}

export function ArchitecturalFloorPlan({ levels, houseName }: ArchitecturalFloorPlanProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentLevel = levels[activeIndex] ?? levels[0];

  if (!currentLevel) return null;

  return (
    <div className="rounded-2xl border border-forest/10 bg-surface p-6 shadow-card">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Denah Arsitektur</span>
          </div>
          <h3 className="mt-1 font-heading text-xl font-bold text-forest">
            {currentLevel.title}
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            Dimensi Kavling {currentLevel.lotWidth} × {currentLevel.lotLength} • Luas Lantai{' '}
            {currentLevel.area}
          </p>
        </div>

        {/* Floor Switcher */}
        <div className="inline-flex rounded-xl border border-forest/12 bg-warm-white p-1">
          {levels.map((level, idx) => (
            <button
              key={level.level}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                'rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer',
                activeIndex === idx
                  ? 'bg-forest text-white shadow-xs'
                  : 'text-charcoal/75 hover:text-forest',
              )}
            >
              Lantai {level.level}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Interactive SVG Architectural Plan */}
        <div className="rounded-2xl border border-forest/12 bg-warm-white/60 p-4 sm:p-6 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between text-[11px] font-medium text-muted">
            <span>Sketsa Tata Ruang — {houseName}</span>
            <span className="inline-flex items-center gap-1 text-forest">
              <Compass className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
              Arah Depan (Atas)
            </span>
          </div>

          <svg
            viewBox="0 0 270 300"
            role="img"
            aria-label={`Denah ${houseName} Lantai ${currentLevel.level}`}
            className="mx-auto w-full max-w-sm rounded-xl border border-forest/15 bg-white p-2 shadow-2xs"
          >
            {/* Subtle architectural grid background */}
            <defs>
              <pattern id="bp-grid" width="15" height="15" patternUnits="userSpaceOnUse">
                <path
                  d="M 15 0 L 0 0 0 15"
                  fill="none"
                  stroke="#173F35"
                  strokeOpacity="0.06"
                  strokeWidth="0.6"
                />
              </pattern>
            </defs>
            <rect x="0" y="0" width="270" height="300" fill="url(#bp-grid)" />

            {/* Outer lot perimeter */}
            <rect
              x="6"
              y="6"
              width="258"
              height="288"
              rx="4"
              fill="none"
              stroke="#173F35"
              strokeWidth="1.5"
              strokeDasharray="4 3"
              strokeOpacity="0.4"
            />

            {/* Rooms */}
            {currentLevel.rooms.map((room) => {
              const tone = ROOM_TONES[room.tone ?? 'living'];
              const centerX = room.x + room.width / 2;
              const centerY = room.y + room.height / 2;
              return (
                <g key={room.name}>
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.width}
                    height={room.height}
                    rx="4"
                    fill={tone.fill}
                    stroke={tone.stroke}
                    strokeWidth="1.35"
                  />
                  <text
                    x={centerX}
                    y={room.height < 40 ? centerY - 2 : centerY - 5}
                    textAnchor="middle"
                    fill={tone.text}
                    fontSize={room.width < 95 ? '7.2' : '8.2'}
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {room.name}
                  </text>
                  <text
                    x={centerX}
                    y={room.height < 40 ? centerY + 8 : centerY + 8}
                    textAnchor="middle"
                    fill="#5A6560"
                    fontSize="6.8"
                    fontFamily="Inter, sans-serif"
                  >
                    {room.size}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Room Dimension Breakdown */}
        <div className="space-y-4 lg:col-span-5">
          <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-forest">
            Rincian Ruang Lantai {currentLevel.level}
          </h4>
          <ul className="divide-y divide-forest/8 rounded-xl border border-forest/10 bg-warm-white/40">
            {currentLevel.rooms.map((room) => {
              const tone = ROOM_TONES[room.tone ?? 'living'];
              return (
                <li
                  key={room.name}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                >
                  <span className="inline-flex items-center gap-2.5 text-charcoal">
                    <span
                      className={cn('h-3 w-3 shrink-0 rounded-xs border', tone.badge)}
                      aria-hidden="true"
                    />
                    <span className="font-medium">{room.name}</span>
                  </span>
                  <span className="text-xs font-semibold text-muted">{room.size}</span>
                </li>
              );
            })}
          </ul>
          <p className="text-xs leading-relaxed text-muted">
            * Denah bersifat ilustratif untuk gambaran tata ruang. Gambar kerja teknis lengkap disertakan dalam dokumen pemesanan unit resmi.
          </p>
        </div>
      </div>
    </div>
  );
}
