import { Link } from 'react-router-dom';
import { Activity, ChevronRight, Clock, MapPin, QrCode, SquarePlus, Ticket } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatCard, Card, Badge, PageHeader, EmptyState } from '@/components/ui/UiPrimitives';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';

export default function UserDashboard() {
  const { user, bookings, locations } = useApp();
  const myBookings = bookings.filter((b) => b.userId === user.id);
  const active = myBookings.filter((b) => b.status === 'active' || b.status === 'confirmed');
  const spend = myBookings.reduce((s, b) => s + b.amount, 0);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user.name.split(' ')[0]}`}
        subtitle="Here's an overview of your parking activity."
        action={
          <Link to="/find-parking"><Button><SquarePlus size={16} /> New Reservation</Button></Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active reservations" value={active.length} sub="Upcoming or in progress" icon={<Ticket size={20} />} accent="primary" dot={active.some((b) => b.status === 'active')} />
        <StatCard label="Total bookings" value={myBookings.length} sub="All time" icon={<Clock size={20} />} />
        <StatCard label="Total spend" value={`${spend.toFixed(2)}`} sub="Across all bookings" icon={<Activity size={20} />} accent="success" />
        <StatCard label="Locations open now" value={locations.filter((l) => l.isOpen).length} sub={`of ${locations.length} in the network`} icon={<MapPin size={20} />} accent="warning" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Current & upcoming reservations" subtitle="Your live and future parking" className="lg:col-span-2">
          {active.length === 0 ? (
            <EmptyState
              icon={<Ticket size={24} />}
              title="No upcoming reservations"
              message="Browse parking locations and reserve a slot in advance to see it here."
              action={<Link to="/find-parking"><Button size="sm">Find Parking</Button></Link>}
            />
          ) : (
            <ul className="divide-y divide-gray-100">
              {active.map((b) => (
                <li key={b.id} className="flex flex-col gap-3 py-4 transition-colors first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-gray-900">{b.locationName}</p>
                      <Badge tone={b.status === 'active' ? 'green' : 'yellow'} dot>
                        {b.status === 'active' ? 'Active now' : 'Confirmed'}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[13px] text-gray-500">
                      Slot <span className="font-mono font-semibold text-gray-700">{b.slotCode}</span> · {formatDate(b.date)} · {b.startTime}–{b.endTime}
                    </p>
                  </div>
                  <Link to={`/tickets/${b.id}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-[13px] font-semibold text-emerald-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50">
                    <QrCode size={14} /> View QR ticket
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Quick actions" subtitle="Jump straight to what you need">
          <div className="space-y-3">
            {[
              { to: '/find-parking', label: 'Find parking near you', desc: 'Browse locations with live availability' },
              { to: '/bookings', label: 'Manage bookings', desc: 'View, cancel or review past stays' },
              { to: '/profile', label: 'Update profile', desc: 'Vehicle and contact details' },
            ].map((a) => (
              <Link key={a.to} to={a.to} className="group block rounded-xl border border-gray-200 p-4 transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/40 hover:shadow-card-hover">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-gray-900">{a.label}</p>
                  <ChevronRight size={16} className="text-gray-300 transition-all group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                </div>
                <p className="mt-0.5 text-[13px] text-gray-500">{a.desc}</p>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
