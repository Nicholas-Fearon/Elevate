import CampForm from "@/components/CampForm";
import { requireAdmin } from "@/lib/auth";

export const metadata = {
  title: "Create camp"
};

export default async function NewCampPage() {
  await requireAdmin();

  return (
    <main className="container-shell py-10 md:py-12">
      <CampForm />
    </main>
  );
}
