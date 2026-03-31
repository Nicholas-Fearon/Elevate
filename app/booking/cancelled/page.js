import Link from "next/link";
import { markBookingCancelled } from "@/lib/bookings";

export const metadata = {
  title: "Booking cancelled"
};

export default async function BookingCancelledPage({ searchParams }) {
  const { booking_id: bookingId } = await searchParams;

  if (bookingId) {
    await markBookingCancelled(bookingId);
  }

  return (
    <main className="container-shell py-16">
      <div className="panel mx-auto max-w-3xl px-6 py-10 sm:px-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-courtDark">Checkout cancelled</p>
        <h1 className="text-4xl font-black tracking-tight text-slateBlue">Booking not confirmed.</h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">
          Payment was not completed, so the booking has not been confirmed. You can return to the camp page
          and start the process again when ready.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="button-primary" href="/camps">
            Back to camps
          </Link>
          <Link className="button-secondary" href="/">
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}
