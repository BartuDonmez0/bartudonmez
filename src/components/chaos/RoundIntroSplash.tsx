"use client";

import type { LocaleText } from "@/lib/chaos-types";

export function RoundIntroSplash({
  icon,
  title,
  locale,
}: {
  icon: string;
  title: LocaleText;
  locale: "en" | "tr";
}) {
  return (
    <div className="fade-up flex min-h-[40vh] flex-col items-center justify-center text-center">
      <div className="mb-4 text-6xl drop-shadow-[0_0_30px_rgba(61,184,168,0.35)]">
        {icon}
      </div>
      <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">
        Chaos Room
      </p>
      <h2 className="mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        {title[locale]}
      </h2>
    </div>
  );
}
