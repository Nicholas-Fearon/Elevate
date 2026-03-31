import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { parseCampPayload } from "@/lib/validation";
import { slugify } from "@/lib/slug";

async function assertAdmin() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized.", status: 401 };
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();

  if (!profile || profile.role !== "admin") {
    return { error: "Forbidden.", status: 403 };
  }

  return { user };
}

export async function POST(request) {
  const auth = await assertAdmin();

  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const payload = parseCampPayload(await request.json());
    const supabase = createSupabaseAdminClient();

    const { data, error } = await supabase
      .from("camps")
      .insert({
        title: payload.title,
        slug: `${slugify(payload.title)}-${payload.campDate.replaceAll("-", "")}`,
        short_description: payload.shortDescription,
        description: payload.description,
        camp_date: payload.campDate,
        start_time: payload.startTime,
        end_time: payload.endTime,
        location: payload.location,
        age_group: payload.ageGroup,
        price_gbp: payload.priceGbp,
        capacity: payload.capacity,
        image_url: payload.imageUrl || null,
        is_published: payload.isPublished,
        created_by: auth.user.id
      })
      .select("id")
      .single();

    if (error) {
      throw error;
    }

    revalidatePath("/");
    revalidatePath("/camps");
    revalidatePath("/admin");

    return NextResponse.json({ id: data.id });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to create camp." }, { status: 400 });
  }
}
