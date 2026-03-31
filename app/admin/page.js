import Link from "next/link";
import AdminCampTable from "@/components/AdminCampTable";
import SummaryCards from "@/components/SummaryCards";
import { requireAdmin } from "@/lib/auth";
import { getAdminCampList, getDashboardSummary } from "@/lib/camps";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin dashboard"
};

export default async function AdminDashboardPage() {
  await requireAdmin();

  const [summary, camps] = await Promise.all([getDashboardSummary(), getAdminCampList()]);

  return (
    <main className="container-shell py-10 md:py-12">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-courtDark">Admin dashboard</p>
          <h1 className="section-heading">Run camps, capacity, and bookings from one place</h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">
            This dashboard exposes all camps, including past sessions. Use it to create new camps, edit
            existing ones, and inspect participant lists and payment states.
          </p>
        </div>
        <form action="/api/auth/logout" method="post">
          <button className="button-secondary" type="submit">
            Sign out
          </button>
        </form>
      </div>

      <SummaryCards summary={summary} />

      <div className="mt-8">
        <AdminCampTable camps={camps} />
      </div>
    </main>
  );
}
