"use client";

import { ButtonLink } from "@/components/ui/Button";
import { social } from "@/data/social";
import { useLocale } from "@/lib/i18n/locale-context";

export function Hero() {
  const { t } = useLocale();

  return (
    <section className="section-pad relative overflow-hidden pt-16 pb-24 sm:pt-24 sm:pb-32">
      <div className="section-wrap">
        <div className="fade-up max-w-3xl">
          <div className="mb-8 max-w-xl overflow-hidden rounded-lg border border-border bg-elevated/80 font-mono text-sm shadow-[0_0_0_1px_rgba(61,184,168,0.05)]">
            <div className="flex items-center gap-2 border-b border-border px-4 py-2 text-fg-dim">
              <span className="h-2.5 w-2.5 rounded-full bg-[#4a5563]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#4a5563]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#4a5563]" />
              <span className="ml-2 text-xs">{t.ui.session}</span>
            </div>
            <div className="space-y-2 px-4 py-4 text-[13px] leading-relaxed sm:text-sm">
              <p className="text-fg-dim">{t.hero.prompt}</p>
              <p className="text-lg font-semibold tracking-tight text-foreground sm:text-2xl">
                {t.hero.name}
              </p>
              <p className="text-accent">{t.hero.role}</p>
              <p className="text-fg-muted">
                <span className="text-accent">▸</span> {t.ui.ready}
                <span className="cursor-blink ml-0.5 text-accent">▌</span>
              </p>
            </div>
          </div>

          <h1 className="sr-only">{t.hero.name}</h1>
          <p className="max-w-2xl text-lg leading-relaxed text-fg-muted sm:text-xl">
            {t.hero.blurb}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/#projects">{t.hero.ctaProjects}</ButtonLink>
            <ButtonLink href="/#contact" variant="secondary">
              {t.nav.contact}
            </ButtonLink>
            {social.github ? (
              <ButtonLink
                href={social.github}
                variant="ghost"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.hero.ctaGithub}
              </ButtonLink>
            ) : null}
            {social.linkedin ? (
              <ButtonLink
                href={social.linkedin}
                variant="ghost"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.hero.ctaLinkedin}
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
