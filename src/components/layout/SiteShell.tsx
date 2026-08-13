"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { LocaleProvider } from "@/lib/i18n/locale-context";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <LocaleProvider>
        <div className="site-bg relative flex min-h-screen flex-col">
          <div
            className="site-grid pointer-events-none absolute inset-x-0 top-0 h-[70vh]"
            aria-hidden
          />
          <Header />
          <main className="relative flex-1">{children}</main>
          <Footer />
        </div>
      </LocaleProvider>
    </AuthProvider>
  );
}
