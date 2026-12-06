import React, { useEffect, useRef, useState } from "react";
import { FaGithub, FaLinkedin, FaYoutube } from "react-icons/fa";
import { AnimatePresence, motion as Motion, useReducedMotion } from "motion/react";
import {
  TypingText,
  TypingTextCursor,
} from "@animate-ui/react/primitives/texts/typing";
import Pagination from "./Pagination.jsx";
import { usePrefs } from "../i18n/PrefsProvider.jsx";
import { loadScrollFx, useScrollFx, useScrollRefresh } from "../utils/scrollFx.js";

const PAGE_LIMIT = 7;

export default function Project() {
  const { t, lang } = usePrefs();
  const translate = useRef(t);
  translate.current = t;
  const reduceMotion = useReducedMotion();
  const compactMotion = reduceMotion || (typeof window !== "undefined" && window.innerWidth < 768);
  const fx = useScrollFx();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalRows, setTotalRows] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const restoreScrollRef = useRef(true);

  const changePage = (nextPage) => {
    if (nextPage === page) return;
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setPage(nextPage);
  };

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    fetch(`https://go-porto-api.vercel.app/api/featured-projects?page=${page}&limit=${PAGE_LIMIT}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(translate.current("projects.error"));
        return response.json();
      })
      .then((result) => {
        const rowCount = Number(result.meta?.totalrows ?? result.meta?.totalRows ?? 0);
        const pageCount = Number(
          result.meta?.totalpages ?? result.meta?.totalPages ?? Math.ceil(rowCount / PAGE_LIMIT),
        );
        if (pageCount > 0 && page > pageCount) {
          setPage(pageCount);
          return;
        }
        if (pageCount === 0 && page !== 1) {
          setPage(1);
          return;
        }
        setProjects(
          (Array.isArray(result.data) ? result.data : []).map((item) => ({
            id: item.ID,
            title: item.title,
            subtitle: item.subtitle,
            detail: item.detail,
            image: item.image_url,
            github: item.github_url,
            linkedin: item.linkedin_url,
            youtube: item.youtube_url,
          })),
        );
        setTotalRows(rowCount);
        setTotalPages(pageCount);
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page]);

  // Efek utama: scroll vertikal diubah jadi geseran horizontal kartu.
  useEffect(() => {
    if (!fx || projects.length < 2) return undefined;
    const section = sectionRef.current;
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!section || !track || !viewport) return undefined;

    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

    let context;
    let cancelled = false;
    loadScrollFx()
      .then(({ gsap }) => {
        if (cancelled) return;
        track.classList.add("is-scroll-animated");
        context = gsap.context(() => {
          gsap.set(track, { force3D: true });
          gsap.fromTo(
            track,
            { x: 0 },
            {
              x: () => -distance(),
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: () => `+=${Math.max(distance(), 1)}`,
                pin: true,
                pinSpacing: true,
                scrub: 0.6,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            },
          );
        }, section);
      })
      .catch((error) => {
        console.error("Unable to initialize project scroll animation.", error);
      });

    return () => {
      cancelled = true;
      context?.revert();
      track.classList.remove("is-scroll-animated");
    };
  }, [fx, projects, lang]);

  useScrollRefresh(fx, [fx, projects, lang]);

  useEffect(() => {
    if (!selectedProject) return undefined;
    document.body.classList.add("modal-open");
    window.dispatchEvent(new Event("portfolio:modal-open"));

    const scrollY = window.scrollY;
    const previous = {
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
    };

    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";

    const closeOnNavigation = () => {
      restoreScrollRef.current = false;
      setSelectedProject(null);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("portfolio:close-modals", closeOnNavigation);
    window.addEventListener("hashchange", closeOnNavigation);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.classList.remove("modal-open");
      window.dispatchEvent(new Event("portfolio:modal-close"));
      window.removeEventListener("portfolio:close-modals", closeOnNavigation);
      window.removeEventListener("hashchange", closeOnNavigation);
      window.removeEventListener("keydown", closeOnEscape);
      document.body.style.position = previous.position;
      document.body.style.top = previous.top;
      document.body.style.width = previous.width;
      document.body.style.overflow = previous.overflow;
      if (restoreScrollRef.current) {
        window.requestAnimationFrame(() => window.scrollTo(0, scrollY));
      }
      restoreScrollRef.current = true;
    };
  }, [selectedProject]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      data-scroll-fx={fx ? "on" : "off"}
      className="site-section py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="section-kicker mb-6">{t("projects.kicker")}</div>
            <h2 className="text-4xl font-black tracking-tight text-fg sm:text-6xl">
              {t("projects.title")}
            </h2>
          </div>
          <div className="flex items-center gap-5 text-sm">
            <a href="https://github.com/adrianKiv" target="_blank" rel="noopener noreferrer" className="text-muted transition hover:text-accent">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/adrianmulianto" target="_blank" rel="noopener noreferrer" className="text-muted transition hover:text-accent">LinkedIn ↗</a>
          </div>
        </div>

        {loading && projects.length === 0 && (
          <div className="api-loading-wrap" role="status" aria-live="polite">
            <div className="api-loading">
              <span className="api-loading-spinner" aria-hidden="true" />
              <div>
                <p>{t("projects.loading")}</p>
                <span>{t("projects.loadingSub")}</span>
              </div>
            </div>
            <div className="project-skeleton">
              {[0, 1, 2].map((item) => (
                <div key={item} className={`project-skeleton-card ${item === 0 ? "is-featured" : ""}`}>
                  <i /><div><b /><span /><span /></div>
                </div>
              ))}
            </div>
          </div>
        )}
        {error && <p className="text-sm text-red-400">{error}</p>}

        <div ref={viewportRef} className="proj-viewport">
          <div ref={trackRef} className="proj-track">
            {projects.map((project) => (
              <article
                key={project.id}
                className="proj-card group overflow-hidden rounded-3xl border border-line bg-surface transition duration-500 hover:-translate-y-1 hover:border-blue-400/25"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="block w-full text-left"
                >
                  <div className="proj-media relative overflow-hidden bg-surface-2">
                    <img
                      src={project.image}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080c14] via-transparent to-transparent opacity-80" />
                  </div>
                </button>
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap gap-2 rounded-xl border border-blue-400/10 bg-blue-500/[0.035] p-3">
                    {project.subtitle.split(",").map((tech) => (
                      <span key={tech} className="rounded-md border border-line bg-surface-2 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-accent-text">
                        {tech.trim().replace(/^&\s*/, "")}
                      </span>
                    ))}
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-fg sm:text-2xl">
                    {project.title.replace(/^\d+\.\s*/, "")}
                  </h3>
                  <p className="mt-3 line-clamp-2 text-sm leading-7 text-muted">
                    {project.detail}
                  </p>
                  <div className="mt-6 flex items-center gap-2 border-t border-line pt-5">
                    {project.github && (
                      <a href={project.github} target="_blank" rel="noopener noreferrer" title={`${t("projects.open")} GitHub`} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-tint text-fg-soft transition hover:border-line-strong hover:bg-tint-strong hover:text-fg">
                        <FaGithub className="text-lg" />
                      </a>
                    )}
                    {project.youtube && (
                      <a href={project.youtube} target="_blank" rel="noopener noreferrer" title={`${t("projects.open")} YouTube`} className="grid h-10 w-10 place-items-center rounded-full border border-red-400/15 bg-red-500/[0.07] text-red-400 transition hover:border-red-400/40 hover:bg-red-500/15">
                        <FaYoutube className="text-lg" />
                      </a>
                    )}
                    {project.linkedin && (
                      <a href={project.linkedin} target="_blank" rel="noopener noreferrer" title={`${t("projects.open")} LinkedIn`} className="grid h-10 w-10 place-items-center rounded-full border border-blue-400/15 bg-blue-500/[0.07] text-blue-400 transition hover:border-blue-400/40 hover:bg-blue-500/15">
                        <FaLinkedin className="text-lg" />
                      </a>
                    )}
                    <button type="button" onClick={() => setSelectedProject(project)} className="ml-auto text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300">
                      {t("projects.details")} →
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalRows={totalRows}
          limit={PAGE_LIMIT}
          loading={loading}
          onPageChange={changePage}
        />
      </div>

      <AnimatePresence>
      {selectedProject && (
        <Motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020617]/92 p-3 backdrop-blur-xl sm:p-6"
          onClick={() => setSelectedProject(null)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <Motion.div
            className="detail-modal relative max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-[28px] border border-line bg-surface shadow-[0_30px_120px_var(--c-shadow)]"
            onClick={(event) => event.stopPropagation()}
            initial={compactMotion ? false : { opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          >
            <div className="absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-blue-400/70 to-transparent" />
            <button
              onClick={() => setSelectedProject(null)}
              className="absolute right-4 top-4 z-30 grid h-10 w-10 place-items-center rounded-full border border-line bg-page/85 text-xl text-fg-soft backdrop-blur transition hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-fg"
              aria-label={t("projects.close")}
            >
              ×
            </button>
            <div className="max-h-[92vh] overflow-y-auto">
              <div className="relative h-52 overflow-hidden sm:h-80">
                <img src={selectedProject.image} alt={selectedProject.title} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />
              </div>
              <div className="px-6 pb-8 sm:px-9 sm:pb-10">
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-accent">
                  {t("projects.featured")}
                </span>
                <h3 className="mt-3 text-3xl font-black leading-tight tracking-tight text-fg sm:text-5xl">
                  {selectedProject.title.replace(/^\d+\.\s*/, "")}
                </h3>
                <div className="mt-5 flex flex-wrap gap-2">
                  {selectedProject.subtitle.split(",").map((tech) => (
                    <span key={tech} className="rounded-full border border-blue-400/15 bg-blue-500/[0.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-accent-text">
                      {tech.trim().replace(/^&\s*/, "")}
                    </span>
                  ))}
                </div>
                <div className="mt-8 border-l border-blue-400/30 pl-5 sm:pl-7">
                  <TypingText
                    text={selectedProject.detail}
                    duration={14}
                    delay={180}
                    inView
                    className="text-[15px] leading-8 text-fg-soft sm:text-base sm:leading-9"
                  >
                    <TypingTextCursor className="text-blue-400" />
                  </TypingText>
                </div>
              </div>
            </div>
          </Motion.div>
        </Motion.div>
      )}
      </AnimatePresence>
    </section>
  );
}
