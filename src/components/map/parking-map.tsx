"use client";

import { useState } from "react";
import { APIProvider, Map } from "@vis.gl/react-google-maps";
import { ParkingPin } from "./parking-pin";
import type { ParkingLotWithSpaces } from "@/lib/supabase/types";

type Props = {
  lots: ParkingLotWithSpaces[];
};

// 北習志野駅の座標
const KITANARASHINO_STATION = { lat: 35.72182, lng: 140.04275 };

export function ParkingMap({ lots }: Props) {
  const [openLotId, setOpenLotId] = useState<string | null>(null);

  return (
    <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!}>
      <Map
        defaultCenter={KITANARASHINO_STATION}
        defaultZoom={17}
        mapId="kitanarashino-parking-map"
        style={{ width: "100%", height: "calc(100vh - 56px)" }}
        gestureHandling="greedy"
        disableDefaultUI={false}
        zoomControl={true}
      >
        {lots.map((lot) => (
          <ParkingPin
            key={lot.id}
            lot={lot}
            isOpen={openLotId === lot.id}
            onOpen={() => setOpenLotId(lot.id)}
            onClose={() => setOpenLotId(null)}
          />
        ))}
      </Map>
    </APIProvider>
  );
}
