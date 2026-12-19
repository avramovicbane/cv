"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { Check, Sparkles } from "@/components/Icons";

// Which of the five workflow steps (labels in lib/content.ts) the AI does.
const STEPS = [{ ai: false }, { ai: true }, { ai: true }, { ai: false }, { ai: false }];

const STEP_MS = 650;

/**
 * An illustrative (not real-product) credit workflow card for the hero:
 * steps tick off one by one and "days to approval" drops from 60 to 20.
 */
export default function HeroWorkflowCard() {
  const { t } = useT();
  const { card } = t;
  const [done, setDone] = useState(0);
  const [days, setDays] = useState(60);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const play = useCallback(() => {
    clearTimers();
    setStarted(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setDone(STEPS.length);
      setDays(20);
      return;
    }
    setDone(0);
    setDays(60);
    STEPS.forEach((_, i) => {
      timers.current.push(
        window.setTimeout(() => setDone(i + 1), 500 + i * STEP_MS),
      );
    });
    // Count the days down while the steps complete.
    const start = 500;
    const total = STEPS.length * STEP_MS;
    const frames = 40;
    for (let f = 1; f <= frames; f++) {
      timers.current.push(
        window.setTimeout(
          () => setDays(Math.round(60 - (40 * f) / frames)),
          start + (total * f) / frames,
        ),
      );
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          play();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimers();
    };
  }, [play]);

  const finished = done === STEPS.length;

  return (
    <div ref={ref} className="relative">
      {/* Floating result chips */}
      <div
        className={`float-y absolute -bottom-5 -left-3 z-10 flex items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-pop px-3 py-1.5 text-xs font-semibold text-on-pop shadow-[2px_2px_0_var(--ink)] transition-all delay-150 duration-500 [animation-delay:-3s] sm:-left-8 ${
          finished ? "scale-100 opacity-100" : "scale-75 opacity-0"
        }`}
      >
        <Sparkles className="h-3.5 w-3.5" />
        {card.chip}
      </div>

      <div className="pop-card relative overflow-hidden rounded-2xl">
        <div className="flex items-center border-b border-line px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
        </div>

        <div className="px-5 pt-4 pb-3.5">
          <div className="flex items-end gap-4">
            <p className="font-display text-5xl leading-none font-semibold tracking-tight text-ink tabular-nums">
              {days}
            </p>
            <div className="pb-0.5">
              <p className="text-xs font-medium text-muted">{card.title}</p>
              <p className="text-sm text-ink-2">{card.metric}</p>
              <p className="text-xs text-muted">{card.was}</p>
            </div>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-200"
              style={{ width: `${(days / 60) * 100}%` }}
            />
          </div>

          <ol className="mt-3.5">
            {STEPS.map((step, i) => {
              const state =
                i < done ? "done" : i === done && started && !finished ? "active" : "todo";
              return (
                <li
                  key={i}
                  className={`relative flex items-center gap-3 rounded-lg px-2 py-1.5 text-[13px] transition-colors duration-300 ${
                    state === "active" ? "bg-accent-soft text-ink" : state === "done" ? "text-ink" : "text-muted"
                  }`}
                >
                  {i < STEPS.length - 1 && (
                    <span
                      aria-hidden
                      className={`absolute top-[calc(50%+10px)] left-[18px] h-[calc(100%-20px)] w-px transition-colors duration-300 ${
                        i < done ? "bg-good" : "bg-line"
                      }`}
                    />
                  )}
                  <span
                    className={`relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                      state === "done"
                        ? "border-good bg-good text-surface"
                        : state === "active"
                          ? "border-accent bg-surface text-accent"
                          : "border-line bg-surface"
                    }`}
                  >
                    {state === "done" && <Check className="animate-pop-in h-3 w-3" />}
                    {state === "active" && (
                      <span className="pulse-dot relative h-1.5 w-1.5 rounded-full bg-accent" />
                    )}
                  </span>
                  <span className="flex-1">{card.steps[i]}</span>
                  {step.ai && (
                    <span className="rounded-md bg-pop px-1.5 py-0.5 font-mono text-[10px] font-bold text-on-pop">
                      AI
                    </span>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="mt-2.5 flex items-center justify-between px-2">
            <button
              type="button"
              onClick={play}
              className={`text-xs font-medium text-accent-ink transition-opacity hover:underline ${
                finished ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {card.replay}
            </button>
            <span className="font-mono text-[10px] tracking-wider text-muted uppercase">
              {card.illustration}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
