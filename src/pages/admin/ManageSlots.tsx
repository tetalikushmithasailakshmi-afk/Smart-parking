import { useState } from 'react';
import { Square } from 'lucide-react';
import { useAdminData } from '@/hooks/useAdminData';
import { Badge, Card, PageHeader } from '@/components/ui/UiPrimitives';
import { ParkingLayout, ParkingLayoutLegend } from '@/components/parking/ParkingLayout';
import type { SlotStatus } from '@/types';

export default function ManageSlots() {
  const { locations, slots, setSlotStatus, slotCounts } = useAdminData();
  const [locationId, setLocationId] = useState(locations[0]?.id ?? '');
  const activeId = locations.some((l) => l.id === locationId) ? locationId : locations[0]?.id ?? '';
  const location = locations.find((l) => l.id === activeId);
  const locationSlots = slots.filter((s) => s.locationId === activeId);
  const c = slotCounts(activeId);

  const toggle = async (slot: { id: string; status: SlotStatus }) => {
    const next: SlotStatus = slot.status === 'disabled' ? 'available' : 'disabled';
    await setSlotStatus(slot.id, next);
  };

  return (
    <>
      <PageHeader title="Manage Parking Slots" subtitle="Monitor live slot status and enable or disable individual slots." />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-gray-700">Location:</label>
        <select
          value={activeId}
          onChange={(e) => setLocationId(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-emerald-500"
        >
          {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <div className="ml-auto flex flex-wrap gap-2">
          <Badge tone="green" dot>{c.available} available</Badge>
          <Badge tone="yellow" dot>{c.reserved} reserved</Badge>
          <Badge tone="red" dot>{c.occupied} occupied</Badge>
          <Badge tone="grey" dot>{c.disabled} disabled</Badge>
        </div>
      </div>

      <Card title={`${location?.name ?? 'Location'} — slot grid`}>
        {locationSlots.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">No slots for this location yet.</p>
        ) : (
          <>
            <div className="mb-4"><ParkingLayoutLegend /></div>
            <ParkingLayout slots={locationSlots} showStatusCaption onToggleDisabled={toggle} />
          </>
        )}
        <p className="mt-5 flex items-center gap-2 text-xs text-gray-400">
          <Square size={12} /> Hover a slot and use the badge to disable or re-enable it.
        </p>
      </Card>
    </>
  );
}
