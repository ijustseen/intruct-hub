"use client";

import { useCallback, useEffect, useRef } from "react";
import type { PositiveNewsItem } from "@/lib/positive-news";

interface NewsCarouselProps {
  items: PositiveNewsItem[];
  date: string;
  activeIndex: number;
  onIndexChange: (nextIndex: number) => void;
  onClose: () => void;
  loading: boolean;
}

function formatDisplayDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function NewsCarousel({
  items,
  date,
  activeIndex,
  onIndexChange,
  onClose,
  loading,
}: NewsCarouselProps) {
  const wheelLockRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const count = items.length || 8;

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(count - 1, next));
      onIndexChange(clamped);
    },
    [count, onIndexChange],
  );

  const goPrev = useCallback(() => {
    goTo(activeIndex - 1);
  }, [activeIndex, goTo]);

  const goNext = useCallback(() => {
    goTo(activeIndex + 1);
  }, [activeIndex, goTo]);

  // Keep keyboard focus off inactive cards when activeIndex changes
  useEffect(() => {
    const active = document.activeElement;
    if (
      active instanceof HTMLElement &&
      active.closest('article[aria-hidden="true"]')
    ) {
      active.blur();
    }
  }, [activeIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        goPrev();
      } else if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, onClose]);

  // Wheel / trackpad scrolling through the 3D rainbow world
  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      const rawDelta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX)
          ? event.deltaY
          : event.deltaX;
      const modeScale =
        event.deltaMode === 1
          ? 20
          : event.deltaMode === 2
            ? window.innerHeight
            : 1;
      const delta = rawDelta * modeScale;

      if (Math.abs(delta) < 18) return;

      const now = Date.now();
      if (now - wheelLockRef.current < 340) return;
      wheelLockRef.current = now;

      if (delta > 0) {
        goNext();
      } else {
        goPrev();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [goNext, goPrev]);

  const handleTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) < 36 && Math.abs(dy) < 36) return;

    const primary = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
    if (primary < 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  return (
    <div
      className="flex h-full w-full flex-col justify-between overflow-hidden px-4 py-4 sm:px-8 sm:py-8 select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
        <div className="rounded-full border border-white/35 bg-white/20 px-4 py-1.5 text-xs font-medium tracking-wide text-slate-900 shadow-lg backdrop-blur-xl">
          <span>{date ? formatDisplayDate(date) : "Today"}</span>
          <span className="mx-2 opacity-50">·</span>
          <span>8 daily positive stories</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full border border-white/35 bg-slate-950/35 px-4 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-xl transition hover:bg-slate-950/55 active:scale-95"
        >
          return to nothing
        </button>
      </header>

      {/* Center 3D Card Stage */}
      <div className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center">
        {/* Previous button */}
        <button
          type="button"
          onClick={goPrev}
          disabled={activeIndex === 0}
          aria-label="Previous positive story"
          className="z-30 hidden h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-white/25 text-slate-900 shadow-xl backdrop-blur-xl transition hover:scale-105 hover:bg-white/45 disabled:pointer-events-none disabled:opacity-25 sm:flex"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {/* 3D Perspective Cards */}
        <div
          className="relative mx-2 flex min-h-0 h-full max-h-[380px] w-full max-w-2xl items-center justify-center sm:mx-6 sm:max-h-[360px]"
          style={{ perspective: "1200px" }}
        >
          {loading && items.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-white/45 bg-white/30 px-10 py-12 text-slate-900 shadow-2xl backdrop-blur-2xl">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-900/20 border-t-slate-900" />
              <p className="text-sm font-medium">
                Gathering today&apos;s 8 positive stories…
              </p>
            </div>
          ) : (
            items.map((item, idx) => {
              const offset = idx - activeIndex;
              const isVisible = Math.abs(offset) <= 2;
              if (!isVisible) return null;

              const isCurrent = offset === 0;
              const translateX = offset * 104;
              const translateZ = -Math.abs(offset) * 190;
              const rotateY = -offset * 22;
              const scale = isCurrent ? 1 : Math.max(0.76, 1 - Math.abs(offset) * 0.14);
              const opacity = isCurrent ? 1 : Math.max(0, 0.52 - Math.abs(offset) * 0.22);

              return (
                <article
                  key={item.id}
                  aria-hidden={!isCurrent}
                  onClick={() => {
                    if (!isCurrent) goTo(idx);
                  }}
                  style={{
                    transform: `translate3d(${translateX}%, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex: 20 - Math.abs(offset),
                    borderColor: `hsla(${item.accentHue}, 90%, 72%, 0.65)`,
                    boxShadow: isCurrent
                      ? `0 25px 70px -15px hsla(${item.accentHue}, 85%, 45%, 0.35), 0 0 0 1px rgba(255,255,255,0.5) inset`
                      : "0 14px 36px -12px rgba(15, 23, 42, 0.2)",
                  }}
                  className={`absolute inset-x-0 flex flex-col justify-between rounded-3xl border bg-white/78 p-6 text-slate-950 backdrop-blur-2xl transition-all duration-500 ease-out sm:p-8 ${
                    isCurrent ? "cursor-default" : "cursor-pointer"
                  }`}
                >
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold text-white shadow-sm"
                          style={{
                            background: `linear-gradient(135deg, hsl(${item.accentHue}, 88%, 54%), hsl(${(item.accentHue + 42) % 360}, 88%, 52%))`,
                          }}
                        >
                          {String(idx + 1).padStart(2, "0")} /{" "}
                          {String(items.length).padStart(2, "0")}
                        </span>
                        <span className="rounded-full bg-slate-900/8 px-3 py-1 text-xs font-medium text-slate-700">
                          {item.category}
                        </span>
                      </div>

                      <span className="text-xs font-medium text-slate-500">
                        {item.source}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold leading-snug tracking-tight text-slate-950 sm:text-2xl">
                      {item.title}
                    </h2>

                    <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-900/10 pt-4">
                    <span className="text-xs font-medium text-slate-500">
                      {item.publishedAt}
                    </span>

                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isCurrent ? 0 : -1}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:scale-[1.03] hover:bg-slate-800 active:scale-95"
                      >
                        <span>Read story</span>
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M7 17L17 7" />
                          <path d="M7 7h10v10" />
                        </svg>
                      </a>
                    ) : (
                      <span className="text-xs font-medium text-slate-400">
                        Curated highlight
                      </span>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Next button */}
        <button
          type="button"
          onClick={goNext}
          disabled={activeIndex >= count - 1}
          aria-label="Next positive story"
          className="z-30 hidden h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-white/25 text-slate-900 shadow-xl backdrop-blur-xl transition hover:scale-105 hover:bg-white/45 disabled:pointer-events-none disabled:opacity-25 sm:flex"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      {/* Bottom Progress Dots & Scroll Hint */}
      <footer className="mx-auto flex w-full max-w-5xl flex-col items-center gap-3">
        <div className="flex items-center gap-2 rounded-full border border-white/40 bg-white/25 px-3 py-2 shadow-lg backdrop-blur-xl">
          {Array.from({ length: count }).map((_, idx) => {
            const hue = items[idx]?.accentHue ?? idx * 45;
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Go to story ${idx + 1}`}
                className="cursor-pointer rounded-full transition-all duration-300"
                style={{
                  width: isCurrent ? "28px" : "9px",
                  height: "9px",
                  background: isCurrent
                    ? `linear-gradient(90deg, hsl(${hue}, 90%, 52%), hsl(${(hue + 40) % 360}, 90%, 52%))`
                    : "rgba(15, 23, 42, 0.28)",
                }}
              />
            );
          })}
        </div>

        <p className="text-[11px] font-medium tracking-wide text-slate-900/75">
          Scroll, swipe, or use arrow keys to explore today&apos;s rainbow world
        </p>
      </footer>
    </div>
  );
}
