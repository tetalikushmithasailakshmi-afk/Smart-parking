import { useState } from 'react';
import { CheckCircle2, Keyboard, QrCode, XCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, PageHeader } from '@/components/ui/UiPrimitives';
import { Button } from '@/components/ui/Button';
import { QrCameraScanner } from '@/components/ui/QrCameraScanner';
import { QRCodeSVG } from '@/components/ui/QrCode';
import { processQrScan } from '@/services/bookingService';

interface ScanLog {
  id: number;
  token: string;
  ok: boolean;
  message: string;
  time: string;
}

export default function QrScanner() {
  const { bookings } = useApp();
  const [token, setToken] = useState('');
  const [log, setLog] = useState<ScanLog[]>([]);
  const [busy, setBusy] = useState(false);
  const demoTickets = bookings.slice(0, 4);

  const verify = async (value: string) => {
    if (!value.trim() || busy) return;
    setBusy(true);
    const result = await processQrScan(value);
    setBusy(false);
    setLog((prev) => [
      { id: Date.now() + Math.random(), token: value, ok: result.ok, message: result.message, time: new Date().toLocaleTimeString() },
      ...prev.slice(0, 9),
    ]);
    setToken('');
  };

  const handleScan = (value: string) => {
    if (log[0]?.token === value) return;
    void verify(value);
  };

  return (
    <>
      <PageHeader title="QR Scanner" subtitle="Scan a ticket to verify entry or exit. Validation runs against Firestore, never the QR payload alone." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Gate scanner" className="lg:col-span-2">
          <QrCameraScanner onScan={handleScan} paused={busy} />

          <div className="mt-6">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
              <Keyboard size={13} /> Manual entry fallback
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void verify(token);
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <input
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Type ticket code, e.g. SP-BK1001-A03-8F2K"
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2.5 font-mono text-sm shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
              <Button type="submit" disabled={busy || !token.trim()}>
                <QrCode size={16} /> {busy ? 'Verifying…' : 'Verify'}
              </Button>
            </form>
          </div>

          <div className="mt-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Demo tickets (in-memory check)</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {demoTickets.map((b) => (
                <button
                  key={b.id}
                  onClick={() => void verify(b.qrToken)}
                  className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 text-left transition-colors hover:border-emerald-400 hover:bg-emerald-50/40"
                >
                  <QRCodeSVG value={b.qrToken} size={48} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">{b.userName}</p>
                    <p className="truncate font-mono text-xs text-gray-400">{b.qrToken}</p>
                    <p className="truncate text-xs text-gray-500">{b.locationName} · {b.slotCode} · {b.status}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card title="Scan log" className="lg:sticky lg:top-24 lg:self-start">
          {log.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-400">No scans yet. Verify a ticket to see results here.</p>
          ) : (
            <ul className="space-y-3">
              {log.map((entry) => (
                <li key={entry.id} className={`rounded-lg border p-3 ${entry.ok ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}>
                  <div className="flex items-center gap-2">
                    {entry.ok ? <CheckCircle2 size={16} className="shrink-0 text-emerald-600" /> : <XCircle size={16} className="shrink-0 text-red-600" />}
                    <span className={`text-sm font-semibold ${entry.ok ? 'text-emerald-800' : 'text-red-800'}`}>
                      {entry.ok ? 'Accepted' : 'Rejected'}
                    </span>
                    <span className="ml-auto text-xs text-gray-400">{entry.time}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-gray-600">{entry.message}</p>
                  <p className="mt-1 truncate font-mono text-[10px] text-gray-400">{entry.token}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
