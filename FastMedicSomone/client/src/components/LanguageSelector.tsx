
import { useTranslation } from "react-i18next";

function LanguageSelector() {
  const { i18n } = useTranslation();

  const currentLanguage = i18n.language.startsWith("fr") ? "fr" : "en";

  const changeLanguage = (language: "en" | "fr") => {
    if (currentLanguage !== language) {
      i18n.changeLanguage(language);
    }
  };

  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white p-1 shadow-sm"
      role="group"
      aria-label="Select language"
    >
      <button
        type="button"
        onClick={() => changeLanguage("en")}
        aria-label="Switch to English"
        aria-pressed={currentLanguage === "en"}
        className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${
          currentLanguage === "en"
            ? "bg-green-700 text-white shadow-sm"
            : "text-gray-600 hover:bg-green-50 hover:text-green-700"
        }`}
      >
        EN
      </button>

      <button
        type="button"
        onClick={() => changeLanguage("fr")}
        aria-label="Passer en français"
        aria-pressed={currentLanguage === "fr"}
        className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${
          currentLanguage === "fr"
            ? "bg-green-700 text-white shadow-sm"
            : "text-gray-600 hover:bg-green-50 hover:text-green-700"
        }`}
      >
        FR
      </button>
    </div>
  );
}

export default LanguageSelector;
