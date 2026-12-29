import { useEffect } from "react";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
/** 0 before `from`, 1 after `to`, linear in between. */
const ramp = (value: number, from: number, to: number) => clamp01((value - from) / (to - from));

/**
 * Scroll-linked logo: the large hero logo travels with the page, shrinks and slides towards
 * the top bar, and hands over to the top-bar logo the moment it arrives. Styles are written
 * straight to the elements so scrolling never re-renders React.
 */
export function useLogoDock() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>("[data-hero-logo]");
    const heroFull = document.querySelector<HTMLElement>("[data-hero-logo-full]");
    const heroEmblem = document.querySelector<HTMLElement>("[data-hero-logo-emblem]");
    const navEmblem = document.querySelector<HTMLElement>("[data-nav-logo-emblem]");
    const navText = document.querySelector<HTMLElement>("[data-nav-logo-text]");
    if (!hero || !heroFull || !heroEmblem || !navEmblem || !navText) return;

    // Resting geometry, measured with the hero logo untransformed.
    let endScale = 1;
    let endX = 0;
    let distance = 1;
    let frame = 0;

    const apply = () => {
      frame = 0;
      const progress = clamp01(window.scrollY / distance);
      const docked = progress >= 1;
      const scale = 1 + (endScale - 1) * progress;
      hero.style.transform = `translate3d(${endX * progress}px, 0, 0) scale(${scale})`;
      hero.style.visibility = docked ? "hidden" : "visible";
      heroEmblem.style.opacity = String(ramp(progress, 0.25, 0.55));
      heroFull.style.opacity = String(1 - ramp(progress, 0.45, 0.85));
      navEmblem.style.opacity = docked ? "1" : "0";
      navText.style.opacity = String(ramp(progress, 0.8, 1));
    };

    const measure = () => {
      hero.style.transform = "none";
      const heroBox = hero.getBoundingClientRect();
      const emblemBox = heroEmblem.getBoundingClientRect();
      const target = navEmblem.querySelector("img")?.getBoundingClientRect();
      if (!target || emblemBox.width === 0) return;
      // The top-bar image is letterboxed in a square box; aim at the drawn image.
      const drawnHeight = target.width * (emblemBox.height / emblemBox.width);
      const targetTop = target.top + (target.height - drawnHeight) / 2;
      const offsetX = emblemBox.left - heroBox.left;
      const offsetY = emblemBox.top - heroBox.top;
      endScale = target.width / emblemBox.width;
      endX = target.left - heroBox.left - endScale * offsetX;
      // Scroll distance at which the shrinking emblem meets the top bar by scrolling alone.
      distance = Math.max(1, heroBox.top + window.scrollY + endScale * offsetY - targetTop);
      apply();
    };

    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(apply);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const observer = new ResizeObserver(measure);
    if (hero.parentElement) observer.observe(hero.parentElement);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      observer.disconnect();
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);
}
