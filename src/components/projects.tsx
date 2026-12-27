import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/section-heading";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Stagger } from "@/components/motion/reveal";
import { projects } from "@/lib/site";
import { ArrowUpRightIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export function Projects() {
  return (
    <Section id="projects" bg="subtle">
      <div className="flex flex-col gap-14">
        <SectionHeading eyebrow="Directory" title="Projects" />

        <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {projects.map((project) => {
            const isLive = project.status === "live";
            return (
              <SpotlightCard key={project.name}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-card-border bg-card-2 text-3xl shadow-sm">
                    <span aria-hidden="true">{project.emoji}</span>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
                      isLive
                        ? "border border-card-border bg-card text-muted"
                        : "border border-accent/20 bg-accent/10 text-accent",
                    )}
                  >
                    {isLive ? (
                      <>
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Live
                      </>
                    ) : (
                      "Coming soon"
                    )}
                  </span>
                </div>

                <h3 className="mt-7 text-2xl font-semibold tracking-tight text-foreground">
                  {project.name}
                </h3>
                <p className="mt-2 font-medium text-foreground/80">
                  {project.tagline}
                </p>
                <p className="mt-3 text-pretty leading-relaxed text-muted">
                  {project.description}
                </p>

                <div className="mt-9">
                  <a
                    href={project.href}
                    target={isLive ? "_blank" : undefined}
                    rel={isLive ? "noopener noreferrer" : undefined}
                    aria-disabled={!isLive}
                    tabIndex={isLive ? 0 : -1}
                    className={cn(
                      "group/btn inline-flex h-11 items-center gap-2 rounded-2xl px-5 text-sm font-medium transition-all duration-300 active:scale-[0.97]",
                      isLive
                        ? "bg-accent text-accent-foreground shadow-[0_8px_30px_-10px_var(--glow)] hover:brightness-[1.07]"
                        : "cursor-default border border-card-border-strong bg-card-2 text-muted",
                    )}
                  >
                    {project.cta}
                    {isLive && (
                      <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                    )}
                  </a>
                </div>
              </SpotlightCard>
            );
          })}
        </Stagger>
      </div>
    </Section>
  );
}
