"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

type AuroraProps = {
  className?: string;
  variant?: "default" | "violet" | "duo";
};

export function Aurora({ className, variant = "default" }: AuroraProps) {
  const blobs =
    variant === "duo"
      ? [
          { c: "var(--accent)", size: 560, x: "-12%", y: "-8%", d: 0 },
          { c: "var(--accent-2)", size: 480, x: "70%", y: "10%", d: 2 },
        ]
      : variant === "violet"
        ? [
            { c: "var(--accent-2)", size: 620, x: "20%", y: "-10%", d: 0 },
            { c: "var(--accent)", size: 460, x: "65%", y: "30%", d: 1.5 },
          ]
        : [
            { c: "var(--accent)", size: 640, x: "50%", y: "-12%", d: 0 },
            { c: "var(--accent-2)", size: 420, x: "78%", y: "40%", d: 1.2 },
          ];

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className="bg-aurora-blob absolute rounded-full"
          style={{
            width: b.size,
            height: b.size,
            left: b.x,
            top: b.y,
            background: `radial-gradient(closest-side, color-mix(in oklab, ${b.c} 38%, transparent), transparent 75%)`,
          }}
          animate={{
            x: [0, 40, -30, 0],
            y: [0, -30, 25, 0],
            scale: [1, 1.12, 0.96, 1],
          }}
          transition={{
            duration: 18 + i * 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: b.d,
          }}
        />
      ))}
    </div>
  );
}
