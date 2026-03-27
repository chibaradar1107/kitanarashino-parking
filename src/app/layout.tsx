import type { Metadata } from "next";
import { Header } from "@/components/ui/header";
import "./globals.css";

export const metadata: Metadata = {
  title: "北習パーキング | 北習志野駅周辺の駐車場予約",
  description:
    "北習志野駅の商店街周辺の駐車場を地図で探して、そのまま予約・決済できるサービスです。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="bg-gray-50 text-gray-900">
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}
