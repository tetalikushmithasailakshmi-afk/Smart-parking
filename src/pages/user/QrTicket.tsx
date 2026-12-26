import { Link, useParams } from 'react-router-dom';
import { Car, Clock, MapPin, Printer, Square, Ticket as TicketIcon } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, EmptyState } from '@/components/ui/UiPrimitives';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';
import { QRCodeSVG } from '@/components/ui/QrCode';

export default function QrTicket() {
  const { id } = useParams<{ id: string }>();
  const { bookings } = useApp();
  const booking = bookings.find((b) => b.id === id);

  if (!booking) {
    return <EmptyState icon={<TicketIcon size={24} />} title="Ticket not found" message="This booking does not exist." action={<Link to="/bookings"><Button size="sm" variant="outline">My Bookings</Button></Link>} />;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
        Reservation confirmed. Show this QR code at the entry gate.
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
        <div className="bg-gray-950 px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <TicketIcon size={20} />
              <span className="font-bold">SmartPark e-Ticket</span>
            </div>
            <Badge tone={booking.status === 'active' ? 'green' : booking.status === 'confirmed' ? 'yellow' : 'grey'}>{booking.status}</Badge>
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2">
          <dl className="space-y-4 text-sm">
            {[
              { icon: <MapPin size={16} />, label: 'Location', value: booking.locationName },
              { icon: <Square size={16} />, label: 'Slot', value: `${booking.slotCode}` },
              { icon: <Clock size={16} />, label: 'Date & time', value: `${formatDate(booking.date)} · ${booking.startTime}–${booking.endTime}` },
              { icon: <Car size={16} />, label: 'Vehicle', value: booking.vehicleNumber },
            ].map((row) => (
              <div key={row.label} className="flex items-start gap-3">
                <span className="mt-0.5 text-gray-400">{row.icon}</span>
                <div>
                  <dt className="text-xs text-gray-500">{row.label}</dt>
                  <dd className="font-medium text-gray-900">{row.value}</dd>
                </div>
              </div>
            ))}
            <div className="flex items-start gap-3">
              <span className="mt-0.5 text-gray-400"><TicketIcon size={16} /></span>
              <div>
                <dt className="text-xs text-gray-500">Booking reference</dt>
                <dd className="font-mono text-sm font-medium text-gray-900">{booking.id.toUpperCase()} · {booking.qrToken}</dd>
              </div>
            </div>
          </dl>

          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6">
            <QRCodeSVG value={booking.qrToken} size={160} />
            <p className="mt-3 text-center text-xs text-gray-500">Scan at entry & exit gates</p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
          <p className="text-sm text-gray-500">Amount paid: <span className="font-bold text-gray-900">₹{booking.amount.toFixed(2)}</span></p>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer size={15} /> Print
          </Button>
        </div>
      </div>
    </div>
  );
}
