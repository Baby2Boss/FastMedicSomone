
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, SearchX } from "lucide-react";


function NotFound() {
  const { t } = useTranslation();

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7faf8] px-5">
      <div className="max-w-lg text-center">

        <div className="flex justify-end">
          
        </div>

        <div className="mx-auto mt-8 flex h-24 w-24 items-center justify-center rounded-3xl bg-green-100 text-green-600">
          <SearchX size={48} />
        </div>

        <h1 className="mt-8 text-7xl font-extrabold text-green-600">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-bold text-[#183b32]">
          {t("pageNotFound", "Page not found")}
        </h2>

        <p className="mt-4 leading-7 text-gray-500">
          {t(
            "pageNotFoundDescription",
            "Sorry, the page you are looking for doesn't exist or may have been moved."
          )}
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-3 rounded-xl bg-green-600 px-7 py-4 font-bold text-white hover:bg-green-700"
        >
          <ArrowLeft size={18} />
          {t("backToHomepage", "Back to homepage")}
        </Link>

      </div>
    </main>
  );
}

export default NotFound;
