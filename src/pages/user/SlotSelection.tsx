import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Clock, MapPin, Square } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Badge, Card, EmptyState } from '@/components/ui/UiPrimitives';
import { Button } from '@/components/ui/Button';
import { ParkingLayout, ParkingLayoutLegend } from '@/components/parking/ParkingLayout';
import { slotsUnavailableForWindow } from '@/services/bookingService';
import type { ParkingSlot } from '@/types';

export default function SlotSelection() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { locations, slots, bookings } = useApp();
  const { profile, demoMode } = useAuth();
  const location = locations.find((l) => l.id === id);

  const [selected, setSelected] = useState<ParkingSlot | null>(null);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');

  const startH = parseInt(startTime.split(':')[0], 10);
  const endH = parseInt(endTime.split(':')[0], 10);
  const hours = Math.max(0, endH - startH);

  // Availability recomputed for the selected date + time window.
  const takenCodes = useMemo(
    () => (location && endH > startH ? slotsUnavailableForWindow(slots, bookings, location.id, date, startH, endH) : new Set<string>()),
    [slots, bookings, location, date, startH, endH]
  );
  const locationSlots = useMemo(() => slots.filter((s) => s.locationId === id), [slots, id]);
  const freeCount = locationSlots.filter((s) => !takenCodes.has(s.code)).length;

  useEffect(() => {
    if (selected && takenCodes.has(selected.code)) setSelected(null);
  }, [takenCodes, selected]);

  if (!location) {
    return <EmptyState icon={<MapPin size={24} />} title="Location not found" message="This parking location does not exist." action={<Link to="/find-parking"><Button size="sm" variant="outline">Back</Button></Link>} />;
  }

  const amount = Math.round(hours * location.hourlyRate * 100) / 100;

  const proceed = () => {
    if (!selected || hours <= 0) return;
    navigate(`/locations/${id}/confirm`, {
      state: { locationId: id, slotId: selected.id, date, startTime, endTime, hours },
    });
  };

  return (
    <>
      <Link to={`/locations/${id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900">
        <ArrowLeft size={15} /> Back to {location.name}
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card
            title={`Select a slot · ${location.name}`}
            subtitle="Availability updates for the date and time you pick"
            action={<Badge tone="green" dot>{freeCount} free for this time</Badge>}
          >
            {/* Date & time picker */}
            <div className="mb-6 grid gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-gray-700"><Clock size={13} /> Date</label>
                <input type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-gray-700">Start time</label>
                <select value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm shadow-sm outline-none focus:border-emerald-500">
                  {Array.from({ length: 24 }, (_, h) => <option key={h} value={`${String(h).padStart(2, '0')}:00`}>{String(h).padStart(2, '0')}:00</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-gray-700">End time</label>
                <select value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm shadow-sm outline-none focus:border-emerald-500">
                  {Array.from({ length: 24 }, (_, h) => <option key={h} value={`${String(h + 1).padStart(2, '0')}:00`}>{String(h + 1).padStart(2, '0')}:00</option>)}
                </select>
              </div>
              {hours <= 0 && <p className="text-xs font-medium text-red-600 sm:col-span-3">End time must be after start time.</p>}
            </div>

            <ParkingLayoutLegend />

            <ParkingLayout
              slots={locationSlots}
              unavailableCodes={takenCodes}
              selectedId={selected?.id}
              onSelect={(slot) => setSelected(slot)}
            />
            {demoMode && (
              <p className="mt-4 text-xs text-amber-600">Demo mode — sample bookings only; add Firebase keys for live conflict prevention.</p>
            )}
          </Card>
        </div>

        {/* Booking summary rail */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card title="Reservation summary">
            <div className="space-y-4">
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-gray-500">Slot</span>
                  {selected ? (
                    <span className="rounded-md bg-emerald-600 px-2 py-0.5 font-mono text-xs font-bold text-white">{selected.code}</span>
                  ) : (
                    <span className="text-gray-400">— none selected —</span>
                  )}
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[13px]">
                  <span className="text-gray-500">When</span>
                  <span className="text-gray-900">{date} · {startTime}–{endTime}</span>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[13px]">
                  <span className="text-gray-500">Vehicle</span>
                  <span className="font-mono font-medium text-gray-900">{profile?.vehicleNumber || '—'}</span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="text-xl font-bold tabular-nums text-emerald-700">₹{amount.toFixed(2)}</span>
                </div>
              </div>

              <Button className="w-full" disabled={!selected || hours <= 0} onClick={proceed}>
                <Check size={16} /> Review & Confirm
              </Button>
              {!selected && <p className="flex items-center justify-center gap-1.5 text-center text-xs text-gray-400"><Square size={11} /> Pick a green slot for your time window</p>}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
