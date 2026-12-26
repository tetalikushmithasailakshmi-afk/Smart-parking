import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Pencil, Plus, Power, Star, Trash2 } from 'lucide-react';
import { useAdminData } from '@/hooks/useAdminData';
import { Badge, Card, PageHeader, Table } from '@/components/ui/UiPrimitives';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/SafeImage';
import { LocationImagePicker } from '@/components/admin/LocationImagePicker';
import { randomParkingImage } from '@/data/mockData';
import type { ParkingLocation } from '@/types';

export function ManageLocations() {
  const { locations, reviews, setLocationActive, deleteLocationAndSlots, slotCounts } = useAdminData();
  const [notice, setNotice] = useState('');

  const toggle = async (id: string, isOpen: boolean) => {
    const r = await setLocationActive(id, !isOpen);
    setNotice(r.message);
  };

  const remove = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}" and all of its slots? This cannot be undone.`)) return;
    const r = await deleteLocationAndSlots(id);
    setNotice(r.message);
  };

  return (
    <>
      <PageHeader
        title="Manage Parking Locations"
        subtitle={`${locations.length} locations in the network`}
        action={<Link to="/admin/locations/new"><Button><Plus size={16} /> Add Location</Button></Link>}
      />
      {notice && <p className="mb-4 rounded-lg bg-gray-950 px-4 py-2.5 text-xs font-medium text-white">{notice}</p>}
      <Card>
        <Table head={['Location', 'City', 'Rate', 'Slots (free/total)', 'Rating & reviews', 'Status', 'Actions']} columnWidths={['28%', '13%', '10%', '16%', '13%', '9%', '11%']} className="min-w-[1040px] table-fixed">
          {locations.map((loc) => {
            const c = slotCounts(loc.id);
            const locationReviews = reviews.filter((review) => review.locationId === loc.id);
            const averageRating = locationReviews.length
              ? locationReviews.reduce((sum, review) => sum + review.rating, 0) / locationReviews.length
              : loc.rating;
            return (
              <tr key={loc.id} className="transition-colors hover:bg-gray-50">
                <td className="px-4 py-3 align-middle">
                  <div className="grid min-w-0 grid-cols-[56px_minmax(0,1fr)] items-center gap-3">
                    <div className="h-10 w-14 overflow-hidden rounded-lg">
                      <SafeImage src={loc.imageUrl} alt={loc.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-2 font-medium leading-5 text-gray-900">{loc.name}</p>
                      <p className="mt-0.5 flex min-w-0 items-start gap-1 text-xs leading-4 text-gray-400"><MapPin size={11} className="mt-0.5 shrink-0" /> <span className="line-clamp-2">{loc.address}</span></p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 align-middle text-gray-600">{loc.city}</td>
                <td className="whitespace-nowrap px-4 py-3 align-middle font-medium text-gray-900">₹{loc.hourlyRate}/hr</td>
                <td className="whitespace-nowrap px-4 py-3 align-middle">
                  <span className={`font-semibold ${c.available > 0 ? 'text-emerald-600' : 'text-red-600'}`}>{c.available}</span>
                  <span className="text-gray-400"> / {c.total}</span>
                </td>
                <td className="px-4 py-3 align-middle">
                  <span className="flex items-center gap-1 whitespace-nowrap text-gray-700"><Star size={13} className="shrink-0 text-amber-500" /> {averageRating > 0 ? averageRating.toFixed(1) : '—'}</span>
                  <span className="mt-0.5 block text-xs text-gray-400">{locationReviews.length} review{locationReviews.length === 1 ? '' : 's'}</span>
                </td>
                <td className="px-4 py-3 align-middle"><Badge tone={loc.isOpen ? 'green' : 'grey'} dot>{loc.isOpen ? 'Active' : 'Inactive'}</Badge></td>
                <td className="px-4 py-3 align-middle">
                  <div className="flex items-center gap-1.5">
                    <Link to={`/admin/locations/${loc.id}/edit`} title="Edit" aria-label={`Edit ${loc.name}`} className="rounded-lg border border-gray-300 p-1.5 text-gray-600 hover:bg-gray-50">
                      <Pencil size={14} />
                    </Link>
                    <button onClick={() => toggle(loc.id, loc.isOpen)} title="Activate / deactivate" aria-label={`${loc.isOpen ? 'Deactivate' : 'Activate'} ${loc.name}`} className="rounded-lg border border-gray-300 p-1.5 text-gray-600 hover:bg-gray-50">
                      <Power size={14} />
                    </button>
                    <button onClick={() => remove(loc.id, loc.name)} title="Delete" aria-label={`Delete ${loc.name}`} className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </Table>
      </Card>
    </>
  );
}

type FormState = { name: string; address: string; city: string; description: string; rate: string; total: string };

function LocationForm({ initial, onSubmit, submitting, notice }: {
  initial?: Partial<FormState>;
  onSubmit: (s: FormState) => void;
  submitting: boolean;
  notice: string;
}) {
  const [form, setForm] = useState<FormState>({
    name: initial?.name ?? '', address: initial?.address ?? '', city: initial?.city ?? '',
    description: initial?.description ?? '', rate: initial?.rate ?? '3', total: initial?.total ?? '60',
  });
  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Location name</label>
        <input value={form.name} onChange={set('name')} placeholder="e.g. City Center Mall Parking" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Address</label>
        <input value={form.address} onChange={set('address')} placeholder="128 Central Avenue" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">City</label>
        <input value={form.city} onChange={set('city')} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Hourly rate (₹)</label>
        <input type="number" min={0} step={0.5} value={form.rate} onChange={set('rate')} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Description</label>
        <textarea value={form.description} onChange={set('description')} rows={3} placeholder="Covered garage near the shopping entrance with EV charging…" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Total parking capacity</label>
        <input type="number" min={1} max={500} value={form.total} onChange={set('total')} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
        <p className="mt-1 text-xs text-gray-400">Slots A1–A{form.total || 'n'} will be generated automatically.</p>
      </div>
      <div className="flex items-end gap-4 sm:col-span-2">
        <Button type="submit" disabled={!form.name || !form.address || submitting}>
          <Plus size={16} /> {submitting ? 'Saving…' : 'Save Location'}
        </Button>
        {notice && <span className="text-sm font-medium text-emerald-600">{notice}</span>}
      </div>
    </form>
  );
}

export function AddLocation() {
  const { createLocationWithSlots } = useAdminData();
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [imageUrl, setImageUrl] = useState(randomParkingImage);

  const submit = async (s: FormState) => {
    setBusy(true);
    const r = await createLocationWithSlots({
      name: s.name, address: s.address, city: s.city, description: s.description,
      hourlyRate: Number(s.rate), totalSlots: Number(s.total), imageUrl,
    });
    setBusy(false);
    setNotice(r.message);
  };

  return (
    <>
      <PageHeader title="Add Parking Location" subtitle="Register a mall, college, hospital or public parking area. Slots are generated automatically." />
      <Card>
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <LocationForm onSubmit={submit} submitting={busy} notice={notice} />
          <LocationImagePicker imageUrl={imageUrl} onChange={setImageUrl} />
        </div>
      </Card>
    </>
  );
}

export function EditLocation({ location }: { location: ParkingLocation }) {
  const { updateLocation } = useAdminData();
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (s: FormState) => {
    setBusy(true);
    const r = await updateLocation(location.id, {
      name: s.name, address: s.address, city: s.city,
      description: s.description, hourlyRate: Number(s.rate),
    });
    setBusy(false);
    setNotice(r.ok ? 'Saved' : r.message);
  };

  return (
    <>
      <PageHeader title={`Edit — ${location.name}`} subtitle="Update location details. Capacity changes do not regenerate existing slots." />
      <Card>
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <LocationForm
            initial={{
              name: location.name, address: location.address, city: location.city,
              description: location.description ?? '', rate: String(location.hourlyRate),
              total: String(location.totalSlots),
            }}
            onSubmit={submit}
            submitting={busy}
            notice={notice}
          />
          <LocationImagePicker
            imageUrl={location.imageUrl}
            onChange={(url) => {
              void updateLocation(location.id, { imageUrl: url });
              setNotice('Sample image updated.');
            }}
          />
        </div>
      </Card>
    </>
  );
}
