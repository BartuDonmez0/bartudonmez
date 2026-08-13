export function WipBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-md border border-border bg-muted px-2.5 py-1 font-mono text-[11px] tracking-wide text-warn uppercase">
      <span className="h-1.5 w-1.5 rounded-full bg-warn" aria-hidden />
      {label}
    </span>
  );
}
