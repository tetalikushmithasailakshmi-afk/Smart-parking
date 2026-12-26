import { Activity, CheckCircle2, LogOut } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Card, EmptyState, PageHeader, StatCard, Table } from '@/components/ui/UiPrimitives';
import { Button } from '@/components/ui/Button';

export default function ActiveSessions() {
  const { sessions, completeSession } = useApp();
  const active = sessions.filter((s) => s.status === 'active');
  const completed = sessions.filter((s) => s.status === 'completed');

  return (
    <>
      <PageHeader title="Active Parking Sessions" subtitle="Vehicles currently parked, verified by QR entry." />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Currently parked" value={active.length} sub="Active sessions" icon={<Activity size={20} />} accent="warning" />
        <StatCard label="Completed today" value={completed.length} sub="Checked out" icon={<CheckCircle2 size={20} />} accent="success" />
        <StatCard label="Pending revenue" value={`₹${active.reduce((s, x) => s + x.amountDue, 0).toFixed(0)}`} sub="Active session charges" icon={<Activity size={20} />} />
      </div>

      <div className="mt-6 space-y-6">
        <Card title={`Active sessions (${active.length})`}>
          {active.length === 0 ? (
            <EmptyState icon={<Activity size={24} />} title="No active sessions" message="When a QR ticket is scanned at entry, the session appears here." />
          ) : (
            <Table head={['Session', 'User', 'Location & slot', 'Vehicle', 'Entry time', 'Charge', 'Actions']}>
              {active.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-500">{s.id.toUpperCase()}</td>
                  <td className="px-4 py-3.5 font-medium text-gray-900">{s.userName}</td>
                  <td className="px-4 py-3.5 text-gray-600">
                    {s.locationName}
                    <span className="block font-mono text-xs text-gray-400">{s.slotCode}</span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-sm text-gray-700">{s.vehicleNumber}</td>
                  <td className="px-4 py-3.5 text-gray-600">{s.entryTime}</td>
                  <td className="px-4 py-3.5 font-semibold text-gray-900">₹{s.amountDue.toFixed(2)}</td>
                  <td className="px-4 py-3.5">
                    <Button size="sm" variant="outline" onClick={() => completeSession(s.id)}>
                      <LogOut size={13} /> Check out
                    </Button>
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Card>

        <Card title="Recent checkouts">
          {completed.length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-400">No completed sessions yet.</p>
          ) : (
            <Table head={['Session', 'User', 'Slot', 'Entry', 'Exit', 'Charge', 'Status']}>
              {completed.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-500">{s.id.toUpperCase()}</td>
                  <td className="px-4 py-3.5 font-medium text-gray-900">{s.userName}</td>
                  <td className="px-4 py-3.5 font-mono text-sm text-gray-700">{s.slotCode}</td>
                  <td className="px-4 py-3.5 text-gray-600">{s.entryTime}</td>
                  <td className="px-4 py-3.5 text-gray-600">{s.exitTime ?? '—'}</td>
                  <td className="px-4 py-3.5 font-semibold text-gray-900">₹{s.amountDue.toFixed(2)}</td>
                  <td className="px-4 py-3.5"><Badge tone="grey">completed</Badge></td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      </div>
    </>
  );
}
