import About from "./partials/About.jsx";
import Experience from "./partials/Experience.jsx";
import Project from "./partials/Project.jsx";
import Achievements from "./partials/Achievements.jsx";
import Contact from "./partials/Contact.jsx";
import TechStack from "./partials/TechStack.jsx";
import { useEffect, useMemo, useState } from "react";
import { usePrefs } from "./i18n/PrefsProvider.jsx";

const railSections = [
  { id: "about", number: "01", labelKey: "rail.about" },
  { id: "experiences", number: "02", labelKey: "rail.experiences" },
  { id: "achievements", number: "03", labelKey: "rail.achievements" },
  { id: "projects", number: "04", labelKey: "rail.projects" },
  { id: "techstacks", number: "05", labelKey: "rail.tech" },
  { id: "contact", number: "06", labelKey: "rail.contact" },
];

function App() {
  const { t } = usePrefs();
  const [activeSection, setActiveSection] = useState("about");
  const railItems = useMemo(
    () => railSections.map((item) => ({ ...item, label: t(item.labelKey) })),
    [t],
  );

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll(".site-section"));
    const navigationSections = railSections
      .map((item) => ({
        id: item.id,
        element: document.getElementById(item.id),
      }))
      .filter((item) => item.element);
    const mobileQuery = window.matchMedia("(max-width: 767px)");

    let frameId = null;
    const parallaxObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-parallax-active", entry.isIntersecting);
        });
      },
      { rootMargin: "100px 0px" },
    );
    sections.forEach((section) => parallaxObserver.observe(section));

    const updateActiveSection = () => {
      frameId = null;
      const viewportCenter = window.innerHeight / 2;
      const sectionMetrics = sections.map((section, index) => {
        const rect = section.getBoundingClientRect();
        const offset = (rect.top + rect.height / 2 - viewportCenter) / window.innerHeight;
        const cappedOffset = Math.max(-1, Math.min(1, offset));
        return {
          element: section,
          top: rect.top,
          parallax: section.dataset.scrollFx === "on" || mobileQuery.matches
            ? 0
            : cappedOffset * (index % 2 === 0 ? -10 : 10),
        };
      });
      const metricsByElement = new Map(
        sectionMetrics.map((metric) => [metric.element, metric]),
      );
      const navigationMetrics = navigationSections.map(({ id, element }) => ({
        id,
        top: metricsByElement.get(element)?.top ?? element.getBoundingClientRect().top,
      }));

      let activeId = railSections[0].id;
      const marker = window.innerHeight * 0.42;
      navigationMetrics.forEach((metric) => {
        if (metric.top <= marker) activeId = metric.id;
      });

      document.documentElement.style.setProperty(
        "--scroll-depth",
        `${window.scrollY}px`,
      );
      document.documentElement.style.setProperty(
        "--orb-one-offset",
        `${window.scrollY * -0.035}px`,
      );
      document.documentElement.style.setProperty(
        "--orb-two-offset",
        `${window.scrollY * -0.055}px`,
      );
      document.documentElement.style.setProperty(
        "--orb-three-offset",
        `${window.scrollY * -0.08}px`,
      );
      sectionMetrics.forEach(({ element, parallax }) => {
        element.style.setProperty("--section-parallax", `${parallax}px`);
      });
      setActiveSection((current) =>
        current === activeId ? current : activeId,
      );
    };

    const handleScroll = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      parallaxObserver.disconnect();
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <main className="site-shell overflow-hidden bg-page text-fg-body">
      <div className="page-grid" aria-hidden="true" />
      <div className="cinematic-background" aria-hidden="true">
        <span className="cinematic-orb cinematic-orb-one" />
        <span className="cinematic-orb cinematic-orb-two" />
        <span className="cinematic-orb cinematic-orb-three" />
        <span className="cinematic-ring cinematic-ring-one" />
        <span className="cinematic-ring cinematic-ring-two" />
      </div>
      <aside className="section-rail" aria-label={t("pagination.label")}>
        <div className="section-rail-line" aria-hidden="true">
          <div
            className="section-rail-progress"
            style={{
              height: `${((railItems.findIndex((item) => item.id === activeSection) + 1) / railItems.length) * 100}%`,
            }}
          />
        </div>
        {railItems.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`section-rail-item ${activeSection === item.id ? "is-active" : ""}`}
            aria-label={`${item.number} ${item.label}`}
          >
            <span className="section-rail-dot" />
            <span className="section-rail-copy">
              <b>{item.number}</b>
              <em>{item.label}</em>
            </span>
          </a>
        ))}
      </aside>
      <About />
      <div className="section-gap" aria-hidden="true" />
      <Experience />
      <div className="section-gap" aria-hidden="true" />
      <Achievements />
      <div className="section-gap" aria-hidden="true" />
      <Project />
      <div className="section-gap" aria-hidden="true" />
      <TechStack />
      <div className="section-gap" aria-hidden="true" />
      <Contact />
    </main>
  );
}

export default App;
