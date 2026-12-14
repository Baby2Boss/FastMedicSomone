
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  ShoppingCart,
  Minus,
  Plus,
  ShieldCheck,
  Pill,
} from "lucide-react";

import api from "../services/api";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number | string;
  stock: number;
  imageUrl: string | null;
  requiresPrescription: boolean;
  category: {
    name: string;
  };
}

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        setProduct(response.data.data);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Unable to load this product."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      setAdding(true);
      setError("");
      setSuccess("");

      await api.post("/cart/items", {
        productId: product.id,
        quantity,
      });

      setSuccess(t("addedToCart"));
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message || "Unable to add product to cart."
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7faf8]">
        <p className="text-gray-500">{t("loading")}</p>
      </main>
    );
  }

  if (error && !product) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7faf8] px-5">
        <div className="text-center">
          <Pill size={60} className="mx-auto text-green-300" />

          <h1 className="mt-5 text-2xl font-bold text-[#183b32]">
            {t("productNotFound", "Product not found")}
          </h1>

          <p className="mt-3 text-gray-500">{error}</p>

          <Link
            to="/products"
            className="mt-6 inline-flex rounded-xl bg-green-600 px-6 py-3 font-bold text-white"
          >
            {t("back")} {t("products")}
          </Link>
        </div>
      </main>
    );
  }

  if (!product) return null;

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-12">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex items-center justify-between">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 font-semibold text-green-600"
          >
            <ArrowLeft size={18} />
            {t("back")} {t("products")}
          </Link>

          
        </div>

        <div className="grid gap-12 rounded-3xl bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">

          <div className="flex min-h-[350px] items-center justify-center rounded-2xl bg-green-50">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full max-h-[400px] w-full object-contain p-6"
              />
            ) : (
              <Pill size={100} className="text-green-600" />
            )}
          </div>

          <div className="flex flex-col justify-center">

            <span className="w-fit rounded-full bg-green-100 px-4 py-2 text-xs font-bold text-green-700">
              {product.category?.name || t("productDetails")}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold text-[#183b32]">
              {product.name}
            </h1>

            <p className="mt-4 leading-7 text-gray-500">
              {product.description}
            </p>

            <div className="mt-7">
              <p className="text-sm text-gray-400">{t("price")}</p>

              <p className="mt-1 text-3xl font-extrabold text-green-600">
                {Number(product.price).toLocaleString("fr-FR")} FCFA
              </p>
            </div>

            <p
              className={`mt-4 text-sm font-semibold ${
                product.stock > 0 ? "text-green-600" : "text-red-500"
              }`}
            >
              {product.stock > 0
                ? `${product.stock} ${t("available", "available")}`
                : t("outOfStock")}
            </p>

            <div className="mt-7 flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
                className="rounded-lg border border-gray-200 p-3 disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                <Minus size={18} />
              </button>

              <span className="min-w-10 text-center text-lg font-bold">
                {quantity}
              </span>

              <button
                onClick={() =>
                  setQuantity(Math.min(product.stock, quantity + 1))
                }
                disabled={quantity >= product.stock}
                className="rounded-lg border border-gray-200 p-3 disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus size={18} />
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={adding || product.stock <= 0}
              className="mt-7 flex items-center justify-center gap-3 rounded-xl bg-green-600 px-6 py-4 font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart size={20} />
              {adding ? t("loading") : t("addToCart")}
            </button>

            {success && (
              <div className="mt-4 rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-700">
                {success}

                <Link to="/cart" className="ml-2 underline">
                  {t("viewCart", "View cart")}
                </Link>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                {error}
              </div>
            )}

            {product.requiresPrescription && (
              <div className="mt-6 flex items-center gap-3 rounded-xl bg-orange-50 p-4 text-sm text-orange-800">
                <ShieldCheck size={22} />
                {t("prescriptionRequired")}
              </div>
            )}

          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
