"use client";

import { APIProvider, Map } from "@vis.gl/react-google-maps";
import { ParkingPin } from "./parking-pin";
import type { ParkingLotWithSpaces } from "@/lib/supabase/types";

type Props = {
  lots: ParkingLotWithSpaces[];
};

const KITANARASHINO_CENTER = { lat: 35.6977, lng: 140.0467 };

export function ParkingMap({ lots }: Props) {
  return (
    <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!}>
      <Map
        defaultCenter={KITANARASHINO_CENTER}
        defaultZoom={16}
        mapId="kitanarashino-parking-map"
        style={{ width: "100%", height: "calc(100vh - 56px)" }}
        gestureHandling="greedy"
        disableDefaultUI={false}
        zoomControl={true}
      >
        {lots.map((lot) => (
          <ParkingPin key={lot.id} lot={lot} />
        ))}
      </Map>
    </APIProvider>
  );
}
