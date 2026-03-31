import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { getStripe } from "@/lib/stripe";
import { parseBookingPayload } from "@/lib/validation";

export async function POST(request) {
  const supabase = createSupabaseAdminClient();

  try {
    const payload = parseBookingPayload(await request.json());

    const { data: camp, error: campError } = await supabase
      .from("camp_availability")
      .select("*")
      .eq("id", payload.campId)
      .maybeSingle();

    if (campError || !camp) {
      return NextResponse.json({ error: "Camp not found." }, { status: 404 });
    }

    if (!camp.is_published || camp.remaining_spaces <= 0 || camp.camp_date < new Date().toISOString().slice(0, 10)) {
      return NextResponse.json({ error: "This camp is not available for booking." }, { status: 400 });
    }

    const { data: bookingId, error: reserveError } = await supabase.rpc("reserve_booking_slot", {
      p_camp_id: payload.campId,
      p_participant_name: payload.participantName,
      p_participant_age: payload.participantAge,
      p_guardian_name: payload.guardianName,
      p_guardian_email: payload.guardianEmail,
      p_guardian_phone: payload.guardianPhone,
      p_emergency_contact_name: payload.emergencyContactName,
      p_emergency_contact_phone: payload.emergencyContactPhone,
      p_medical_notes: payload.medicalNotes || null,
      p_consent_accepted: payload.consentAccepted
    });

    if (reserveError || !bookingId) {
      return NextResponse.json({ error: reserveError?.message || "No spaces remain for this camp." }, { status: 400 });
    }

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: payload.guardianEmail,
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/booking/cancelled?booking_id=${bookingId}`,
      metadata: {
        booking_id: bookingId,
        camp_id: payload.campId
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "gbp",
            unit_amount: Math.round(Number(camp.price_gbp) * 100),
            product_data: {
              name: camp.title,
              description: `${camp.location} | ${camp.camp_date}`
            }
          }
        }
      ]
    });

    const { error: updateError } = await supabase
      .from("bookings")
      .update({
        stripe_checkout_session_id: session.id,
        updated_at: new Date().toISOString()
      })
      .eq("id", bookingId);

    if (updateError) {
      throw updateError;
    }

    revalidatePath(`/camps/${camp.slug}`);
    revalidatePath("/camps");

    return NextResponse.json({ url: session.url });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to start checkout." }, { status: 400 });
  }
}
