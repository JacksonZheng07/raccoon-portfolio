"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

/** Scroll reveals, count-ups, the hero tilt and the timeline fill, wired to data attributes. */
export default function Effects() {
  // Re-run on every client-side navigation so the new page's elements get wired too.
  const path = usePathname();
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];

    // Elements that come into view together are staggered so they don't all land at once; an authored d() delay is kept as
    // the element's own offset. Anything already scrolled past shows at once, so a jump or restored scroll never waits on it.
    const reveal = new IntersectionObserver(
      (entries) => {
        let n = 0;
        entries.forEach((e) => {
          const el = e.target as HTMLElement;
          if ((!e.isIntersecting && e.boundingClientRect.top >= 0) || el.classList.contains("in")) return;
          el.dataset.d ??= el.style.getPropertyValue("--d");
          const own = el.dataset.d;
          const delay = !e.isIntersecting ? 0 : own ? parseFloat(own) + 100 : 100 + n++ * 150;
          el.style.setProperty("--d", `${delay}ms`);
          el.style.transitionDelay = "";
          el.classList.add("in");
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    // Once fully below the fold again it resets, so scrolling back down plays the rise again.
    const rearm = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        const el = e.target as HTMLElement;
        if (e.isIntersecting || e.boundingClientRect.top < 0) return;
        el.style.transitionDelay = "0ms";
        el.classList.remove("in");
      }),
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => (reveal.observe(el), rearm.observe(el)));
    cleanups.push(() => (reveal.disconnect(), rearm.disconnect()));

    // Numbers like "16,500+" or "40×" count up from zero; anything else is left as written.
    const counter = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        const el = e.target as HTMLElement;
        if (!e.isIntersecting) {
          if (e.boundingClientRect.top > 0) delete el.dataset.counted;
          return;
        }
        if (el.dataset.counted) return;
        el.dataset.counted = "1";
        const text = el.dataset.count ?? "";
        const target = Number(text.replace(/[^\d]/g, ""));
        const suffix = text.replace(/[\d,]/g, "");
        if (still || !target) return;
        const t0 = performance.now();
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / 1600);
          el.textContent = Math.round(target * easeOut(k)).toLocaleString("en-US") + suffix;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
    );
    document.querySelectorAll("[data-count]").forEach((el) => counter.observe(el));
    cleanups.push(() => counter.disconnect());

    const stage = document.querySelector<HTMLElement>("[data-tilt]");
    if (stage && !still && matchMedia("(pointer: fine)").matches) {
      const move = (e: PointerEvent) => {
        const x = e.clientX / innerWidth - 0.5;
        const y = e.clientY / innerHeight - 0.5;
        stage.style.transform = `rotateX(${10 - y * 8}deg) rotateY(${-18 + x * 12}deg) rotateZ(2deg)`;
      };
      addEventListener("pointermove", move);
      cleanups.push(() => removeEventListener("pointermove", move));
    }

    // Plain timelines (a case study's build log): the accent line grows with scroll.
    document.querySelectorAll<HTMLElement>("[data-timeline]:not(:has([data-route]))").forEach((tl) => {
      const grow = tl.querySelector<HTMLElement>("[data-fill]");
      if (!grow) return;
      const onGrow = () => {
        const r = tl.getBoundingClientRect();
        grow.style.scale = `1 ${still ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height))}`;
      };
      onGrow();
      addEventListener("scroll", onGrow, { passive: true });
      cleanups.push(() => removeEventListener("scroll", onGrow));
    });

    // Voyage route: a curve drawn through every island (a zig-zag on desktop, straight on phones). The wake traces it as you
    // scroll, the ship rides its tip, and each island opens once the ship reaches it and closes if you scroll back above.
    const line = document.querySelector<HTMLElement>("[data-timeline]:has([data-route])");
    const base = line?.querySelector<SVGPathElement>("[data-route]");
    const fill = line?.querySelector<SVGPathElement>("[data-fill]");
    const ship = line?.querySelector<HTMLElement>("[data-ship]");
    const ports = [...(line?.querySelectorAll<HTMLElement>("[data-port]") ?? [])];
    if (line && base && fill) {
      let total = 0;
      let stops: number[] = [];
      const build = () => {
        const pts = ports.map((port) => {
          const m = port.querySelector<HTMLElement>(".port-marker")!;
          return { x: port.offsetLeft + m.offsetLeft + m.offsetWidth / 2, y: port.offsetTop + m.offsetTop + m.offsetHeight * 0.6 };
        });
        if (!pts.length) return;
        const all = [{ x: pts[0].x, y: 0 }, ...pts, { x: pts[pts.length - 1].x, y: line.offsetHeight }];
        let d = `M${all[0].x} ${all[0].y}`;
        for (let k = 1; k < all.length; k++) {
          const a = all[k - 1], b = all[k], my = (a.y + b.y) / 2;
          d += ` C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`;
        }
        base.setAttribute("d", d);
        fill.setAttribute("d", d);
        total = fill.getTotalLength();
        fill.style.strokeDasharray = `${total}`;
        stops = pts.map((pt) => pt.y);
        onScroll();
      };
      const onScroll = () => {
        if (!total) return;
        const r = line.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height));
        fill.style.strokeDashoffset = `${total * (1 - p)}`;
        const at = fill.getPointAtLength(total * p);
        if (ship) ship.style.transform = `translate(${at.x - 16}px, ${at.y - 16}px)`;
        ports.forEach((port, k) => port.classList.toggle("reached", still || stops[k] <= at.y + 8));
      };
      const ro = new ResizeObserver(build);
      ro.observe(line);
      addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => {
        ro.disconnect();
        removeEventListener("scroll", onScroll);
      });
    }

    // Case-study section ruler: mark the section whose top has passed 40% of the viewport, and show the ruler only while
    // the sections are on screen (it would vanish against the dark header otherwise).
    const ruler = document.querySelector<HTMLElement>("[data-ruler]");
    if (ruler) {
      const ticks = [...ruler.querySelectorAll<HTMLAnchorElement>("a")];
      const secs = ticks.map((t) => document.getElementById(decodeURIComponent(t.hash.slice(1))));
      const onRuler = () => {
        let cur = -1;
        secs.forEach((s, k) => {
          if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = k;
        });
        const last = secs[secs.length - 1]?.getBoundingClientRect();
        ruler.classList.toggle("show", cur >= 0 && !!last && last.bottom > innerHeight * 0.3);
        ticks.forEach((t, k) => {
          t.classList.toggle("on", k === cur);
          if (k === cur) t.setAttribute("aria-current", "true");
          else t.removeAttribute("aria-current");
        });
      };
      onRuler();
      addEventListener("scroll", onRuler, { passive: true });
      cleanups.push(() => removeEventListener("scroll", onRuler));
    }

    // Projects wheel: titles are spokes turning around the porthole that holds the shot; `pos` glides toward `target`. On
    // phones they run along a shallow horizontal arc under the shot instead.
    const arc = document.querySelector<HTMLElement>("[data-arc]");
    if (arc) {
      const list = arc.querySelector<HTMLElement>("[data-arc-list]")!;
      const items = [...arc.querySelectorAll<HTMLElement>("[data-arc-item]")];
      const links = items.map((li) => li.querySelector<HTMLAnchorElement>("[data-arc-link]")!);
      const panes = [...arc.querySelectorAll<HTMLElement>("[data-arc-pane]")];
      const wide = matchMedia("(min-width: 768px)");
      const n = items.length;
      let pos = 0, target = 0, raf = 0;
      const step = () => (wide.matches ? 76 : 170);
      // Wide screens: spokes radiating from the porthole's centre, one title every TURN radians, starting GAP px past the rim.
      const hubEl = arc.querySelector<HTMLElement>("[data-arc-hub]")!;
      const rim = arc.querySelector<SVGElement>("[data-arc-rim]");
      const ship = arc.querySelector<HTMLElement>("[data-arc-ship]");
      const TURN = 0.3, GAP = 64;
      let spoke = 0;
      const render = () => {
        items.forEach((li, i) => {
          const k = i - pos, ak = Math.abs(k);
          const sc = Math.max(0.6, 1 - ak * 0.1);
          li.style.transform = wide.matches
            ? `translateY(-50%) rotate(${k * TURN}rad) translateX(${spoke}px) scale(${sc})`
            : `translate(calc(-50% + ${k * 170}px), calc(-50% + ${-9 * k * k}px)) scale(${sc})`;
          li.style.opacity = String(Math.max(0, 1 - ak * (wide.matches ? 0.4 : 0.35)));
          li.style.visibility = ak > (wide.matches ? 2.5 : 3.5) ? "hidden" : "visible";
        });
        if (rim) rim.style.rotate = `${-pos * TURN}rad`;
      };
      // Time-based easing (same feel at 60Hz and 120Hz): closes ~63% of the gap every TAU seconds, so a turn settles in ~1s.
      const TAU = 0.32;
      let lastFrame = 0;
      const glide = (now: number) => {
        const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 1 / 60;
        lastFrame = now;
        pos += still ? target - pos : (target - pos) * (1 - Math.exp(-dt / TAU));
        if (Math.abs(target - pos) < 0.0005) pos = target;
        render();
        if (pos !== target) raf = requestAnimationFrame(glide);
        else {
          raf = 0;
          lastFrame = 0;
        }
      };
      const go = (to: number, wrap = false) => {
        const next = wrap ? (to + n) % n : Math.max(0, Math.min(n - 1, to));
        target = next;
        items.forEach((li, i) => li.classList.toggle("on", i === next));
        panes.forEach((pn) => {
          const on = Number(pn.dataset.i) === next;
          pn.classList.toggle("on", on);
          if (on) pn.removeAttribute("aria-hidden");
          else pn.setAttribute("aria-hidden", "true");
        });
        links.forEach((a, i) => (i === next ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
        if (!raf) raf = requestAnimationFrame(glide);
      };

      // Wheel: one notch per title; at either end the page scrolls on as normal.
      // A trackpad's momentum tail counts as part of the same gesture: one step per gesture, re-armed after a 160ms lull.
      let acc = 0, lastEvent = 0, fired = false;
      const onWheel = (e: WheelEvent) => {
        let d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        d *= e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
        if ((d < 0 && target === 0) || (d > 0 && target === n - 1)) return;
        e.preventDefault();
        const now = performance.now();
        if (now - lastEvent > 160) {
          acc = 0;
          fired = false;
        }
        lastEvent = now;
        acc += d;
        if (!fired && Math.abs(acc) > 30) {
          go(target + Math.sign(acc));
          fired = true;
        }
      };

      // Drag: follows the pointer, then settles on the nearest title, carried a little by the flick.
      let start = 0, from = 0, dragging = false, moved = false, lastT = 0, lastP = 0, vel = 0;
      const coord = (e: PointerEvent) => (wide.matches ? e.clientY : e.clientX);
      const onDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        dragging = true;
        moved = false;
        start = lastP = coord(e);
        lastT = performance.now();
        from = pos;
        vel = 0;
      };
      const onMoveDrag = (e: PointerEvent) => {
        if (dragging && !e.buttons) dragging = false;
        if (!dragging) return;
        const c = coord(e);
        if (!moved && Math.abs(c - start) < 6) return;
        if (!moved) {
          moved = true;
          list.setPointerCapture(e.pointerId);
        }
        const now = performance.now();
        vel = (lastP - c) / step() / Math.max(1, now - lastT);
        lastP = c;
        lastT = now;
        pos = target = Math.max(-0.4, Math.min(n - 0.6, from + (start - c) / step()));
        cancelAnimationFrame(raf);
        raf = 0;
        render();
      };
      const onUp = () => {
        if (!dragging) return;
        dragging = false;
        if (performance.now() - lastT > 80) vel = 0;
        if (moved) go(Math.round(pos + vel * 0.6 * 300));
        // Cleared after the click that follows this release has been swallowed, so a later keyboard Enter isn't.
        setTimeout(() => (moved = false));
      };
      // A drag must not end in a link click; a click on a title that isn't at the helm turns it there first.
      const onClick = (e: MouseEvent) => {
        const i = links.findIndex((a) => a.contains(e.target as Node));
        if (i < 0) return;
        if (moved || i !== target) {
          e.preventDefault();
          if (!moved) go(i);
        }
      };
      // Only keyboard focus turns the wheel; a mouse press focuses the link too, and the click handler owns that case.
      const kbd = (el: Element | null) => !!el?.matches(":focus-visible");
      const onFocus = (e: FocusEvent) => {
        // On phones the clipped row can scroll to reveal a focused title; the wheel does the moving instead.
        list.scrollLeft = 0;
        if (!kbd(e.target as Element)) return;
        const i = links.indexOf(e.target as HTMLAnchorElement);
        if (i >= 0 && i !== target) go(i);
      };
      const onKey = (e: KeyboardEvent) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        go(target + d);
        links[target].focus({ preventScroll: true });
      };

      // Autoplay: the active title's fill animation is the clock. Paused while you're at the helm or it's off screen.
      const onFilled = (e: AnimationEvent) => {
        if (e.animationName === "arc-fill" && links[target].contains(e.target as Node)) go(target + 1, true);
      };
      const hold = new Set<string>();
      const pause = (why: string, on: boolean) => {
        if (on) hold.add(why);
        else hold.delete(why);
        arc.classList.toggle("paused", hold.size > 0);
      };
      const onEnter = () => pause("hover", true);
      const onLeave = () => pause("hover", false);
      const onIn = (e: FocusEvent) => pause("focus", kbd(e.target as Element));
      const onOut = () => pause("focus", kbd(document.activeElement) && arc.contains(document.activeElement));
      const io = new IntersectionObserver(([en]) => pause("offscreen", !en.isIntersecting));
      io.observe(arc);

      list.addEventListener("wheel", onWheel, { passive: false });
      list.addEventListener("pointerdown", onDown);
      list.addEventListener("pointermove", onMoveDrag);
      list.addEventListener("pointerup", onUp);
      list.addEventListener("pointercancel", onUp);
      list.addEventListener("click", onClick, true);
      list.addEventListener("focusin", onFocus);
      list.addEventListener("keydown", onKey);
      arc.addEventListener("animationend", onFilled);
      arc.addEventListener("pointerenter", onEnter);
      arc.addEventListener("pointerleave", onLeave);
      arc.addEventListener("focusin", onIn);
      arc.addEventListener("focusout", onOut);
      // Pin every spoke to the hub's centre (wide) or let the phone layout's centring classes apply.
      const relayout = () => {
        const r = hubEl.offsetWidth / 2;
        const hubX = hubEl.offsetLeft + r;
        spoke = r + GAP;
        items.forEach((li) => {
          li.style.transformOrigin = wide.matches ? "left center" : "center";
          li.style.left = wide.matches ? `${hubX}px` : "";
        });
        if (ship) ship.style.left = `${hubX + r + 18}px`;
        render();
      };
      const ro2 = new ResizeObserver(relayout);
      ro2.observe(hubEl);
      wide.addEventListener("change", relayout);
      relayout();
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        io.disconnect();
        list.removeEventListener("wheel", onWheel);
        list.removeEventListener("pointerdown", onDown);
        list.removeEventListener("pointermove", onMoveDrag);
        list.removeEventListener("pointerup", onUp);
        list.removeEventListener("pointercancel", onUp);
        list.removeEventListener("click", onClick, true);
        list.removeEventListener("focusin", onFocus);
        list.removeEventListener("keydown", onKey);
        arc.removeEventListener("animationend", onFilled);
        arc.removeEventListener("pointerenter", onEnter);
        arc.removeEventListener("pointerleave", onLeave);
        arc.removeEventListener("focusin", onIn);
        arc.removeEventListener("focusout", onOut);
        ro2.disconnect();
        wide.removeEventListener("change", relayout);
      });
    }

    return () => cleanups.forEach((c) => c());
  }, [path]);

  return null;
}
