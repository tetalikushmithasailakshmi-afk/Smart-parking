import { Link } from 'react-router-dom';
import { IndianRupee, LayoutDashboard, MapPin, QrCode, Sparkles, SquareCheck, SquareParking, Ticket, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/SafeImage';
import { DEMO_IMAGES } from '@/data/mockData';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <SquareParking size={20} />
            </span>
            <span className="text-lg font-bold tracking-tight text-gray-900">SmartPark</span>
          </div>
          <nav className="hidden items-center gap-8 text-sm font-medium text-gray-600 md:flex">
            <a href="#features" className="hover:text-gray-900">Features</a>
            <a href="#how" className="hover:text-gray-900">How it works</a>
            <a href="#stats" className="hover:text-gray-900">Why SmartPark</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900">Sign in</Link>
            <Link to="/register"><Button size="sm">Get Started</Button></Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                <Sparkles size={13} /> Now serving Bhimavaram, Andhra Pradesh
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
                Smart Parking in <span className="text-emerald-600">Bhimavaram</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-gray-600">
                Find, reserve and manage your parking space with ease.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/find-parking" className="flex-1 sm:flex-none">
                  <Button className="w-full sm:w-auto">Find Parking in Bhimavaram</Button>
                </Link>
                <Link to="/login" className="flex-1 sm:flex-none">
                  <Button variant="outline" className="w-full sm:w-auto">Sign In</Button>
                </Link>
              </div>
              <p className="mt-4 text-xs text-gray-400">Demo mode — sample data, no payment or sensors involved.</p>
            </div>
            <div className="relative h-full min-h-[280px]">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl shadow-xl">
                <SafeImage src={DEMO_IMAGES.hero} alt="Modern parking garage in Bhimavaram" className="aspect-[4/3] w-full object-cover" />
              </div>
              <div className="absolute -bottom-6 -left-6 hidden rounded-xl border border-gray-100 bg-white p-4 shadow-lg sm:block">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <SquareCheck size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Slot A-03 reserved</p>
                    <p className="text-xs text-gray-500">Bhimavaram Shopping Centre · Today 10:00–13:00</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Demo area showcase */}
        <section className="bg-gray-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">Parking across Bhimavaram</h2>
              <p className="mt-3 text-gray-600">Four demonstration facilities covering the places you already visit.</p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {demoAreas.map((a) => (
                <div key={a.title} className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                  <div className="h-36 overflow-hidden">
                    <SafeImage src={a.image} alt={a.title} className="h-36 w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-600">
                      <MapPin size={12} /> {a.tag}
                    </div>
                    <h3 className="mt-2 font-semibold text-gray-900">{a.title}</h3>
                    <p className="mt-1 flex items-center gap-1 text-sm text-gray-500"><IndianRupee size={13} />{a.rate}/hour · {a.slots} slots</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mx-auto mt-8 flex max-w-3xl items-start gap-2 rounded-lg bg-amber-50 px-4 py-3 text-xs text-amber-800 ring-1 ring-inset ring-amber-600/20">
              <TriangleAlert size={14} className="mt-0.5 shrink-0" />
              These facilities are demo records created for this college project. They are not verified businesses, and prices and availability are sample data.
            </p>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">Everything parking, handled</h2>
              <p className="mt-3 text-gray-600">From discovery to exit, SmartPark covers the full journey.</p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f) => (
                <div key={f.title} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">{f.icon}</div>
                  <h3 className="mt-4 font-semibold text-gray-900">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="bg-gray-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">How it works</h2>
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              {steps.map((s, i) => (
                <div key={s.title} className="relative text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-xl font-bold text-white">{i + 1}</div>
                  <h3 className="mt-4 font-semibold text-gray-900">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section id="stats" className="bg-gray-950 py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-4xl font-extrabold text-emerald-400">{s.value}</p>
                <p className="mt-1 text-sm text-gray-400">{s.label}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-500">
        SmartPark · Smart Parking Management System · College mini-project demo — Bhimavaram, Andhra Pradesh, India
      </footer>
    </div>
  );
}

const demoAreas = [
  { title: 'Vishnu Institute of Technology Parking', tag: 'College', rate: 20, slots: 60, image: DEMO_IMAGES.college },
  { title: 'Bhimavaram Shopping Centre Parking', tag: 'Shopping', rate: 30, slots: 50, image: DEMO_IMAGES.shopping },
  { title: 'City Hospital Parking', tag: 'Hospital', rate: 25, slots: 40, image: DEMO_IMAGES.hospital },
  { title: 'Bhimavaram Public Parking', tag: 'Public Parking', rate: 20, slots: 30, image: DEMO_IMAGES.public },
];

const features = [
  { icon: <MapPin size={22} />, title: 'Find locations', text: 'Browse nearby parking locations with live availability, ratings, and hourly rates.' },
  { icon: <Ticket size={22} />, title: 'Reserve in advance', text: 'Pick a date, time and exact slot. Your spot is held before you leave home.' },
  { icon: <QrCode size={22} />, title: 'QR entry & exit', text: 'Each booking generates a QR ticket scanned at entry and exit gates.' },
  { icon: <LayoutDashboard size={22} />, title: 'Admin control', text: 'Operators manage locations, slots, bookings, users and live sessions in one place.' },
];

const steps = [
  { title: 'Find a location', text: 'Search parking locations around Bhimavaram and compare live availability and prices.' },
  { title: 'Reserve your slot', text: 'Choose an available slot on the map-style grid and confirm your booking.' },
  { title: 'Scan & park', text: 'Show your QR ticket at the gate, park, and drive out — all verified by QR scan.' },
];

const stats = [
  { value: '180', label: 'Parking slots listed' },
  { value: '4', label: 'Demo locations in Bhimavaram' },
  { value: '4.6★', label: 'Average user rating' },
  { value: '24/7', label: 'Reservation support' },
];
