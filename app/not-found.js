import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-shell py-20">
      <div className="panel mx-auto max-w-2xl px-8 py-16 text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-courtDark">Not found</p>
        <h1 className="mb-4 text-4xl font-black tracking-tight text-slateBlue">This page does not exist.</h1>
        <p className="mx-auto max-w-xl text-sm leading-7 text-slate-600">
          The page you requested could not be found. Use the main navigation to return to the current
          camp listings.
        </p>
        <div className="mt-8">
          <Link className="button-primary" href="/">
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}
