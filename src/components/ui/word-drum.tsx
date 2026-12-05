"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { projectIndexAtScroll } from "./drum-scroll";

export type DrumItem = {
  src: string;
  alt: string;
  title: string;
  caption?: string;
  href?: string;
};

type Props = {
  items: DrumItem[];
  /** How far apart the titles sit round the drum, in degrees. */
  spacing?: number;
  className?: string;
  /** Release page wheel scrolling when spinning past the first/last title. */
  releaseAtEdges?: boolean;
  /** Optional native-scroll runway for the desktop showcase. */
  scrollTrackRef?: RefObject<HTMLDivElement | null>;
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const mod = (v: number, m: number) => ((v % m) + m) % m;

/**
 * One screen where a drum of titles turns with controls or a drag. The titles sit round a cylinder lying on its
 * side: the one at the front is sharp and bright between two hairlines, the rest tip away, dim and blur. Behind
 * it the photos follow the drum: the current one shrinks into the middle of the screen, uncovering the next one
 * underneath, so a long scroll is a quick run of pictures falling away. Turn it with the wheel, a drag or a
 * swipe, and it settles on the nearest title when you stop; the arrow keys and buttons step one title.
 */
export function WordDrum({
  items,
  spacing = 20,
  className = "",
  releaseAtEdges = false,
  scrollTrackRef,
}: Props) {
  const host = useRef<HTMLElement>(null);
  const drum = useRef<HTMLDivElement>(null);
  const layerEls = useRef<(HTMLImageElement | null)[]>([]);
  // The items, read by the effect without restarting it whenever a new list arrives.
  const list = useRef(items);
  const settings = useRef({ spacing, releaseAtEdges });
  useEffect(() => {
    list.current = items;
    settings.current = { spacing, releaseAtEdges };
  }, [items, spacing, releaseAtEdges]);
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  // The buttons and the titles drive the same drum as the wheel and the hand.
  const nav = useRef<{ step: (d: number) => void; to: (i: number) => void }>({
    step: () => {},
    to: () => {},
  });
  const n = items.length;

  useEffect(() => {
    const el = host.current!;
    const box = drum.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The drum's position, in titles, counting turns without wrapping, and where it's heading. Every input moves
    // the target; the position follows it quickly, and when the input stops the target settles on a title.
    let pos = 0;
    let target = 0;
    let shown = 0;
    let moving = 0;
    let raf = 0;
    let fs = 16;
    let then = performance.now();
    let onScreen = false;
    let running = false;
    let held = false;
    const wake = () => {
      if (running || !onScreen) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const measure = () => {
      fs = parseFloat(getComputedStyle(box).fontSize) || 16;
      draw();
    };
    // Settle a drag on the nearest title in its direction of travel.
    const settle = () => {
      const base = Math.floor(target);
      const f = target - base;
      target =
        moving > 0
          ? f > 0.12
            ? base + 1
            : base
          : moving < 0
            ? f < 0.88
              ? base
              : base + 1
            : Math.round(target);
      if (settings.current.releaseAtEdges && n > 0) {
        target = clamp(target, 0, n - 1);
      }
      wake();
    };
    const pinnedTrack = () => {
      const track = scrollTrackRef?.current;
      if (!track || reduced || !matchMedia("(min-width: 768px)").matches) return null;
      const rect = track.getBoundingClientRect();
      return rect.top <= 1 && rect.bottom >= window.innerHeight - 1 ? track : null;
    };
    const scrollToItem = (index: number) => {
      const track = pinnedTrack();
      if (!track || n < 2) return false;
      const start = window.scrollY + track.getBoundingClientRect().top;
      const travel = Math.max(0, track.offsetHeight - el.offsetHeight);
      window.scrollTo({ top: start + travel * clamp(index, 0, n - 1) / (n - 1), behavior: "smooth" });
      return true;
    };
    const onScroll = () => {
      const track = pinnedTrack();
      if (!track || held || n < 2) return;
      const travel = Math.max(1, track.offsetHeight - el.offsetHeight);
      const next = projectIndexAtScroll(-track.getBoundingClientRect().top, travel, n);
      if (target !== next) { moving = Math.sign(next - target); target = next; wake(); }
    };
    nav.current = {
      step: (d) => {
        if (scrollToItem(Math.round(target) + d)) return;
        moving = d;
        target = Math.round(target) + d;
        if (settings.current.releaseAtEdges && n > 0) {
          target = clamp(target, 0, n - 1);
        }
        wake();
      },
      // The short way round to an item.
      to: (i) => {
        if (scrollToItem(i)) return;
        if (settings.current.releaseAtEdges) {
          const cur = Math.round(target);
          moving = Math.sign(i - cur);
          target = i;
          wake();
          return;
        }
        let d = mod(i - mod(Math.round(target), n), n);
        if (d > n / 2) d -= n;
        moving = Math.sign(d);
        target = Math.round(target) + d;
        wake();
      },
    };

    // The photos are drawn on a pool of layers, not one element per photo, so any number of them can be
    // moving at once. Going on, everything covering the screen shrinks away into the middle over a fixed time
    // while the new photo settles in underneath; scroll fast and several are shrinking at once, the smaller,
    // older ones on top, like looking down a tunnel. Going back, the photo grows out of the middle on top, and
    // the full-screen photo underneath stays until every photo growing over it has arrived, so the background
    // never shows.
    const D = 800;
    const SHRINK = "cubic-bezier(0.5, 0, 0.3, 1)";
    const SHADOW = "0 24px 50px -24px rgba(0,0,0,0.6)";
    // How many photos may be moving at once. Past that, the oldest shrinking one (by then tiny) is dropped, and
    // the oldest growing one (by then nearly full) is finished, so a frantic scroll never piles up layers.
    const MAX_LEAVE = 6;
    const MAX_GROW = 4;
    type Layer = {
      img: HTMLImageElement;
      role: "free" | "base" | "leave" | "grow" | "full";
      item: number;
      anim: Animation | null;
      t: number;
    };
    const layers: Layer[] = layerEls.current
      .filter(Boolean)
      .map((img) => ({ img: img!, role: "free", item: -1, anim: null, t: 0 }));
    let seq = 0;
    let crossed = 0;
    if (layers[0]) Object.assign(layers[0], { role: "base", item: 0, t: 0 });
    // Images load as slides are selected rather than fetching the whole gallery
    // on page load. The active and next slide are prefetched when visible.
    let warmed = -1;
    const warmNeighbours = (index: number) => {
      if (index === warmed || !onScreen || !n) return;
      warmed = index;
      const next = list.current[mod(index + 1, n)];
      if (next) { const im = new Image(); im.src = next.src; im.decode().catch(() => {}); }
    };
    const release = (L: Layer) => {
      L.anim?.cancel();
      L.anim = null;
      L.role = "free";
      L.img.style.visibility = "hidden";
      L.img.style.boxShadow = "";
      L.img.style.transform = "";
    };
    const take = (item: number) => {
      // A free layer, or else the oldest one shrinking away (by then the smallest).
      let L = layers.find((l) => l.role === "free");
      if (!L)
        L =
          layers
            .filter((l) => l.role === "leave")
            .sort((x, y) => x.t - y.t)[0] ?? layers[0];
      L.anim?.cancel();
      L.anim = null;
      L.item = item;
      const src = list.current[item].src;
      if (L.img.dataset.src !== src) {
        L.img.src = src;
        L.img.dataset.src = src;
      }
      L.img.style.visibility = "";
      L.img.style.transform = "";
      L.t = ++seq;
      return L;
    };
    const scaleOf = (L: Layer) => {
      const m = getComputedStyle(L.img).transform;
      return m && m !== "none" ? new DOMMatrixReadOnly(m).a : 1;
    };
    // Shrinks a layer away from whatever size it is now. Each new leaver goes under the ones already leaving.
    const shrink = (L: Layer) => {
      const from = scaleOf(L);
      L.anim?.cancel();
      L.role = "leave";
      L.t = ++seq;
      L.img.style.zIndex = String(600 - (seq % 500));
      L.img.style.boxShadow = SHADOW;
      const a = L.img.animate(
        { transform: [`scale(${from.toFixed(4)})`, "scale(0)"] },
        { duration: D * Math.max(0.35, from), easing: SHRINK, fill: "both" },
      );
      L.anim = a;
      a.onfinish = () => {
        if (L.anim === a) release(L);
      };
      const leaving = layers
        .filter((l) => l.role === "leave")
        .sort((x, y) => x.t - y.t);
      for (let k = 0; k < leaving.length - MAX_LEAVE; k++) release(leaving[k]);
    };
    // Once nothing is growing any more, the newest photo that has arrived is the one on screen; the rest go.
    const settleBase = () => {
      if (layers.some((l) => l.role === "grow")) return;
      const done = layers
        .filter((l) => l.role === "full" || l.role === "base")
        .sort((x, y) => y.t - x.t);
      const top = done[0];
      if (!top) return;
      done.slice(1).forEach(release);
      top.role = "base";
      top.img.style.zIndex = "1";
      top.img.style.boxShadow = "";
    };
    const photo = (toAt: number, d: number) => {
      const to = mod(toAt, n);
      if (reduced) {
        layers.filter((l) => l.role !== "free").forEach(release);
        const B = take(to);
        B.role = "base";
        B.img.style.zIndex = "1";
        return;
      }
      if (d > 0) {
        // Everything covering the screen shrinks away, the newest growing (smallest) first so it stays on top,
        // the full-screen photo last; the new photo settles in underneath from a slight zoom.
        layers
          .filter(
            (l) => l.role === "grow" || l.role === "full" || l.role === "base",
          )
          .sort((x, y) =>
            y.role === "base" ? -1 : x.role === "base" ? 1 : y.t - x.t,
          )
          .forEach(shrink);
        const B = take(to);
        B.role = "base";
        B.img.style.zIndex = "1";
        B.img.style.boxShadow = "";
        const settle = B.img.animate(
          { transform: ["scale(1.1)", "scale(1)"] },
          {
            duration: D,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "both",
          },
        );
        B.anim = settle;
        // It ends at its natural size, so nothing needs holding afterwards.
        settle.onfinish = () => {
          if (B.anim !== settle) return;
          settle.cancel();
          B.anim = null;
        };
      } else {
        // Back: the photo grows out of the middle, over everything.
        const G = take(to);
        G.role = "grow";
        G.img.style.zIndex = String(900 + (seq % 90));
        G.img.style.boxShadow = SHADOW;
        const a = G.img.animate(
          { transform: ["scale(0)", "scale(1)"] },
          { duration: D, easing: SHRINK, fill: "both" },
        );
        G.anim = a;
        const arrive = () => {
          if (G.anim !== a) return;
          a.cancel();
          G.anim = null;
          G.role = "full";
          G.img.style.boxShadow = "";
          settleBase();
        };
        a.onfinish = arrive;
        // Too many growing: the oldest is nearly full, so it simply arrives, and what's under it can go.
        const growing = layers
          .filter((l) => l.role === "grow")
          .sort((x, y) => x.t - y.t);
        if (growing.length > MAX_GROW) {
          const oldest = growing[0];
          oldest.anim?.cancel();
          oldest.anim = null;
          oldest.role = "full";
          oldest.img.style.transform = "";
          oldest.img.style.boxShadow = "";
          layers
            .filter(
              (l) => (l.role === "base" || l.role === "full") && l.t < oldest.t,
            )
            .forEach(release);
        }
      }
    };

    const draw = () => {
      const step = settings.current.spacing;
      // The drum's radius, so neighbouring titles sit a line apart round its face.
      const radius = (fs * 1.18) / ((step * Math.PI) / 180);
      [...box.children].forEach((node, i) => {
        const t = node as HTMLElement;
        // The title's distance from the front, the short way round.
        let k = mod(i - pos, n);
        if (k > n / 2) k -= n;
        const a = k * step;
        const off = Math.abs(a);
        if (off > 95) {
          t.style.visibility = "hidden";
          return;
        }
        t.style.visibility = "";
        // Round the drum and back out by its radius, so the front title sits flat at its true size.
        t.style.transform = `translateY(-50%) translateZ(${(-radius).toFixed(1)}px) rotateX(${(-a).toFixed(2)}deg) translateZ(${radius.toFixed(1)}px)`;
        t.style.opacity = (
          Math.cos((Math.min(off, 90) * Math.PI) / 180) ** 1.6 *
          (off < step / 2 ? 1 : 0.6)
        ).toFixed(3);
        t.style.filter =
          off < 1 ? "" : `blur(${Math.min(6, off * 0.1).toFixed(2)}px)`;
      });
      // The photos change as the drum passes halfway between two titles.
      const at = Math.round(pos);
      while (crossed < at) photo(++crossed, 1);
      while (crossed > at) photo(--crossed, -1);
      const now = mod(crossed, n);
      if (now !== shown) {
        setDir(mod(now - shown, n) <= n / 2 ? 1 : -1);
        shown = now;
        warmNeighbours(now);
        setActive(now);
      }
    };

    function tick() {
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      pos +=
        (target - pos) * (reduced ? 1 : 1 - Math.exp(-dt * (held ? 24 : 10)));
      const done = Math.abs(target - pos) < 0.0005 && Number.isInteger(target);
      if (done) pos = target;
      draw();
      if (done || !onScreen) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    }

    // A drag or swipe, by finger or mouse, in any direction, turns the drum under the hand: up and left go on,
    // down and right go back. Let go and it carries on a little with the throw, then settles.
    let hand: {
      x: number;
      y: number;
      from: number;
      id: number;
      last: number;
      t: number;
      v: number;
    } | null = null;
    const PX = 230;
    const along = (e: PointerEvent) => {
      const dx = e.clientX - hand!.x;
      const dy = e.clientY - hand!.y;
      return Math.abs(dx) > Math.abs(dy) ? -dx : -dy;
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest("button, a")) return;
      hand = {
        x: e.clientX,
        y: e.clientY,
        from: target,
        id: e.pointerId,
        last: 0,
        t: performance.now(),
        v: 0,
      };
    };
    const onMove = (e: PointerEvent) => {
      if (!hand || e.pointerId !== hand.id) return;
      // On touch screens vertical gestures belong to the page; only horizontal
      // swipes control the carousel. This keeps the footer reachable naturally.
      if (e.pointerType === "touch" && !held && Math.abs(e.clientY - hand.y) > Math.abs(e.clientX - hand.x)) { hand = null; return; }
      const d = e.pointerType === "touch" ? hand.x - e.clientX : along(e);
      if (!held && Math.abs(d) < (e.pointerType === "touch" ? 12 : 6)) return;
      if (!held) {
        held = true;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
      }
      const now = performance.now();
      hand.v = (d - hand.last) / Math.max(1, now - hand.t);
      hand.last = d;
      hand.t = now;
      moving = Math.sign(hand.v) || moving;
      target = hand.from + d / PX;
      if (settings.current.releaseAtEdges && n > 0) {
        target = clamp(target, 0, n - 1);
      }
      if (reduced) target = Math.round(target);
      wake();
    };
    const onUp = (e: PointerEvent) => {
      const h = hand;
      hand = null;
      if (!h || e.pointerId !== h.id) return;
      const wasHeld = held;
      held = false;
      if (!wasHeld) return;
      // The throw: how fast the hand was going, carried on for a moment, at most three titles.
      target += clamp((h.v * 200) / PX, -3, 3);
      if (settings.current.releaseAtEdges && n > 0) {
        target = clamp(target, 0, n - 1);
      }
      settle();
      scrollToItem(Math.round(target));
    };

    const onKey = (e: KeyboardEvent) => {
      const d =
        e.key === "ArrowDown" || e.key === "ArrowRight"
          ? 1
          : e.key === "ArrowUp" || e.key === "ArrowLeft"
            ? -1
            : 0;
      if (!d || e.target !== el) return;
      e.preventDefault();
      nav.current.step(d);
    };

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) warmNeighbours(shown);
      wake();
    });
    io.observe(el);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    // Vertical wheel/trackpad movement stays with the page. Carousel controls,
    // dragging and arrow keys remain available without trapping the visitor.
    el.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);

      el.removeEventListener("keydown", onKey);
    };
  }, [n, scrollTrackRef]);

  const item = items[active];
  return (
    <section
      ref={host}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Selected projects. Use the arrow keys to change projects."
      className={`relative h-[min(720px,80svh)] min-h-[520px] cursor-grab touch-pan-y overflow-hidden bg-[#111820] text-white select-none active:cursor-grabbing group/slider focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white md:h-svh md:min-h-0 md:touch-pan-y ${className}`}
    >
      {/* The photos, on a pool of layers in a stacking context of their own, under the drum and the controls,
          however many are moving. The current photo is described to screen readers once, here. */}
      <div className="absolute inset-0 isolate z-0 overflow-hidden [contain:strict]">
        {Array.from({ length: 14 }, (_, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- layered by hand
          <img
            key={i}
            ref={(el) => {
              layerEls.current[i] = el;
            }}
            src={i === 0 ? items[0]?.src : undefined}
            data-src={i === 0 ? items[0]?.src : undefined}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 size-full origin-center object-contain object-center md:object-cover"
            style={{ visibility: i === 0 ? undefined : "hidden", zIndex: 1 }}
          />
        ))}
        <span role="img" aria-label={item?.alt ?? ""} className="sr-only" />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[100] bg-[linear-gradient(0deg,rgba(9,15,22,0.98),rgba(9,15,22,0.48)_48%,rgba(9,15,22,0.45))] md:bg-[radial-gradient(55%_26%_at_100%_52%,rgba(0,0,0,0.68),rgba(0,0,0,0)_100%),linear-gradient(90deg,rgba(0,0,0,0.68),rgba(0,0,0,0.18)_70%),linear-gradient(0deg,rgba(0,0,0,0.55),rgba(0,0,0,0)_38%)]"
      />
      {/* The window the front title sits in. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[5vw] top-1/2 z-[101] h-[1.3em] -translate-y-1/2 border-y border-white/30 text-[clamp(1.75rem,7vw,2.7rem)] md:text-[clamp(2.4rem,6.8vw,6.4rem)]"
      />
      <div className="absolute inset-0 z-[102] [perspective:1100px]">
        <div
          ref={drum}
          className="absolute top-1/2 left-[5vw] text-[clamp(1.75rem,7vw,2.7rem)] md:text-[clamp(2.4rem,6.8vw,6.4rem)] leading-none font-semibold tracking-[-0.045em] [transform-style:preserve-3d]"
        >
          {items.map((it, i) => (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              onClick={() => nav.current.to(i)}
              aria-hidden="true"
              className="absolute top-0 left-0 origin-center cursor-pointer whitespace-nowrap text-white [backface-visibility:hidden] focus-visible:outline-none"
              style={{ transform: "translateY(-50%)" }}
            >
              {it.title}
            </button>
          ))}
        </div>
      </div>

      {/* How to move, top right. */}
      <p className="pointer-events-none absolute top-[max(4vh,1.25rem)] right-[5vw] z-[103] text-[13px] font-medium opacity-75">
        <span className="[@media(pointer:coarse)]:hidden">Scroll to explore · drag or use arrows</span>
        <span className="hidden [@media(pointer:coarse)]:inline">Swipe sideways · scroll down</span>
      </p>

      {/* The front title's caption, right-aligned between the two hairlines. On phones the drum fills the band
          and the titles above and below it, so it sits bottom left, over the controls. */}
      <div className="pointer-events-none absolute bottom-[10rem] left-[5vw] z-[103] md:top-1/2 md:right-[5vw] md:bottom-auto md:left-auto md:-translate-y-1/2">
        <p
          aria-live="polite"
          className="max-w-[18rem] py-[0.1em] text-[15px] leading-[22px] [clip-path:inset(0_-0.3em)] md:text-right md:text-[16px]"
        >
          <span className="sr-only">
            {active + 1} of {n}: {item?.title}.{" "}
          </span>
          <span
            key={active}
            className="inline-block animate-[drum-in_0.9s_cubic-bezier(0.22,1,0.36,1)_0.08s_both]"
            style={{ ["--dir" as string]: dir }}
          >
            {item?.caption}
          </span>
        </p>
      </div>

      {/* Optional live site link + count, bars and arrows bottom row. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[103] flex flex-wrap items-center justify-between gap-2 px-[5vw] pb-[max(1.25rem,env(safe-area-inset-bottom))] md:gap-4 md:pb-[max(5vh,1.5rem)]">
        <div className="pointer-events-auto">
          {item?.href && (
            <a
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/30 bg-black/45 px-4 text-xs font-medium text-white backdrop-blur-md transition-colors hover:border-white/60 hover:bg-black/70"
            >
              <span>Visit live demo</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>

        <div className="pointer-events-auto flex w-full shrink-0 items-center justify-between gap-2 md:w-auto md:justify-end md:gap-6">
          <div className="flex items-center gap-3 md:gap-4">
            <span
              aria-hidden="true"
              className="shrink-0 py-[0.1em] text-[14px] font-medium whitespace-nowrap tabular-nums [clip-path:inset(0_-0.3em)]"
            >
              <span
                key={active}
                className="inline-block animate-[drum-in_0.9s_cubic-bezier(0.22,1,0.36,1)_both]"
                style={{ ["--dir" as string]: dir }}
              >
                {String(active + 1).padStart(2, "0")}
              </span>
              <span className="opacity-60">
                {" "}
                / {String(n).padStart(2, "0")}
              </span>
            </span>
            <div className="hidden items-center min-[400px]:flex">
              {items.map((it, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show ${it.title}`}
                  aria-current={i === active ? "true" : undefined}
                  onClick={() => nav.current.to(i)}
                  className="group/bar grid h-10 cursor-pointer place-items-center px-[2px] focus-visible:outline-2 md:px-[3px] focus-visible:outline-offset-0 focus-visible:outline-white"
                >
                  <span
                    className={`block h-[2px] rounded-full bg-current transition-[width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${i === active ? "w-5 opacity-100 md:w-7" : "w-2 opacity-35 group-hover/bar:opacity-70 md:w-3"}`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {[-1, 1].map((d) => (
              <button
                key={d}
                type="button"
                aria-label={d < 0 ? "Previous title" : "Next title"}
                onClick={() => nav.current.step(d)}
                className="grid size-11 cursor-pointer place-items-center rounded-full border border-current/30 transition-[background-color,border-color,scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-current/60 hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95"
              >
                <svg
                  viewBox="0 0 16 16"
                  width="16"
                  height="16"
                  aria-hidden="true"
                  className={d < 0 ? "-rotate-90" : "rotate-90"}
                >
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            ))}
          </div>
        </div>
      </div>
      <style>{`@keyframes drum-in { from { transform: translateY(calc(var(--dir, 1) * 135%)); } to { transform: none; } } @media (prefers-reduced-motion: reduce) { [class*="animate-[drum"] { animation: none !important; } }`}</style>
      {/* The focus ring, drawn above the photos and the shade, which would otherwise cover the section's own
          outline. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[4px] z-[1000] rounded-[2px] opacity-0 ring-2 ring-white group-focus-visible/slider:opacity-100"
      />
    </section>
  );
}

export default WordDrum;
