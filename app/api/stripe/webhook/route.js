import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

async function updateBookingForFailure(supabase, bookingId, status) {
  if (!bookingId) {
    return;
  }

  await supabase
    .from("bookings")
    .update({
      booking_status: status === "expired" ? "expired" : "payment_failed",
      payment_status: status === "expired" ? "unpaid" : "failed",
      updated_at: new Date().toISOString()
    })
    .eq("id", bookingId)
    .eq("booking_status", "pending");
}

export async function POST(request) {
  const stripe = getStripe();
  const signature = (await headers()).get("stripe-signature");
  const body = await request.text();

  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const bookingId = session.metadata?.booking_id;

    const { data, error } = await supabase.rpc("confirm_booking_payment", {
      p_booking_id: bookingId,
      p_checkout_session_id: session.id,
      p_payment_intent_id: typeof session.payment_intent === "string" ? session.payment_intent : null,
      p_amount_paid: (session.amount_total || 0) / 100
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: booking } = await supabase.from("bookings").select("camp_id, camps(slug)").eq("id", bookingId).maybeSingle();

    if (booking?.camps?.slug) {
      revalidatePath(`/camps/${booking.camps.slug}`);
    }
    revalidatePath("/camps");
    revalidatePath("/admin");
  }

  if (event.type === "checkout.session.expired") {
    await updateBookingForFailure(supabase, event.data.object.metadata?.booking_id, "expired");
  }

  if (event.type === "checkout.session.async_payment_failed") {
    await updateBookingForFailure(supabase, event.data.object.metadata?.booking_id, "failed");
  }

  return NextResponse.json({ received: true });
}
