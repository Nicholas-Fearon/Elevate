import { createSupabaseAdminClient } from "@/lib/supabase-admin";

export async function getBookingBySessionId(sessionId) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("*, camps(title, slug)")
    .eq("stripe_checkout_session_id", sessionId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getBookingsForCamp(campId) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("camp_id", campId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}

export async function markBookingCancelled(bookingId) {
  const supabase = createSupabaseAdminClient();
  await supabase
    .from("bookings")
    .update({ booking_status: "cancelled", updated_at: new Date().toISOString() })
    .eq("id", bookingId)
    .eq("booking_status", "pending");
}
