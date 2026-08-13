"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Section, SectionHeading } from "@/components/ui/Section";
import { useLocale } from "@/lib/i18n/locale-context";

function LoginInner() {
  const { t } = useLocale();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/";

  return (
    <Section>
      <div className="mb-6">
        <Link
          href="/"
          className="font-mono text-xs text-fg-dim transition-colors hover:text-accent"
        >
          {t.ui.backHome}
        </Link>
      </div>
      <SectionHeading
        title={t.auth.loginTitle}
        subtitle={t.auth.loginSubtitle}
        eyebrow="// auth"
      />
      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl })}
        className="inline-flex items-center gap-3 rounded-md border border-border bg-elevated px-5 py-3 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-muted"
      >
        {t.auth.signInGoogle}
      </button>
    </Section>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Section><p className="text-sm text-fg-dim">…</p></Section>}>
      <LoginInner />
    </Suspense>
  );
}
