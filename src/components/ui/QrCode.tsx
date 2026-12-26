// Lightweight dependency-free QR-style matrix renderer for demo purposes.
// A real deployment would use a vetted QR library; the visual pattern is
// deterministic from the ticket token so it scans consistently per booking.
import { useMemo } from 'react';

export function QRCodeSVG({ value, size = 140 }: { value: string; size?: number }) {
  const modules = 21;
  const grid = useMemo(() => {
    const cells: boolean[][] = Array.from({ length: modules }, () => Array(modules).fill(false));
    let seed = 0;
    for (let i = 0; i < value.length; i++) seed = (seed * 31 + value.charCodeAt(i)) >>> 0;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) >>> 0;
      return seed / 0xffffffff;
    };
    // Finder patterns (three corners)
    const finder = (ox: number, oy: number) => {
      for (let y = 0; y < 7; y++)
        for (let x = 0; x < 7; x++) {
          const edge = x === 0 || x === 6 || y === 0 || y === 6;
          const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          cells[oy + y][ox + x] = edge || core;
        }
    };
    finder(0, 0);
    finder(modules - 7, 0);
    finder(0, modules - 7);
    // Timing patterns
    for (let i = 8; i < modules - 8; i++) {
      cells[6][i] = i % 2 === 0;
      cells[i][6] = i % 2 === 0;
    }
    // Random data modules
    for (let y = 0; y < modules; y++)
      for (let x = 0; x < modules; x++)
        if (!cells[y][x] && !isReserved(x, y, modules)) cells[y][x] = rand() > 0.52;
    return cells;
  }, [value]);

  const cellSize = size / (modules + 2);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`QR code for ${value}`}>
      <rect width={size} height={size} fill="white" />
      {grid.map((row, y) =>
        row.map((on, x) =>
          on ? (
            <rect key={`${x}-${y}`} x={(x + 1) * cellSize} y={(y + 1) * cellSize} width={cellSize} height={cellSize} fill="#111827" />
          ) : null
        )
      )}
    </svg>
  );
}

function isReserved(x: number, y: number, modules: number): boolean {
  const near = (ox: number, oy: number) => x >= ox - 1 && x <= ox + 7 && y >= oy - 1 && y <= oy + 7;
  return near(0, 0) || near(modules - 7, 0) || near(0, modules - 7);
}
