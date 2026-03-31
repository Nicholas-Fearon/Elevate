import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { formatCampDateLabel, formatCampTimeRange, formatMoney } from "@/lib/format";

export default function AdminCampTable({ camps }) {
  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black tracking-tight text-slateBlue">Camp management</h2>
          <p className="mt-1 text-sm text-slate-500">Create, edit, and review camp performance.</p>
        </div>
        <Link className="button-primary" href="/admin/camps/new">
          Add camp
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500">
              <th className="px-6 py-4 font-semibold">Camp</th>
              <th className="px-6 py-4 font-semibold">Date</th>
              <th className="px-6 py-4 font-semibold">Price</th>
              <th className="px-6 py-4 font-semibold">Spaces</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {camps.map((camp) => (
              <tr key={camp.id}>
                <td className="px-6 py-4">
                  <div>
                    <p className="font-semibold text-slateBlue">{camp.title}</p>
                    <p className="mt-1 text-slate-500">{camp.location}</p>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">
                  <p>{formatCampDateLabel(camp.camp_date)}</p>
                  <p className="mt-1">{formatCampTimeRange(camp.start_time, camp.end_time)}</p>
                </td>
                <td className="px-6 py-4 font-medium text-slateBlue">{formatMoney(camp.price_gbp)}</td>
                <td className="px-6 py-4 text-slate-600">
                  <p>{camp.remaining_spaces} left</p>
                  <p className="mt-1 text-xs text-slate-400">{camp.confirmed_bookings} confirmed / {camp.capacity} total</p>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge tone={camp.is_published ? "success" : "neutral"}>
                      {camp.is_published ? "Published" : "Draft"}
                    </StatusBadge>
                    {camp.is_past ? <StatusBadge tone="warning">Past</StatusBadge> : null}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-2">
                    <Link className="button-secondary" href={`/admin/camps/${camp.id}/edit`}>
                      Edit
                    </Link>
                    <Link className="button-secondary" href={`/admin/camps/${camp.id}/participants`}>
                      Participants
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
            {!camps.length ? (
              <tr>
                <td className="px-6 py-10 text-center text-slate-500" colSpan={6}>
                  No camps created yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
