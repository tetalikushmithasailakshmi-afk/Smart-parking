import type { Booking, ParkingLocation, ParkingSession, ParkingSlot, User } from '@/types';

// Reliable Pexels-hosted demo images (hotlinkable, compressed CDN variants).
export const DEMO_IMAGES = {
  hero: 'https://images.pexels.com/photos/20589694/pexels-photo-20589694.jpeg?auto=compress&cs=tinysrgb&w=1400',
  auth: 'https://images.pexels.com/photos/18344080/pexels-photo-18344080.jpeg?auto=compress&cs=tinysrgb&w=1400',
  college: 'https://images.pexels.com/photos/20200756/pexels-photo-20200756.jpeg?auto=compress&cs=tinysrgb&w=940',
  shopping: 'https://images.pexels.com/photos/15488418/pexels-photo-15488418.jpeg?auto=compress&cs=tinysrgb&w=940',
  hospital: 'https://images.pexels.com/photos/263402/pexels-photo-263402.jpeg?auto=compress&cs=tinysrgb&w=940',
  public: 'https://images.pexels.com/photos/5231181/pexels-photo-5231181.jpeg?auto=compress&cs=tinysrgb&w=940',
  fallback: 'https://images.pexels.com/photos/20589694/pexels-photo-20589694.jpeg?auto=compress&cs=tinysrgb&w=940',
  parkingSamples: [
    'https://images.pexels.com/photos/20200756/pexels-photo-20200756.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/15488418/pexels-photo-15488418.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/263402/pexels-photo-263402.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/5231181/pexels-photo-5231181.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/28986830/pexels-photo-28986830.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/20616865/pexels-photo-20616865.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/29964720/pexels-photo-29964720.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/10481952/pexels-photo-10481952.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/17580917/pexels-photo-17580917.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/5269678/pexels-photo-5269678.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/16772414/pexels-photo-16772414.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/2226607/pexels-photo-2226607.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/12375121/pexels-photo-12375121.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/6895381/pexels-photo-6895381.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/11850871/pexels-photo-11850871.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/4082033/pexels-photo-4082033.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/21374999/pexels-photo-21374999.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/36259607/pexels-photo-36259607.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/11623685/pexels-photo-11623685.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/18344080/pexels-photo-18344080.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/4015585/pexels-photo-4015585.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/38347697/pexels-photo-38347697.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/10317013/pexels-photo-10317013.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/9660929/pexels-photo-9660929.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/31891120/pexels-photo-31891120.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/15216662/pexels-photo-15216662.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/10972530/pexels-photo-10972530.jpeg?auto=compress&cs=tinysrgb&w=940',
    'https://images.pexels.com/photos/10540867/pexels-photo-10540867.jpeg?auto=compress&cs=tinysrgb&w=940',
  ],
};

export function randomParkingImage(exclude?: string): string {
  const choices = DEMO_IMAGES.parkingSamples.filter((image) => image !== exclude);
  const pool = choices.length ? choices : DEMO_IMAGES.parkingSamples;
  return pool[Math.floor(Math.random() * pool.length)];
}

// Stable demo location IDs (used in slot doc ids like vit_bhimavaram-s1).
export const DEMO_LOCATION_IDS = ['vit_bhimavaram', 'bsc_bhimavaram', 'ch_bhimavaram', 'bpp_bhimavaram'] as const;

export const mockUser: User = {
  id: 'u-001',
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  phone: '+91 90000 11111',
  role: 'user',
  vehicleNumber: 'AP 39 TX 4492',
  memberSince: 'March 2025',
  status: 'active',
};

export const mockAdmin: User = {
  id: 'a-001',
  name: 'Sarah Chen',
  email: 'admin@smartpark.io',
  phone: '+91 90000 22222',
  role: 'admin',
  vehicleNumber: '',
  memberSince: 'January 2024',
  status: 'active',
};

export const mockUsers: User[] = [
  mockUser,
  { id: 'u-002', name: 'Priya Nair', email: 'priya.nair@example.com', phone: '+91 90000 33333', role: 'user', vehicleNumber: 'AP 39 CA 2214', memberSince: 'June 2025', status: 'active' },
  { id: 'u-003', name: 'Daniel Osei', email: 'daniel.osei@example.com', phone: '+91 90000 44444', role: 'user', vehicleNumber: 'AP 39 NY 9032', memberSince: 'August 2025', status: 'active' },
  { id: 'u-004', name: 'Maria Gomez', email: 'maria.gomez@example.com', phone: '+91 90000 55555', role: 'user', vehicleNumber: 'AP 39 FL 1120', memberSince: 'September 2025', status: 'suspended' },
  { id: 'u-005', name: 'Ken Watanabe', email: 'ken.watanabe@example.com', phone: '+91 90000 66666', role: 'user', vehicleNumber: 'AP 39 WA 6675', memberSince: 'October 2025', status: 'active' },
  mockAdmin,
];

export const mockLocations: ParkingLocation[] = [
  {
    id: 'vit_bhimavaram',
    name: 'Vishnu Institute of Technology Parking',
    address: 'Vishnupur, Bhimavaram, Andhra Pradesh',
    city: 'Bhimavaram',
    category: 'College',
    description: 'Demonstration college parking facility with multiple parking sections, organized vehicle spaces and EV charging facilities.',
    hourlyRate: 20,
    totalSlots: 60,
    availableSlots: 42,
    rating: 4.7,
    imageUrl: DEMO_IMAGES.college,
    features: ['CCTV', 'Security', 'EV Charging', 'Multiple Floors'],
    isOpen: true,
    openHours: '6:00 AM – 10:00 PM',
    lat: 16.7700,
    lng: 81.4100,
    isDemo: true,
  },
  {
    id: 'bsc_bhimavaram',
    name: 'Bhimavaram Shopping Centre Parking',
    address: 'Bhimavaram, Andhra Pradesh',
    city: 'Bhimavaram',
    category: 'Shopping',
    description: 'Demonstration shopping parking facility with convenient customer parking and organized parking spaces.',
    hourlyRate: 30,
    totalSlots: 50,
    availableSlots: 35,
    rating: 4.5,
    imageUrl: DEMO_IMAGES.shopping,
    features: ['CCTV', 'Security', 'Covered Parking', 'EV Charging'],
    isOpen: true,
    openHours: '9:00 AM – 10:00 PM',
    lat: 16.7840,
    lng: 81.4020,
    isDemo: true,
  },
  {
    id: 'ch_bhimavaram',
    name: 'City Hospital Parking',
    address: 'Bhimavaram, Andhra Pradesh',
    city: 'Bhimavaram',
    category: 'Hospital',
    description: 'Demonstration hospital parking facility with standard and accessible parking spaces.',
    hourlyRate: 25,
    totalSlots: 40,
    availableSlots: 28,
    rating: 4.6,
    imageUrl: DEMO_IMAGES.hospital,
    features: ['CCTV', 'Security', 'Accessible Parking', 'Emergency Access'],
    isOpen: true,
    openHours: '24 hours',
    lat: 16.7790,
    lng: 81.4160,
    isDemo: true,
  },
  {
    id: 'bpp_bhimavaram',
    name: 'Bhimavaram Public Parking',
    address: 'Bhimavaram Town Centre, Andhra Pradesh',
    city: 'Bhimavaram',
    category: 'Public Parking',
    description: 'Demonstration public parking area with organized parking spaces for visitors and commuters.',
    hourlyRate: 20,
    totalSlots: 30,
    availableSlots: 21,
    rating: 4.4,
    imageUrl: DEMO_IMAGES.public,
    features: ['CCTV', 'Security', 'Standard Parking', 'Accessible Parking'],
    isOpen: true,
    openHours: '5:00 AM – 11:00 PM',
    lat: 16.7860,
    lng: 81.4060,
    isDemo: true,
  },
];

function buildSlots(): ParkingSlot[] {
  const slots: ParkingSlot[] = [];
  // Per-location totals: 60/50/40/30 = 180 slots.
  const config: Array<{ locationId: string; total: number }> = [
    { locationId: 'vit_bhimavaram', total: 60 },
    { locationId: 'bsc_bhimavaram', total: 50 },
    { locationId: 'ch_bhimavaram', total: 40 },
    { locationId: 'bpp_bhimavaram', total: 30 },
  ];
  for (const { locationId, total } of config) {
    // Distribution targets (~70/15/10/5): computed per location, counts match as closely as possible.
    const reserved = Math.round(total * 0.15);
    const occupied = Math.round(total * 0.10);
    const disabled = Math.max(1, Math.round(total * 0.05));
    const available = total - reserved - occupied - disabled;
    const statuses: ParkingSlot['status'][] = [
      ...Array(available).fill('available'),
      ...Array(reserved).fill('reserved'),
      ...Array(occupied).fill('occupied'),
      ...Array(disabled).fill('disabled'),
    ] as ParkingSlot['status'][];
    // Stable shuffle (deterministic by index) so re-seeding gives the same layout.
    for (let i = statuses.length - 1; i > 0; i--) {
      const j = (i * 13 + 7) % (i + 1);
      [statuses[i], statuses[j]] = [statuses[j], statuses[i]];
    }
    for (let i = 1; i <= total; i++) {
      const floor = Math.ceil(i / 20); // 20 slots per level
      const section = String.fromCharCode(65 + Math.floor((i - 1) / 20)); // A, B, C
      let type: ParkingSlot['type'] = 'standard';
      if (i % 10 === 0) type = 'ev-charging';
      else if (i % 15 === 0) type = 'handicapped';
      else if (i % 7 === 0) type = 'compact';
      slots.push({
        id: `${locationId}-s${i}`,
        locationId,
        code: `A${i}`,
        floor,
        section,
        type,
        status: statuses[i - 1],
      });
    }
  }
  return slots;
}

export const mockSlots: ParkingSlot[] = buildSlots();

export const mockBookings: Booking[] = [
  {
    id: 'bk-1001', userId: 'u-001', userName: 'Alex Morgan', locationId: 'vit_bhimavaram', locationName: 'Vishnu Institute of Technology Parking',
    slotCode: 'A3', date: today(0), startTime: '10:00', endTime: '13:00', hours: 3, amount: 60,
    status: 'active', qrToken: 'SP-BK1001-A3-8F2K', vehicleNumber: 'AP 39 TX 4492',
  },
  {
    id: 'bk-1002', userId: 'u-001', userName: 'Alex Morgan', locationId: 'bsc_bhimavaram', locationName: 'Bhimavaram Shopping Centre Parking',
    slotCode: 'A12', date: today(1), startTime: '09:00', endTime: '17:00', hours: 8, amount: 240,
    status: 'confirmed', qrToken: 'SP-BK1002-A12-Q1WZ', vehicleNumber: 'AP 39 TX 4492',
  },
  {
    id: 'bk-1003', userId: 'u-001', userName: 'Alex Morgan', locationId: 'ch_bhimavaram', locationName: 'City Hospital Parking',
    slotCode: 'A11', date: today(-2), startTime: '14:00', endTime: '16:00', hours: 2, amount: 50,
    status: 'completed', qrToken: 'SP-BK1003-A11-9TXP', vehicleNumber: 'AP 39 TX 4492',
  },
  {
    id: 'bk-1004', userId: 'u-002', userName: 'Priya Nair', locationId: 'bsc_bhimavaram', locationName: 'Bhimavaram Shopping Centre Parking',
    slotCode: 'A15', date: today(2), startTime: '11:00', endTime: '15:00', hours: 4, amount: 120,
    status: 'confirmed', qrToken: 'SP-BK1004-A15-3MNV', vehicleNumber: 'AP 39 CA 2214',
  },
  {
    id: 'bk-1005', userId: 'u-003', userName: 'Daniel Osei', locationId: 'vit_bhimavaram', locationName: 'Vishnu Institute of Technology Parking',
    slotCode: 'A8', date: today(0), startTime: '08:00', endTime: '12:00', hours: 4, amount: 80,
    status: 'active', qrToken: 'SP-BK1005-A8-7HGD', vehicleNumber: 'AP 39 NY 9032',
  },
  {
    id: 'bk-1006', userId: 'u-005', userName: 'Ken Watanabe', locationId: 'ch_bhimavaram', locationName: 'City Hospital Parking',
    slotCode: 'A27', date: today(-1), startTime: '10:00', endTime: '12:00', hours: 2, amount: 50,
    status: 'completed', qrToken: 'SP-BK1006-A27-5RTB', vehicleNumber: 'AP 39 WA 6675',
  },
  {
    id: 'bk-1007', userId: 'u-004', userName: 'Maria Gomez', locationId: 'bpp_bhimavaram', locationName: 'Bhimavaram Public Parking',
    slotCode: 'A2', date: today(3), startTime: '06:00', endTime: '20:00', hours: 14, amount: 280,
    status: 'confirmed', qrToken: 'SP-BK1007-A2-2LKD', vehicleNumber: 'AP 39 FL 1120',
  },
];

export const mockSessions: ParkingSession[] = [
  {
    id: 'se-501', bookingId: 'bk-1001', userName: 'Alex Morgan', locationName: 'Vishnu Institute of Technology Parking',
    slotCode: 'A3', vehicleNumber: 'AP 39 TX 4492', entryTime: `${today(0)} 10:04`, exitTime: null,
    status: 'active', amountDue: 60,
  },
  {
    id: 'se-502', bookingId: 'bk-1005', userName: 'Daniel Osei', locationName: 'Vishnu Institute of Technology Parking',
    slotCode: 'A8', vehicleNumber: 'AP 39 NY 9032', entryTime: `${today(0)} 08:11`, exitTime: null,
    status: 'active', amountDue: 80,
  },
  {
    id: 'se-503', bookingId: 'bk-1006', userName: 'Ken Watanabe', locationName: 'City Hospital Parking',
    slotCode: 'A27', vehicleNumber: 'AP 39 WA 6675', entryTime: `${today(-1)} 09:58`, exitTime: `${today(-1)} 12:06`,
    status: 'completed', amountDue: 50,
  },
];

function today(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}
