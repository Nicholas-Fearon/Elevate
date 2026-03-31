import AdminLoginForm from "@/components/AdminLoginForm";

export const metadata = {
  title: "Admin login"
};

export default async function AdminLoginPage({ searchParams }) {
  const { next } = await searchParams;

  return (
    <main className="container-shell py-16">
      <div className="panel mx-auto max-w-xl px-6 py-10 sm:px-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-courtDark">Admin login</p>
        <h1 className="text-4xl font-black tracking-tight text-slateBlue">Sign in to manage camps.</h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">
          Admin access is handled through Supabase Auth. Only users with an admin profile role can reach the
          management area.
        </p>
        <AdminLoginForm nextPath={next || "/admin"} />
      </div>
    </main>
  );
}
