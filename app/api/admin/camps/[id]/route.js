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

export async function PATCH(request, { params }) {
  const auth = await assertAdmin();

  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;

  try {
    const payload = parseCampPayload(await request.json());
    const supabase = createSupabaseAdminClient();

    const { data: currentCamp, error: currentCampError } = await supabase
      .from("camps")
      .select("slug")
      .eq("id", id)
      .maybeSingle();

    if (currentCampError || !currentCamp) {
      return NextResponse.json({ error: "Camp not found." }, { status: 404 });
    }

    const slug = currentCamp.slug?.startsWith(slugify(payload.title)) ? currentCamp.slug : `${slugify(payload.title)}-${payload.campDate.replaceAll("-", "")}`;

    const { error } = await supabase
      .from("camps")
      .update({
        title: payload.title,
        slug,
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
        updated_at: new Date().toISOString()
      })
      .eq("id", id);

    if (error) {
      throw error;
    }

    revalidatePath("/");
    revalidatePath("/camps");
    revalidatePath(`/camps/${slug}`);
    revalidatePath("/admin");

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Unable to update camp." }, { status: 400 });
  }
}

export async function DELETE(_request, { params }) {
  const auth = await assertAdmin();

  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const supabase = createSupabaseAdminClient();
  const { data: camp } = await supabase.from("camps").select("slug").eq("id", id).maybeSingle();

  const { error } = await supabase.from("camps").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message || "Unable to delete camp." }, { status: 400 });
  }

  revalidatePath("/");
  revalidatePath("/camps");
  revalidatePath("/admin");
  if (camp?.slug) {
    revalidatePath(`/camps/${camp.slug}`);
  }

  return NextResponse.json({ success: true });
}
