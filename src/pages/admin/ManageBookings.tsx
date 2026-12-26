import { useState } from 'react';
import { Ban, RotateCcw, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Card, EmptyState, PageHeader, Table } from '@/components/ui/UiPrimitives';
import { formatDate } from '@/lib/utils';
import type { BookingStatus } from '@/types';

const statusTone: Record<BookingStatus, 'green' | 'red' | 'yellow' | 'grey' | 'blue'> = {
  active: 'green', confirmed: 'yellow', completed: 'grey', cancelled: 'red', expired: 'grey',
};

export default function ManageBookings() {
  const { bookings, cancelBooking } = useApp();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | BookingStatus>('all');

  const shown = bookings.filter(
    (b) =>
      (status === 'all' || b.status === status) &&
      (b.userName + b.locationName + b.id + b.vehicleNumber).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <PageHeader title="Manage Bookings" subtitle={`${bookings.length} bookings across the network`} />

      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search user, location, booking ID…"
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm capitalize shadow-sm outline-none focus:border-emerald-500"
          >
            {['all', 'confirmed', 'active', 'completed', 'cancelled', 'expired'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {shown.length === 0 ? (
          <EmptyState icon={<Search size={24} />} title="No bookings match" message="Adjust the search or status filter." />
        ) : (
          <Table head={['Booking', 'User', 'Location & slot', 'When', 'Amount', 'Status', 'Actions']}>
            {shown.map((b) => (
              <tr key={b.id} className="hover:bg-gray-50">
                <td className="px-4 py-3.5 font-mono text-xs text-gray-500">{b.id.toUpperCase()}</td>
                <td className="px-4 py-3.5">
                  <p className="font-medium text-gray-900">{b.userName}</p>
                  <p className="text-xs text-gray-400">{b.vehicleNumber}</p>
                </td>
                <td className="px-4 py-3.5 text-gray-600">
                  {b.locationName}
                  <span className="block font-mono text-xs text-gray-400">{b.slotCode}</span>
                </td>
                <td className="px-4 py-3.5 text-gray-600">
                  {formatDate(b.date)}
                  <span className="block text-xs text-gray-400">{b.startTime}–{b.endTime}</span>
                </td>
                <td className="px-4 py-3.5 font-semibold text-gray-900">₹{b.amount.toFixed(2)}</td>
                <td className="px-4 py-3.5"><Badge tone={statusTone[b.status]}>{b.status}</Badge></td>
                <td className="px-4 py-3.5">
                  {b.status === 'confirmed' || b.status === 'active' ? (
                    <button onClick={() => cancelBooking(b.id)} className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">
                      <Ban size={13} /> Cancel
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-gray-400"><RotateCcw size={13} /> No action</span>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
