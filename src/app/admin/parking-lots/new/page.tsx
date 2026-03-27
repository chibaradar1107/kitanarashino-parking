"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function NewParkingLot() {
  const router = useRouter();
  const supabase = createClient();
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);

    const form = new FormData(e.currentTarget);

    const { data: lot, error } = await supabase
      .from("parking_lots")
      .insert({
        name: form.get("name") as string,
        address: form.get("address") as string,
        latitude: Number(form.get("latitude")),
        longitude: Number(form.get("longitude")),
        hourly_rate: Number(form.get("hourly_rate")),
        opening_time: form.get("opening_time") as string,
        closing_time: form.get("closing_time") as string,
        is_active: form.get("is_active") === "on",
      })
      .select()
      .single();

    if (error) {
      alert("保存に失敗しました: " + error.message);
      setSaving(false);
      return;
    }

    const spaceCount = Number(form.get("space_count"));
    if (spaceCount > 0 && lot) {
      const spaces = Array.from({ length: spaceCount }, (_, i) => ({
        parking_lot_id: lot.id,
        label: `${i + 1}`,
        status: "available" as const,
      }));
      await supabase.from("parking_spaces").insert(spaces);
    }

    router.push("/admin/parking-lots");
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">駐車場を登録</h1>

      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">駐車場名</label>
          <input name="name" required className="w-full border rounded-lg px-3 py-2" placeholder="〇〇商店 駐車場" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">住所</label>
          <input name="address" required className="w-full border rounded-lg px-3 py-2" placeholder="千葉県船橋市習志野台..." />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">緯度</label>
            <input name="latitude" type="number" step="0.0000001" required className="w-full border rounded-lg px-3 py-2" placeholder="35.6977" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">経度</label>
            <input name="longitude" type="number" step="0.0000001" required className="w-full border rounded-lg px-3 py-2" placeholder="140.0467" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">時間単価（円）</label>
          <input name="hourly_rate" type="number" required className="w-full border rounded-lg px-3 py-2" placeholder="200" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">駐車枠数</label>
          <input name="space_count" type="number" min="1" required className="w-full border rounded-lg px-3 py-2" placeholder="3" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">営業開始</label>
            <input name="opening_time" type="time" defaultValue="08:00" className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">営業終了</label>
            <input name="closing_time" type="time" defaultValue="22:00" className="w-full border rounded-lg px-3 py-2" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input name="is_active" type="checkbox" defaultChecked id="is_active" />
          <label htmlFor="is_active" className="text-sm">公開する</label>
        </div>
        <button type="submit" disabled={saving} className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50">
          {saving ? "保存中..." : "登録する"}
        </button>
      </form>
    </div>
  );
}
