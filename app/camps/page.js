import CampCard from "@/components/CampCard";
import { getUpcomingCamps } from "@/lib/camps";

export const metadata = {
  title: "Camps"
};

export const dynamic = "force-dynamic";

export default async function CampsPage() {
  const camps = await getUpcomingCamps();

  return (
    <main className="container-shell py-10 md:py-12">
      <div className="mb-8 max-w-3xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-courtDark">Camp listings</p>
        <h1 className="section-heading">Upcoming Elevate basketball camps</h1>
        <p className="mt-4 text-base leading-8 text-slate-600">
          Browse future camps, review age groups and spaces, and book online once you have chosen the right
          session.
        </p>
      </div>

      {camps.length ? (
        <div className="grid gap-5 lg:grid-cols-3">
          {camps.map((camp) => (
            <CampCard key={camp.id} camp={camp} />
          ))}
        </div>
      ) : (
        <div className="panel px-6 py-10 text-center text-slate-600">There are no future camps available right now.</div>
      )}
    </main>
  );
}
