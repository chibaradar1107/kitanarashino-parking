import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/");

  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="w-56 bg-white border-r border-gray-200 p-4">
        <h2 className="text-sm font-bold text-gray-400 mb-4">管理メニュー</h2>
        <nav className="space-y-2 text-sm">
          <Link
            href="/admin"
            className="block px-3 py-2 rounded hover:bg-gray-100"
          >
            ダッシュボード
          </Link>
          <Link
            href="/admin/parking-lots"
            className="block px-3 py-2 rounded hover:bg-gray-100"
          >
            駐車場管理
          </Link>
          <Link
            href="/admin/reservations"
            className="block px-3 py-2 rounded hover:bg-gray-100"
          >
            予約一覧
          </Link>
          <Link
            href="/admin/settings"
            className="block px-3 py-2 rounded hover:bg-gray-100"
          >
            手数料設定
          </Link>
        </nav>
      </aside>
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}
