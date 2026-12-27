import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  showWordmark?: boolean;
  size?: number;
  subtitle?: boolean;
};

export function LogoMark({
  size = 32,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      role="img"
      aria-label="Intruct"
      className={className}
    >
      <defs>
        <linearGradient id="intruct-mark" x1="2" y1="2" x2="38" y2="38">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="52%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
        <radialGradient
          id="intruct-sheen"
          cx="28%"
          cy="20%"
          r="85%"
          fx="28%"
          fy="20%"
        >
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="40" height="40" rx="13" fill="url(#intruct-mark)" />
      <rect width="40" height="40" rx="13" fill="url(#intruct-sheen)" />

      {/* Letter "I" — two halves. Each is a taller "house missing half its
          roof" (a 6-corner shape), roofs pointing inward so the peaks almost
          meet at the center. The remaining roof slopes sit on opposite
          corners so the silhouette hints at a Z without being one. */}
      <g fill="#ffffff">
        <path d="M8 8 H32 V14 L20 19 V14 H8 Z" />
        <path d="M8 32 H32 V26 H20 V21 L8 26 Z" />
      </g>
    </svg>
  );
}

export function Logo({
  className,
  showWordmark = true,
  size = 32,
  subtitle = false,
}: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-[1.15rem] font-semibold tracking-tight text-foreground">
            Intruct
          </span>
          {subtitle && (
            <span className="mt-1 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-muted-2">
              Project Community
            </span>
          )}
        </span>
      )}
    </span>
  );
}
