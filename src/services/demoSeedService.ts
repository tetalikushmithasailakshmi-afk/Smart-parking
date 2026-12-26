import { collection, deleteDoc, doc, getDocs, setDoc, writeBatch } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { mockLocations, mockSlots } from '@/data/mockData';
import type { ParkingLocation, ParkingSlot } from '@/types';

const LOC = 'parkingLocations';
const SLOT = 'parkingSlots';
const BATCH_LIMIT = 450; // Firestore batches cap at 500 writes.

export interface SeedProgress {
  step: string;
  pct: number;
}

export interface SeedResult {
  ok: boolean;
  created: number;
  skipped: number;
  message: string;
}

/** True when the demo set is already present (all four known demo location ids exist). */
export async function demoDataExists(): Promise<boolean> {
  if (!isFirebaseConfigured || !db) return true; // demo mode already shows mock data
  const snap = await getDocs(collection(db, LOC));
  const ids = new Set(snap.docs.map((d) => d.id));
  return ['vit_bhimavaram', 'bsc_bhimavaram', 'ch_bhimavaram', 'bpp_bhimavaram'].every((id) => ids.has(id));
}

/**
 * Idempotent seeding: writes the 4 Bhimavaram demo locations + 180 slots with
 * deterministic document ids, so repeat runs overwrite the same docs rather
 * than creating duplicates. Only records carrying isDemo: true are written;
 * real locations, bookings and users are never touched.
 */
export async function seedBhimavaramDemoData(onProgress: (p: SeedProgress) => void): Promise<SeedResult> {
  if (!isFirebaseConfigured || !db) {
    return { ok: false, created: 0, skipped: 0, message: 'Demo mode is active — the sample data is already shown in memory. Add Firebase keys to seed Firestore.' };
  }
  try {
    const existing = await getDocs(collection(db, LOC));
    const existingIds = new Set(existing.docs.map((d) => d.id));
    let created = 0;
    let skipped = 0;

    // Locations first (4 docs).
    for (const loc of mockLocations) {
      if (existingIds.has(loc.id)) skipped++;
      else created++;
      const { id, ...data } = loc as ParkingLocation & { id: string };
      await setDoc(doc(db, LOC, id), { ...data, isDemo: true });
    }
    onProgress({ step: 'Locations written', pct: 10 });

    // Slots in batches of ≤450 docs; deterministic ids make reruns idempotent.
    let batch = writeBatch(db);
    let ops = 0;
    let done = 0;
    for (const slot of mockSlots as (ParkingSlot & { id: string })[]) {
      if (existingIds.size > 0) {
        // Slot ids embed the location id; skip if that location already had slots is not
        // tracked per-slot, but deterministic ids mean setDoc overwrites harmlessly.
      }
      batch.set(doc(db, SLOT, slot.id), { ...slot, isDemo: true });
      ops++;
      done++;
      if (ops === BATCH_LIMIT) {
        await batch.commit();
        batch = writeBatch(db);
        ops = 0;
        onProgress({ step: `Slots written: ${done}/${mockSlots.length}`, pct: 10 + Math.round((done / mockSlots.length) * 85) });
      }
    }
    if (ops > 0) await batch.commit();
    onProgress({ step: 'Complete', pct: 100 });
    const total = mockLocations.length + mockSlots.length;
    return { ok: true, created: created + total - mockLocations.length - skipped, skipped, message: `Demo data ready: 4 locations, ${mockSlots.length} slots. Repeat runs update in place — no duplicates.` };
  } catch (e) {
    return { ok: false, created: 0, skipped: 0, message: e instanceof Error ? e.message : 'Seeding failed.' };
  }
}

/** Removes ONLY demo-marked locations and their slots. Real records are untouched. */
export async function clearBhimavaramDemoData(onProgress: (p: SeedProgress) => void): Promise<SeedResult> {
  if (!isFirebaseConfigured || !db) {
    return { ok: false, created: 0, skipped: 0, message: 'Demo mode: nothing persisted to clean.' };
  }
  try {
    const locSnap = await getDocs(collection(db, LOC));
    const demoLocs = locSnap.docs.filter((d) => d.data()?.isDemo === true);
    let deleted = 0;
    for (const loc of demoLocs) {
      const slotSnap = await getDocs(collection(db, SLOT));
      const locSlots = slotSnap.docs.filter((d) => d.data()?.locationId === loc.id && d.data()?.isDemo === true);
      let batch = writeBatch(db);
      let ops = 0;
      for (const s of locSlots) {
        batch.delete(s.ref);
        ops++;
        deleted++;
        if (ops === BATCH_LIMIT) {
          await batch.commit();
          batch = writeBatch(db);
          ops = 0;
        }
      }
      if (ops > 0) await batch.commit();
      await deleteDoc(loc.ref);
      onProgress({ step: `Removed ${loc.data()['name'] ?? loc.id}`, pct: Math.round(((deleted) / (mockSlots.length + 1)) * 100) });
    }
    return { ok: true, created: 0, skipped: 0, message: `Removed ${demoLocs.length} demo locations and ${deleted} demo slots. Real data untouched.` };
  } catch (e) {
    return { ok: false, created: 0, skipped: 0, message: e instanceof Error ? e.message : 'Cleanup failed.' };
  }
}
