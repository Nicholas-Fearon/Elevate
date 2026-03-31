import Link from "next/link";
import CampCard from "@/components/CampCard";
import { getFeaturedUpcomingCamps } from "@/lib/camps";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const camps = await getFeaturedUpcomingCamps();

  return (
    <main>
      <section className="container-shell py-10 md:py-14">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="panel overflow-hidden px-6 py-8 sm:px-8 sm:py-10">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-courtDark">
              Elevate Basketball Coaching
            </p>
            <h1 className="max-w-3xl text-5xl font-black tracking-tight text-slateBlue sm:text-6xl">
              Basketball camps that turn effort into real game confidence.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
              Elevate runs focused basketball camps for developing players. Parents can view camps, book
              online, and pay securely in minutes. Coaches get a clean admin system for managing camps and
              registrations.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="button-primary" href="/camps">
                View upcoming camps
              </Link>
              <Link className="button-secondary" href="/admin">
                Admin dashboard
              </Link>
            </div>
          </div>

          <div className="panel relative overflow-hidden bg-slateBlue px-6 py-8 text-white sm:px-8 sm:py-10">
            <div className="absolute inset-5 rounded-[2rem] border border-white/15" />
            <div className="absolute left-1/2 top-5 h-[calc(100%-2.5rem)] w-px -translate-x-1/2 bg-white/10" />
            <div className="absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
            <div className="relative grid h-full gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-orange-300">Built for real operations</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight">Public booking plus admin control.</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <div className="rounded-3xl bg-white/10 p-4 backdrop-blur">
                  <p className="text-2xl font-black">Book</p>
                  <p className="mt-2 text-sm leading-6 text-slate-200">Camp details, pricing, capacity, and secure checkout.</p>
                </div>
                <div className="rounded-3xl bg-white/10 p-4 backdrop-blur">
                  <p className="text-2xl font-black">Pay</p>
                  <p className="mt-2 text-sm leading-6 text-slate-200">Stripe checkout with webhook-driven confirmation.</p>
                </div>
                <div className="rounded-3xl bg-white/10 p-4 backdrop-blur">
                  <p className="text-2xl font-black">Manage</p>
                  <p className="mt-2 text-sm leading-6 text-slate-200">Supabase-backed camp CRUD and participant tracking.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-shell py-8 md:py-12">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-courtDark">Upcoming camps</p>
            <h2 className="section-heading">Future sessions open for booking</h2>
          </div>
          <Link className="button-secondary" href="/camps">
            See all camps
          </Link>
        </div>

        {camps.length ? (
          <div className="grid gap-5 lg:grid-cols-3">
            {camps.map((camp) => (
              <CampCard key={camp.id} camp={camp} />
            ))}
          </div>
        ) : (
          <div className="panel px-6 py-10 text-center text-slate-600">
            No camps are currently published. Create one in the admin area to get bookings live.
          </div>
        )}
      </section>
    </main>
  );
}
