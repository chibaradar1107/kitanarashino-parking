import { createClient } from "@/lib/supabase/server";
import { ParkingMap } from "@/components/map/parking-map";
import type { ParkingLotWithSpaces } from "@/lib/supabase/types";

export default async function HomePage() {
  const supabase = await createClient();

  const { data: lots } = await supabase
    .from("parking_lots")
    .select("*, parking_spaces(*)")
    .eq("is_active", true);

  return (
    <ParkingMap lots={(lots as ParkingLotWithSpaces[]) ?? []} />
  );
}
