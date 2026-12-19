"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { Sparkles } from "@/components/Icons";

type Mode = "before" | "after";

function Toggle({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const { t } = useT();
  const { labels } = t.work;
  return (
    <div role="radiogroup" aria-label={labels.compare} className="inline-flex rounded-full border border-line bg-surface-2 p-1 text-xs font-medium">
      {(["before", "after"] as const).map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          onClick={() => onChange(m)}
          className={`rounded-full px-3.5 py-1.5 transition-all duration-300 ${
            mode === m ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink"
          }`}
        >
          {labels[m]}
        </button>
      ))}
    </div>
  );
}

/** Flips to "after" once the element scrolls into view (after a beat). */
function useAutoAfter(setMode: (m: Mode) => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          timer = window.setTimeout(() => setMode("after"), 900);
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [setMode]);
  return ref;
}

function Story({ problem, approach }: { problem: string; approach: string }) {
  const { t } = useT();
  const { labels } = t.work;
  return (
    <dl className="space-y-5">
      {[
        { k: labels.problem, v: problem },
        { k: labels.did, v: approach },
      ].map((r) => (
        <div key={r.k}>
          <dt className="font-mono text-xs tracking-wider text-muted uppercase">{r.k}</dt>
          <dd className="mt-1.5 text-lg leading-relaxed text-ink-2">{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}

function LendingPanel() {
  const { t } = useT();
  const cs = t.work.lending;
  const [mode, setMode] = useState<Mode>("before");
  const ref = useAutoAfter(setMode);
  const after = mode === "after";

  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
      <Story problem={cs.problem} approach={cs.approach} />

      <div ref={ref} className="rounded-2xl border border-line bg-bg p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted">{cs.metric}</p>
            <p className="mt-1 flex items-baseline gap-3">
              <span className="font-display text-6xl font-semibold tracking-tight text-ink tabular-nums">{after ? cs.after : cs.before}</span>
              <span
                className={`rounded-full bg-good-soft px-2.5 py-0.5 text-sm font-medium text-good transition-opacity duration-500 ${
                  after ? "opacity-100" : "opacity-0"
                }`}
              >
                −67%
              </span>
            </p>
          </div>
          <Toggle mode={mode} onChange={setMode} />
        </div>

        <div
          className="mt-6 grid grid-cols-10 gap-1.5"
          role="img"
          aria-label={`${cs.metric}: ${cs.before} → ${cs.after}. ${cs.legend}.`}
        >
          {Array.from({ length: cs.before }, (_, i) => {
            const on = !after || i < cs.after;
            return (
              <span
                key={i}
                className={`aspect-square rounded-[4px] transition-all duration-500 ${
                  on
                    ? after
                      ? "bg-accent"
                      : "bg-muted/35"
                    : "scale-75 border border-dashed border-muted/40 bg-transparent"
                }`}
                style={{ transitionDelay: `${after ? (cs.before - i) * 12 : i * 8}ms` }}
              />
            );
          })}
        </div>
        <p className="mt-4 text-xs text-muted">{cs.legend}</p>
      </div>
    </div>
  );
}

function AnalysisPanel() {
  const { t } = useT();
  const cs = t.work.analysis;
  const [mode, setMode] = useState<Mode>("before");
  const ref = useAutoAfter(setMode);
  const after = mode === "after";

  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
      <Story problem={cs.problem} approach={cs.approach} />

      <div ref={ref} className="rounded-2xl border border-line bg-bg p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted">{cs.title}</p>
          <Toggle mode={mode} onChange={setMode} />
        </div>

        <ol className="relative mt-6 space-y-3">
          <span aria-hidden className="absolute top-4 bottom-4 left-[15px] w-px bg-line" />
          {cs.steps.map((s, i) => {
            const isAi = i === 1 || i === 2;
            const lit = after && isAi;
            const label = !after && isAi ? cs.manualSteps[i - 1] : s.label;
            return (
              <li key={s.label} className="relative flex items-center gap-4">
                <span
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-500 ${
                    lit ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-muted"
                  }`}
                  style={{ transitionDelay: `${i * 120}ms` }}
                >
                  {lit ? <Sparkles className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <div
                  className={`flex-1 rounded-xl border px-4 py-2.5 transition-all duration-500 ${
                    lit ? "border-accent/40 bg-accent-soft" : "border-line"
                  }`}
                  style={{ transitionDelay: `${i * 120}ms` }}
                >
                  <p className="text-sm font-medium text-ink">{label}</p>
                  <p className="text-xs text-muted">{isAi && !after ? cs.manual : s.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-6">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-muted">{cs.time}</span>
            <span className="font-semibold text-ink">{after ? "~50%" : "100%"}</span>
          </div>
          <div
            className="mt-2 h-2.5 rounded-full bg-accent-soft"
            role="img"
            aria-label={`${cs.time}: ${after ? "~50%" : "100%"}`}
          >
            <div
              className={`h-2.5 rounded-full transition-all duration-1000 ease-out ${after ? "bg-accent" : "bg-muted/40"}`}
              style={{ width: after ? "50%" : "100%" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function OnboardingPanel() {
  const { t } = useT();
  const cs = t.work.onboarding;

  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
      <Story problem={cs.problem} approach={cs.approach} />

      <div className="rounded-2xl border border-line bg-bg p-5 sm:p-6">
        <p className="text-sm text-muted">{cs.title}</p>

        <ol className="relative mt-5 space-y-2.5">
          <span aria-hidden className="absolute top-4 bottom-4 left-[15px] w-px bg-line" />
          {cs.phases.map((p, i) => {
            const last = i === cs.phases.length - 1;
            return (
              <li key={p.label} className="relative flex items-start gap-4">
                <span
                  className={`relative z-10 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                    last ? "border-good bg-good text-surface" : "border-line bg-surface text-muted"
                  }`}
                >
                  {i + 1}
                </span>
                <div className="flex-1 rounded-xl border border-line px-4 py-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="text-sm font-medium text-ink">{p.label}</p>
                    {p.hard && (
                      <span className="rounded-full border border-accent/40 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-accent-ink uppercase">
                        {cs.hard}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted">{p.detail}</p>
                  {p.fix && (
                    <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-pop px-2 py-0.5 text-xs font-semibold text-on-pop">
                      <Sparkles className="h-3 w-3" />
                      {p.fix}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-5">
          {cs.stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display text-2xl font-semibold tracking-tight text-ink tabular-nums sm:text-3xl">{s.value}</dd>
              <dd className="mt-0.5 text-xs leading-snug text-muted">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export default function CaseStudies() {
  const { t } = useT();
  const tabs = [
    { key: "lending", label: t.work.lending.tab },
    { key: "analysis", label: t.work.analysis.tab },
    { key: "onboarding", label: t.work.onboarding.tab },
  ] as const;
  const [tab, setTab] = useState<(typeof tabs)[number]["key"]>("lending");

  return (
    <div className="pop-card rounded-3xl p-5 sm:p-8 lg:p-10">
      <div role="tablist" aria-label={t.work.labels.tabs} className="mb-8 flex flex-wrap gap-2">
        {tabs.map((t, i) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={tab === t.key}
            aria-controls={`panel-${t.key}`}
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 ${
              tab === t.key
                ? "border-ink bg-ink text-bg"
                : "border-line bg-surface text-ink-2 hover:border-accent/50 hover:text-ink"
            }`}
          >
            <span className="font-mono text-xs opacity-60">0{i + 1}</span>
            {t.label}
          </button>
        ))}
      </div>

      <div key={tab} id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="animate-slide-up">
        {tab === "lending" ? <LendingPanel /> : tab === "analysis" ? <AnalysisPanel /> : <OnboardingPanel />}
      </div>
    </div>
  );
}
