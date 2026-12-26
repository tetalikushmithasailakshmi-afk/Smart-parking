import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, User as UserIcon, Car, Phone, Eye, EyeOff, ShieldCheck, Zap, Clock3, TriangleAlert, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/SafeImage';
import { DEMO_IMAGES } from '@/data/mockData';
import { useAuth } from '@/context/AuthContext';

export function AuthShell({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <div className="absolute inset-0 h-full w-full">
          <SafeImage
            src={DEMO_IMAGES.auth}
            alt="Parking garage"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gray-950/70" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-white">
              <ShieldCheck size={20} />
            </span>
            <span className="text-lg font-bold text-white">SmartPark</span>
          </Link>
          <div>
            <h2 className="max-w-md text-3xl font-bold leading-snug text-white">Park smarter. Arrive ready. Leave faster.</h2>
            <ul className="mt-8 space-y-4">
              {[
                { icon: <Zap size={18} />, text: 'Live slot availability across the city' },
                { icon: <Clock3 size={18} />, text: 'Reserve any slot for any time window' },
                { icon: <ShieldCheck size={18} />, text: 'QR-verified entry and exit' },
              ].map((f) => (
                <li key={f.text} className="flex items-center gap-3 text-gray-200">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-emerald-400">{f.icon}</span>
                  {f.text}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-gray-400">© 2026 SmartPark. Demo build with sample data.</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-white px-4 py-12 sm:px-6 lg:px-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <ShieldCheck size={20} />
            </span>
            <span className="text-lg font-bold text-gray-900">SmartPark</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
          <p className="mt-2 text-sm text-gray-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Input({ label, icon, error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string; icon?: React.ReactNode; error?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>}
        <input
          {...props}
          className={`w-full rounded-lg border bg-white py-2.5 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 ${
            icon ? 'pl-10 pr-3' : 'px-3'
          } ${error ? 'border-red-400' : 'border-gray-300'}`}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, demoMode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setBusy(true);
    setError('');
    const result = await login(email, password);
    setBusy(false);
    if (result.ok) {
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from && from !== '/login' ? from : (email.trim().toLowerCase().startsWith('admin') ? '/admin' : '/dashboard'), { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to manage your parking reservations.">
      {demoMode && (
        <div className="mb-5 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-800 ring-1 ring-inset ring-amber-600/20">
          <TriangleAlert size={14} className="mt-0.5 shrink-0" />
          Demo mode — Firebase keys not configured. Any credentials sign you in with sample data.
        </div>
      )}
      <form onSubmit={submit} className="space-y-5">
        <Input label="Email" type="email" placeholder="you@example.com" icon={<Mail size={16} />} value={email} onChange={(e) => setEmail(e.target.value)} />
        <div>
          <div className="relative">
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Password</label>
            <span className="pointer-events-none absolute left-3 top-[2.35rem] -translate-y-1/2 text-gray-400"><Lock size={16} /></span>
            <input
              type={show ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="password-input w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-[2.35rem] -translate-y-1/2 text-gray-400 hover:text-gray-600" aria-label="Toggle password visibility">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? <><Loader2 size={16} className="animate-spin" /> Signing in…</> : 'Sign In'}
        </Button>
        <p className="text-center text-sm text-gray-500">
          New to SmartPark? <Link to="/register" className="font-semibold text-emerald-600 hover:text-emerald-700">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, demoMode } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', vehicle: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setError('Please fill in name, email and password.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    setError('');
    const result = await register({
      name: form.name,
      email: form.email,
      password: form.password,
      phone: form.phone,
      vehicleNumber: form.vehicle,
    });
    setBusy(false);
    if (result.ok) navigate('/dashboard', { replace: true });
    else setError(result.message);
  };

  return (
    <AuthShell title="Create your account" subtitle="Register to start reserving parking in seconds.">
      {demoMode && (
        <div className="mb-5 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-800 ring-1 ring-inset ring-amber-600/20">
          <TriangleAlert size={14} className="mt-0.5 shrink-0" />
          Demo mode — accounts are kept in memory only until Firebase keys are added.
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        <Input label="Full name" placeholder="Alex Morgan" icon={<UserIcon size={16} />} value={form.name} onChange={set('name')} />
        <Input label="Email" type="email" placeholder="you@example.com" icon={<Mail size={16} />} value={form.email} onChange={set('email')} />
        <Input label="Phone" placeholder="+1 (555) 000-0000" icon={<Phone size={16} />} value={form.phone} onChange={set('phone')} />
        <Input label="Vehicle number" placeholder="TX-4492" icon={<Car size={16} />} value={form.vehicle} onChange={set('vehicle')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Password" type="password" placeholder="••••••••" icon={<Lock size={16} />} value={form.password} onChange={set('password')} />
          <Input label="Confirm password" type="password" placeholder="••••••••" icon={<Lock size={16} />} value={form.confirm} onChange={set('confirm')} />
        </div>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? <><Loader2 size={16} className="animate-spin" /> Creating account…</> : 'Create Account'}
        </Button>
        <p className="text-center text-sm text-gray-500">
          Already registered? <Link to="/login" className="font-semibold text-emerald-600 hover:text-emerald-700">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
