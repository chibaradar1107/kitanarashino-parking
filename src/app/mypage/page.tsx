import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function MyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: reservations } = await supabase
    .from("reservations")
    .select(
      "*, parking_spaces(label, parking_lots(name, address)), payments(amount, status)"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const statusLabel: Record<string, { text: string; color: string }> = {
    pending: { text: "決済待ち", color: "bg-yellow-100 text-yellow-700" },
    confirmed: { text: "予約確定", color: "bg-green-100 text-green-700" },
    completed: { text: "利用済み", color: "bg-gray-100 text-gray-600" },
    cancelled: { text: "キャンセル", color: "bg-red-100 text-red-600" },
  };

  return (
    <div className="max-w-2xl mx-auto p-4 mt-4">
      <h1 className="text-2xl font-bold mb-6">マイページ</h1>

      <h2 className="text-lg font-bold mb-3">予約履歴</h2>

      {(!reservations || reservations.length === 0) ? (
        <div className="text-center py-12 text-gray-400">
          <p>まだ予約がありません</p>
          <Link href="/" className="text-green-600 hover:underline mt-2 inline-block">
            駐車場を探す
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {reservations.map((r: any) => {
            const start = new Date(r.start_time);
            const end = new Date(r.end_time);
            const status = statusLabel[r.status] || statusLabel.pending;
            const payment = r.payments?.[0];

            return (
              <div
                key={r.id}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold">
                      {r.parking_spaces?.parking_lots?.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {r.parking_spaces?.label} — {r.parking_spaces?.parking_lots?.address}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {start.toLocaleDateString("ja-JP")}{" "}
                      {start.toLocaleTimeString("ja-JP", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      〜
                      {end.toLocaleTimeString("ja-JP", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block text-xs px-2 py-1 rounded ${status.color}`}
                    >
                      {status.text}
                    </span>
                    {payment && (
                      <p className="text-sm font-bold mt-2">
                        ¥{payment.amount.toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
