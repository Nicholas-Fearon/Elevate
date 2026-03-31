import Link from "next/link";
import { getBookingBySessionId } from "@/lib/bookings";

export const metadata = {
  title: "Booking success"
};

export default async function BookingSuccessPage({ searchParams }) {
  const { session_id: sessionId } = await searchParams;
  const booking = sessionId ? await getBookingBySessionId(sessionId) : null;

  return (
    <main className="container-shell py-16">
      <div className="panel mx-auto max-w-3xl px-6 py-10 sm:px-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-courtDark">Booking submitted</p>
        <h1 className="text-4xl font-black tracking-tight text-slateBlue">Payment completed.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
          Your booking has been submitted. Confirmation is driven by the Stripe webhook, so if the final
          confirmation has not landed yet this page may briefly show the booking as pending.
        </p>

        {booking ? (
          <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 px-5 py-5">
            <p className="text-sm text-slate-500">Participant</p>
            <p className="mt-1 text-lg font-semibold text-slateBlue">{booking.participant_name}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-slate-500">Camp</p>
                <p className="font-medium text-slateBlue">{booking.camps?.title || "Elevate camp"}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Booking status</p>
                <p className="font-medium capitalize text-slateBlue">{booking.booking_status.replaceAll("_", " ")}</p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="button-primary" href="/camps">
            View camps
          </Link>
          <Link className="button-secondary" href="/">
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}
