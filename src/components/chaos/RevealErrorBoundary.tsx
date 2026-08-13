"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  fallbackTitle?: string;
};

type State = { failed: boolean };

/** Never fall back to raw JSON — show a short friendly message instead. */
export class RevealErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("RevealPanel error", error, info);
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="rounded-2xl border border-accent/30 bg-elevated/60 p-4 sm:p-6">
          <p className="font-mono text-xs text-accent uppercase">
            {this.props.fallbackTitle ?? "Sonuç"}
          </p>
          <p className="mt-4 text-sm text-fg-muted">
            Tur bitti. Sonraki tura geçiliyor…
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
