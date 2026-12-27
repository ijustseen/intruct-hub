import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/section-heading";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Stagger } from "@/components/motion/reveal";
import { ArrowUpRightIcon, GitHubIcon } from "@/components/icons";
import { contributors } from "@/lib/site";

export function Contributors() {
  return (
    <Section id="contributors" bg="base">
      <div className="flex flex-col gap-14">
        <SectionHeading
          eyebrow="People"
          title="Maintained by the community"
          description="Intruct is not a studio — it is a shared directory of projects maintained by ijustseen, Gandalf-Rus, and other contributors on GitHub."
        />

        <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {contributors.map((contributor) => (
            <SpotlightCard key={contributor.handle}>
              <a
                href={contributor.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full flex-col"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-card-border bg-card-2 text-foreground shadow-sm">
                    <GitHubIcon className="h-6 w-6" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-card-border bg-card px-3 py-1 text-xs font-medium text-muted">
                    {contributor.role}
                  </span>
                </div>

                <h3 className="mt-7 text-2xl font-semibold tracking-tight text-foreground">
                  {contributor.isCommunity
                    ? contributor.handle
                    : `@${contributor.handle}`}
                </h3>
                <p className="mt-3 text-pretty leading-relaxed text-muted">
                  {contributor.description}
                </p>

                <div className="mt-auto pt-8">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors group-hover:text-foreground">
                    {contributor.isCommunity ? "Explore GitHub" : "View GitHub"}
                    <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </a>
            </SpotlightCard>
          ))}
        </Stagger>
      </div>
    </Section>
  );
}
