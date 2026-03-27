import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function AdminParkingLots() {
  const supabase = await createClient();

  const { data: lots } = await supabase
    .from("parking_lots")
    .select("*, parking_spaces(id)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">駐車場管理</h1>
        <Link
          href="/admin/parking-lots/new"
          className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700"
        >
          新規登録
        </Link>
      </div>

      <div className="bg-white rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="text-left p-3">駐車場名</th>
              <th className="text-left p-3">住所</th>
              <th className="text-center p-3">枠数</th>
              <th className="text-center p-3">料金/h</th>
              <th className="text-center p-3">状態</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {lots?.map((lot: any) => (
              <tr key={lot.id} className="border-b last:border-b-0">
                <td className="p-3 font-medium">{lot.name}</td>
                <td className="p-3 text-gray-500">{lot.address}</td>
                <td className="p-3 text-center">{lot.parking_spaces?.length ?? 0}</td>
                <td className="p-3 text-center">¥{lot.hourly_rate}</td>
                <td className="p-3 text-center">
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      lot.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {lot.is_active ? "公開中" : "非公開"}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <Link
                    href={`/admin/parking-lots/${lot.id}/edit`}
                    className="text-blue-600 hover:underline text-xs"
                  >
                    編集
                  </Link>
                  <Link
                    href={`/admin/spaces/${lot.id}`}
                    className="text-blue-600 hover:underline text-xs ml-3"
                  >
                    枠管理
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
