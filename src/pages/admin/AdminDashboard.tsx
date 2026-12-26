import { Link } from 'react-router-dom';
import { Activity, CalendarCheck, IndianRupee, Users } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatCard, Card, Badge, PageHeader } from '@/components/ui/UiPrimitives';
import { formatDate } from '@/lib/utils';

export default function AdminDashboard() {
  const { bookings, users, sessions, locations } = useApp();
  const revenue = bookings.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + b.amount, 0);
  const activeSessions = sessions.filter((s) => s.status === 'active').length;

  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle="Operations overview across all parking locations." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total revenue" value={`₹${revenue.toFixed(0)}`} sub="All bookings, demo data" icon={<IndianRupee size={20} />} accent="success" trend="+12%" />
        <StatCard label="Active sessions" value={activeSessions} sub="Cars currently parked" icon={<Activity size={20} />} accent="warning" dot />
        <StatCard label="Bookings" value={bookings.length} sub="All time" icon={<CalendarCheck size={20} />} />
        <StatCard label="Registered users" value={users.filter((u) => u.role === 'user').length} sub={`${users.filter((u) => u.status === 'suspended').length} suspended`} icon={<Users size={20} />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Occupancy by location" subtitle="Live fill rate across the network" className="lg:col-span-2">
          <div className="space-y-5">
            {locations.map((loc) => {
              const used = loc.totalSlots - loc.availableSlots;
              const pct = Math.round((used / loc.totalSlots) * 100);
              return (
                <div key={loc.id}>
                  <div className="mb-1.5 flex items-center justify-between text-[13px]">
                    <span className="font-medium text-gray-900">{loc.name}</span>
                    <span className="tabular-nums text-gray-500">{used}/{loc.totalSlots} · <span className={`font-semibold ${pct > 85 ? 'text-red-600' : pct > 60 ? 'text-amber-600' : 'text-emerald-600'}`}>{pct}%</span></span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${pct > 85 ? 'bg-gradient-to-r from-red-400 to-red-500' : pct > 60 ? 'bg-gradient-to-r from-amber-300 to-amber-400' : 'bg-gradient-to-r from-emerald-400 to-emerald-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Latest bookings">
          <ul className="divide-y divide-gray-100">
            {bookings.slice(0, 5).map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-900">{b.userName}</p>
                  <p className="truncate text-xs text-gray-500">{b.locationName} · {b.slotCode} · {formatDate(b.date)}</p>
                </div>
                <Badge tone={b.status === 'active' ? 'green' : b.status === 'confirmed' ? 'yellow' : b.status === 'completed' ? 'grey' : 'red'}>
                  {b.status}
                </Badge>
              </li>
            ))}
          </ul>
          <Link to="/admin/bookings" className="mt-3 block text-sm font-semibold text-emerald-600 hover:text-emerald-700">
            View all bookings →
          </Link>
        </Card>
      </div>
    </>
  );
}
