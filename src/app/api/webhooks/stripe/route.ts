import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createClient } from "@supabase/supabase-js";

function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(request: Request) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature")!;

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = createAdminClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const reservationId = session.metadata?.reservation_id;

    if (reservationId) {
      await supabase
        .from("reservations")
        .update({ status: "confirmed" })
        .eq("id", reservationId);

      await supabase
        .from("payments")
        .update({
          status: "succeeded",
          stripe_payment_id: session.payment_intent as string,
        })
        .eq("reservation_id", reservationId);

      const { data: reservation } = await supabase
        .from("reservations")
        .select("parking_space_id")
        .eq("id", reservationId)
        .single();

      if (reservation) {
        await supabase
          .from("parking_spaces")
          .update({ status: "reserved" })
          .eq("id", reservation.parking_space_id);
      }
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object;
    const reservationId = session.metadata?.reservation_id;

    if (reservationId) {
      await supabase
        .from("reservations")
        .update({ status: "cancelled" })
        .eq("id", reservationId);

      await supabase
        .from("payments")
        .update({ status: "failed" })
        .eq("reservation_id", reservationId);
    }
  }

  return NextResponse.json({ received: true });
}
