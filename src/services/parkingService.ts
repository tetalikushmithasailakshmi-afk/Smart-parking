import {
  collection, deleteDoc, doc, getDocs, onSnapshot, query, setDoc, where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { DEMO_IMAGES, mockLocations, mockSlots, mockUsers } from '@/data/mockData';
import type { ParkingLocation, ParkingSlot, User } from '@/types';

const LOC = 'parkingLocations';
const SLOT = 'parkingSlots';

export const slotCode = (n: number) => `A${n}`;

function fallback<T>(fb: T): T {
  return fb;
}

/** Subscribe to locations; returns unsubscribe. Falls back to mock data in demo mode. */
export function subscribeLocations(cb: (rows: ParkingLocation[]) => void) {
  if (!isFirebaseConfigured || !db) {
    cb(fallback(mockLocations));
    return () => {};
  }
  return onSnapshot(collection(db, LOC), (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ParkingLocation));
  }, (error) => {
    console.error('Failed to subscribe to parking locations:', error);
    cb([]);
  });
}

export function subscribeSlots(cb: (rows: ParkingSlot[]) => void) {
  if (!isFirebaseConfigured || !db) {
    cb(fallback(mockSlots));
    return () => {};
  }
  return onSnapshot(collection(db, SLOT), (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ParkingSlot));
  }, (error) => {
    console.error('Failed to subscribe to parking slots:', error);
    cb([]);
  });
}

export async function subscribeUsersOnce(cb: (rows: User[]) => void) {
  if (!isFirebaseConfigured || !db) {
    cb(fallback(mockUsers));
    return;
  }
  try {
    const snap = await getDocs(collection(db, 'users'));
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as unknown as User));
  } catch {
    cb([]);
  }
}

export { query, where };

/** Create a location and auto-generate its A1..An slots in a single batch flow. */
export async function createLocationWithSlots(input: {
  name: string; address: string; city: string; description: string;
  hourlyRate: number; totalSlots: number; imageUrl?: string;
}) {
  if (!isFirebaseConfigured || !db) return { ok: false, message: 'Demo mode: add Firebase keys to persist locations.' };
  try {
    const ref = doc(collection(db, LOC));
    await setDoc(ref, {
      name: input.name,
      address: input.address,
      city: input.city,
      description: input.description,
      hourlyRate: input.hourlyRate,
      totalSlots: input.totalSlots,
      availableSlots: input.totalSlots,
      rating: 0,
      imageUrl: input.imageUrl || DEMO_IMAGES.college,
      features: [],
      isOpen: true,
      openHours: '24 hours',
      lat: 16.5403,
      lng: 81.5236,
      createdAt: new Date().toISOString(),
    });
    // Slots are generated A1..An with status 'available'.
    const batch = input.totalSlots;
    for (let i = 1; i <= batch; i++) {
      await setDoc(doc(db, SLOT, `${ref.id}-s${i}`), {
        locationId: ref.id,
        code: slotCode(i),
        floor: Math.ceil(i / 20),
        section: 'A',
        type: 'standard',
        status: 'available',
      });
    }
    return { ok: true, message: `Location created with ${batch} slots (A1–A${batch}).` };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to create location.';
    return {
      ok: false,
      message: msg.includes('permission')
        ? 'Permission denied: publish firestore.rules in the Firebase console and make sure your account’s user document has role set to "admin".'
        : msg,
    };
  }
}

export async function updateLocation(id: string, patch: Partial<ParkingLocation>) {
  if (!isFirebaseConfigured || !db) return { ok: false, message: 'Demo mode: changes not persisted.' };
  try {
    await setDoc(doc(db, LOC, id), patch, { merge: true });
    return { ok: true, message: 'Location updated.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Update failed.' };
  }
}

export async function setLocationActive(id: string, isOpen: boolean) {
  return updateLocation(id, { isOpen });
}

export async function setSlotStatus(id: string, status: ParkingSlot['status']) {
  if (!isFirebaseConfigured || !db) return { ok: false, message: 'Demo mode: changes not persisted.' };
  try {
    await setDoc(doc(db, SLOT, id), { status }, { merge: true });
    return { ok: true, message: 'Slot updated.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Slot update failed.' };
  }
}

/**
 * Slot status sync for the reservation lifecycle (software simulation — no
 * sensors). Availability stays authoritative in the parkingSlots docs so every
 * viewer's real-time listener reflects it without refresh.
 * Convention: 'reserved' = a live CONFIRMED/ACTIVE booking holds the slot;
 * 'available' = released. Occupied/disabled are physical/admin states and are
 * never overwritten by booking events.
 */
export function slotDocId(locationId: string, slotCode: string, slotNumericIndex: number): string {
  return `${locationId}-s${slotNumericIndex}`;
}

/** Numeric index of a slot within its location, derived from its code (A03 → 3, B22 → 22). */
export function slotIndex(slot: ParkingSlot): number {
  const digits = slot.code.replace(/\D/g, '');
  const floorOffset = (Math.max(1, slot.floor) - 1) * 100;
  return Number(digits) + floorOffset;
}

export async function markSlotReserved(locationId: string, slotCode: string, slotIndex: number) {
  if (!isFirebaseConfigured || !db) return;
  try {
    const ref = doc(db, SLOT, slotDocId(locationId, slotCode, slotIndex));
    await setDoc(ref, { status: 'reserved' }, { merge: true });
  } catch { /* listener surfaces nothing critical; booking doc still written */ }
}

export async function releaseSlotIfFree(locationId: string, slotCode: string, slotIndex: number) {
  if (!isFirebaseConfigured || !db) return;
  try {
    const ref = doc(db, SLOT, slotDocId(locationId, slotCode, slotIndex));
    await setDoc(ref, { status: 'available' }, { merge: true });
  } catch { /* non-fatal */ }
}

export async function markSlotOccupied(locationId: string, slotCode: string, slotIndex: number) {
  if (!isFirebaseConfigured || !db) return;
  try {
    const ref = doc(db, SLOT, slotDocId(locationId, slotCode, slotIndex));
    await setDoc(ref, { status: 'occupied' }, { merge: true });
  } catch { /* non-fatal */ }
}

export async function deleteLocationAndSlots(locationId: string) {
  if (!isFirebaseConfigured || !db) return { ok: false, message: 'Demo mode: changes not persisted.' };
  try {
    const snap = await getDocs(query(collection(db, SLOT), where('locationId', '==', locationId)));
    for (const d of snap.docs) await deleteDoc(d.ref);
    await deleteDoc(doc(db, LOC, locationId));
    return { ok: true, message: 'Location and its slots removed.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Delete failed.' };
  }
}
