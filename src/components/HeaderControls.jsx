import { FiMoon, FiSun } from "react-icons/fi";
import { usePrefs } from "../i18n/PrefsProvider";

function LanguageSwitch({ lang, setLang, label }) {
  return (
    <div className="lang-switch" data-lang={lang} role="group" aria-label={label}>
      <span className="lang-switch-thumb" aria-hidden="true" />
      {["id", "en"].map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className="lang-switch-option"
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export default function HeaderControls() {
  const { lang, setLang, isDark, toggleTheme, t } = usePrefs();

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <LanguageSwitch lang={lang} setLang={setLang} label={t("prefs.language")} />
      <button
        type="button"
        onClick={toggleTheme}
        className="icon-switch"
        aria-label={t("prefs.theme")}
        title={isDark ? "Light mode" : "Dark mode"}
      >
        {isDark ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
      </button>
    </div>
  );
}
