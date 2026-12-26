import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import type { ParkingReview } from '@/types';

const REVIEWS = 'parkingReviews';
const DEMO_EVENT = 'smartpark:reviews-changed';
const demoStorageKey = (locationId: string) => `smartpark-reviews-${locationId}`;

function readDemoReviews(locationId?: string): ParkingReview[] {
  if (typeof window === 'undefined') return [];
  if (locationId) {
    try {
      return JSON.parse(window.localStorage.getItem(demoStorageKey(locationId)) ?? '[]') as ParkingReview[];
    } catch {
      return [];
    }
  }
  const reviews: ParkingReview[] = [];
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key?.startsWith('smartpark-reviews-')) continue;
    try {
      reviews.push(...JSON.parse(window.localStorage.getItem(key) ?? '[]') as ParkingReview[]);
    } catch {
      // Ignore malformed local demo data.
    }
  }
  return reviews;
}

export function subscribeAllParkingReviews(callback: (reviews: ParkingReview[]) => void) {
  if (!isFirebaseConfigured || !db) {
    callback(readDemoReviews());
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<{ reviews: ParkingReview[] }>).detail;
      if (detail) callback(readDemoReviews());
    };
    window.addEventListener(DEMO_EVENT, onChange);
    return () => window.removeEventListener(DEMO_EVENT, onChange);
  }
  return onSnapshot(collection(db, REVIEWS), (snapshot) => {
    callback(snapshot.docs.map((review) => ({ id: review.id, ...review.data() }) as ParkingReview));
  }, (error) => {
    console.error('Failed to subscribe to parking reviews:', error);
    callback([]);
  });
}

export async function saveParkingReview(input: Omit<ParkingReview, 'id' | 'createdAt'>) {
  const reviewId = `${input.locationId}_${input.userId}`;
  const review: ParkingReview = { ...input, id: reviewId, createdAt: new Date().toISOString() };
  if (!isFirebaseConfigured || !db) {
    try {
      const existing = readDemoReviews(input.locationId).filter((item) => item.userId !== input.userId);
      const reviews = [...existing, review];
      window.localStorage.setItem(demoStorageKey(input.locationId), JSON.stringify(reviews));
      window.dispatchEvent(new CustomEvent(DEMO_EVENT, { detail: { locationId: input.locationId, reviews } }));
      return { ok: true, message: 'Rating saved on this device (demo mode).' };
    } catch {
      return { ok: false, message: 'Could not save this rating in demo mode.' };
    }
  }
  try {
    await setDoc(doc(db, REVIEWS, reviewId), review);
    return { ok: true, message: 'Your rating has been saved.' };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not save your rating.';
    return { ok: false, message };
  }
}
