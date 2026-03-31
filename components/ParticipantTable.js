import StatusBadge from "@/components/StatusBadge";
import { formatDateTime } from "@/lib/format";

export default function ParticipantTable({ bookings }) {
  return (
    <div className="panel overflow-hidden">
      <div className="border-b border-slate-200 px-6 py-5">
        <h2 className="text-xl font-black tracking-tight text-slateBlue">Registered participants</h2>
        <p className="mt-1 text-sm text-slate-500">Booking and payment status for this camp.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500">
              <th className="px-6 py-4 font-semibold">Participant</th>
              <th className="px-6 py-4 font-semibold">Guardian</th>
              <th className="px-6 py-4 font-semibold">Contacts</th>
              <th className="px-6 py-4 font-semibold">Booking</th>
              <th className="px-6 py-4 font-semibold">Payment</th>
              <th className="px-6 py-4 font-semibold">Booked</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td className="px-6 py-4">
                  <p className="font-semibold text-slateBlue">{booking.participant_name}</p>
                  <p className="mt-1 text-slate-500">Age {booking.participant_age}</p>
                </td>
                <td className="px-6 py-4 text-slate-600">
                  <p>{booking.guardian_name}</p>
                  <p className="mt-1 text-xs text-slate-400">{booking.guardian_email}</p>
                </td>
                <td className="px-6 py-4 text-slate-600">
                  <p>{booking.guardian_phone}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Emergency: {booking.emergency_contact_name} / {booking.emergency_contact_phone}
                  </p>
                </td>
                <td className="px-6 py-4">
                  <StatusBadge tone={booking.booking_status === "confirmed" ? "success" : booking.booking_status === "payment_received_review" ? "warning" : "neutral"}>
                    {booking.booking_status.replaceAll("_", " ")}
                  </StatusBadge>
                </td>
                <td className="px-6 py-4">
                  <StatusBadge tone={booking.payment_status === "paid" ? "success" : booking.payment_status === "failed" ? "danger" : "neutral"}>
                    {booking.payment_status}
                  </StatusBadge>
                </td>
                <td className="px-6 py-4 text-slate-600">{formatDateTime(booking.created_at)}</td>
              </tr>
            ))}
            {!bookings.length ? (
              <tr>
                <td className="px-6 py-10 text-center text-slate-500" colSpan={6}>
                  No participants have booked this camp yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
