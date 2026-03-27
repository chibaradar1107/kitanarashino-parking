"use client";

import {
  AdvancedMarker,
  InfoWindow,
  useAdvancedMarkerRef,
} from "@vis.gl/react-google-maps";
import { useState } from "react";
import Link from "next/link";
import type { ParkingLotWithSpaces } from "@/lib/supabase/types";

type Props = {
  lot: ParkingLotWithSpaces;
};

export function ParkingPin({ lot }: Props) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [showInfo, setShowInfo] = useState(false);

  const availableCount = lot.parking_spaces.filter(
    (s) => s.status === "available"
  ).length;
  const isFull = availableCount === 0;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: lot.latitude, lng: lot.longitude }}
        onClick={() => setShowInfo(true)}
      >
        <div
          className={`px-2 py-1 rounded-full text-white text-xs font-bold shadow-lg ${
            isFull ? "bg-red-500" : "bg-green-500"
          }`}
        >
          {isFull ? "満車" : `空き ¥${lot.hourly_rate}/h`}
        </div>
      </AdvancedMarker>

      {showInfo && (
        <InfoWindow anchor={marker} onCloseClick={() => setShowInfo(false)}>
          <div className="p-2 min-w-[180px]">
            <h3 className="font-bold text-sm">{lot.name}</h3>
            <p className="text-xs text-gray-500 mt-1">{lot.address}</p>
            <p className="text-sm mt-2">
              {isFull ? (
                <span className="text-red-600">満車</span>
              ) : (
                <span className="text-green-600">
                  空き {availableCount}台
                </span>
              )}
              <span className="ml-2">¥{lot.hourly_rate}/時間</span>
            </p>
            <Link
              href={`/parking/${lot.id}`}
              className="block mt-2 text-center bg-green-600 text-white text-xs py-1.5 rounded hover:bg-green-700"
            >
              詳細を見る
            </Link>
          </div>
        </InfoWindow>
      )}
    </>
  );
}
