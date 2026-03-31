import CampForm from "@/components/CampForm";
import { requireAdmin } from "@/lib/auth";
import { requireCampOrNotFound } from "@/lib/camps";

export const metadata = {
  title: "Edit camp"
};

export default async function EditCampPage({ params }) {
  await requireAdmin();
  const { id } = await params;
  const camp = await requireCampOrNotFound(id);

  return (
    <main className="container-shell py-10 md:py-12">
      <CampForm
        mode="edit"
        campId={camp.id}
        initialValues={{
          title: camp.title,
          shortDescription: camp.short_description,
          description: camp.description,
          campDate: camp.camp_date,
          startTime: camp.start_time,
          endTime: camp.end_time,
          location: camp.location,
          ageGroup: camp.age_group,
          priceGbp: camp.price_gbp,
          capacity: camp.capacity,
          imageUrl: camp.image_url || "",
          isPublished: camp.is_published
        }}
      />
    </main>
  );
}
