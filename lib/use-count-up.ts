"use client";
// The one count-up of this app, the same hook as valueaddvc.com (src/lib/use-count-up.ts). Google's picture of a page
// caught counters in mid-count, and below zero. So the real number is the state at rest: it stands in the server HTML
// and in the first render, and a count runs only for a person. It starts after a scroll, pointer, touch or key, when
// the number then comes into view (one already on screen is never pulled back to 0), and it ends on the exact value.
import { useEffect, useRef, useState } from "react";

const SIGNS = ["scroll", "wheel", "pointermove", "pointerdown", "touchstart", "keydown"] as const;
const LISTEN = { capture: true, passive: true } as const;
let person = false;
const waiting = new Set<() => void>();
function greet() {
  person = true;
  SIGNS.forEach((s) => window.removeEventListener(s, greet, LISTEN));
  waiting.forEach((cb) => cb());
  waiting.clear();
}
/** Runs cb once a person has touched the page; at once if one already has. */
function afterPerson(cb: () => void): () => void {
  if (person) { cb(); return () => {}; }
  SIGNS.forEach((s) => window.addEventListener(s, greet, LISTEN));
  waiting.add(cb);
  return () => { waiting.delete(cb); };
}

const still = () => document.hidden || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches || window.matchMedia("print").matches;

/** Share of the way done at a frame: 0..1, eased. The clock starts at the first frame, so it can never run backwards. */
export const easedShare = (now: number, start: number, duration: number) => (duration > 0 ? 1 - Math.pow(1 - Math.max(0, Math.min(1, (now - start) / duration)), 3) : 1);

/** Calls draw with the eased share on every frame, then done. Printing ends it at once. */
function run(duration: number, draw: (share: number) => void, done: () => void): () => void {
  let frame = 0, start = -1;
  const stop = () => { cancelAnimationFrame(frame); window.removeEventListener("beforeprint", finish); };
  const finish = () => { stop(); done(); };
  const step = (now: number) => {
    if (start < 0) start = now;
    const share = easedShare(now, start, duration);
    if (share >= 1) return finish();
    draw(share);
    frame = requestAnimationFrame(step);
  };
  window.addEventListener("beforeprint", finish);
  frame = requestAnimationFrame(step);
  return stop;
}

/** Put `ref` on the element and print `value`; `counting` is true only while it moves. */
export function useCountUp<E extends Element>(target: number, { duration = 1500, enabled = true }: { duration?: number; enabled?: boolean } = {}) {
  const ref = useRef<E>(null);
  const [share, setShare] = useState<number | null>(null); // null: at rest, on the exact number
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || typeof IntersectionObserver === "undefined") return;
    let io: IntersectionObserver | undefined, stop: (() => void) | undefined;
    const forget = afterPerson(() => {
      let first = true;
      io = new IntersectionObserver((entries) => {
        const inView = entries.some((e) => e.isIntersecting);
        if (inView) {
          io?.disconnect();
          if (!first && !still()) stop = run(duration, setShare, () => setShare(null));
        }
        first = false;
      });
      io.observe(el);
    });
    return () => { forget(); io?.disconnect(); stop?.(); setShare(null); };
  }, [duration, enabled]);
  return { ref, value: share === null ? target : target * share, counting: share !== null };
}
