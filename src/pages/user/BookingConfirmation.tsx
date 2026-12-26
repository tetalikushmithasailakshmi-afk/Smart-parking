import { useState, type FormEvent } from 'react';
import { Link, useLocation as useRouteLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Car, Clock, CreditCard, Loader2, MapPin, Square, TriangleAlert } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/UiPrimitives';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';
import { confirmBookingAtomic } from '@/services/bookingService';
import type { Booking } from '@/types';

interface ConfirmState {
  locationId: string;
  slotId: string;
  date: string;
  startTime: string;
  endTime: string;
  hours: number;
}

export default function BookingConfirmation() {
  const navigate = useNavigate();
  const state = useRouteLocation().state as ConfirmState | null;
  const { locations, slots, bookings } = useApp();
  const { profile, demoMode } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  if (!state) {
    return (
      <Card>
        <p className="text-sm text-gray-600">No reservation in progress. Start by picking a parking location.</p>
        <Link to="/find-parking" className="mt-4 inline-block"><Button size="sm" variant="outline">Find Parking</Button></Link>
      </Card>
    );
  }

  const location = locations.find((l) => l.id === state.locationId);
  const slot = slots.find((s) => s.id === state.slotId);
  if (!location || !slot) {
    return (
      <Card>
        <p className="text-sm text-gray-600">This location or slot is no longer available.</p>
        <Link to="/find-parking" className="mt-4 inline-block"><Button size="sm" variant="outline">Find Parking</Button></Link>
      </Card>
    );
  }

  const amount = Math.round(state.hours * location.hourlyRate * 100) / 100;

  // Double-check on the review screen too: another user may have booked this
  // window between picking the slot and confirming.
  const clashing = bookings.some(
    (b) =>
      b.locationId === location.id && b.slotCode === slot.code && b.date === state.date &&
      b.status !== 'cancelled' && b.status !== 'expired' && b.status !== 'completed' &&
      parseInt(state.startTime.split(':')[0], 10) < parseInt(b.endTime.split(':')[0], 10) &&
      parseInt(state.endTime.split(':')[0], 10) > parseInt(b.startTime.split(':')[0], 10)
  );

  const confirm = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) {
      setError('Please sign in to confirm your reservation.');
      return;
    }
    setProcessing(true);
    setError('');
    const booking: Booking = {
      id: `BK${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`,
      userId: profile.uid,
      userName: profile.name,
      locationId: location.id,
      locationName: location.name,
      slotCode: slot.code,
      date: state.date,
      startTime: state.startTime,
      endTime: state.endTime,
      hours: state.hours,
      amount,
      status: 'confirmed',
      qrToken: `SP-${state.date.split('-').join('').slice(2)}-${slot.code.replace('-', '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      vehicleNumber: profile.vehicleNumber,
    };
    const result = await confirmBookingAtomic(booking, location.id, slot.code);
    setProcessing(false);
    if (result.ok) navigate(`/tickets/${booking.id}`, { replace: true });
    else setError(result.message);
  };

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">Review your reservation</h1>
      <p className="mt-1 text-sm text-gray-500">Confirm the details below — no real payment is taken in this demo.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {clashing && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <TriangleAlert size={16} className="mt-0.5 shrink-0" />
              This slot was just booked for your selected time by someone else. Please pick a different slot or time.
            </div>
          )}
          <Card title="Reservation details">
            <dl className="divide-y divide-gray-100">
              {[
                { icon: <MapPin size={17} />, label: 'Location', value: `${location.name} — ${location.address}` },
                { icon: <Square size={17} />, label: 'Slot', value: `${slot.code} · Level ${slot.floor} · ${slot.type}` },
                { icon: <Clock size={17} />, label: 'When', value: `${formatDate(state.date)} · ${state.startTime} – ${state.endTime} (${state.hours}h)` },
                { icon: <Car size={17} />, label: 'Vehicle', value: profile?.vehicleNumber || 'Not set — update in profile' },
              ].map((row) => (
                <div key={row.label} className="flex items-start gap-4 py-3.5 first:pt-0 last:pb-0">
                  <span className="mt-0.5 text-gray-400">{row.icon}</span>
                  <div>
                    <dt className="text-xs text-gray-500">{row.label}</dt>
                    <dd className="mt-0.5 font-medium text-gray-900">{row.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </Card>

          <Card title="Payment method">
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-emerald-500 bg-emerald-50/50 p-4">
              <input type="radio" defaultChecked className="accent-emerald-600" />
              <CreditCard size={20} className="text-emerald-700" />
              <div className="flex-1">
                <p className="font-medium text-gray-900">Demo card •••• 4242</p>
                <p className="text-xs text-gray-500">Simulated payment — nothing is charged</p>
              </div>
              <BadgeCheck size={20} className="text-emerald-600" />
            </label>
          </Card>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card title="Order summary">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">{location.name}</span><span className="tabular-nums text-gray-900">₹{location.hourlyRate}/hr</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Duration</span><span className="tabular-nums text-gray-900">{state.hours} hours</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Service fee</span><span className="tabular-nums text-gray-900">₹0.00</span></div>
              <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold">
                <span>Total</span><span className="tabular-nums text-emerald-700">₹{amount.toFixed(2)}</span>
              </div>
            </div>
            {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
            <Button className="mt-5 w-full" onClick={confirm} disabled={processing || clashing}>
              {processing ? <><Loader2 size={16} className="animate-spin" /> Confirming…</> : `Pay ₹${amount.toFixed(2)} & Confirm`}
            </Button>
            <p className="mt-2 text-center text-xs text-gray-400">
              {demoMode ? 'Demo mode — booking kept in memory' : 'Confirmed atomically — double-bookings rejected server-side'}
            </p>
            <Link to={`/locations/${location.id}/slots`} className="mt-3 flex items-center justify-center gap-1.5 text-sm text-gray-500 hover:text-gray-800">
              <ArrowLeft size={14} /> Change slot
            </Link>
          </Card>
        </div>
      </div>
    </>
  );
}
