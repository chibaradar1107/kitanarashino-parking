import { createClient } from "@/lib/supabase/server";
import { ParkingDetailCard } from "@/components/parking/parking-detail-card";
import { notFound } from "next/navigation";
import type { ParkingLotWithSpaces } from "@/lib/supabase/types";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ParkingDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: lot } = await supabase
    .from("parking_lots")
    .select("*, parking_spaces(*)")
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (!lot) notFound();

  return <ParkingDetailCard lot={lot as ParkingLotWithSpaces} />;
}
