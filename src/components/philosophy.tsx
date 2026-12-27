import { Section } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { GridBackground } from "@/components/ui/grid-background";

export function Philosophy() {
  return (
    <Section id="philosophy" bg="base">
      <GridBackground variant="lines" />

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-card-border bg-card px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--glow)]" />
            Philosophy
          </span>
        </Reveal>

        <Reveal delay={0.1}>
          <h2 className="mt-7 text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-6xl md:text-[4rem] md:leading-[1.02]">
            Why we build
          </h2>
        </Reveal>

        <div className="mt-10 space-y-6 text-pretty text-xl leading-relaxed text-muted sm:text-2xl">
          <Reveal delay={0.15}>
            <p>
              Every project starts with a{" "}
              <span className="font-semibold text-foreground">real problem.</span>
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            <p>
              Instead of chasing trends, our community focuses on creating
              software that people genuinely need and enjoy using. We believe
              good software should feel intuitive, perform well, and solve
              problems without unnecessary complexity.
            </p>
          </Reveal>
          <Reveal delay={0.35}>
            <p className="text-base text-muted-2 sm:text-lg">
              Artificial intelligence is one of our tools — not our identity. We
              use it where it creates real value.
            </p>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
