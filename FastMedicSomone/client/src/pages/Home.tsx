
import {
  ArrowRight,
  Heart,
  MapPin,
  Pill,
  Search,
  ShieldCheck,
  Truck,
  Bot,
  MessageCircle,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

function Home() {
  const { t } = useTranslation();

  return (
    <main className="min-h-screen bg-[#f7faf8]">

      {/* Header */}
      <header className="mx-auto flex max-w-7xl justify-end px-6 pt-6">
        
      </header>

      {/* Hero section */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2">

        <div>
          <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-700">
            {t("welcome")}
          </span>

          <h1 className="mt-7 text-5xl font-extrabold leading-tight text-[#183b32] md:text-6xl">
            {t("subtitle")}
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-gray-500">
            {t(
              "heroDescription",
              "Order your medicines and healthcare essentials from home. FastMedicSomone brings your pharmacy closer to you."
            )}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/products"
              className="flex items-center gap-2 rounded-xl bg-green-600 px-7 py-4 font-bold text-white hover:bg-green-700"
            >
              {t("products")}
              <ArrowRight size={18} />
            </Link>

            <a
              href="#categories"
              className="rounded-xl border border-gray-200 bg-white px-7 py-4 font-bold text-[#183b32]"
            >
              {t("discoverCategories", "Discover categories")}
            </a>
          </div>

          <div className="mt-8 flex items-center gap-2 text-sm text-gray-500">
            <MapPin size={18} className="text-green-600" />
            {t("deliveringIn", "Delivering in Somone, Senegal")}
          </div>
        </div>

        {/* Hero visual */}
        <div className="flex min-h-[400px] items-center justify-center rounded-[35px] bg-green-100 p-8">
          <div className="w-full max-w-sm rounded-3xl bg-white p-10 text-center shadow-xl">
            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-3xl bg-green-100 text-green-600">
              <Pill size={65} />
            </div>

            <h2 className="mt-7 text-2xl font-extrabold text-[#183b32]">
              FastMedicSomone
            </h2>

            <p className="mt-3 text-gray-500">
              {t("localPartner", "Your local healthcare partner.")}
            </p>

            <div className="mt-8 flex items-center justify-center gap-3 rounded-xl bg-green-50 p-4">
              <Truck className="text-green-600" />
              <span className="font-semibold text-[#183b32]">
                {t("deliveryService", "Local medicine delivery")}
              </span>
            </div>
          </div>
        </div>

      </section>

      {/* Search */}
      <section className="mx-auto max-w-4xl px-6 pb-16">
        <div className="flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-lg sm:flex-row">
          <div className="flex flex-1 items-center gap-3 px-4">
            <Search className="text-gray-400" />

            <input
              type="search"
              placeholder={t("search")}
              className="w-full py-3 outline-none"
            />
          </div>

          <Link
            to="/products"
            className="rounded-xl bg-green-600 px-8 py-4 text-center font-bold text-white hover:bg-green-700"
          >
            {t("searchButton", "Search")}
          </Link>
        </div>
      </section>

      {/* AI Pharmacy Assistant */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="overflow-hidden rounded-3xl bg-[#183b32] p-8 text-white shadow-lg md:p-12">
          <div className="grid items-center gap-8 md:grid-cols-2">

            <div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-green-300">
                <Bot size={32} />
              </div>

              <h2 className="mt-6 text-3xl font-extrabold">
                {t("aiAssistantTitle", "Pharmacy Assistant")}
              </h2>

              <p className="mt-4 max-w-lg leading-7 text-green-100">
                {t(
                  "aiHomeDescription",
                  "Have questions about medicines or general health information? Our AI assistant can help explain things in simple language."
                )}
              </p>

              <Link
                to="/ai-assistant"
                className="mt-7 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-4 font-bold text-[#183b32] transition hover:bg-green-50"
              >
                <MessageCircle size={20} />
                {t("chatWithAssistant", "Chat with assistant")}
                <ArrowRight size={18} />
              </Link>

              <p className="mt-4 text-xs text-green-200">
                {t(
                  "aiHomeDisclaimer",
                  "Educational information only. Not a replacement for professional medical advice."
                )}
              </p>
            </div>

            <div className="flex justify-center">
              <div className="flex h-52 w-52 items-center justify-center rounded-full bg-white/10">
                <div className="flex h-36 w-36 items-center justify-center rounded-full bg-white text-green-700">
                  <Bot size={85} />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-6">

          <div className="mb-12 text-center">
            <h2 className="text-3xl font-extrabold text-[#183b32]">
              {t("categoriesTitle", "Explore our categories")}
            </h2>

            <p className="mt-3 text-gray-500">
              {t(
                "categoriesDescription",
                "Find the healthcare products you need."
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">

            {[
              {
                name: t("medicines", "Medicines"),
                icon: Pill,
              },
              {
                name: t("vitamins", "Vitamins"),
                icon: Heart,
              },
              {
                name: t("personalCare", "Personal care"),
                icon: ShieldCheck,
              },
              {
                name: t("firstAid", "First aid"),
                icon: Truck,
              },
            ].map((category) => {
              const Icon = category.icon;

              return (
                <Link
                  to="/products"
                  key={category.name}
                  className="rounded-2xl border border-gray-100 bg-[#f8fbf9] p-7 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-green-100 text-green-600">
                    <Icon size={28} />
                  </div>

                  <h3 className="font-bold text-[#183b32]">
                    {category.name}
                  </h3>

                  <p className="mt-3 text-sm font-semibold text-green-600">
                    {t("explore", "Explore products")} →
                  </p>
                </Link>
              );
            })}

          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-8 md:grid-cols-3">

          {[
            {
              title: t("localDelivery", "Local delivery"),
              description: t(
                "localDeliveryDescription",
                "Convenient delivery within our Somone service area."
              ),
              icon: Truck,
            },
            {
              title: t("trustedPharmacy", "Trusted pharmacy"),
              description: t(
                "trustedPharmacyDescription",
                "Healthcare products handled with professional care."
              ),
              icon: ShieldCheck,
            },
            {
              title: t("easyOrdering", "Easy ordering"),
              description: t(
                "easyOrderingDescription",
                "A simple experience designed for everyone."
              ),
              icon: Heart,
            },
          ].map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-2xl bg-white p-8 shadow-sm"
              >
                <Icon size={35} className="text-green-600" />

                <h3 className="mt-5 text-xl font-bold text-[#183b32]">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-gray-500">
                  {feature.description}
                </p>
              </div>
            );
          })}

        </div>
      </section>

    </main>
  );
}

export default Home;
