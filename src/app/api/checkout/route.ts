import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";
import { calculateFees } from "@/lib/fee-calculator";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { spaceId, startTime, endTime } = await request.json();

  const { data: space } = await supabase
    .from("parking_spaces")
    .select("*, parking_lots(*)")
    .eq("id", spaceId)
    .single();

  if (!space || !space.parking_lots) {
    return NextResponse.json({ error: "Space not found" }, { status: 404 });
  }

  const lot = space.parking_lots;

  const { data: hasOverlap } = await supabase.rpc("check_reservation_overlap", {
    p_space_id: spaceId,
    p_start: startTime,
    p_end: endTime,
  });

  if (hasOverlap) {
    return NextResponse.json(
      { error: "この時間帯は既に予約されています" },
      { status: 409 }
    );
  }

  const { data: feeSettings } = await supabase
    .from("fee_settings")
    .select("*")
    .single();

  const start = new Date(startTime);
  const end = new Date(endTime);
  const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);

  const fees = calculateFees({
    hourlyRate: lot.hourly_rate,
    hours,
    driverFeeRate: Number(feeSettings!.driver_fee_rate),
    ownerFeeRate: Number(feeSettings!.owner_fee_rate),
    stripeFeeRate: 0.036,
  });

  const { data: reservation } = await supabase
    .from("reservations")
    .insert({
      user_id: user.id,
      parking_space_id: spaceId,
      start_time: startTime,
      end_time: endTime,
      status: "pending",
    })
    .select()
    .single();

  await supabase.from("payments").insert({
    reservation_id: reservation!.id,
    amount: fees.amount,
    parking_fee: fees.parkingFee,
    driver_fee: fees.driverFee,
    owner_fee: fees.ownerFee,
    stripe_fee: fees.stripeFee,
    platform_revenue: fees.platformRevenue,
    status: "pending",
  });

  const origin = request.headers.get("origin") || "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "jpy",
          product_data: {
            name: `${lot.name} — ${space.label}`,
            description: `${start.toLocaleDateString("ja-JP")} ${start.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}〜${end.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}`,
          },
          unit_amount: fees.amount,
        },
        quantity: 1,
      },
    ],
    metadata: {
      reservation_id: reservation!.id,
    },
    success_url: `${origin}/checkout/result?status=success&reservation_id=${reservation!.id}`,
    cancel_url: `${origin}/checkout/result?status=cancel&reservation_id=${reservation!.id}`,
  });

  return NextResponse.json({ url: session.url });
}
