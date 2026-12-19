"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Fades content in. `immediate` is for content at the top of a page: it uses
 * a plain CSS animation, so it shows even before (or without) JavaScript.
 * Everything else waits until it scrolls into view.
 */
export default function Reveal({
  children,
  delay = 0,
  className = "",
  immediate = false,
  soft = false,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
  /** With `immediate`: start faintly visible, for the page's largest content. */
  soft?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || immediate) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  if (immediate) {
    return (
      <div className={`${soft ? "animate-rise-soft" : "animate-rise"} ${className}`} style={{ animationDelay: `${delay}ms` }}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}
