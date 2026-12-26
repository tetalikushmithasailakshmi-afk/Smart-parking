import { Shuffle } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { randomParkingImage } from '@/data/mockData';

interface LocationImagePickerProps {
  imageUrl: string;
  onChange: (url: string) => void;
}

export function LocationImagePicker({ imageUrl, onChange }: LocationImagePickerProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">Cover image</label>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
        <div className="h-40 w-full">
          <SafeImage src={imageUrl} alt="Selected parking cover" className="h-40 w-full object-cover" />
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2.5">
          <p className="text-xs text-gray-500">Bundled sample image · works without Storage</p>
          <button
            type="button"
            onClick={() => onChange(randomParkingImage(imageUrl))}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:border-emerald-400 hover:text-emerald-700"
          >
            <Shuffle size={13} /> Randomize
          </button>
        </div>
      </div>
    </div>
  );
}
