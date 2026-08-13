"use client";

export function TimerRing({
  endsAt,
  label,
}: {
  endsAt?: number;
  label?: string;
}) {
  if (!endsAt) return null;
  const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
  const danger = left <= 5;
  return (
    <div
      className={`inline-flex min-w-[4.5rem] flex-col items-center justify-center rounded-full border px-4 py-3 font-mono ${
        danger
          ? "border-danger/60 bg-danger/10 text-danger"
          : "border-accent/40 bg-accent-soft text-accent"
      }`}
    >
      <span className="text-2xl font-semibold tabular-nums">{left}</span>
      {label ? (
        <span className="text-[10px] tracking-widest uppercase opacity-70">
          {label}
        </span>
      ) : null}
    </div>
  );
}
