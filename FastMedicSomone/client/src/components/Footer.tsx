
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  MapPin,
  Pill,
  Heart,
  Bot,
  ShieldCheck,
} from "lucide-react";

function Footer() {
  const { t } = useTranslation();

  const linkStyle =
    "w-fit text-green-100 transition-colors duration-200 hover:translate-x-1 hover:text-white";

  return (
    <footer className="bg-[#183b32] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">

        {/* Brand */}
        <div>
          <Link to="/" className="flex w-fit items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-600 shadow-lg">
              <Pill size={26} />
            </div>

            <h2 className="text-xl font-extrabold tracking-tight">
              FastMedicSomone
            </h2>
          </Link>

          <p className="mt-5 max-w-xs text-sm leading-7 text-green-100">
            {t(
              "footerDescription",
              "Your local healthcare partner. Making medicine and healthcare essentials more accessible in Somone."
            )}
          </p>

          <div className="mt-5 flex items-center gap-2 text-sm text-green-200">
            <MapPin size={18} className="shrink-0 text-green-400" />
            <span>Somone, Senegal</span>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-5 text-lg font-bold">
            {t("quickLinks", "Quick links")}
          </h3>

          <div className="flex flex-col gap-3 text-sm">
            <Link to="/" className={linkStyle}>
              {t("home", "Home")}
            </Link>

            <Link to="/products" className={linkStyle}>
              {t("products", "Products")}
            </Link>

            <Link to="/cart" className={linkStyle}>
              {t("cart", "Cart")}
            </Link>

            <Link to="/orders" className={linkStyle}>
              {t("myOrders", "My orders")}
            </Link>

            <Link to="/profile" className={linkStyle}>
              {t("myProfile", "My profile")}
            </Link>

            <Link to="/prescriptions" className={linkStyle}>
              {t("myPrescriptions", "My prescriptions")}
            </Link>

            <Link to="/notifications" className={linkStyle}>
              {t("notificationsTitle", "Notifications")}
            </Link>

            <Link
              to="/ai-assistant"
              className={`flex items-center gap-2 ${linkStyle}`}
            >
              <Bot size={16} />
              {t("aiAssistantTitle", "AI Assistant")}
            </Link>
          </div>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-5 text-lg font-bold">
            {t("contactUs", "Contact us")}
          </h3>

          <div className="flex flex-col gap-4 text-sm text-green-100">
            <div className="flex items-center gap-3">
              <MapPin size={19} className="shrink-0 text-green-400" />
              <span>Somone, Senegal</span>
            </div>

            <p className="leading-7 text-green-200">
              {t(
                "contactNotice",
                "Contact details will be available here soon."
              )}
            </p>
          </div>
        </div>

        {/* Health Information */}
        <div>
          <h3 className="mb-5 flex items-center gap-2 text-lg font-bold">
            <ShieldCheck size={20} className="text-green-400" />
            {t("healthInformation", "Health information")}
          </h3>

          <p className="text-sm leading-7 text-green-100">
            {t(
              "footerDisclaimer",
              "Information provided by FastMedicSomone is for educational purposes and does not replace professional medical advice. Always consult a qualified healthcare professional."
            )}
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-center text-sm text-green-200 sm:flex-row">
          <p>
            © {new Date().getFullYear()} FastMedicSomone.{" "}
            {t("allRightsReserved", "All rights reserved.")}
          </p>

          <p className="flex items-center gap-2">
            {t("madeWith", "Made with")}
            <Heart
              size={15}
              className="fill-red-400 text-red-400"
            />
            {t("inSomone", "in Somone, Senegal")}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
