"use client";

import { useEffect } from "react";

const TILT_SELECTOR = ".card-3d, .hero-stat, [data-tilt]";
const PARALLAX_SELECTOR = "[data-parallax]";

function resetTilt(el: HTMLElement) {
  el.style.removeProperty("--rx");
  el.style.removeProperty("--ry");
  el.style.removeProperty("--mx");
  el.style.removeProperty("--my");
  el.classList.remove("is-tilting");
}

function resetParallax(el: HTMLElement) {
  el.style.removeProperty("--px");
  el.style.removeProperty("--py");
  el.style.removeProperty("--mx");
  el.style.removeProperty("--my");
}

/**
 * Adds mouse-following 3D tilt + glare variables to any card-like element,
 * and pointer parallax/spotlight variables to `[data-parallax]` scenes.
 * Works with elements rendered later (event delegation) and is disabled
 * automatically for touch pointers and reduced-motion users.
 */
export function TiltEnhancer() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    let active: HTMLElement | null = null;
    let activeParallax: HTMLElement | null = null;
    let frame = 0;
    let lastX = 0;
    let lastY = 0;

    const apply = () => {
      frame = 0;
      if (!active) return;
      const rect = active.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.min(1, Math.max(0, (lastX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (lastY - rect.top) / rect.height));
      const ry = (px - 0.5) * 14;
      const rx = (0.5 - py) * 14;
      active.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      active.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      active.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      active.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      active.classList.add("is-tilting");
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const target = (event.target as Element | null)?.closest<HTMLElement>(TILT_SELECTOR) ?? null;

      if (active && active !== target) {
        resetTilt(active);
        if (!target) active = null;
      }

      if (target) {
        active = target;
        lastX = event.clientX;
        lastY = event.clientY;
        if (!frame) frame = requestAnimationFrame(apply);
      }

      const parallax =
        (event.target as Element | null)?.closest<HTMLElement>(PARALLAX_SELECTOR) ?? null;

      if (activeParallax && activeParallax !== parallax) {
        resetParallax(activeParallax);
        activeParallax = null;
      }

      if (parallax) {
        const rect = parallax.getBoundingClientRect();
        if (rect.width && rect.height) {
          const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
          const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
          parallax.style.setProperty("--px", (px - 0.5).toFixed(3));
          parallax.style.setProperty("--py", (py - 0.5).toFixed(3));
          parallax.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
          parallax.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
          activeParallax = parallax;
        }
      }
    };

    const onPointerOut = (event: PointerEvent) => {
      const related = event.relatedTarget as Node | null;

      const target = (event.target as Element | null)?.closest<HTMLElement>(TILT_SELECTOR) ?? null;
      if (target && !(related && target.contains(related))) {
        resetTilt(target);
        if (active === target) active = null;
      }

      const parallax =
        (event.target as Element | null)?.closest<HTMLElement>(PARALLAX_SELECTOR) ?? null;
      if (parallax && !(related && parallax.contains(related))) {
        resetParallax(parallax);
        if (activeParallax === parallax) activeParallax = null;
      }
    };

    const onWindowLeave = () => {
      if (active) {
        resetTilt(active);
        active = null;
      }
      if (activeParallax) {
        resetParallax(activeParallax);
        activeParallax = null;
      }
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    window.addEventListener("blur", onWindowLeave);
    document.addEventListener("pointerleave", onWindowLeave);

    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", onWindowLeave);
      document.removeEventListener("pointerleave", onWindowLeave);
      if (frame) cancelAnimationFrame(frame);
      if (active) resetTilt(active);
      if (activeParallax) resetParallax(activeParallax);
    };
  }, []);

  return null;
}
