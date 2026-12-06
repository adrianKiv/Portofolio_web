import { useEffect, useState } from "react";

let pendingRefresh = null;
let scrollFxPromise = null;

// Scroll effects hanya aktif di layar lebar dan saat user tidak minta reduced motion.
export const FX_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

export function loadScrollFx() {
  if (!scrollFxPromise) {
    scrollFxPromise = Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
    ]).then(([gsapModule, scrollTriggerModule]) => {
      const gsap = gsapModule.gsap ?? gsapModule.default;
      const ScrollTrigger = scrollTriggerModule.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      if (import.meta.env.DEV && typeof window !== "undefined") {
        window.__ST = ScrollTrigger;
      }

      return { gsap, ScrollTrigger };
    });
  }

  return scrollFxPromise;
}

export function useScrollFx() {
  const [enabled, setEnabled] = useState(
    () => typeof window !== "undefined" && window.matchMedia(FX_QUERY).matches,
  );

  useEffect(() => {
    const query = window.matchMedia(FX_QUERY);
    const sync = (event) => setEnabled(event.matches);
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return enabled;
}

// Coalesce layout refreshes requested by both pinned sections.
export function useScrollRefresh(enabled, deps) {
  useEffect(() => {
    if (!enabled) return undefined;
    if (pendingRefresh !== null) window.clearTimeout(pendingRefresh);
    let cancelled = false;
    const timer = window.setTimeout(() => {
      pendingRefresh = null;
      loadScrollFx()
        .then(({ ScrollTrigger }) => {
          if (!cancelled) ScrollTrigger.refresh();
        })
        .catch((error) => {
          console.error("Unable to refresh scroll animations.", error);
        });
    }, 140);
    pendingRefresh = timer;

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (pendingRefresh === timer) pendingRefresh = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
