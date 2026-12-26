import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Ticket, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Card, EmptyState, PageHeader, Table } from '@/components/ui/UiPrimitives';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';
import type { BookingStatus } from '@/types';

const filters: ('all' | BookingStatus)[] = ['all', 'confirmed', 'active', 'completed', 'cancelled', 'expired'];

const statusTone: Record<BookingStatus, 'green' | 'red' | 'yellow' | 'grey' | 'blue'> = {
  active: 'green',
  confirmed: 'yellow',
  completed: 'grey',
  cancelled: 'red',
  expired: 'grey',
};

export default function MyBookings() {
  const { user, bookings, cancelBooking } = useApp();
  const [filter, setFilter] = useState<(typeof filters)[number]>('all');
  const mine = bookings.filter((b) => b.userId === user.id);
  const shown = filter === 'all' ? mine : mine.filter((b) => b.status === filter);

  return (
    <>
      <PageHeader
        title="My Bookings"
        subtitle="All your reservations, past and upcoming."
        action={<Link to="/find-parking"><Button size="sm">New booking</Button></Link>}
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium capitalize transition-colors ${
              filter === f ? 'bg-gray-950 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
            }`}
          >
            {f} {f !== 'all' && `(${mine.filter((b) => b.status === f).length})`}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon={<Ticket size={24} />}
          title={filter === 'all' ? 'No bookings yet' : `No ${filter} bookings`}
          message="When you reserve a parking slot, it will show up here with its QR ticket."
          action={<Link to="/find-parking"><Button size="sm">Find Parking</Button></Link>}
        />
      ) : (
        <Card>
          <Table head={['Location', 'Slot', 'Date & time', 'Amount', 'Status', 'Actions']}>
            {shown.map((b) => (
              <tr key={b.id} className="hover:bg-gray-50">
                <td className="px-4 py-3.5">
                  <p className="font-medium text-gray-900">{b.locationName}</p>
                  <p className="text-xs text-gray-400">{b.id.toUpperCase()}</p>
                </td>
                <td className="px-4 py-3.5"><span className="font-mono text-sm">{b.slotCode}</span></td>
                <td className="px-4 py-3.5 text-gray-600">
                  {formatDate(b.date)}
                  <span className="block text-xs text-gray-400">{b.startTime}–{b.endTime}</span>
                </td>
                <td className="px-4 py-3.5 font-semibold text-gray-900">₹{b.amount.toFixed(2)}</td>
                <td className="px-4 py-3.5"><Badge tone={statusTone[b.status]}>{b.status}</Badge></td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <Link to={`/tickets/${b.id}`} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                      <QrCode size={13} /> Ticket
                    </Link>
                    {(b.status === 'confirmed' || b.status === 'active') && (
                      <button
                        onClick={() => cancelBooking(b.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        <X size={13} /> Cancel
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </>
  );
}
