import { useEffect, useState } from 'react';
import {
  createLocationWithSlots, deleteLocationAndSlots, setLocationActive, setSlotStatus,
  subscribeLocations, subscribeSlots, subscribeUsersOnce, updateLocation,
} from '@/services/parkingService';
import type { ParkingLocation, ParkingSlot, User } from '@/types';

export function useAdminData() {
  const [locations, setLocations] = useState<ParkingLocation[]>([]);
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const a = subscribeLocations(setLocations);
    const b = subscribeSlots(setSlots);
    subscribeUsersOnce(setUsers);
    return () => { a(); b(); };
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
    locations, slots, users, slotCounts,
    createLocationWithSlots, updateLocation, setLocationActive, setSlotStatus, deleteLocationAndSlots,
  };
}
