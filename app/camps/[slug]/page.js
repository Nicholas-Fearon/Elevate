import { notFound } from "next/navigation";
import BookingForm from "@/components/BookingForm";
import StatusBadge from "@/components/StatusBadge";
import { getCampBySlug } from "@/lib/camps";
import { formatCampDateLabel, formatCampTimeRange, formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const camp = await getCampBySlug(slug);

  if (!camp) {
    return {
      title: "Camp not found"
    };
  }

  return {
    title: camp.title,
    description: camp.short_description || camp.description.slice(0, 160)
  };
}

export default async function CampDetailPage({ params }) {
  const { slug } = await params;
  const camp = await getCampBySlug(slug);

  if (!camp) {
    notFound();
  }

  const isUnavailable = camp.is_past || camp.remaining_spaces <= 0 || !camp.is_published;

  return (
    <main className="container-shell py-10 md:py-12">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="panel overflow-hidden">
            {camp.image_url ? (
              <img className="h-72 w-full object-cover" src={camp.image_url} alt={camp.title} />
            ) : (
              <div className="flex h-72 items-center justify-center bg-slateBlue text-lg font-semibold text-white">
                Elevate Basketball Coaching
              </div>
            )}
            <div className="px-6 py-6 sm:px-8">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <StatusBadge tone={camp.remaining_spaces > 0 && !camp.is_past ? "success" : "warning"}>
                  {camp.is_past ? "Past camp" : camp.remaining_spaces > 0 ? `${camp.remaining_spaces} spaces left` : "Full"}
                </StatusBadge>
                {!camp.is_published ? <StatusBadge tone="neutral">Hidden</StatusBadge> : null}
              </div>
              <h1 className="text-4xl font-black tracking-tight text-slateBlue">{camp.title}</h1>
              <p className="mt-4 text-base leading-8 text-slate-600">{camp.description}</p>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="panel px-6 py-6 sm:px-8">
            <h2 className="text-2xl font-black tracking-tight text-slateBlue">Camp details</h2>
            <dl className="mt-5 space-y-4 text-sm text-slate-600">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <dt className="font-semibold text-slate-900">Date</dt>
                <dd className="text-right">{formatCampDateLabel(camp.camp_date)}</dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <dt className="font-semibold text-slate-900">Time</dt>
                <dd className="text-right">{formatCampTimeRange(camp.start_time, camp.end_time)}</dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <dt className="font-semibold text-slate-900">Location</dt>
                <dd className="text-right">{camp.location}</dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <dt className="font-semibold text-slate-900">Age group</dt>
                <dd className="text-right">{camp.age_group}</dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <dt className="font-semibold text-slate-900">Price</dt>
                <dd className="text-right font-semibold text-slateBlue">{formatMoney(camp.price_gbp)}</dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <dt className="font-semibold text-slate-900">Capacity</dt>
                <dd className="text-right">{camp.capacity}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="font-semibold text-slate-900">Remaining spaces</dt>
                <dd className="text-right">{camp.remaining_spaces}</dd>
              </div>
            </dl>
          </div>

          <div className="panel px-6 py-6 sm:px-8">
            <h2 className="text-2xl font-black tracking-tight text-slateBlue">Book this camp</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Complete the participant details and continue to secure payment. Bookings are only confirmed
              after successful Stripe payment.
            </p>
            <div className="mt-6">
              {isUnavailable ? (
                <div className="rounded-3xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-7 text-amber-900">
                  {camp.is_past
                    ? "This camp has already taken place and can no longer be booked."
                    : "This camp is currently full. New bookings are unavailable."}
                </div>
              ) : (
                <BookingForm camp={camp} />
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
