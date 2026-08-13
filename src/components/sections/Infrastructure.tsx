"use client";

import { Section, SectionHeading } from "@/components/ui/Section";
import { useLocale } from "@/lib/i18n/locale-context";

const deployFlow = [
  "Developer PC",
  "Git",
  "Repository",
  "Deploy",
  "Ubuntu Server",
  "Docker",
  "Portfolio Container",
  "Reverse Proxy",
  "Internet",
];

const runtimeLayers = [
  { label: "Internet", depth: 0 },
  { label: "DNS", depth: 1 },
  { label: "Reverse Proxy", depth: 2 },
  { label: "Docker Network", depth: 3 },
  { label: "Web", depth: 4 },
  { label: "API", depth: 4 },
  { label: "Services", depth: 4 },
];

export function Infrastructure() {
  const { t } = useLocale();

  return (
    <Section id="infrastructure">
      <SectionHeading
        title={t.infrastructure.title}
        subtitle={t.infrastructure.subtitle}
        eyebrow="// infrastructure"
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-elevated/50 p-5 sm:p-6">
          <h3 className="mb-4 font-mono text-xs tracking-widest text-accent uppercase">
            {t.infrastructure.flowTitle}
          </h3>
          <ol className="space-y-2 font-mono text-sm">
            {deployFlow.map((step, index) => (
              <li key={step} className="flex items-center gap-3 text-fg-muted">
                <span className="w-6 text-fg-dim">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-foreground">{step}</span>
                {index < deployFlow.length - 1 ? (
                  <span className="text-fg-dim">↓</span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-lg border border-border bg-elevated/50 p-5 sm:p-6">
          <h3 className="mb-4 font-mono text-xs tracking-widest text-accent uppercase">
            {t.infrastructure.architectureTitle}
          </h3>
          <ul className="space-y-2 font-mono text-sm">
            {runtimeLayers.map((layer) => (
              <li
                key={`${layer.label}-${layer.depth}`}
                className="text-fg-muted"
                style={{ paddingLeft: `${layer.depth * 14}px` }}
              >
                <span className="text-accent">├─</span>{" "}
                <span className="text-foreground">{layer.label}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-fg-dim">
            Workstation → Git/Deployment → Server → Containers → Reverse Proxy →
            Internet
          </p>
        </div>
      </div>
    </Section>
  );
}
