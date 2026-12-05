import GBRLOGO from "../assets/images/logo.png";
import { usePrefs } from "../i18n/PrefsProvider.jsx";

function Footer() {
  const { t } = usePrefs();

  return (
    <footer className="border-t border-line bg-page">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
        <a href="#" className="flex items-center gap-3 text-sm font-bold text-fg">
          <img src={GBRLOGO} className="h-8 w-8 rounded-full object-cover" alt="Adrian Mulianto" />
          ADRIAN MULIANTO
        </a>
        <div className="text-xs text-dim">
          © 2026 · {t("footer.built")}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
