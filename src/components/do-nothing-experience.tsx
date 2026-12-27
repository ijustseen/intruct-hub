"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DailyPositiveNews, PositiveNewsItem } from "@/lib/positive-news";
import { RainbowWorld } from "@/components/rainbow-world";
import { NewsCarousel } from "@/components/news-carousel";

type Phase = "idle" | "dropping" | "zooming" | "world";

const REQUIRED_CLICKS = 4;
const MAX_GAP_MS = 480;
const MAX_WINDOW_MS = 1400;

function getLocalDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function DoNothingExperience() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [news, setNews] = useState<PositiveNewsItem[]>([]);
  const [newsDate, setNewsDate] = useState<string>("");
  const [loadingNews, setLoadingNews] = useState<boolean>(true);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const clickTimesRef = useRef<number[]>([]);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  // Prefetch today's 8 positive world news stories quietly in the background
  useEffect(() => {
    let cancelled = false;
    const localDate = getLocalDateKey();

    fetch(`/api/positive-news?date=${encodeURIComponent(localDate)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Fetch failed"))))
      .then((data: DailyPositiveNews) => {
        if (cancelled) return;
        setNews(data.items ?? []);
        setNewsDate(data.date ?? localDate);
        setLoadingNews(false);
      })
      .catch(() => {
        if (cancelled) return;
        setNewsDate(localDate);
        setLoadingNews(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const triggerDropReveal = useCallback(() => {
    clearTimers();
    setPhase("dropping");

    const zoomTimer = window.setTimeout(() => {
      setPhase("zooming");
    }, 780);

    const worldTimer = window.setTimeout(() => {
      setPhase("world");
    }, 1480);

    timersRef.current.push(zoomTimer, worldTimer);
  }, [clearTimers]);

  const handleBrickClick = useCallback(() => {
    if (phase !== "idle") return;

    const now = performance.now();
    const prev = clickTimesRef.current;
    const last = prev[prev.length - 1];

    if (last !== undefined && now - last > MAX_GAP_MS) {
      clickTimesRef.current = [now];
      return;
    }

    const recent = [...prev, now].filter((t) => now - t <= MAX_WINDOW_MS);
    clickTimesRef.current = recent;

    if (recent.length >= REQUIRED_CLICKS) {
      clickTimesRef.current = [];
      triggerDropReveal();
    }
  }, [phase, triggerDropReveal]);

  const handleReturnToNothing = useCallback(() => {
    clearTimers();
    clickTimesRef.current = [];
    setActiveIndex(0);
    setPhase("idle");
  }, [clearTimers]);

  const showWorld = phase !== "idle";

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#07070a]">
      {/* Layer 0: Rainbow 3D World behind the dark wall */}
      {showWorld && (
        <RainbowWorld
          progress={activeIndex}
          stationCount={Math.max(news.length, 8)}
          active={showWorld}
        />
      )}

      {/* Layer 1: 3D Brick + Dark Wall with Brick-Shaped Cutout */}
      {phase !== "world" && (
        <div
          className={`fixed inset-0 z-10 flex items-center justify-center transition-all duration-700 ease-in ${
            phase === "zooming"
              ? "pointer-events-none scale-[14] opacity-0"
              : "scale-100 opacity-100"
          }`}
          style={{ transformOrigin: "50% 50%" }}
        >
          {/* 3D Brick seated in the wall socket — falls backward into -Z on 4 rapid clicks */}
          <div className="brick-scene">
            <button
              type="button"
              onClick={handleBrickClick}
              aria-label="do nothing"
              disabled={phase !== "idle"}
              className={`brick-3d ${
                phase === "dropping" || phase === "zooming"
                  ? "brick-3d--falling"
                  : ""
              }`}
            >
              <span className="brick-face brick-face--front">do nothing</span>
              <span className="brick-face brick-face--back" aria-hidden="true" />
              <span className="brick-face brick-face--top" aria-hidden="true" />
              <span className="brick-face brick-face--bottom" aria-hidden="true" />
              <span className="brick-face brick-face--left" aria-hidden="true" />
              <span className="brick-face brick-face--right" aria-hidden="true" />
            </button>
          </div>

          {/* Dark wall surrounding the exact 220x72 brick aperture */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-10 grid grid-cols-[1fr_220px_1fr] grid-rows-[1fr_72px_1fr]"
          >
            {/* Top wall */}
            <div className="col-span-3 bg-[#07070a]" />
            {/* Left wall */}
            <div className="bg-[#07070a]" />
            {/* Center brick-shaped cutout (transparent so rainbow world shines through!) */}
            <div
              className={`relative rounded-[10px] transition-shadow duration-500 ${
                phase === "idle"
                  ? "shadow-[0_0_0_2px_#07070a]"
                  : "shadow-[0_0_0_2px_#07070a,inset_0_0_26px_rgba(0,0,0,0.9),0_0_48px_rgba(255,140,240,0.35)]"
              }`}
            />
            {/* Right wall */}
            <div className="bg-[#07070a]" />
            {/* Bottom wall */}
            <div className="col-span-3 bg-[#07070a]" />
          </div>
        </div>
      )}

      {/* Layer 2: Browsable 8 Daily Positive News Stories */}
      {phase === "world" && (
        <div className="animate-world-fade-in fixed inset-0 z-20">
          <NewsCarousel
            items={news}
            date={newsDate}
            activeIndex={activeIndex}
            onIndexChange={setActiveIndex}
            onClose={handleReturnToNothing}
            loading={loadingNews}
          />
        </div>
      )}
    </main>
  );
}
