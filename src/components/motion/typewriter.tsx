"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type TypewriterProps = {
  text: string;
  className?: string;
  delay?: number;
  speed?: number;
};

export function Typewriter({
  text,
  className,
  delay = 900,
  speed = 80,
}: TypewriterProps) {
  const [output, setOutput] = useState("");
  const [started, setStarted] = useState(false);
  const [inView, setInView] = useState(false);

  const containerRef = useRef<HTMLSpanElement>(null);
  const indexRef = useRef(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReduced) {
      const t = setTimeout(() => {
        setOutput(text);
        setStarted(true);
      }, 0);
      return () => clearTimeout(t);
    }

    let interval: ReturnType<typeof setInterval>;
    const start = setTimeout(() => {
      setStarted(true);
      interval = setInterval(() => {
        indexRef.current += 1;
        setOutput(text.slice(0, indexRef.current));
        if (indexRef.current >= text.length) {
          clearInterval(interval);
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, [inView, text, delay, speed]);

  return (
    <span
      ref={containerRef}
      className={cn("inline-block", className)}
      aria-label={text}
    >
      <span aria-hidden="true">{output}</span>
      <span
        aria-hidden="true"
        className={cn(
          "ml-[1px] inline-block h-[0.92em] w-[3px] translate-y-[0.14em] rounded-full bg-accent",
          started ? "animate-blink" : "opacity-0",
        )}
      />
    </span>
  );
}
