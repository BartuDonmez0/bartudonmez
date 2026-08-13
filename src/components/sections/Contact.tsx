"use client";

import { useEffect, useRef, useState } from "react";
import { social } from "@/data/social";
import { Section, SectionHeading } from "@/components/ui/Section";
import { useLocale } from "@/lib/i18n/locale-context";

export function Contact() {
  const { t } = useLocale();

  return (
    <Section id="contact">
      <SectionHeading
        title={t.contact.title}
        subtitle={t.contact.subtitle}
        eyebrow="// contact"
      />

      <div className="contact-panel grid max-w-3xl gap-3 sm:grid-cols-3">
        <EmailCard address={social.email} />
        <SocialCard
          label="GitHub"
          handle="@BartuDonmez0"
          href={social.github}
        />
        <SocialCard
          label="LinkedIn"
          handle="bartu-donmez"
          href={social.linkedin}
        />
      </div>
    </Section>
  );
}

function SocialCard({
  label,
  handle,
  href,
}: {
  label: string;
  handle: string;
  href: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col justify-between rounded-lg border border-border bg-elevated/70 p-4 transition-colors hover:border-accent/50 hover:bg-muted/50"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] tracking-widest text-accent uppercase">
          {label}
        </span>
        <span className="text-sm text-accent opacity-70 transition-opacity group-hover:opacity-100">
          ↗
        </span>
      </div>
      <p className="mt-4 font-mono text-sm text-foreground">{handle}</p>
    </a>
  );
}

function EmailCard({ address }: { address: string }) {
  const { t } = useLocale();
  const ref = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState("");
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;

    let i = 0;
    const tick = window.setInterval(() => {
      i += 1;
      setVisible(address.slice(0, i));
      if (i >= address.length) {
        window.clearInterval(tick);
        setDone(true);
      }
    }, 28);

    return () => window.clearInterval(tick);
  }, [started, address]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={copyEmail}
      className="group flex flex-col justify-between rounded-lg border border-accent/30 bg-accent-soft p-4 text-left transition-colors hover:border-accent/60 sm:col-span-3"
      aria-label={`${t.contact.copyEmail}: ${address}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] tracking-widest text-accent uppercase">
          {t.contact.emailLabel}
        </span>
        <span
          className={`font-mono text-[11px] tracking-wide uppercase transition-colors ${
            copied ? "text-accent" : "text-fg-dim group-hover:text-accent"
          }`}
        >
          {copied ? t.contact.copied : t.contact.clickToCopy}
        </span>
      </div>

      <p className="mt-4 inline-flex min-h-[1.75rem] items-center font-mono text-base text-accent sm:text-lg">
        <span className="contact-email-glow break-all">{visible}</span>
        <span
          className={`cursor-blink ml-0.5 text-accent ${done ? "opacity-0 transition-opacity duration-500" : ""}`}
          aria-hidden
        >
          ▌
        </span>
      </p>
    </button>
  );
}
