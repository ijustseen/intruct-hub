import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/section-heading";
import { Marquee } from "@/components/ui/marquee";
import { Reveal } from "@/components/motion/reveal";
import { technologies } from "@/lib/site";

export function Technologies() {
  return (
    <Section id="technologies" bg="subtle">
      <div className="flex flex-col items-center gap-14">
        <SectionHeading
          eyebrow="Stack"
          title="Built with modern technologies"
          align="center"
          className="items-center"
        />

        <div className="flex w-full flex-col gap-4">
          <Reveal className="-mx-6">
            <Marquee>
              {technologies.map((tech) => (
                <TechChip key={tech} label={tech} />
              ))}
            </Marquee>
          </Reveal>
          <Reveal delay={0.1} className="-mx-6">
            <Marquee reverse>
              {[...technologies].reverse().map((tech) => (
                <TechChip key={tech} label={tech} variant="ghost" />
              ))}
            </Marquee>
          </Reveal>
        </div>

        <Reveal delay={0.15}>
          <p className="max-w-md text-center text-sm text-muted-2">
            A focused, battle-tested stack — chosen for performance,
            reliability, and developer experience.
          </p>
        </Reveal>
      </div>
    </Section>
  );
}

function TechChip({
  label,
  variant = "solid",
}: {
  label: string;
  variant?: "solid" | "ghost";
}) {
  return (
    <span
      className={
        "mx-2 inline-flex h-14 select-none items-center whitespace-nowrap rounded-2xl border px-7 text-lg font-medium transition-colors " +
        (variant === "solid"
          ? "border-card-border bg-card text-foreground/85"
          : "border-transparent bg-transparent text-muted-2")
      }
    >
      {label}
    </span>
  );
}
