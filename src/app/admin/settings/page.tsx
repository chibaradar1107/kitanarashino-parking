"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Loading } from "@/components/ui/loading";

export default function AdminSettings() {
  const supabase = createClient();
  const [driverFeeRate, setDriverFeeRate] = useState(10);
  const [ownerFeeRate, setOwnerFeeRate] = useState(30);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    supabase
      .from("fee_settings")
      .select("*")
      .single()
      .then(({ data }) => {
        if (data) {
          setDriverFeeRate(Number(data.driver_fee_rate) * 100);
          setOwnerFeeRate(Number(data.owner_fee_rate) * 100);
        }
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);

    await supabase
      .from("fee_settings")
      .update({
        driver_fee_rate: driverFeeRate / 100,
        owner_fee_rate: ownerFeeRate / 100,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) return <Loading />;

  const previewParking = 1000;
  const previewDriverFee = Math.ceil(previewParking * (driverFeeRate / 100));
  const previewOwnerFee = Math.ceil(previewParking * (ownerFeeRate / 100));
  const previewAmount = previewParking + previewDriverFee;
  const previewStripe = Math.ceil(previewAmount * 0.036);
  const previewRevenue = previewDriverFee + previewOwnerFee - previewStripe;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">手数料設定</h1>

      <div className="max-w-lg space-y-6">
        <div>
          <label className="block text-sm font-medium mb-1">ドライバー手数料率（%）</label>
          <input type="number" min="0" max="50" step="1" value={driverFeeRate} onChange={(e) => setDriverFeeRate(Number(e.target.value))} className="w-full border rounded-lg px-3 py-2" />
          <p className="text-xs text-gray-400 mt-1">ドライバーが駐車料金に加えて支払うサービス料</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">オーナー手数料率（%）</label>
          <input type="number" min="0" max="50" step="1" value={ownerFeeRate} onChange={(e) => setOwnerFeeRate(Number(e.target.value))} className="w-full border rounded-lg px-3 py-2" />
          <p className="text-xs text-gray-400 mt-1">駐車料金からプラットフォームが差し引く手数料</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-bold mb-3">計算プレビュー（駐車料金 ¥1,000 の場合）</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">ドライバー支払い</span>
              <span>¥{previewAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">オーナー受取</span>
              <span>¥{(previewParking - previewOwnerFee).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Stripe手数料</span>
              <span>¥{previewStripe.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-bold border-t pt-2">
              <span>プラットフォーム収益</span>
              <span>¥{previewRevenue.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <button onClick={handleSave} disabled={saving} className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50">
          {saving ? "保存中..." : "保存する"}
        </button>

        {saved && (
          <p className="text-green-600 text-sm text-center">保存しました</p>
        )}
      </div>
    </div>
  );
}
