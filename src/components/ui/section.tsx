import { Container } from "@/components/container";
import { cn } from "@/lib/utils";

type SectionProps = {
  id?: string;
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  bg?: "base" | "subtle";
};

export function Section({
  id,
  children,
  className,
  containerClassName,
  bg = "base",
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "relative flex min-h-[100svh] items-center overflow-hidden scroll-mt-16",
        bg === "subtle" ? "bg-subtle" : "bg-background",
        className,
      )}
    >
      <Container className={cn("w-full py-20 sm:py-28", containerClassName)}>
        {children}
      </Container>
    </section>
  );
}
