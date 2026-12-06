import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { FX_QUERY, loadScrollFx } from "../utils/scrollFx.js";

export default function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      lerp: 0.085,
      smoothWheel: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
    });
    const scrollFxQuery = window.matchMedia(FX_QUERY);
    let cancelled = false;
    let syncVersion = 0;
    let removeScrollTriggerSync = () => {};

    const syncScrollTrigger = () => {
      syncVersion += 1;
      const currentVersion = syncVersion;
      removeScrollTriggerSync();
      removeScrollTriggerSync = () => {};

      if (!scrollFxQuery.matches) return;

      loadScrollFx()
        .then(({ ScrollTrigger }) => {
          if (cancelled || currentVersion !== syncVersion || !scrollFxQuery.matches) return;

          const update = () => ScrollTrigger.update();
          lenis.on("scroll", update);
          removeScrollTriggerSync = () => lenis.off("scroll", update);
        })
        .catch((error) => {
          console.error("Unable to synchronize smooth scrolling with scroll animations.", error);
        });
    };

    const stopForModal = () => lenis.stop();
    const resumeAfterModal = () => lenis.start();

    scrollFxQuery.addEventListener("change", syncScrollTrigger);
    window.addEventListener("portfolio:modal-open", stopForModal);
    window.addEventListener("portfolio:modal-close", resumeAfterModal);
    syncScrollTrigger();

    return () => {
      cancelled = true;
      syncVersion += 1;
      removeScrollTriggerSync();
      scrollFxQuery.removeEventListener("change", syncScrollTrigger);
      window.removeEventListener("portfolio:modal-open", stopForModal);
      window.removeEventListener("portfolio:modal-close", resumeAfterModal);
      lenis.destroy();
    };
  }, []);

  return null;
}
