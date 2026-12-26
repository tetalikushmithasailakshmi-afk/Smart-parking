import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity, Bell, CalendarCheck, ChevronRight, LayoutDashboard, LogOut, MapPin, Menu, QrCode,
  Search, SquareParking, Ticket, UserCircle, Users, Building2, ScanLine, X, Clock,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/types';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const userNav: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={17} />, end: true },
      { to: '/find-parking', label: 'Find Parking', icon: <MapPin size={17} /> },
    ],
  },
  {
    title: 'Reservations',
    items: [
      { to: '/bookings', label: 'My Bookings', icon: <Ticket size={17} /> },
      { to: '/profile', label: 'My Profile', icon: <UserCircle size={17} /> },
    ],
  },
];

const adminNav: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={17} />, end: true },
      { to: '/admin/sessions', label: 'Active Sessions', icon: <Activity size={17} /> },
    ],
  },
  {
    title: 'Operations',
    items: [
      { to: '/admin/locations', label: 'Parking Locations', icon: <Building2 size={17} /> },
      { to: '/admin/slots', label: 'Parking Slots', icon: <SquareParking size={17} /> },
      { to: '/admin/bookings', label: 'Bookings', icon: <CalendarCheck size={17} /> },
      { to: '/admin/users', label: 'Users', icon: <Users size={17} /> },
    ],
  },
  {
    title: 'Gate Tools',
    items: [{ to: '/admin/scanner', label: 'QR Scanner', icon: <ScanLine size={17} /> }],
  },
];

function SidebarContent({ role, onNavigate }: { role: UserRole; onNavigate?: () => void }) {
  const { profile, logout, demoMode } = useAuth();
  const navigate = useNavigate();
  const name = profile?.name ?? 'Guest';
  const initials = name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
  const sections = role === 'admin' ? adminNav : userNav;
  const handleSignOut = async () => {
    await logout();
    navigate('/');
  };
  return (
    <div className="flex h-full flex-col bg-gray-950">
      <NavLink to="/" className="flex items-center gap-2.5 px-5 pb-5 pt-6" onClick={onNavigate}>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/25">
          <SquareParking size={19} />
        </span>
        <span>
          <span className="block text-[15px] font-bold leading-tight tracking-tight text-white">SmartPark</span>
          <span className="block text-[10px] font-medium uppercase tracking-widest text-gray-500">
            {role === 'admin' ? 'Operations Console' : 'Member Portal'}{demoMode ? ' · Demo' : ''}
          </span>
        </span>
      </NavLink>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-gray-600">{section.title}</p>
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all ${
                      isActive
                        ? 'bg-white/[0.08] text-white'
                        : 'text-gray-400 hover:bg-white/[0.04] hover:text-gray-100'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-emerald-400" />}
                      <span className={isActive ? 'text-emerald-400' : 'text-gray-500 transition-colors group-hover:text-gray-300'}>
                        {item.icon}
                      </span>
                      {item.label}
                      <ChevronRight
                        size={13}
                        className={`ml-auto transition-opacity ${isActive ? 'opacity-60' : 'opacity-0 group-hover:opacity-40'}`}
                      />
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.06] p-3">
        <div className="flex items-center gap-3 rounded-lg bg-white/[0.04] p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-[13px] font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold leading-tight text-white">{name}</p>
            <p className="truncate text-[11px] leading-tight text-gray-500">{profile?.email ?? (role === 'admin' ? 'Administrator' : 'Member')}</p>
          </div>
          <button title="Sign out" onClick={handleSignOut} className="rounded-md p-1.5 text-gray-500 transition-colors hover:bg-white/10 hover:text-white">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { profile } = useAuth();
  const role: UserRole = profile?.role ?? 'user';
  const { sessions, bookings } = useApp();
  const activeCount = role === 'admin'
    ? sessions.filter((s) => s.status === 'active').length
    : bookings.filter((b) => b.status === 'active' || b.status === 'confirmed').length;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <SidebarContent role={role} />
      </aside>

      {/* Mobile sidebar */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-gray-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 shadow-2xl">
            <SidebarContent role={role} onNavigate={() => setOpen(false)} />
            <button
              onClick={() => setOpen(false)}
              className="absolute -right-11 top-4 rounded-lg bg-gray-800 p-2 text-white shadow-lg"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-gray-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6">
          <button className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>

          {/* Command-style search */}
          <div className="hidden max-w-sm flex-1 md:block">
            <button
              onClick={() => navigate(role === 'admin' ? '/admin/bookings' : '/find-parking')}
              className="flex w-full items-center gap-2.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-400 transition-colors hover:border-gray-300 hover:bg-white"
            >
              <Search size={15} />
              {role === 'admin' ? 'Search bookings, users…' : 'Search parking locations…'}
              <kbd className="ml-auto rounded border border-gray-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-gray-400">⌘K</kbd>
            </button>
          </div>

          <div className="flex-1 md:hidden" />

          <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20 lg:flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            {activeCount > 0 ? `${activeCount} live session${activeCount > 1 ? 's' : ''}` : 'All clear'}
          </div>

          <button className="relative rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800" aria-label="Notifications">
            <Bell size={18} />
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500" />
          </button>

          <div className="hidden items-center gap-2 text-xs text-gray-400 sm:flex">
            <Clock size={14} />
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>

          <button
            onClick={() => navigate(role === 'admin' ? '/admin/scanner' : '/find-parking')}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm shadow-emerald-600/25 transition-all hover:bg-emerald-700 hover:shadow-md active:scale-[0.98]"
          >
            <QrCode size={15} />
            {role === 'admin' ? 'Scan Ticket' : 'Quick Book'}
          </button>
        </header>

        <main key={role} className="flex-1 animate-fade-in px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-gray-200/80 px-6 py-4 text-center text-xs text-gray-400">
          SmartPark – Smart Parking Management System · Demo build with sample data
        </footer>
      </div>
    </div>
  );
}
