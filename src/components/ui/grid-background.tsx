import { cn } from "@/lib/utils";

type GridBackgroundProps = {
  variant?: "dots" | "lines";
  className?: string;
  fade?: boolean;
};

export function GridBackground({
  variant = "dots",
  className,
  fade = true,
}: GridBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0",
        variant === "dots" ? "bg-dot-grid" : "bg-line-grid",
        fade &&
          "[mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_30%,transparent_75%)]",
        className,
      )}
    />
  );
}
