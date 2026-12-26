import { collection, doc, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { mockBookings } from '@/data/mockData';
import type { Booking, ParkingSession, ParkingSlot, User } from '@/types';

/** Subscribe to all bookings for admins or only the signed-in user's bookings. */
export function subscribeBookings(userId: string, isAdmin: boolean, cb: (rows: Booking[]) => void) {
  if (!isFirebaseConfigured || !db) {
    cb(isAdmin ? mockBookings : mockBookings.filter((booking) => booking.userId === userId));
    return () => {};
  }
  const bookingsQuery = isAdmin
    ? collection(db, 'bookings')
    : query(collection(db, 'bookings'), where('userId', '==', userId));
  return onSnapshot(bookingsQuery, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Booking));
  }, (error) => {
    console.error('Failed to subscribe to bookings:', error);
    cb([]);
  });
}

/** Subscribe to the signed-in user's bookings only. */
export function subscribeMyBookings(userId: string, cb: (rows: Booking[]) => void) {
  if (!isFirebaseConfigured || !db) {
    cb(mockBookings.filter((b) => b.userId === userId));
    return () => {};
  }
  return onSnapshot(collection(db, 'bookings'), (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Booking).filter((b) => b.userId === userId));
  }, () => cb([]));
}

export function bookingsOverlap(aDate: string, aStart: number, aEnd: number, b: Booking): boolean {
  if (b.date !== aDate) return false;
  if (b.status === 'cancelled' || b.status === 'expired' || b.status === 'completed') return false;
  const s = parseInt(b.startTime.split(':')[0], 10);
  const e = parseInt(b.endTime.split(':')[0], 10);
  return aStart < e && aEnd > s;
}

/**
 * Atomically confirm a reservation. Each slot+date has a single `slotBookings`
 * document; the Firestore transaction locks it, re-reads the booked windows,
 * and aborts if the requested window overlaps — so two users can never book
 * the same slot for overlapping times, regardless of what the UI showed.
 */
export async function confirmBookingAtomic(
  booking: Booking,
  locationId: string,
  slotCode: string
): Promise<{ ok: boolean; message: string }> {
  if (!isFirebaseConfigured || !db) {
    return { ok: true, message: 'Booking confirmed (demo mode — in-memory only).' };
  }
  try {
    const { runTransaction } = await import('firebase/firestore');
    const start = parseInt(booking.startTime.split(':')[0], 10);
    const end = parseInt(booking.endTime.split(':')[0], 10);
    const lockRef = doc(db!, 'slotBookings', `${locationId}_${slotCode}_${booking.date}`);
    let conflict = false;
    await runTransaction(db, async (tx) => {
      const lockSnap = await tx.get(lockRef);
      const windows = (lockSnap.exists() ? lockSnap.data().windows : []) as { start: number; end: number; bookingId: string }[];
      for (const w of windows) {
        if (start < w.end && end > w.start) {
          conflict = true;
          return;
        }
      }
      tx.set(lockRef, { windows: [...windows, { start, end, bookingId: booking.id }] }, { merge: true });
      tx.set(doc(db!, 'bookings', booking.id), booking);
    });
    if (conflict) {
      return { ok: false, message: `Slot ${slotCode} is already booked for an overlapping time on this date. Pick another slot or time.` };
    }
    return { ok: true, message: 'Booking confirmed.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Booking failed — please try again.' };
  }
}

/** Slots unavailable for a given time window at a location (used by the slot grid). */
export function slotsUnavailableForWindow(slots: ParkingSlot[], bookings: Booking[], locationId: string, date: string, start: number, end: number): Set<string> {
  const taken = new Set<string>();
  for (const b of bookings) {
    if (b.locationId !== locationId || b.date !== date) continue;
    if (b.status === 'cancelled' || b.status === 'expired' || b.status === 'completed') continue;
    const s = parseInt(b.startTime.split(':')[0], 10);
    const e = parseInt(b.endTime.split(':')[0], 10);
    if (start < e && end > s) taken.add(b.slotCode);
  }
  // Physically occupied/disabled slots are always out.
  for (const s of slots) {
    if (s.locationId === locationId && (s.status === 'occupied' || s.status === 'disabled')) taken.add(s.code);
  }
  return taken;
}

export async function createBookingDoc(booking: Booking) {
  if (!isFirebaseConfigured || !db) return { ok: false, message: 'Demo mode: booking kept in memory only.' };
  try {
    await setDoc(doc(db, 'bookings', booking.id), booking);
    return { ok: true, message: 'Booking saved.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Failed to save booking.' };
  }
}

export async function setBookingStatus(id: string, status: Booking['status']) {
  if (!isFirebaseConfigured || !db) return { ok: false, message: 'Demo mode: changes not persisted.' };
  try {
    const bookingRef = doc(db, 'bookings', id);
    const bookingSnap = await getBookingSnapshot(bookingRef);
    const booking = bookingSnap.exists() ? bookingSnap.data() as Booking : null;

    await setDoc(bookingRef, { status }, { merge: true });

    if (booking && (status === 'cancelled' || status === 'expired')) {
      const { runTransaction } = await import('firebase/firestore');
      const lockRef = doc(db, 'slotBookings', `${booking.locationId}_${booking.slotCode}_${booking.date}`);
      await runTransaction(db, async (tx) => {
        const lockSnap = await tx.get(lockRef);
        if (!lockSnap.exists()) return;
        const windows = (lockSnap.data().windows ?? []) as { start: number; end: number; bookingId: string }[];
        tx.set(lockRef, { windows: windows.filter((w) => w.bookingId !== booking.id) }, { merge: true });
      });
      await releaseSlotIfFree(booking.locationId, booking.slotCode, 1);
    }

    return { ok: true, message: `Booking ${status}.` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Failed to update booking.' };
  }
}

async function getBookingSnapshot(ref: ReturnType<typeof doc>) {
  const { getDoc } = await import('firebase/firestore');
  return getDoc(ref);
}

export async function setUserStatus(uid: string, status: User['status']) {
  if (!isFirebaseConfigured || !db) return { ok: false, message: 'Demo mode: changes not persisted.' };
  try {
    await setDoc(doc(db, 'users', uid), { status }, { merge: true });
    return { ok: true, message: `User ${status === 'active' ? 'reactivated' : 'suspended'}.` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Failed to update user.' };
  }
}

async function releaseSlotIfFree(locationId: string, slotCode: string, _fallbackIndex: number) {
  const { getDocs, collection, query: q, where } = await import('firebase/firestore');
  const activeSnap = await getDocs(q(collection(db!, 'bookings'), where('locationId', '==', locationId), where('slotCode', '==', slotCode), where('status', 'in', ['confirmed', 'active'])));
  if (!activeSnap.empty) return;
  const slotSnap = await getDocs(q(collection(db!, 'parkingSlots'), where('locationId', '==', locationId), where('code', '==', slotCode)));
  for (const slotDoc of slotSnap.docs) {
    await setDoc(slotDoc.ref, { status: 'available' }, { merge: true });
  }
}

/** Live parking sessions for dashboards (admin view). */
export function subscribeSessions(cb: (rows: ParkingSession[]) => void) {
  if (!isFirebaseConfigured || !db) {
    return onSnapshotStub(cb);
  }
  return onSnapshot(collection(db, 'parkingSessions'), (snap) => {
    cb(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as ParkingSession));
  }, () => cb([]));
}

function onSnapshotStub(cb: (rows: ParkingSession[]) => void): () => void {
  // Demo mode: no persisted sessions; caller keeps in-memory state.
  cb([]);
  return () => {};
}

/** Sessions remain an in-memory operational view derived from QR check-ins. */
export function sessionFromBooking(booking: ParkingSession extends never ? never : Booking): ParkingSession {
  return {
    id: `se-${booking.id}`,
    bookingId: booking.id,
    userName: booking.userName,
    locationName: booking.locationName,
    slotCode: booking.slotCode,
    vehicleNumber: booking.vehicleNumber,
    entryTime: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    exitTime: null,
    status: 'active',
    amountDue: booking.amount,
  };
}

export interface QrCheckResult {
  ok: boolean;
  message: string;
  booking?: Booking;
  direction?: 'entry' | 'exit';
}

/**
 * Validate a scanned QR token and process entry or exit.
 *
 * Trusted backend logic: the token is looked up in Firestore (never trusted
 * from the QR payload itself). A transaction guards against duplicate scans
 * and race conditions:
 *  - ENTRY: booking must be CONFIRMED and not expired → status becomes
 *    ACTIVE, entry time recorded, a parkingSessions doc is created.
 *  - EXIT: an ACTIVE session must exist → exit time recorded, session
 *    COMPLETED, booking COMPLETED, slot released (status 'available')
 *    unless a later CONFIRMED reservation applies to the same slot.
 * Expired/cancelled/completed bookings and unknown tokens are rejected.
 */
export async function processQrScan(token: string): Promise<QrCheckResult> {
  const clean = token.trim();
  if (!clean) return { ok: false, message: 'No ticket code provided.' };

  if (!isFirebaseConfigured || !db) {
    // Demo mode: same rules, in-memory data supplied by the caller via window event.
    return { ok: false, message: 'Demo mode — scanning requires Firebase keys. Use the demo ticket buttons (in-memory check).' };
  }

  try {
    const { runTransaction, collection, query: q, where, getDocs, doc, getDoc } = await import('firebase/firestore');
    // Look up the booking by qrToken — the single source of truth.
    const snap = await getDocs(q(collection(db!, 'bookings'), where('qrToken', '==', clean)));
    if (snap.empty) return { ok: false, message: 'Invalid QR code — no booking matches this token.' };
    const bookingRef = snap.docs[0].ref;
    const booking = snap.docs[0].data() as Booking;
    const now = new Date();
    const nowStr = now.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const bookedEnd = new Date(`${booking.date}T${booking.endTime}:00`);

    // Session doc id is deterministic per booking: one session max per booking.
    const sessionRef = doc(db!, 'parkingSessions', `se-${booking.id}`);
    const result = await runTransaction(db!, async (tx) => {
      const sessionSnap = await tx.get(sessionRef);
      const existing = sessionSnap.exists() ? (sessionSnap.data() as ParkingSession) : null;

      if (booking.status === 'cancelled') {
        return { ok: false, message: `Booking ${booking.id} was cancelled — entry denied.` } as QrCheckResult;
      }
      if (booking.status === 'completed') {
        return { ok: false, message: `Booking ${booking.id} is already completed — duplicate scan rejected.` } as QrCheckResult;
      }
      if (booking.status === 'expired') {
        return { ok: false, message: `Booking ${booking.id} has expired — entry denied.` } as QrCheckResult;
      }

      if (!existing) {
        // ENTRY path
        if (booking.status === 'active') {
          return { ok: false, message: `A session for booking ${booking.id} is already active — duplicate scan rejected.` } as QrCheckResult;
        }
        if (booking.status !== 'confirmed') {
          return { ok: false, message: `Booking ${booking.id} is not confirmable (status ${booking.status}).` } as QrCheckResult;
        }
        // Expired if scanned more than 60 min after the booking end time.
        const graceMs = 60 * 60 * 1000;
        if (now.getTime() > bookedEnd.getTime() + graceMs) {
          tx.set(bookingRef, { status: 'expired' }, { merge: true });
          return { ok: false, message: `Booking ${booking.id} has expired — entry denied.` } as QrCheckResult;
        }
        tx.set(bookingRef, { status: 'active' }, { merge: true });
        tx.set(sessionRef, {
          id: `se-${booking.id}`,
          bookingId: booking.id,
          userId: booking.userId,
          userName: booking.userName,
          locationId: booking.locationId,
          locationName: booking.locationName,
          slotCode: booking.slotCode,
          vehicleNumber: booking.vehicleNumber,
          entryTime: nowStr,
          exitTime: null,
          status: 'active',
          amountDue: booking.amount,
        } satisfies ParkingSession);
        return { ok: true, message: `Entry granted — ${booking.userName}, slot ${booking.slotCode} at ${booking.locationName}.`, booking, direction: 'entry' } as QrCheckResult;
      }

      // EXIT path
      if (existing.status === 'completed') {
        return { ok: false, message: `Session for booking ${booking.id} already completed — duplicate scan rejected.` } as QrCheckResult;
      }
      // Release the slot unless another CONFIRMED booking starts within the hour.
      const laterSnaps = await getDocs(q(
        collection(db!, 'bookings'),
        where('locationId', '==', booking.locationId),
        where('slotCode', '==', booking.slotCode),
        where('date', '==', booking.date),
        where('status', '==', 'confirmed')
      ));
      const hasLater = laterSnaps.docs.some((d) => {
        if (d.id === booking.id) return false;
        const b = d.data() as Booking;
        const bStart = parseInt(b.startTime.split(':')[0], 10);
        const bEnd = parseInt(b.endTime.split(':')[0], 10);
        const thisStart = parseInt(booking.startTime.split(':')[0], 10);
        const thisEnd = parseInt(booking.endTime.split(':')[0], 10);
        return bEnd > thisStart && bStart < thisEnd + 1;
      });
      if (!hasLater) {
        const slotSnap = await getDoc(doc(db!, 'parkingSlots', `${booking.locationId}-s${booking.slotCode.replace(/\D/g, '')}`));
        if (slotSnap.exists()) {
          tx.set(slotSnap.ref, { status: 'available' }, { merge: true });
        }
      }
      tx.set(sessionRef, { exitTime: nowStr, status: 'completed' }, { merge: true });
      tx.set(bookingRef, { status: 'completed' }, { merge: true });
      return { ok: true, message: `Exit recorded — ${booking.userName}, slot ${booking.slotCode}. Session completed.`, booking, direction: 'exit' } as QrCheckResult;
    });
    return result;
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Verification failed — please try again.' };
  }
}
