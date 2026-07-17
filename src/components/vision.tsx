import { Section } from "@/components/ui/section";
import { Aurora } from "@/components/ui/aurora";
import { GridBackground } from "@/components/ui/grid-background";
import { Reveal } from "@/components/motion/reveal";

export function Vision() {
  return (
    <Section bg="base">
      <Aurora variant="default" />
      <GridBackground variant="dots" />

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-card-border bg-card px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--glow)]" />
            Vision
          </span>
        </Reveal>

        <Reveal delay={0.1}>
          <h2 className="mt-7 text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-6xl md:text-[4.25rem] md:leading-[1.0]">
            Looking ahead
          </h2>
        </Reveal>

        <div className="mt-9 space-y-6 text-pretty text-xl leading-relaxed text-muted sm:text-2xl">
          <Reveal delay={0.2}>
            <p>
              We are building a growing ecosystem of digital products designed
              to simplify learning, productivity, and everyday life.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <p>
              Each new project expands the Intruct ecosystem while staying true
              to one principle:{" "}
              <span className="text-gradient font-semibold">
                build software people actually want to use.
              </span>
            </p>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
