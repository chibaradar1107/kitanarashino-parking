import { createClient } from "@/lib/supabase/server";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const { count: lotCount } = await supabase
    .from("parking_lots")
    .select("*", { count: "exact", head: true });

  const { count: reservationCount } = await supabase
    .from("reservations")
    .select("*", { count: "exact", head: true })
    .eq("status", "confirmed");

  const { data: payments } = await supabase
    .from("payments")
    .select("platform_revenue")
    .eq("status", "succeeded");

  const totalRevenue =
    payments?.reduce((sum, p) => sum + p.platform_revenue, 0) ?? 0;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">ダッシュボード</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border p-6">
          <p className="text-sm text-gray-500">登録駐車場</p>
          <p className="text-3xl font-bold mt-1">{lotCount ?? 0}</p>
        </div>
        <div className="bg-white rounded-lg border p-6">
          <p className="text-sm text-gray-500">有効な予約</p>
          <p className="text-3xl font-bold mt-1">{reservationCount ?? 0}</p>
        </div>
        <div className="bg-white rounded-lg border p-6">
          <p className="text-sm text-gray-500">累計売上</p>
          <p className="text-3xl font-bold mt-1">
            ¥{totalRevenue.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
