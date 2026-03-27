"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { DateTimePicker } from "@/components/reservation/datetime-picker";
import { FeeSummary } from "@/components/reservation/fee-summary";
import { calculateFees } from "@/lib/fee-calculator";
import { Loading } from "@/components/ui/loading";
import type { ParkingSpace, ParkingLot, FeeSettings } from "@/lib/supabase/types";

export default function ReservePage() {
  const { spaceId } = useParams<{ spaceId: string }>();
  const router = useRouter();
  const supabase = createClient();

  const [space, setSpace] = useState<ParkingSpace | null>(null);
  const [lot, setLot] = useState<ParkingLot | null>(null);
  const [feeSettings, setFeeSettings] = useState<FeeSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [startHour, setStartHour] = useState(10);
  const [endHour, setEndHour] = useState(12);

  useEffect(() => {
    async function load() {
      const { data: spaceData } = await supabase
        .from("parking_spaces")
        .select("*")
        .eq("id", spaceId)
        .single();

      if (!spaceData) return;
      setSpace(spaceData);

      const { data: lotData } = await supabase
        .from("parking_lots")
        .select("*")
        .eq("id", spaceData.parking_lot_id)
        .single();
      setLot(lotData);

      const { data: feeData } = await supabase
        .from("fee_settings")
        .select("*")
        .single();
      setFeeSettings(feeData);

      setLoading(false);
    }
    load();
  }, [spaceId]);

  if (loading || !space || !lot || !feeSettings) return <Loading />;

  const hours = endHour - startHour;
  const fees = calculateFees({
    hourlyRate: lot.hourly_rate,
    hours,
    driverFeeRate: Number(feeSettings.driver_fee_rate),
    ownerFeeRate: Number(feeSettings.owner_fee_rate),
    stripeFeeRate: 0.036,
  });

  const handleReserve = async () => {
    setSubmitting(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/auth/login");
      return;
    }

    const startTime = new Date(`${date}T${String(startHour).padStart(2, "0")}:00:00`);
    const endTime = new Date(`${date}T${String(endHour).padStart(2, "0")}:00:00`);

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        spaceId,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
      }),
    });

    const { url } = await res.json();
    if (url) {
      window.location.href = url;
    } else {
      setSubmitting(false);
      alert("決済の準備中にエラーが発生しました");
    }
  };

  return (
    <div className="max-w-lg mx-auto p-4 mt-4">
      <h1 className="text-xl font-bold mb-1">予約する</h1>
      <p className="text-gray-500 text-sm mb-6">
        {lot.name} — {space.label}
      </p>

      <DateTimePicker
        date={date}
        startHour={startHour}
        endHour={endHour}
        onDateChange={setDate}
        onStartHourChange={setStartHour}
        onEndHourChange={setEndHour}
      />

      <div className="mt-6">
        <FeeSummary
          parkingFee={fees.parkingFee}
          driverFee={fees.driverFee}
          amount={fees.amount}
          hours={hours}
          hourlyRate={lot.hourly_rate}
        />
      </div>

      <button
        onClick={handleReserve}
        disabled={submitting || hours <= 0}
        className="w-full mt-6 bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:opacity-50"
      >
        {submitting ? "処理中..." : `¥${fees.amount.toLocaleString()} を支払う`}
      </button>
    </div>
  );
}
