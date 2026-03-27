import { createClient } from "@/lib/supabase/server";

export default async function AdminReservations() {
  const supabase = await createClient();

  const { data: reservations } = await supabase
    .from("reservations")
    .select(
      "*, profiles(name, email), parking_spaces(label, parking_lots(name)), payments(amount, status)"
    )
    .order("created_at", { ascending: false })
    .limit(50);

  const statusLabel: Record<string, { text: string; color: string }> = {
    pending: { text: "決済待ち", color: "bg-yellow-100 text-yellow-700" },
    confirmed: { text: "予約確定", color: "bg-green-100 text-green-700" },
    completed: { text: "利用済み", color: "bg-gray-100 text-gray-600" },
    cancelled: { text: "キャンセル", color: "bg-red-100 text-red-600" },
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">予約一覧</h1>

      <div className="bg-white rounded-lg border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="text-left p-3">予約者</th>
              <th className="text-left p-3">駐車場</th>
              <th className="text-left p-3">枠</th>
              <th className="text-left p-3">利用日時</th>
              <th className="text-center p-3">金額</th>
              <th className="text-center p-3">ステータス</th>
            </tr>
          </thead>
          <tbody>
            {reservations?.map((r: any) => {
              const start = new Date(r.start_time);
              const end = new Date(r.end_time);
              const status = statusLabel[r.status] || statusLabel.pending;
              const payment = r.payments?.[0];

              return (
                <tr key={r.id} className="border-b last:border-b-0">
                  <td className="p-3">
                    <div className="font-medium">{r.profiles?.name || "—"}</div>
                    <div className="text-xs text-gray-400">{r.profiles?.email}</div>
                  </td>
                  <td className="p-3">{r.parking_spaces?.parking_lots?.name}</td>
                  <td className="p-3">{r.parking_spaces?.label}</td>
                  <td className="p-3 text-gray-600">
                    {start.toLocaleDateString("ja-JP")}{" "}
                    {start.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}
                    〜
                    {end.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td className="p-3 text-center">
                    {payment ? `¥${payment.amount.toLocaleString()}` : "—"}
                  </td>
                  <td className="p-3 text-center">
                    <span className={`text-xs px-2 py-1 rounded ${status.color}`}>
                      {status.text}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
