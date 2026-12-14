
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Search,
  Pill,
  SlidersHorizontal,
  ShoppingBag,
} from "lucide-react";

import api from "../services/api";

interface Product {
  id: number;
  name: string;
  description: string;
  category: {
    id: number;
    name: string;
  };
  price: number | string;
  stock: number;
  imageUrl: string | null;
  isAvailable: boolean;
  requiresPrescription: boolean;
}

const categories = [
  { key: "allProducts", value: "All products" },
  { key: "painFever", value: "Pain & Fever Relief" },
  { key: "firstAid", value: "First Aid" },
  { key: "vitamins", value: "Vitamins & Supplements" },
  { key: "babyCare", value: "Baby Care" },
  { key: "personalCare", value: "Personal Hygiene" },
  { key: "medicalEquipment", value: "Medical Equipment" },
  { key: "respiratoryCare", value: "Cold & Respiratory Care" },
  { key: "digestiveHealth", value: "Digestive Health" },
];

function Products() {
  const { t } = useTranslation();

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All products");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/products");

        const productData = response.data.data;

        setProducts(Array.isArray(productData) ? productData : []);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Unable to load products."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter((product) => {
    const categoryName = product.category?.name || "";

    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.description?.toLowerCase().includes(search.toLowerCase()) ||
      categoryName.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All products" ||
      categoryName === category;

    return matchesSearch && matchesCategory && product.isAvailable;
  });

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-12">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-10">
          <p className="font-bold tracking-widest text-green-600">
            FASTMEDICSOMONE
          </p>

          <h1 className="mt-3 text-4xl font-extrabold text-[#183b32]">
            {t("allProducts")}
          </h1>

          <p className="mt-3 text-gray-500">
            {t("categoriesDescription")}
          </p>
        </div>

        {/* Search */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4">
            <Search className="text-gray-400" size={20} />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("search")}
              className="w-full py-4 outline-none"
            />
          </div>

          <div className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-4 font-semibold text-[#183b32]">
            <SlidersHorizontal size={19} />
            {t("filters", "Filters")}
          </div>
        </div>

        {/* Categories */}
        <div className="mb-10 flex flex-wrap gap-3">
          {categories.map((item) => (
            <button
              key={item.value}
              onClick={() => setCategory(item.value)}
              className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                category === item.value
                  ? "bg-green-600 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-green-600"
              }`}
            >
              {t(item.key, item.value)}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-20 text-center text-gray-500">
            {t("loading")}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl bg-red-50 p-6 text-center text-red-600">
            {error}
          </div>
        )}

        {/* Empty catalogue */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-green-100 text-green-600">
              <Pill size={38} />
            </div>

            <h2 className="mt-6 text-2xl font-bold text-[#183b32]">
              {t("noProducts", "No products found")}
            </h2>

            <p className="mx-auto mt-3 max-w-md text-gray-500">
              {t(
                "tryAnotherSearch",
                "Try another search or select a different category."
              )}
            </p>
          </div>
        )}

        {/* Product cards */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-52 items-center justify-center bg-gray-50">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-contain p-4"
                    />
                  ) : (
                    <Pill size={60} className="text-green-200" />
                  )}
                </div>

                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-green-600">
                    {product.category?.name}
                  </p>

                  <h2 className="mt-2 text-lg font-bold text-[#183b32]">
                    {product.name}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                    {product.description}
                  </p>

                  {product.requiresPrescription && (
                    <p className="mt-2 text-xs font-semibold text-orange-600">
                      {t("prescriptionRequired", "Prescription required")}
                    </p>
                  )}

                  <p className="mt-4 text-xl font-extrabold text-[#183b32]">
                    {Number(product.price).toLocaleString("fr-FR")} FCFA
                  </p>

                  <p
                    className={`mt-2 text-xs font-semibold ${
                      product.stock > 0
                        ? "text-green-600"
                        : "text-red-500"
                    }`}
                  >
                    {product.stock > 0
                      ? `${product.stock} ${t("available", "available")}`
                      : t("outOfStock")}
                  </p>

                  <Link
                    to={`/products/${product.id}`}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 font-bold text-white hover:bg-green-700"
                  >
                    <ShoppingBag size={18} />
                    {t("viewProduct", "View product")}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Product count */}
        <div className="mt-8 text-center text-sm text-gray-400">
          {t("showing", "Showing")} {filteredProducts.length}{" "}
          {t("products", "products").toLowerCase()}
          {search && ` ${t("matching", "matching")} "${search}"`}
        </div>

      </div>
    </main>
  );
}

export default Products;
