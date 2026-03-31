import Image from "next/image";
import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur">
      <div className="container-shell flex items-center justify-between gap-4 py-4">
        <Link className="flex items-center gap-3" href="/">
          <Image src="/logo-elevate.svg" alt="Elevate Basketball" width={160} height={169} className="h-12 w-auto" priority />
          <div className="hidden sm:block">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-courtDark">Elevate</p>
            <p className="text-sm text-slate-500">Basketball Coaching</p>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link className="button-secondary" href="/camps">
            Camps
          </Link>
          <Link className="button-primary" href="/admin">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
