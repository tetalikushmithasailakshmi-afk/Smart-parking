import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { mockBookings, mockLocations, mockSessions, mockSlots, mockUser, mockUsers } from '@/data/mockData';
import { isFirebaseConfigured } from '@/lib/firebase';
import { subscribeBookings, setBookingStatus, setUserStatus, confirmBookingAtomic, subscribeSessions } from '@/services/bookingService';
import { markSlotOccupied, markSlotReserved, releaseSlotIfFree, slotIndex, subscribeLocations, subscribeSlots, subscribeUsersOnce } from '@/services/parkingService';
import { subscribeAllParkingReviews } from '@/services/parkingReviewService';
import type { Booking, ParkingLocation, ParkingReview, ParkingSession, ParkingSlot, User } from '@/types';
import { useAuth } from '@/context/AuthContext';

interface AppState {
  user: User;
  locations: ParkingLocation[];
  reviews: ParkingReview[];
  slots: ParkingSlot[];
  bookings: Booking[];
  sessions: ParkingSession[];
  users: User[];
  createBooking: (input: { locationId: string; slot: ParkingSlot; date: string; startTime: string; hours: number }) => Promise<Booking>;
  cancelBooking: (id: string) => void;
  toggleLocationOpen: (id: string) => void;
  toggleUserStatus: (id: string) => void;
  toggleSlotDisabled: (id: string) => void;
  completeSession: (id: string) => void;
  checkIn: (qrToken: string) => { ok: boolean; message: string };
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const user = useMemo<User>(() => profile ? {
    id: profile.uid,
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    role: profile.role,
    vehicleNumber: profile.vehicleNumber,
    memberSince: profile.memberSince,
    status: 'active',
  } : mockUser, [profile]);
  const [locations, setLocations] = useState<ParkingLocation[]>(isFirebaseConfigured ? [] : mockLocations);
  const [reviews, setReviews] = useState<ParkingReview[]>([]);
  const [slots, setSlots] = useState<ParkingSlot[]>(isFirebaseConfigured ? [] : mockSlots);
  const [bookings, setBookings] = useState<Booking[]>(isFirebaseConfigured ? [] : mockBookings);
  const [sessions, setSessions] = useState<ParkingSession[]>(isFirebaseConfigured ? [] : mockSessions);
  const [users, setUsers] = useState<User[]>(isFirebaseConfigured ? [] : mockUsers);

  // Live Firestore data when configured; sample data otherwise.
  useEffect(() => {
    if (!isFirebaseConfigured) return subscribeAllParkingReviews(setReviews);
    if (!profile) {
      setLocations([]);
      setSlots([]);
      setBookings([]);
      setSessions([]);
      setUsers([]);
      setReviews([]);
      return;
    }
    const a = subscribeBookings(profile.uid, profile.role === 'admin', setBookings);
    const b = subscribeSlots(setSlots);
    const c = subscribeLocations(setLocations);
    const d = subscribeSessions(setSessions);
    const e = subscribeAllParkingReviews(setReviews);
    if (profile.role === 'admin') subscribeUsersOnce(setUsers);
    else setUsers([]);
    return () => { a(); b(); c(); d(); e(); };
  }, [profile]);

  const value = useMemo<AppState>(() => ({
    user,
    locations,
    reviews,
    slots,
    bookings,
    sessions,
    users,
    createBooking: async ({ locationId, slot, date, startTime, hours }) => {
      const location = locations.find((l) => l.id === locationId)!;
      const startHour = parseInt(startTime.split(':')[0], 10);
      const endHour = startHour + hours;
      const booking: Booking = {
        id: `bk-${Math.floor(2000 + Math.random() * 8000)}`,
        userId: user.id,
        userName: user.name,
        locationId,
        locationName: location.name,
        slotCode: slot.code,
        date,
        startTime,
        endTime: `${String(endHour).padStart(2, '0')}:00`,
        hours,
        amount: Math.round(hours * location.hourlyRate * 100) / 100,
        status: 'confirmed',
        qrToken: `SP-${date.split('-').join('').slice(2)}-${slot.code.replace('-', '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        vehicleNumber: user.vehicleNumber,
      };
      setBookings((prev) => [booking, ...prev]);
      const result = await confirmBookingAtomic(booking, locationId, slot.code);
      if (!result.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== booking.id));
        throw new Error(result.message);
      }
      await markSlotReserved(locationId, slot.code, slotIndex(slot));
      return booking;
    },
    cancelBooking: (id) => {
      const b = bookings.find((x) => x.id === id);
      setBookings((prev) => prev.map((x) => (x.id === id ? { ...x, status: 'cancelled' as const } : x)));
      setBookingStatus(id, 'cancelled');
      if (b) {
        const slot = slots.find((s) => s.locationId === b.locationId && s.code === b.slotCode);
        if (slot) releaseSlotIfFree(b.locationId, b.slotCode, slotIndex(slot));
      }
    },
    toggleLocationOpen: (id) =>
      setLocations((prev) => prev.map((l) => (l.id === id ? { ...l, isOpen: !l.isOpen } : l))),
    toggleUserStatus: (id) => {
      const target = users.find((u) => u.id === id);
      if (!target) return;
      const next = target.status === 'active' ? 'suspended' : 'active';
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: next } : u)));
      setUserStatus(id, next);
    },
    toggleSlotDisabled: (id) =>
      setSlots((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: s.status === 'disabled' ? ('available' as const) : ('disabled' as const) } : s))
      ),
    completeSession: (id) =>
      setSessions((prev) =>
        prev.map((s) =>
          s.id === id
            ? { ...s, status: 'completed' as const, exitTime: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }
            : s
        )
      ),
    checkIn: (qrToken) => {
      const booking = bookings.find((b) => b.qrToken.toLowerCase() === qrToken.trim().toLowerCase());
      if (!booking) return { ok: false, message: 'Invalid ticket code. No booking found.' };
      if (booking.status === 'completed' || booking.status === 'cancelled')
        return { ok: false, message: `Booking ${booking.id} is already ${booking.status}.` };
      const already = sessions.some((s) => s.bookingId === booking.id && s.status === 'active');
      if (already) return { ok: false, message: `A session for ${booking.id} is already active.` };
      const slot = slots.find((s) => s.locationId === booking.locationId && s.code === booking.slotCode);
      setSessions((prev) => [
        {
          id: `se-${Math.floor(600 + Math.random() * 3900)}`,
          bookingId: booking.id,
          userName: booking.userName,
          locationName: booking.locationName,
          slotCode: booking.slotCode,
          vehicleNumber: booking.vehicleNumber,
          entryTime: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
          exitTime: null,
          status: 'active',
          amountDue: booking.amount,
        },
        ...prev,
      ]);
      if (slot) markSlotOccupied(booking.locationId, booking.slotCode, slotIndex(slot));
      return { ok: true, message: `Entry granted for ${booking.userName} at slot ${booking.slotCode}, ${booking.locationName}.` };
    },
  }), [user, locations, reviews, slots, bookings, sessions, users]);

  // EXPIRED sweep: bookings past their end time (+60 min grace) flip to
  // expired and release their slot — runs on every bookings snapshot and on a
  // minute timer so dashboards stay correct without any refresh.
  const expiredHandled = useRef<Set<string>>(new Set());
  useEffect(() => {
    const sweep = () => {
      const now = Date.now();
      for (const b of bookings) {
        if (b.status !== 'confirmed' || expiredHandled.current.has(b.id)) continue;
        const end = new Date(`${b.date}T${b.endTime}:00`).getTime() + 60 * 60 * 1000;
        if (now > end) {
          expiredHandled.current.add(b.id);
          setBookings((prev) => prev.map((x) => (x.id === b.id ? { ...x, status: 'expired' as const } : x)));
          setBookingStatus(b.id, 'expired');
          const slot = slots.find((s) => s.locationId === b.locationId && s.code === b.slotCode);
          if (slot) releaseSlotIfFree(b.locationId, b.slotCode, slotIndex(slot));
        }
      }
    };
    sweep();
    const t = setInterval(sweep, 60_000);
    return () => clearInterval(t);
  }, [bookings, slots]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
