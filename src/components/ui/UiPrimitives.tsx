import type { ReactNode } from 'react';

const accents = {
  primary: { bg: 'bg-emerald-50', text: 'text-emerald-600', ring: 'ring-emerald-600/10' },
  success: { bg: 'bg-emerald-50', text: 'text-emerald-600', ring: 'ring-emerald-600/10' },
  warning: { bg: 'bg-amber-50', text: 'text-amber-600', ring: 'ring-amber-600/10' },
  error: { bg: 'bg-red-50', text: 'text-red-600', ring: 'ring-red-600/10' },
};

export function StatCard({ label, value, sub, icon, accent = 'primary', trend, dot }: {
  label: string;
  value: string | number;
  sub?: string;
  icon: ReactNode;
  accent?: keyof typeof accents;
  trend?: string;
  dot?: boolean;
}) {
  const a = accents[accent];
  return (
    <div className="group rounded-2xl border border-gray-200/80 bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-gray-500">{label}</p>
          <p className="mt-2 text-[28px] font-bold leading-none tracking-tight tabular-nums text-gray-900">{value}</p>
          <div className="mt-2 flex items-center gap-2">
            {trend && (
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                {trend}
              </span>
            )}
            {dot && <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" /></span>}
            {sub && <p className="truncate text-xs text-gray-400">{sub}</p>}
          </div>
        </div>
        <div className={`shrink-0 rounded-xl p-2.5 ring-1 ${a.bg} ${a.text} ${a.ring} transition-transform duration-200 group-hover:scale-105`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export function Card({ title, action, children, className = '', subtitle }: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-gray-200/80 bg-white shadow-card ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:px-6">
          <div>
            {title && <h3 className="text-[15px] font-semibold tracking-tight text-gray-900">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-xs text-gray-400">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  );
}

export function Badge({ tone, children, dot }: { tone: 'green' | 'red' | 'yellow' | 'grey' | 'blue'; children: ReactNode; dot?: boolean }) {
  const tones: Record<string, string> = {
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    red: 'bg-red-50 text-red-700 ring-red-600/20',
    yellow: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    grey: 'bg-gray-100 text-gray-600 ring-gray-500/20',
    blue: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  };
  const dots: Record<string, string> = {
    green: 'bg-emerald-500',
    red: 'bg-red-500',
    yellow: 'bg-amber-500',
    grey: 'bg-gray-400',
    blue: 'bg-sky-500',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dots[tone]}`} />}
      {children}
    </span>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900 sm:text-2xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, message, action }: { icon: ReactNode; title: string; message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50/70 px-6 py-16 text-center">
      <div className="rounded-2xl bg-white p-3.5 text-gray-400 shadow-card">{icon}</div>
      <h3 className="mt-4 text-[15px] font-semibold text-gray-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-gray-500">{message}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Table({ head, children, columnWidths, className = '' }: { head: string[]; children: ReactNode; columnWidths?: string[]; className?: string }) {
  return (
    <div className="-mx-5 overflow-x-auto sm:-mx-6">
      <table className={`w-full min-w-[640px] text-left text-sm ${className}`}>
        {columnWidths && <colgroup>{columnWidths.map((width, index) => <col key={index} style={{ width }} />)}</colgroup>}
        <thead>
          <tr className="border-b border-gray-200">
            {head.map((h) => (
              <th key={h} className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 first:pl-5 first:sm:pl-6 last:pr-5 last:sm:pr-6">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">{children}</tbody>
      </table>
    </div>
  );
}
