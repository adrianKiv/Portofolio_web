import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_LANG, LANGUAGES, translations } from "./dictionary";

const PrefsContext = createContext(null);

const LANG_KEY = "portfolio:lang";
const THEME_KEY = "theme";
const THEMES = ["dark", "light"];
const FADE_MS = 420;

function readStored(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function store(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode) — keep in-memory state only */
  }
}

function initialTheme() {
  const stored = readStored(THEME_KEY);
  if (THEMES.includes(stored)) return stored;
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function initialLang() {
  const stored = readStored(LANG_KEY);
  return LANGUAGES.includes(stored) ? stored : DEFAULT_LANG;
}

function paintTheme(theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  store(THEME_KEY, theme);
}

export function PrefsProvider({ children }) {
  const [theme, setThemeState] = useState(initialTheme);
  const [lang, setLangState] = useState(initialLang);

  useEffect(() => {
    paintTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    store(LANG_KEY, lang);
  }, [lang]);

  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;

    // Colors are driven by CSS variables, so a short cross-fade is enough.
    root.classList.add("theme-fade");
    window.clearTimeout(toggleTheme.timer);
    toggleTheme.timer = window.setTimeout(() => {
      root.classList.remove("theme-fade");
    }, FADE_MS + 60);

    setThemeState(next);
  }, [theme]);

  const setLang = useCallback((next) => {
    if (LANGUAGES.includes(next)) setLangState(next);
  }, []);

  const value = useMemo(() => {
    const dict = translations[lang] ?? translations[DEFAULT_LANG];
    const pick = (source, path) =>
      path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), source);

    // Fallback ke kamus default supaya tidak pernah render "undefined".
    const t = (path) => {
      const value = pick(dict, path);
      if (value !== undefined) return value;
      const fallback = pick(translations[DEFAULT_LANG], path);
      return fallback !== undefined ? fallback : path;
    };

    return {
      lang,
      setLang,
      theme,
      isDark: theme === "dark",
      toggleTheme,
      t,
      dict,
    };
  }, [lang, theme, setLang, toggleTheme]);

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const context = useContext(PrefsContext);
  if (!context) throw new Error("usePrefs must be used inside <PrefsProvider>");
  return context;
}
