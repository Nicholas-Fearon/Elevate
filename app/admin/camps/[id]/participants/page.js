import Link from "next/link";
import ParticipantTable from "@/components/ParticipantTable";
import { requireAdmin } from "@/lib/auth";
import { requireCampOrNotFound } from "@/lib/camps";
import { getBookingsForCamp } from "@/lib/bookings";
import { formatCampDateLabel } from "@/lib/format";

export const metadata = {
  title: "Camp participants"
};

export default async function CampParticipantsPage({ params }) {
  await requireAdmin();
  const { id } = await params;
  const camp = await requireCampOrNotFound(id);
  const bookings = await getBookingsForCamp(camp.id);

  return (
    <main className="container-shell py-10 md:py-12">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-courtDark">Participants</p>
          <h1 className="section-heading">{camp.title}</h1>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            {formatCampDateLabel(camp.camp_date)} at {camp.location}
          </p>
        </div>
        <div className="flex gap-3">
          <Link className="button-secondary" href={`/admin/camps/${camp.id}/edit`}>
            Edit camp
          </Link>
          <Link className="button-primary" href="/admin">
            Back to dashboard
          </Link>
        </div>
      </div>

      <ParticipantTable bookings={bookings} />
    </main>
  );
}
