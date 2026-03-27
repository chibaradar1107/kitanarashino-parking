import type { ParkingLotWithSpaces } from "@/lib/supabase/types";
import Link from "next/link";

type Props = {
  lot: ParkingLotWithSpaces;
};

export function ParkingDetailCard({ lot }: Props) {
  const availableSpaces = lot.parking_spaces.filter(
    (s) => s.status === "available"
  );

  return (
    <div className="max-w-2xl mx-auto p-4">
      {lot.photos.length > 0 && (
        <div className="rounded-xl overflow-hidden mb-4 h-48 bg-gray-200">
          <img
            src={lot.photos[0]}
            alt={lot.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <h1 className="text-2xl font-bold">{lot.name}</h1>
      <p className="text-gray-500 mt-1">{lot.address}</p>

      <div className="flex items-center gap-4 mt-4 text-sm">
        <span
          className={`font-bold ${
            availableSpaces.length > 0 ? "text-green-600" : "text-red-600"
          }`}
        >
          {availableSpaces.length > 0
            ? `空き ${availableSpaces.length}台`
            : "満車"}
        </span>
        <span className="text-gray-700">¥{lot.hourly_rate}/時間</span>
        <span className="text-gray-500">
          {lot.opening_time}〜{lot.closing_time}
        </span>
      </div>

      {availableSpaces.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-bold mb-3">空き枠を選んで予約</h2>
          <div className="grid grid-cols-2 gap-3">
            {availableSpaces.map((space) => (
              <Link
                key={space.id}
                href={`/reserve/${space.id}`}
                className="border border-green-300 bg-green-50 rounded-lg p-4 text-center hover:bg-green-100 transition"
              >
                <div className="text-lg font-bold text-green-700">
                  {space.label}
                </div>
                <div className="text-xs text-green-600 mt-1">予約する</div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
