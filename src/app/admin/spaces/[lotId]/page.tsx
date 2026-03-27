"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loading } from "@/components/ui/loading";
import type { ParkingLot, ParkingSpace } from "@/lib/supabase/types";

export default function AdminSpacesPage() {
  const { lotId } = useParams<{ lotId: string }>();
  const supabase = createClient();
  const [lot, setLot] = useState<ParkingLot | null>(null);
  const [spaces, setSpaces] = useState<ParkingSpace[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: lotData } = await supabase
        .from("parking_lots")
        .select("*")
        .eq("id", lotId)
        .single();
      setLot(lotData);

      const { data: spacesData } = await supabase
        .from("parking_spaces")
        .select("*")
        .eq("parking_lot_id", lotId)
        .order("label");
      setSpaces(spacesData ?? []);
      setLoading(false);
    }
    load();
  }, [lotId]);

  const toggleStatus = async (space: ParkingSpace) => {
    const nextStatus =
      space.status === "available" ? "occupied" : "available";

    await supabase
      .from("parking_spaces")
      .update({ status: nextStatus })
      .eq("id", space.id);

    setSpaces((prev) =>
      prev.map((s) => (s.id === space.id ? { ...s, status: nextStatus } : s))
    );
  };

  const addSpace = async () => {
    const nextLabel = String(spaces.length + 1);
    const { data } = await supabase
      .from("parking_spaces")
      .insert({
        parking_lot_id: lotId,
        label: nextLabel,
        status: "available",
      })
      .select()
      .single();

    if (data) setSpaces((prev) => [...prev, data]);
  };

  if (loading) return <Loading />;

  const statusStyle: Record<string, string> = {
    available: "bg-green-100 border-green-300 text-green-700",
    occupied: "bg-red-100 border-red-300 text-red-700",
    reserved: "bg-blue-100 border-blue-300 text-blue-700",
  };

  const statusText: Record<string, string> = {
    available: "空き",
    occupied: "使用中",
    reserved: "予約済",
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">駐車枠管理</h1>
      <p className="text-gray-500 mb-6">{lot?.name}</p>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {spaces.map((space) => (
          <button
            key={space.id}
            onClick={() => toggleStatus(space)}
            disabled={space.status === "reserved"}
            className={`border-2 rounded-lg p-6 text-center transition ${statusStyle[space.status]} ${
              space.status === "reserved" ? "opacity-60 cursor-not-allowed" : "hover:opacity-80 cursor-pointer"
            }`}
          >
            <div className="text-2xl font-bold">{space.label}</div>
            <div className="text-sm mt-1">{statusText[space.status]}</div>
          </button>
        ))}
      </div>

      <button
        onClick={addSpace}
        className="border-2 border-dashed border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-500 hover:border-gray-400"
      >
        + 枠を追加
      </button>

      <p className="text-xs text-gray-400 mt-4">
        タップで空き/使用中を切り替えます。予約済みの枠は手動切り替えできません。
      </p>
    </div>
  );
}
