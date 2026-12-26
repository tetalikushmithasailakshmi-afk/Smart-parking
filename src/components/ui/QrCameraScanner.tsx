import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, ScanLine } from 'lucide-react';

const REGION_ID = 'smartpark-qr-region';

export function QrCameraScanner({ onScan, paused }: { onScan: (token: string) => void; paused: boolean }) {
  const [active, setActive] = useState(false);
  const [error, setError] = useState('');
  // html5-qrcode keeps its own instance; a ref avoids re-initializing on renders.
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    if (!active) return;
    const scanner = new Html5Qrcode(REGION_ID, { verbose: false });
    scannerRef.current = scanner;
    let stopped = false;
    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decoded) => {
          if (!pausedRef.current && !stopped) {
            // Pause: report once and let the parent resume after handling.
            pausedRef.current = true;
            onScan(decoded);
          }
        },
        () => { /* per-frame decode misses are normal */ }
      )
      .catch((e) => {
        setError(e?.message ?? 'Camera could not be started. Check permissions.');
        setActive(false);
      });
    return () => {
      stopped = true;
      scannerRef.current?.stop().then(() => scannerRef.current?.clear()).catch(() => {});
      scannerRef.current = null;
    };
  }, [active, onScan]);

  return (
    <div>
      <div id={REGION_ID} className={`overflow-hidden rounded-xl border-2 ${active ? 'border-emerald-400' : 'border-dashed border-gray-300 bg-gray-50'} ${active ? '' : 'flex h-64 flex-col items-center justify-center gap-3'}`}>
        {!active && (
          <>
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gray-950 text-emerald-400">
              <ScanLine size={36} />
            </div>
            <p className="text-sm font-medium text-gray-700">Camera scanner</p>
            <p className="max-w-xs text-center text-xs text-gray-400">Point the camera at the customer's QR ticket. Requires camera permission.</p>
          </>
        )}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={() => { setError(''); setActive((a) => !a); }}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
            active ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-emerald-600 text-white hover:bg-emerald-700'
          }`}
        >
          {active ? <><CameraOff size={16} /> Stop camera</> : <><Camera size={16} /> Start scanning</>}
        </button>
        {active && <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700"><span className="relative flex h-2 w-2"><span className="absolute h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative h-2 w-2 rounded-full bg-emerald-500" /></span> Camera live</span>}
      </div>
      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
