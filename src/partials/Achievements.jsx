import React, { useEffect, useRef, useState } from "react";
import Pagination from "./Pagination.jsx";
import { usePrefs } from "../i18n/PrefsProvider.jsx";
import { loadScrollFx, useScrollFx, useScrollRefresh } from "../utils/scrollFx.js";

const PAGE_LIMIT = 6;

const pad = (value) => String(value).padStart(2, "0");

export default function Achievements() {
  const { t, lang } = usePrefs();
  const translate = useRef(t);
  translate.current = t;
  const fx = useScrollFx();
  const [achiv, setAchiv] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalRows, setTotalRows] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const sectionRef = useRef(null);
  const stackRef = useRef(null);
  const cardsRef = useRef([]);

  const changePage = (nextPage) => {
    if (nextPage === page) return;
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setPage(nextPage);
  };

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    fetch(`https://go-porto-api.vercel.app/api/ac?page=${page}&limit=${PAGE_LIMIT}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(translate.current("achievements.error"));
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
        setAchiv(
          (Array.isArray(result.data) ? result.data : []).map((item) => ({
            id: item.ID,
            type: item.type,
            title: item.title,
            date: item.date,
            description: item.description,
            link: item.link_url,
          })),
        );
        setTotalRows(rowCount);
        setTotalPages(pageCount);
        activeIndexRef.current = 0;
        setActiveIndex(0);
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page]);

  // Fallback (mobile / reduced motion): reveal per kartu seperti sebelumnya.
  useEffect(() => {
    if (fx) return undefined;
    const observer = new IntersectionObserver(
      (entries, currentObserver) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.setAttribute("data-visible", "true");
        currentObserver.unobserve(entry.target);
      }),
      { threshold: 0.01, rootMargin: "0px 0px 140px 0px" },
    );
    const cards = cardsRef.current.filter(Boolean);
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [fx, achiv]);

  // Efek utama: section ditahan (pin) lalu kartu berganti satu per satu.
  useEffect(() => {
    if (!fx || achiv.length < 2) return undefined;
    const section = sectionRef.current;
    const cards = Array.from(stackRef.current?.querySelectorAll(".ach-card") ?? []);
    if (!section || cards.length < 2) return undefined;

    let context;
    let cancelled = false;
    loadScrollFx()
      .then(({ gsap }) => {
        if (cancelled) return;
        context = gsap.context(() => {
          gsap.set(cards, {
            autoAlpha: 0,
            yPercent: 8,
            scale: 0.96,
            force3D: true,
            willChange: "transform, opacity",
          });
          gsap.set(cards[0], { autoAlpha: 1, yPercent: 0, scale: 1 });

          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${Math.round(cards.length * 62)}%`,
              pin: true,
              pinSpacing: true,
              refreshPriority: 1,
              scrub: 0.55,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const steps = cards.length - 1;
                const next = Math.min(
                  steps,
                  Math.max(0, Math.round(self.progress * steps - 0.1)),
                );
                if (activeIndexRef.current !== next) {
                  activeIndexRef.current = next;
                  setActiveIndex(next);
                }
              },
            },
          });

          cards.forEach((card, index) => {
            if (index === 0) return;
            const start = index - 1;
            timeline
              .to(cards[index - 1], { autoAlpha: 0, yPercent: -9, scale: 0.95, duration: 0.7 }, start)
              .fromTo(
                card,
                { autoAlpha: 0, yPercent: 11, scale: 0.95 },
                { autoAlpha: 1, yPercent: 0, scale: 1, duration: 0.7 },
                start + 0.18,
              );
          });
        }, section);
      })
      .catch((error) => {
        console.error("Unable to initialize achievement scroll animation.", error);
      });

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [fx, achiv, lang]);

  useScrollRefresh(fx, [fx, achiv, lang]);

  const total = achiv.length;

  return (
    <section
      ref={sectionRef}
      id="achievements"
      data-scroll-fx={fx ? "on" : "off"}
      className="site-section border-y border-line py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="ach-stage">
          <div className="ach-head">
            <div className="section-kicker mb-6">{t("achievements.kicker")}</div>
            <h2 className="text-4xl font-black tracking-tight text-fg sm:text-6xl">
              {t("achievements.title")}
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted">
              {t("achievements.lead")}
            </p>

            {fx && total > 1 && (
              <div className="ach-meter" aria-hidden="true">
                <span className="ach-meter-count">
                  {pad(activeIndex + 1)} <i>/ {pad(total)}</i>
                </span>
                <span className="ach-meter-track">
                  <span
                    className="ach-meter-fill"
                    style={{ transform: `scaleX(${(activeIndex + 1) / total})` }}
                  />
                </span>
              </div>
            )}
          </div>

          <div ref={stackRef} className="ach-stack">
            {achiv.map((item, index) => (
              <article
                key={item.id ?? index}
                ref={(el) => (cardsRef.current[index] = el)}
                data-visible="false"
                className="ach-card"
              >
                <div className="ach-card-surface group rounded-2xl border border-line bg-surface p-7 sm:p-9">
                <div className="flex items-start justify-between gap-4">
                  <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-accent-text">
                    {item.type}
                  </span>
                  <span className="text-xs font-semibold text-dim">{item.date}</span>
                </div>
                <h3 className="mt-8 max-w-xl text-xl font-bold text-fg transition group-hover:text-accent-text sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-muted">{item.description}</p>
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-7 inline-flex text-xs font-bold uppercase tracking-wider text-accent transition hover:text-accent-text"
                  >
                    {t("achievements.credential")} →
                  </a>
                )}
                </div>
              </article>
            ))}
          </div>
        </div>

        {loading && achiv.length === 0 && (
          <div className="api-loading-wrap" role="status" aria-live="polite">
            <div className="api-loading">
              <span className="api-loading-spinner" aria-hidden="true" />
              <div>
                <p>{t("achievements.loading")}</p>
                <span>{t("achievements.loadingSub")}</span>
              </div>
            </div>
            <div className="achievement-skeleton">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="achievement-skeleton-card">
                  <div><span /><i /></div>
                  <b /><i /><i /><span />
                </div>
              ))}
            </div>
          </div>
        )}
        {error && <p className="text-sm text-red-400">{error}</p>}

        <Pagination
          page={page}
          totalPages={totalPages}
          totalRows={totalRows}
          limit={PAGE_LIMIT}
          loading={loading}
          onPageChange={changePage}
        />
      </div>
    </section>
  );
}
