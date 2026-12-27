import { Container } from "@/components/container";
import { Button } from "@/components/button";
import { LogoMark } from "@/components/logo";
import { Magnetic } from "@/components/ui/magnetic";
import { Aurora } from "@/components/ui/aurora";
import { GridBackground } from "@/components/ui/grid-background";
import { AnimatedText, Reveal } from "@/components/motion/reveal";
import { Typewriter } from "@/components/motion/typewriter";
import { ArrowRightIcon, GitHubIcon } from "@/components/icons";
import { siteConfig } from "@/lib/site";

export function Hero() {
  return (
    <section
      id="top"
      className="bg-noise relative flex min-h-[100svh] items-center overflow-hidden bg-background pt-16 scroll-mt-0"
    >
      <Aurora variant="duo" />
      <GridBackground variant="dots" />

      <Container className="relative z-10 flex flex-col items-center py-12 text-center sm:py-16">
        <Reveal direction="up" duration={0.8}>
          <div className="relative mb-6 sm:mb-8">
            <div className="absolute inset-0 -z-10 rounded-full bg-aurora-blob blur-2xl" />
            <LogoMark size={60} className="animate-float" />
          </div>
        </Reveal>

        <Reveal direction="up" delay={0.15}>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-card-border bg-card/70 px-4 py-1.5 text-xs font-medium text-muted backdrop-blur sm:mb-7">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent shadow-[0_0_10px_var(--glow)]" />
            Community project hub
          </div>
        </Reveal>

        <h1 className="max-w-4xl text-balance text-[2.25rem] font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl sm:leading-[1.04] md:text-6xl lg:text-[4rem] lg:leading-[1.0]">
          <AnimatedText text="Community projects solving" />
          <br />
          <Typewriter
            text="real problems."
            className="text-gradient"
            delay={700}
            speed={45}
          />
        </h1>

        <Reveal
          direction="up"
          delay={0.5}
          className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:text-lg md:text-xl"
        >
          <p>
            Intruct is a directory of projects maintained by{" "}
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
            , and other contributors. From AI-powered learning tools to
            practical everyday services, we build software that is fast, simple,
            and genuinely useful.
          </p>
        </Reveal>

        <Reveal
          direction="up"
          delay={0.62}
          className="mt-8 flex w-full flex-col items-center justify-center gap-4 sm:mt-9 sm:w-auto sm:flex-row"
        >
          <Magnetic>
            <Button href="#projects">
              Explore Projects
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
            </Button>
          </Magnetic>
          <Magnetic strength={0.25}>
            <Button href={siteConfig.github} external variant="secondary">
              <GitHubIcon className="h-[18px] w-[18px]" />
              GitHub
            </Button>
          </Magnetic>
        </Reveal>
      </Container>

      <ScrollIndicator />
    </section>
  );
}

function ScrollIndicator() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-6 z-10 hidden flex-col items-center gap-2 text-muted-2 md:flex"
    >
      <span className="text-[0.7rem] font-medium uppercase tracking-[0.2em]">
        Scroll
      </span>
      <span className="flex h-9 w-5 items-start justify-center rounded-full border border-card-border-strong p-1">
        <span className="h-1.5 w-1 animate-bounce rounded-full bg-current" />
      </span>
    </div>
  );
}
