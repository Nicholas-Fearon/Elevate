import { notFound } from "next/navigation";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { getCampDateStatus } from "@/lib/format";

function normalizeCamp(row) {
  if (!row) {
    return null;
  }

  return {
    ...row,
    confirmed_bookings: Number(row.confirmed_bookings || 0),
    reserved_bookings: Number(row.reserved_bookings || 0),
    remaining_spaces: Number(row.remaining_spaces || 0),
    is_past: getCampDateStatus(row.camp_date) === "past"
  };
}

export async function getUpcomingCamps() {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("camp_availability")
    .select("*")
    .eq("is_published", true)
    .gte("camp_date", new Date().toISOString().slice(0, 10))
    .order("camp_date", { ascending: true })
    .order("start_time", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data || []).map(normalizeCamp);
}

export async function getFeaturedUpcomingCamps() {
  const camps = await getUpcomingCamps();
  return camps.slice(0, 3);
}

export async function getCampBySlug(slug) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("camp_availability").select("*").eq("slug", slug).maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return normalizeCamp(data);
}

export async function getCampById(id) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("camp_availability").select("*").eq("id", id).maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return normalizeCamp(data);
}

export async function getAdminCampList() {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("camp_availability")
    .select("*")
    .order("camp_date", { ascending: false })
    .order("start_time", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data || []).map(normalizeCamp);
}

export async function getDashboardSummary() {
  const supabase = createSupabaseAdminClient();
  const today = new Date().toISOString().slice(0, 10);

  const [{ count: totalCamps }, { count: upcomingCamps }, { count: totalBookings }, { count: confirmedBookings }] =
    await Promise.all([
      supabase.from("camps").select("*", { head: true, count: "exact" }),
      supabase.from("camps").select("*", { head: true, count: "exact" }).gte("camp_date", today),
      supabase.from("bookings").select("*", { head: true, count: "exact" }),
      supabase.from("bookings").select("*", { head: true, count: "exact" }).eq("booking_status", "confirmed")
    ]);

  return {
    totalCamps: totalCamps || 0,
    upcomingCamps: upcomingCamps || 0,
    totalBookings: totalBookings || 0,
    confirmedBookings: confirmedBookings || 0
  };
}

export async function requireCampOrNotFound(id) {
  const camp = await getCampById(id);

  if (!camp) {
    notFound();
  }

  return camp;
}
