import { useState, type FormEvent } from 'react';
import { Car, Mail, Phone, Save, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Badge, Card, PageHeader } from '@/components/ui/UiPrimitives';
import { Button } from '@/components/ui/Button';
import { Input } from '@/pages/AuthPages';

export default function MyProfile() {
  const { user, bookings } = useApp();
  const { profile, updateProfileInfo, demoMode } = useAuth();
  const displayName = profile?.name ?? user.name;
  const [form, setForm] = useState({ name: displayName, email: profile?.email ?? user.email, phone: profile?.phone ?? user.phone, vehicle: profile?.vehicleNumber ?? user.vehicleNumber });
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setSaved(false);
    setForm((f) => ({ ...f, [k]: e.target.value }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const result = await updateProfileInfo({ name: form.name, phone: form.phone, vehicleNumber: form.vehicle });
    setBusy(false);
    setSaved(result.ok);
  };

  const spend = bookings.filter((b) => b.userId === user.id).reduce((s, b) => s + b.amount, 0);

  return (
    <>
      <PageHeader title="My Profile" subtitle="Manage your account and vehicle details." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center py-4 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-600 text-3xl font-bold text-white">
              {displayName.split(' ').map((n) => n[0]).join('')}
            </div>
            <h2 className="mt-4 text-lg font-bold text-gray-900">{displayName}</h2>
            <p className="text-sm text-gray-500">{profile?.email ?? user.email}</p>
            <div className="mt-3"><Badge tone="green">Active member since {profile?.memberSince ?? user.memberSince}</Badge></div>
            {demoMode && <p className="mt-2 text-xs text-amber-600">Demo mode — changes are not persisted</p>}
            <div className="mt-6 grid w-full grid-cols-2 gap-3">
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-xl font-bold text-gray-900">{bookings.filter((b) => b.userId === user.id).length}</p>
                <p className="text-xs text-gray-500">Bookings</p>
              </div>
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-xl font-bold text-gray-900">₹{spend.toFixed(0)}</p>
                <p className="text-xs text-gray-500">Total spend</p>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Account details" className="lg:col-span-2">
          <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
            <Input label="Full name" icon={<UserIcon size={16} />} value={form.name} onChange={set('name')} />
            <Input label="Email" type="email" icon={<Mail size={16} />} value={form.email} onChange={set('email')} />
            <Input label="Phone" icon={<Phone size={16} />} value={form.phone} onChange={set('phone')} />
            <Input label="Vehicle number" icon={<Car size={16} />} value={form.vehicle} onChange={set('vehicle')} />
            <div className="flex items-center gap-3 sm:col-span-2">
              <Button type="submit" disabled={busy}><Save size={16} /> Save changes</Button>
              {saved && (
                <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                  <ShieldCheck size={15} /> Profile updated
                </span>
              )}
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
