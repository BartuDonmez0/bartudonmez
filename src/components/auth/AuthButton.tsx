"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { useLocale } from "@/lib/i18n/locale-context";

export function AuthButton() {
  const { data: session, status } = useSession();
  const { t } = useLocale();

  if (status === "loading") {
    return (
      <span className="hidden h-9 min-w-[7rem] animate-pulse rounded-md bg-muted sm:inline-block" />
    );
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-2">
        {session.user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={session.user.image}
            alt=""
            className="h-7 w-7 rounded-full border border-border"
            referrerPolicy="no-referrer"
          />
        ) : null}
        <span className="hidden max-w-[8rem] truncate text-xs text-fg-muted sm:inline">
          {session.user.name ?? session.user.email}
        </span>
        <button
          type="button"
          onClick={() => signOut()}
          className="rounded-md border border-border bg-elevated px-2.5 py-1.5 text-xs text-fg-muted transition-colors hover:border-accent/40 hover:text-foreground"
        >
          {t.auth.signOut}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => signIn("google", { callbackUrl: "/" })}
      className="inline-flex items-center gap-2 rounded-md border border-border bg-elevated px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-muted"
    >
      <GoogleMark />
      <span className="hidden sm:inline">{t.auth.signInGoogle}</span>
      <span className="sm:hidden">{t.auth.signInShort}</span>
    </button>
  );
}

function GoogleMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.3 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l.1.1 6.2 5.2C39.2 37.3 44 32 44 24c0-1.2-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}
