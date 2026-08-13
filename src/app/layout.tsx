import type { Metadata } from "next";
import { IBM_Plex_Mono, Sora } from "next/font/google";
import { SiteShell } from "@/components/layout/SiteShell";
import "./globals.css";

const sora = Sora({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Bartu Dönmez",
    template: "%s | Bartu Dönmez",
  },
  description:
    "Computer Engineer portfolio focused on Cloud, DevOps, AI, and Cybersecurity.",
  metadataBase: new URL("https://bartudonmez.com"),
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
  },
  openGraph: {
    title: "Bartu Dönmez",
    description:
      "Cloud • DevOps • AI • Cybersecurity — personal engineering platform.",
    url: "https://bartudonmez.com",
    siteName: "Bartu Dönmez",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${ibmPlexMono.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full antialiased" suppressHydrationWarning>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
