import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/section-heading";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";

export function About() {
  return (
    <Section id="about" bg="subtle">
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <div>
          <SectionHeading eyebrow="About" title="About Intruct" />

          <div className="mt-8 max-w-xl space-y-5 text-pretty text-lg leading-relaxed text-muted">
            <Reveal>
              <p>
                Intruct is a developer community and directory of projects
                maintained by{" "}
                <a
                  href="https://github.com/ijustseen"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground underline decoration-card-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  ijustseen
                </a>
                ,{" "}
                <a
                  href="https://github.com/Gandalf-Rus"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground underline decoration-card-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  Gandalf-Rus
                </a>
                , and other contributors.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p>
                Rather than a traditional studio, it brings together independent
                ideas, shared experiments, and practical tools built in the
                open.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <p>
                While projects vary across different fields, they all share the
                same goal: making everyday tasks easier through well-crafted
                software.
              </p>
            </Reveal>
          </div>
        </div>

        <Stagger className="grid grid-cols-2 gap-4 self-stretch lg:pl-6">
          <Stat label="Format" value="Community hub" />
          <Stat label="Maintainers" value="ijustseen, Gandalf-Rus & more" />
          <Stat label="Focus" value="Real problems" />
          <Stat label="Approach" value="Open & practical" />
        </Stagger>
      </div>
    </Section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <StaggerItem className="h-full">
      <div className="flex h-full flex-col justify-center rounded-2xl border border-card-border bg-card p-6 transition-colors duration-300 hover:border-card-border-strong">
        <div className="text-sm text-muted">{label}</div>
        <div className="mt-2 text-xl font-semibold tracking-tight text-foreground">
          {value}
        </div>
      </div>
    </StaggerItem>
  );
}
