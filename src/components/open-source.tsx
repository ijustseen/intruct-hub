import { Section } from "@/components/ui/section";
import { Button } from "@/components/button";
import { Aurora } from "@/components/ui/aurora";
import { Magnetic } from "@/components/ui/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { GitHubIcon } from "@/components/icons";
import { siteConfig } from "@/lib/site";

export function OpenSource() {
  return (
    <Section bg="base">
      <Reveal className="h-full w-full">
        <div className="relative overflow-hidden rounded-[2rem] border border-card-border bg-card px-8 py-20 text-center sm:px-16 md:py-28">
          <Aurora variant="violet" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-noise"
          />

          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-card-border bg-background/60 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-muted backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--glow)]" />
              Community
            </span>

            <h2 className="mt-7 text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-[3.6rem] md:leading-[1.05]">
              Open Source
            </h2>

            <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-muted sm:text-xl">
              We build in the open, share knowledge, and welcome anyone who
              wants to contribute or maintain a project together.
            </p>

            <div className="mt-11">
              <Magnetic>
                <Button href={siteConfig.github} external>
                  <GitHubIcon className="h-[18px] w-[18px]" />
                  Visit GitHub
                </Button>
              </Magnetic>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
