import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, Star, ChevronRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, EmptyState, PageHeader } from '@/components/ui/UiPrimitives';
import { Input } from '@/pages/AuthPages';
import { SafeImage } from '@/components/ui/SafeImage';

export default function FindParking() {
  const { locations } = useApp();
  const [query, setQuery] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [maxRate, setMaxRate] = useState(10);

  const filtered = locations.filter(
    (l) =>
      (l.name + l.address + l.city).toLowerCase().includes(query.toLowerCase()) &&
      (!onlyOpen || l.isOpen) &&
      l.hourlyRate <= maxRate
  );

  return (
    <>
      <PageHeader title="Find Parking" subtitle="Browse parking locations and check live availability." />

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex-1">
            <Input label="Search" placeholder="Search by name, address or city…" icon={<Search size={16} />} value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="lg:w-56">
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Max hourly rate: ₹{maxRate}{maxRate === 10 ? '+' : ''}</label>
            <input type="range" min={2} max={10} step={0.5} value={maxRate} onChange={(e) => setMaxRate(Number(e.target.value))} className="w-full accent-emerald-600" />
          </div>
          <div className="lg:w-44">
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Availability</label>
            <button
              onClick={() => setOnlyOpen((v) => !v)}
              className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-sm shadow-sm transition-colors ${
                onlyOpen ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-300 bg-white text-gray-700'
              }`}
            >
              Open locations only
              <span className={`relative h-5 w-9 rounded-full transition-colors ${onlyOpen ? 'bg-emerald-600' : 'bg-gray-300'}`}>
                <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${onlyOpen ? 'left-4.5 translate-x-0.5' : 'left-0.5'}`} />
              </span>
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<MapPin size={24} />} title="No locations found" message="Try widening your search or clearing the filters." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((loc) => (
            <Link
              key={loc.id}
              to={`/locations/${loc.id}`}
              className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="relative h-40 overflow-hidden">
                <SafeImage src={loc.imageUrl} alt={loc.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                <div className="absolute left-3 top-3">
                  <Badge tone={loc.isOpen ? 'green' : 'grey'}>{loc.isOpen ? 'Open now' : 'Closed'}</Badge>
                </div>
                <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-gray-800 shadow">
                  <Star size={12} className="text-amber-500" /> {loc.rating}
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{loc.name}</h3>
                    <p className="mt-0.5 flex items-center gap-1 text-sm text-gray-500"><MapPin size={13} /> {loc.address}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">₹{loc.hourlyRate}</p>
                    <p className="text-xs text-gray-400">per hour</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className={`text-sm font-semibold ${loc.availableSlots > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {loc.availableSlots > 0 ? `${loc.availableSlots} slots available` : 'Full — no slots free'}
                  </span>
                  <span className="flex items-center text-sm font-medium text-emerald-600 opacity-0 transition-opacity group-hover:opacity-100">
                    View <ChevronRight size={16} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
