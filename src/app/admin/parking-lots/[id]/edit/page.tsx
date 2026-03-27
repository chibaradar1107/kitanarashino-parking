"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loading } from "@/components/ui/loading";
import type { ParkingLot } from "@/lib/supabase/types";

export default function EditParkingLot() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const supabase = createClient();
  const [lot, setLot] = useState<ParkingLot | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase
      .from("parking_lots")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => setLot(data));
  }, [id]);

  if (!lot) return <Loading />;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);

    const { error } = await supabase
      .from("parking_lots")
      .update({
        name: form.get("name") as string,
        address: form.get("address") as string,
        latitude: Number(form.get("latitude")),
        longitude: Number(form.get("longitude")),
        hourly_rate: Number(form.get("hourly_rate")),
        opening_time: form.get("opening_time") as string,
        closing_time: form.get("closing_time") as string,
        is_active: form.get("is_active") === "on",
      })
      .eq("id", id);

    if (error) {
      alert("保存に失敗しました: " + error.message);
      setSaving(false);
      return;
    }

    router.push("/admin/parking-lots");
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">駐車場を編集</h1>
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">駐車場名</label>
          <input name="name" required defaultValue={lot.name} className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">住所</label>
          <input name="address" required defaultValue={lot.address} className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">緯度</label>
            <input name="latitude" type="number" step="0.0000001" required defaultValue={lot.latitude} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">経度</label>
            <input name="longitude" type="number" step="0.0000001" required defaultValue={lot.longitude} className="w-full border rounded-lg px-3 py-2" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">時間単価（円）</label>
          <input name="hourly_rate" type="number" required defaultValue={lot.hourly_rate} className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">営業開始</label>
            <input name="opening_time" type="time" defaultValue={lot.opening_time} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">営業終了</label>
            <input name="closing_time" type="time" defaultValue={lot.closing_time} className="w-full border rounded-lg px-3 py-2" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input name="is_active" type="checkbox" defaultChecked={lot.is_active} id="is_active" />
          <label htmlFor="is_active" className="text-sm">公開する</label>
        </div>
        <button type="submit" disabled={saving} className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50">
          {saving ? "保存中..." : "保存する"}
        </button>
      </form>
    </div>
  );
}
