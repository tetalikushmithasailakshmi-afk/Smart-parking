import { useEffect, useState } from 'react';
import {
  createLocationWithSlots, deleteLocationAndSlots, setLocationActive, setSlotStatus,
  subscribeLocations, subscribeSlots, subscribeUsersOnce, updateLocation,
} from '@/services/parkingService';
import { subscribeAllParkingReviews } from '@/services/parkingReviewService';
import type { ParkingLocation, ParkingReview, ParkingSlot, User } from '@/types';

export function useAdminData() {
  const [locations, setLocations] = useState<ParkingLocation[]>([]);
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [reviews, setReviews] = useState<ParkingReview[]>([]);

  useEffect(() => {
    const a = subscribeLocations(setLocations);
    const b = subscribeSlots(setSlots);
    const c = subscribeAllParkingReviews(setReviews);
    subscribeUsersOnce(setUsers);
    return () => { a(); b(); c(); };
  }, []);

  const slotCounts = (locationId: string) => {
    const own = slots.filter((s) => s.locationId === locationId);
    return {
      available: own.filter((s) => s.status === 'available').length,
      reserved: own.filter((s) => s.status === 'reserved').length,
      occupied: own.filter((s) => s.status === 'occupied').length,
      disabled: own.filter((s) => s.status === 'disabled').length,
      total: own.length,
    };
  };

  return {
    locations, slots, users, reviews, slotCounts,
    createLocationWithSlots, updateLocation, setLocationActive, setSlotStatus, deleteLocationAndSlots,
  };
}
