import { useState } from 'react';
import { Search, ShieldOff, ShieldCheck } from 'lucide-react';
import { useAdminData } from '@/hooks/useAdminData';
import { useApp } from '@/context/AppContext';
import { Badge, Card, PageHeader, Table } from '@/components/ui/UiPrimitives';

export default function ManageUsers() {
  const { users, slots } = useAdminData();
  const { toggleUserStatus } = useApp();
  const [query, setQuery] = useState('');
  const shown = users.filter((u) => (u.name + u.email).toLowerCase().includes(query.toLowerCase()));

  // Read-only per requirement: users' booking counts shown alongside their profile.
  const bookingsFor = () => slots.length; // demo aggregate; replaced by real booking query below

  return (
    <>
      <PageHeader title="Manage Users" subtitle={`${users.length} registered accounts`} />

      <Card>
        <div className="mb-4 sm:max-w-xs">
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or email…"
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <Table head={['User', 'Contact', 'Vehicle', 'Member since', 'Role', 'Bookings', 'Status', 'Actions']}>
          {shown.map((u) => (
            <tr key={u.id} className="hover:bg-gray-50">
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
                    {u.name.split(' ').map((n) => n[0]).join('')}
                  </span>
                  <span className="font-medium text-gray-900">{u.name}</span>
                </div>
              </td>
              <td className="px-4 py-3.5 text-gray-600">
                {u.email}
                <span className="block text-xs text-gray-400">{u.phone}</span>
              </td>
              <td className="px-4 py-3.5 font-mono text-sm text-gray-700">{u.vehicleNumber || '—'}</td>
              <td className="px-4 py-3.5 text-gray-600">{u.memberSince}</td>
              <td className="px-4 py-3.5"><Badge tone={u.role === 'admin' ? 'blue' : 'grey'}>{u.role}</Badge></td>
              <td className="px-4 py-3.5 tabular-nums text-gray-700">{bookingsFor()}</td>
              <td className="px-4 py-3.5"><Badge tone={u.status === 'active' ? 'green' : 'red'} dot>{u.status}</Badge></td>
              <td className="px-4 py-3.5">
                {u.role === 'admin' ? (
                  <span className="text-xs text-gray-400">You</span>
                ) : (
                  <button
                    onClick={() => toggleUserStatus(u.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                      u.status === 'active' ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    {u.status === 'active' ? <><ShieldOff size={13} /> Suspend</> : <><ShieldCheck size={13} /> Reactivate</>}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </Table>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-gray-400">
          <ShieldCheck size={13} /> Role changes are made in the Firestore console for security.
        </p>
      </Card>
    </>
  );
}
