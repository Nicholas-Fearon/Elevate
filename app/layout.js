import "./globals.css";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Elevate Basketball Coaching",
    template: "%s | Elevate Basketball Coaching"
  },
  description:
    "Book basketball camps, manage registrations, and run Elevate Basketball Coaching from one practical platform.",
  icons: {
    icon: "/logo-elevate.svg"
  },
  openGraph: {
    title: "Elevate Basketball Coaching",
    description: "Professional basketball camp booking and management.",
    images: ["/logo-elevate.svg"]
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
