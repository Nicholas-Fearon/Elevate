import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export async function getAuthContext() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  return { user, profile };
}

export async function requireAdmin() {
  const { user, profile } = await getAuthContext();

  if (!user) {
    redirect("/admin/login");
  }

  if (!profile || profile.role !== "admin") {
    redirect("/");
  }

  return { user, profile };
}
