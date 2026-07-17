import { cn } from "@/lib/utils";

export function Marquee({
  children,
  className,
  reverse = false,
}: {
  children: React.ReactNode;
  className?: string;
  reverse?: boolean;
}) {
  return (
    <div className={cn("marquee-mask overflow-hidden", className)}>
      <div
        className="flex w-max animate-marquee [will-change:transform]"
        style={reverse ? { animationDirection: "reverse" } : undefined}
      >
        <div className="flex shrink-0 items-center gap-4 pr-4">{children}</div>
        <div
          className="flex shrink-0 items-center gap-4 pr-4"
          aria-hidden="true"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
