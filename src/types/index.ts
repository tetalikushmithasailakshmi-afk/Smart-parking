export type UserRole = 'user' | 'admin';

export type SlotStatus = 'available' | 'occupied' | 'reserved' | 'disabled';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  vehicleNumber: string;
  memberSince: string;
  status: 'active' | 'suspended';
}

export interface ParkingLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  category?: string;
  description?: string;
  hourlyRate: number;
  totalSlots: number;
  availableSlots: number;
  rating: number;
  imageUrl: string;
  features: string[];
  isOpen: boolean;
  openHours: string;
  lat: number;
  lng: number;
  isDemo?: boolean;
}

export interface ParkingReview {
  id: string;
  locationId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ParkingSlot {
  id: string;
  locationId: string;
  code: string;
  floor: number;
  section: string;
  type: 'standard' | 'compact' | 'ev-charging' | 'handicapped';
  status: SlotStatus;
}

export type BookingStatus = 'confirmed' | 'active' | 'completed' | 'cancelled' | 'expired';

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  locationId: string;
  locationName: string;
  slotCode: string;
  date: string;
  startTime: string;
  endTime: string;
  hours: number;
  amount: number;
  status: BookingStatus;
  qrToken: string;
  vehicleNumber: string;
}

export interface ParkingSession {
  id: string;
  bookingId: string;
  userId?: string;
  locationId?: string;
  userName: string;
  locationName: string;
  slotCode: string;
  vehicleNumber: string;
  entryTime: string;
  exitTime: string | null;
  status: 'active' | 'completed';
  amountDue: number;
}
