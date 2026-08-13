"use client";

import { projects } from "@/data/projects";
import { Section, SectionHeading } from "@/components/ui/Section";
import { WipBadge } from "@/components/ui/WipBadge";
import { useLocale } from "@/lib/i18n/locale-context";

export function FeaturedProjects() {
  const { locale, t } = useLocale();
  const featured = [...projects]
    .filter((p) => p.featured)
    .sort((a, b) => a.priority - b.priority);

  return (
    <Section id="projects">
      <SectionHeading
        title={t.projects.title}
        subtitle={t.projects.subtitle}
        eyebrow="// projects"
      />
      <div className="grid gap-6">
        {featured.map((project, index) => (
          <article
            key={project.id}
            className="group border-b border-border pb-8 last:border-b-0 last:pb-0"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs text-fg-dim">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-xl font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent sm:text-2xl">
                  {project.title}
                </h3>
                {project.status === "wip" ? (
                  <WipBadge label={t.wip.badge} />
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[11px] tracking-wide text-fg-dim uppercase"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-fg-muted">
              {project.summary[locale]}
            </p>
            {project.highlights[locale].length > 0 ? (
              <ul className="mt-4 space-y-2 text-sm text-fg-muted">
                {project.highlights[locale].map((h) => (
                  <li key={h} className="flex gap-2">
                    <span className="text-accent">→</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {project.technologies.length > 0 ? (
              <div className="mt-5">
                <p className="mb-2 font-mono text-[11px] tracking-widest text-fg-dim uppercase">
                  {t.projects.tech}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <li
                      key={tech}
                      className="rounded border border-border bg-muted/50 px-2 py-0.5 text-xs text-fg-muted"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {project.links && project.links.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-4 text-sm">
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent transition-colors hover:underline"
                  >
                    {link.label[locale]} ↗
                  </a>
                ))}
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </Section>
  );
}
