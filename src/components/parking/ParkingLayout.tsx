import { useEffect, useMemo, useState } from 'react';
import { Accessibility, Ban, CarFront, Check, Flag, LockOpen, Plug } from 'lucide-react';
import type { ParkingSlot, SlotStatus } from '@/types';

interface ParkingLayoutProps {
  slots: ParkingSlot[];
  /** Codes unavailable for the selected time window (rendered red regardless of physical status). */
  unavailableCodes?: Set<string>;
  selectedId?: string | null;
  onSelect?: (slot: ParkingSlot) => void;
  /** Admin mode: allow toggling the disabled flag on a slot. */
  onToggleDisabled?: (slot: ParkingSlot) => void;
  /** Admin mode: show the physical status caption under each code. */
  showStatusCaption?: boolean;
}

const BASE_STYLES: Record<SlotStatus, string> = {
  available: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400',
  occupied: 'border-red-500/40 bg-red-500/10 text-red-300',
  reserved: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  disabled: 'border-gray-600/40 bg-gray-800/60 text-gray-500',
};

function SlotTypeBadge({ type }: { type: ParkingSlot['type'] }) {
  if (type === 'ev-charging') return <span className="mt-0.5 inline-flex items-center gap-0.5 rounded bg-emerald-500/20 px-1 text-[8px] font-bold uppercase tracking-wide text-emerald-300"><Plug size={8} /> EV</span>;
  if (type === 'handicapped') return <span className="mt-0.5 inline-flex items-center rounded bg-sky-500/20 px-1 text-sky-300"><Accessibility size={9} /></span>;
  if (type === 'compact') return <span className="mt-0.5 rounded bg-gray-500/20 px-1 text-[8px] font-bold uppercase tracking-wide text-gray-300">C</span>;
  return null;
}

/**
 * Shared garage-style slot visualization used by both the admin slot manager
 * and the user slot-selection page. Colors follow the hard convention:
 * green available, amber reserved, red occupied/unavailable-for-window, grey disabled.
 */
export function ParkingLayout({ slots, unavailableCodes, selectedId, onSelect, onToggleDisabled, showStatusCaption }: ParkingLayoutProps) {
  const floors = useMemo(() => [...new Set(slots.map((s) => s.floor))].sort((a, b) => a - b), [slots]);
  const [activeFloor, setActiveFloor] = useState<number | 'all'>(floors[0] ?? 'all');

  useEffect(() => {
    if (!floors.includes(activeFloor as number) && floors.length > 0) setActiveFloor(floors[0]);
  }, [floors, activeFloor]);

  const visible = activeFloor === 'all' ? slots : slots.filter((s) => s.floor === activeFloor);
  const bySection = useMemo(() => {
    const map = new Map<string, ParkingSlot[]>();
    for (const s of visible) {
      const arr = map.get(s.section) ?? [];
      arr.push(s);
      map.set(s.section, arr);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [visible]);

  return (
    <div className="overflow-hidden rounded-2xl bg-gray-950">
      {/* Entrance strip */}
      <div className="flex items-center justify-between gap-3 border-b border-gray-800 bg-gray-900/80 px-4 py-2.5">
        <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-400 ring-1 ring-inset ring-emerald-500/30">
          <CarFront size={12} /> Entrance
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-[0.25em] text-gray-600">Driving lane — keep clear</span>
        <span className="flex items-center gap-1.5 rounded-full bg-sky-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-sky-400 ring-1 ring-inset ring-sky-500/30">
          <Flag size={12} /> Exit
        </span>
      </div>

      {/* Floor selector */}
      {floors.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-800 px-4 py-2.5">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">Level</span>
          {floors.length <= 4 ? (
            ['all' as const, ...floors].map((f) => (
              <button
                key={f}
                onClick={() => setActiveFloor(f)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  activeFloor === f ? 'bg-emerald-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200'
                }`}
              >
                {f === 'all' ? 'All' : `L${f}`}
              </button>
            ))
          ) : (
            <select
              value={activeFloor}
              onChange={(e) => setActiveFloor(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-1 text-xs font-semibold text-gray-200 outline-none"
            >
              <option value="all">All levels</option>
              {floors.map((f) => <option key={f} value={f}>Level {f}</option>)}
            </select>
          )}
        </div>
      )}

      <div className="animate-fade-in space-y-6 p-4 sm:p-6">
        {bySection.map(([section, sectionSlots]) => (
          <div key={section}>
            <div className="mb-2.5 flex items-center gap-3">
              <span className="rounded bg-gray-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-gray-400 ring-1 ring-gray-700">Section {section}</span>
              <span className="h-px flex-1 bg-gray-800" />
            </div>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
              {sectionSlots.map((slot) => {
                const windowTaken = unavailableCodes?.has(slot.code) ?? false;
                const status: SlotStatus = windowTaken ? 'occupied' : slot.status;
                const selectable = Boolean(onSelect) && !windowTaken && slot.status === 'available';
                const selected = selectedId === slot.id;
                return (
                  <div key={slot.id} className="group relative">
                    <button
                      type="button"
                      disabled={!selectable}
                      onClick={() => selectable && onSelect?.(slot)}
                      title={windowTaken ? `Slot ${slot.code} unavailable for this time` : `Slot ${slot.code} · ${slot.status}`}
                      className={`relative flex h-14 w-full flex-col items-center justify-center rounded-lg border-[1.5px] text-[11px] font-semibold transition-all duration-150 ${
                        selectable ? `${BASE_STYLES.available} cursor-pointer hover:-translate-y-0.5 hover:shadow-md hover:shadow-emerald-500/20` : BASE_STYLES[status]
                      } ${selected ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-gray-950' : ''}`}
                    >
                      <span>{slot.code}</span>
                      {showStatusCaption ? (
                        <span className="text-[9px] font-medium capitalize opacity-70">{status === 'available' ? 'free' : status}</span>
                      ) : (
                        <SlotTypeBadge type={slot.type} />
                      )}
                      {selected && <Check size={12} className="absolute right-1 top-1 text-emerald-400" />}
                    </button>
                    {onToggleDisabled && (
                      <button
                        onClick={() => onToggleDisabled(slot)}
                        title={slot.status === 'disabled' ? 'Enable slot' : 'Disable slot'}
                        className="absolute -right-1.5 -top-1.5 hidden rounded-full bg-gray-900 p-1.5 text-white shadow-lg ring-1 ring-white/20 transition-transform hover:scale-110 group-hover:block"
                      >
                        {slot.status === 'disabled' ? <LockOpen size={9} /> : <Ban size={9} />}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {/* Aisle between rows */}
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-dashed border-gray-700 bg-gray-900/60 px-3 py-1.5">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-600 to-transparent" />
              <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gray-600">Aisle</span>
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-600 to-transparent" />
            </div>
          </div>
        ))}
        {visible.length === 0 && <p className="py-8 text-center text-sm text-gray-500">No slots on this level.</p>}
      </div>
    </div>
  );
}

export function ParkingLayoutLegend() {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-gray-600">
      {[
        ['Available', 'bg-emerald-400 border-emerald-500'],
        ['Reserved', 'bg-amber-400 border-amber-500'],
        ['Occupied / booked', 'bg-red-400 border-red-500'],
        ['Disabled', 'bg-gray-300 border-gray-400'],
      ].map(([label, cls]) => (
        <span key={label} className="flex items-center gap-1.5">
          <span className={`h-3 w-3 rounded border-[1.5px] ${cls}`} /> {label}
        </span>
      ))}
    </div>
  );
}
