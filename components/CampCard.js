import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { formatCampDateLabel, formatCampTimeRange, formatMoney } from "@/lib/format";

export default function CampCard({ camp }) {
  const isFull = camp.remaining_spaces <= 0;

  return (
    <article className="panel overflow-hidden">
      {camp.image_url ? (
        <img className="h-52 w-full object-cover" src={camp.image_url} alt={camp.title} />
      ) : (
        <div className="flex h-52 items-center justify-center bg-slateBlue text-center text-lg font-semibold text-white">
          Elevate Basketball Coaching
        </div>
      )}

      <div className="space-y-5 px-6 py-6">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={isFull ? "warning" : "success"}>
            {isFull ? "Full" : `${camp.remaining_spaces} spaces left`}
          </StatusBadge>
          <StatusBadge>{camp.age_group}</StatusBadge>
        </div>

        <div>
          <h3 className="text-2xl font-black tracking-tight text-slateBlue">{camp.title}</h3>
          <p className="mt-3 text-sm leading-7 text-slate-600">{camp.short_description}</p>
        </div>

        <dl className="grid gap-3 text-sm text-slate-600">
          <div className="flex justify-between gap-4">
            <dt className="font-medium text-slate-900">Date</dt>
            <dd className="text-right">{formatCampDateLabel(camp.camp_date)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="font-medium text-slate-900">Time</dt>
            <dd className="text-right">{formatCampTimeRange(camp.start_time, camp.end_time)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="font-medium text-slate-900">Location</dt>
            <dd className="text-right">{camp.location}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="font-medium text-slate-900">Price</dt>
            <dd className="text-right font-semibold text-slateBlue">{formatMoney(camp.price_gbp)}</dd>
          </div>
        </dl>

        <div className="flex gap-3">
          <Link className="button-primary flex-1" href={`/camps/${camp.slug}`}>
            View details
          </Link>
          <Link className="button-secondary" href={`/camps/${camp.slug}`}>
            Book
          </Link>
        </div>
      </div>
    </article>
  );
}
