import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Clock, MapPin, Star, ShieldCheck, Zap, Accessibility, Plug, Car, ArrowLeft, SquareParking } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Card, EmptyState } from '@/components/ui/UiPrimitives';
import { Button } from '@/components/ui/Button';
import { ParkingLayout, ParkingLayoutLegend } from '@/components/parking/ParkingLayout';
import { SafeImage } from '@/components/ui/SafeImage';
import { saveParkingReview } from '@/services/parkingReviewService';

const featureIcons: Record<string, React.ReactNode> = {
  'EV Charging': <Plug size={14} />,
  '24/7 Security': <ShieldCheck size={14} />,
  CCTV: <ShieldCheck size={14} />,
  Covered: <ShieldCheck size={14} />,
  'Disabled Access': <Accessibility size={14} />,
};

export default function LocationDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { locations, slots, user, reviews } = useApp();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const locationReviews = useMemo(() => reviews.filter((review) => review.locationId === id), [reviews, id]);
  const ownReview = locationReviews.find((review) => review.userId === user.id);
  const averageRating = locationReviews.length
    ? locationReviews.reduce((sum, review) => sum + review.rating, 0) / locationReviews.length
    : 0;

  useEffect(() => {
    setRating(ownReview?.rating ?? 5);
    setComment(ownReview?.comment ?? '');
  }, [ownReview?.id, ownReview?.rating, ownReview?.comment, id]);

  const location = locations.find((l) => l.id === id);

  if (!location) {
    return <EmptyState icon={<MapPin size={24} />} title="Location not found" message="This parking location does not exist." action={<Link to="/find-parking"><Button size="sm" variant="outline">Back to Find Parking</Button></Link>} />;
  }

  const locationSlots = slots.filter((s) => s.locationId === id);
  const counts = {
    available: locationSlots.filter((s) => s.status === 'available').length,
    reserved: locationSlots.filter((s) => s.status === 'reserved').length,
    occupied: locationSlots.filter((s) => s.status === 'occupied').length,
    disabled: locationSlots.filter((s) => s.status === 'disabled').length,
  };

  const submitReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!location) return;
    setSavingReview(true);
    setReviewNotice('');
    const result = await saveParkingReview({
      locationId: location.id,
      userId: user.id,
      userName: user.name,
      rating,
      comment: comment.trim(),
    });
    setSavingReview(false);
    setReviewNotice(result.message);
  };

  return (
    <>
      <Link to="/find-parking" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-800">
        <ArrowLeft size={15} /> Back to Find Parking
      </Link>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="relative h-56 sm:h-64">
          <SafeImage src={location.imageUrl} alt={location.name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-gray-950/20 to-transparent" />
          <div className="absolute bottom-0 left-0 w-full p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={location.isOpen ? 'green' : 'grey'}>{location.isOpen ? 'Open now' : 'Closed'}</Badge>
              <span className="flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-gray-800">
                <Star size={12} className="text-amber-500" /> {averageRating ? averageRating.toFixed(1) : location.rating ? location.rating.toFixed(1) : 'New'}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">{location.name}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-200"><MapPin size={14} /> {location.address}, {location.city}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Live slot availability">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: 'Available', value: counts.available, dot: 'bg-emerald-500' },
                { label: 'Reserved', value: counts.reserved, dot: 'bg-amber-400' },
                { label: 'Occupied', value: counts.occupied, dot: 'bg-red-500' },
                { label: 'Disabled', value: counts.disabled, dot: 'bg-gray-400' },
              ].map((c) => (
                <div key={c.label} className="rounded-lg border border-gray-200 p-4">
                  <span className="flex items-center gap-2 text-xs font-medium text-gray-500">
                    <span className={`h-2.5 w-2.5 rounded-full ${c.dot}`} /> {c.label}
                  </span>
                  <p className="mt-1.5 text-2xl font-bold text-gray-900">{c.value}</p>
                </div>
              ))}
            </div>
            <Button className="mt-5 w-full sm:w-auto" disabled={!location.isOpen || counts.available === 0} onClick={() => navigate(`/locations/${location.id}/slots`)}>
              <SquareParking size={15} /> {location.isOpen ? 'Select a Slot' : 'Location Closed'}
            </Button>
            {location.isOpen && counts.available > 0 && (
              <p className="mt-2 text-xs text-gray-400">Continue to the slot selection grid to pick your exact spot.</p>
            )}
          </Card>

          <Card title="Parking layout" subtitle="Live view of every space at this facility">
            <div className="mb-4"><ParkingLayoutLegend /></div>
            <ParkingLayout slots={locationSlots} />
          </Card>

          <Card title="About this location">
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Clock size={18} className="text-gray-400" />
                <div><dt className="text-xs text-gray-500">Hours</dt><dd className="font-medium text-gray-900">{location.openHours}</dd></div>
              </div>
              <div className="flex items-center gap-3">
                <Car size={18} className="text-gray-400" />
                <div><dt className="text-xs text-gray-500">Total capacity</dt><dd className="font-medium text-gray-900">{location.totalSlots} slots</dd></div>
              </div>
              <div className="flex items-center gap-3">
                <Star size={18} className="text-gray-400" />
                <div><dt className="text-xs text-gray-500">Community rating</dt><dd className="font-medium text-gray-900">{averageRating ? `${averageRating.toFixed(1)} / 5 · ${locationReviews.length} review${locationReviews.length === 1 ? '' : 's'}` : location.rating ? `${location.rating.toFixed(1)} / 5` : 'No ratings yet'}</dd></div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin size={18} className="text-gray-400" />
                <div><dt className="text-xs text-gray-500">Coordinates</dt><dd className="font-medium text-gray-900">{Number.isFinite(location.lat) && Number.isFinite(location.lng) ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Not provided'}</dd></div>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {(location.features ?? []).map((f) => (
                <span key={f} className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                  {featureIcons[f] ?? <ShieldCheck size={14} />} {f}
                </span>
              ))}
            </div>
          </Card>

          <Card title="Ratings & reviews" subtitle="Share your experience to help other drivers choose.">
            <form onSubmit={submitReview} className="rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{ownReview ? 'Update your rating' : 'Rate this location'}</p>
                  <p className="mt-1 text-xs text-gray-500">Your rating is tied to your account; you can edit it later.</p>
                </div>
                <div className="flex shrink-0 items-center gap-1" role="group" aria-label="Choose a rating from 1 to 5 stars">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value} star${value === 1 ? '' : 's'}`} aria-pressed={rating === value} className="rounded p-1 text-amber-500 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
                      <Star size={23} className={value <= rating ? 'fill-amber-400' : 'fill-transparent text-gray-300'} />
                    </button>
                  ))}
                </div>
              </div>
              <label htmlFor="review-comment" className="sr-only">Optional review</label>
              <textarea id="review-comment" value={comment} onChange={(event) => setComment(event.target.value)} maxLength={1000} rows={3} placeholder="Add an optional comment about your parking experience…" className="mt-4 w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-gray-400">{comment.length}/1000 characters</p>
                <Button type="submit" size="sm" disabled={savingReview}>{savingReview ? 'Saving…' : ownReview ? 'Update rating' : 'Submit rating'}</Button>
              </div>
              {reviewNotice && <p role="status" className={`mt-3 text-sm ${reviewNotice.includes('saved') ? 'text-emerald-700' : 'text-red-600'}`}>{reviewNotice}</p>}
            </form>

            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-2xl font-bold tabular-nums text-gray-900">{locationReviews.length ? averageRating.toFixed(1) : '—'} <span className="text-sm font-medium text-gray-400">/ 5</span></p>
                <p className="text-xs text-gray-500">{locationReviews.length} community review{locationReviews.length === 1 ? '' : 's'}</p>
              </div>
              <div className="flex items-center gap-1" aria-label={locationReviews.length ? `${averageRating.toFixed(1)} out of 5 stars` : 'No community ratings yet'}>
                {[1, 2, 3, 4, 5].map((value) => <Star key={value} size={17} className={value <= Math.round(averageRating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} />)}
              </div>
            </div>

            {locationReviews.length === 0 ? (
              <p className="mt-5 rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">No community reviews yet. Be the first to rate this location.</p>
            ) : (
              <div className="mt-5 divide-y divide-gray-100">
                {locationReviews.map((review) => (
                  <article key={review.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-900">{review.userName}{review.userId === user.id ? ' (You)' : ''}</p>
                      <time className="text-xs text-gray-400" dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString()}</time>
                    </div>
                    <div className="mt-1 flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((value) => <Star key={value} size={13} className={value <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} />)}
                    </div>
                    {review.comment && <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-600">{review.comment}</p>}
                  </article>
                ))}
              </div>
            )}
          </Card>
        </div>

        <Card title="Pricing">
          <div className="rounded-xl bg-emerald-50 p-5 text-center ring-1 ring-inset ring-emerald-600/20">
            <p className="text-4xl font-extrabold text-emerald-700">₹{location.hourlyRate}</p>
            <p className="mt-1 text-sm text-emerald-700/80">per hour · pay per booking</p>
          </div>
          <ul className="mt-5 space-y-3 text-sm text-gray-600">
            <li className="flex items-center gap-2"><Zap size={15} className="text-emerald-600" /> Instant QR ticket on booking</li>
            <li className="flex items-center gap-2"><ShieldCheck size={15} className="text-emerald-600" /> Free cancellation until start time</li>
            <li className="flex items-center gap-2"><Clock size={15} className="text-emerald-600" /> Reserve any time window</li>
          </ul>
        </Card>
      </div>
    </>
  );
}
