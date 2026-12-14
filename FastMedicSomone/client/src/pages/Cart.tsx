
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ShoppingCart,
  ArrowRight,
  Trash2,
  Minus,
  Plus,
} from "lucide-react";

import api from "../services/api";

interface CartItem {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    price: number | string;
    stock: number;
    imageUrl: string | null;
  };
}

interface CartData {
  items: CartItem[];
  subtotal: number;
  itemCount: number;
}

function Cart() {
  const { t } = useTranslation();

  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState<number | null>(null);

  const fetchCart = async () => {
    try {
      const response = await api.get("/cart");
      setCart(response.data.data);
      setError("");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to load your cart."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (item: CartItem, quantity: number) => {
    if (quantity < 1 || quantity > item.product.stock) return;

    try {
      setUpdating(item.id);
      await api.put(`/cart/items/${item.id}`, { quantity });
      await fetchCart();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to update quantity."
      );
    } finally {
      setUpdating(null);
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      setUpdating(itemId);
      await api.delete(`/cart/items/${itemId}`);
      await fetchCart();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to remove product."
      );
    } finally {
      setUpdating(null);
    }
  };

  const subtotal = cart?.subtotal ?? 0;

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-12">
      <div className="mx-auto max-w-6xl">

        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-extrabold text-[#183b32]">
            {t("shoppingCart")}
          </h1>

          
        </div>

        <p className="mt-3 text-gray-500">
          {t("cartDescription", "Review your selected healthcare products.")}
        </p>

        {loading && (
          <p className="mt-10 text-center text-gray-500">
            {t("loading")}
          </p>
        )}

        {!loading && error && (
          <div className="mt-8 rounded-xl bg-red-50 p-5 text-red-600">
            {error}
            <button
              onClick={fetchCart}
              className="ml-3 font-bold underline"
            >
              {t("tryAgain")}
            </button>
          </div>
        )}

        {!loading && !error && cart && (
          <div className="mt-10 grid gap-8 lg:grid-cols-3">

            {/* Cart items */}
            <div className="space-y-5 lg:col-span-2">

              {cart.items.length === 0 ? (
                <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-green-100 text-green-600">
                    <ShoppingCart size={38} />
                  </div>

                  <h2 className="mt-6 text-2xl font-bold text-[#183b32]">
                    {t("emptyCart")}
                  </h2>

                  <p className="mt-3 text-gray-500">
                    {t("emptyCartDescription", "You haven't added any products to your cart yet.")}
                  </p>

                  <Link
                    to="/products"
                    className="mt-7 inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-4 font-bold text-white hover:bg-green-700"
                  >
                    {t("exploreProducts")}
                    <ArrowRight size={18} />
                  </Link>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm sm:flex-row sm:items-center"
                  >
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-green-50">
                      {item.product.imageUrl ? (
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="h-full w-full rounded-xl object-contain"
                        />
                      ) : (
                        <ShoppingCart size={35} className="text-green-300" />
                      )}
                    </div>

                    <div className="flex-1">
                      <h3 className="font-bold text-[#183b32]">
                        {item.product.name}
                      </h3>

                      <p className="mt-2 font-semibold text-green-600">
                        {Number(item.product.price).toLocaleString("fr-FR")} FCFA
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {item.product.stock} {t("available", "available")}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        disabled={
                          updating === item.id || item.quantity <= 1
                        }
                        onClick={() =>
                          updateQuantity(item, item.quantity - 1)
                        }
                        className="rounded-lg border border-gray-200 p-2 disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={16} />
                      </button>

                      <span className="min-w-6 text-center font-bold">
                        {item.quantity}
                      </span>

                      <button
                        disabled={
                          updating === item.id ||
                          item.quantity >= item.product.stock
                        }
                        onClick={() =>
                          updateQuantity(item, item.quantity + 1)
                        }
                        className="rounded-lg border border-gray-200 p-2 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus size={16} />
                      </button>

                      <button
                        disabled={updating === item.id}
                        onClick={() => removeItem(item.id)}
                        className="ml-2 rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-40"
                        aria-label={t("remove")}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <p className="font-bold text-[#183b32]">
                      {(Number(item.product.price) * item.quantity).toLocaleString("fr-FR")} FCFA
                    </p>
                  </div>
                ))
              )}

            </div>

            {/* Order summary */}
            <aside className="h-fit rounded-2xl bg-white p-7 shadow-sm">

              <h2 className="text-xl font-bold text-[#183b32]">
                {t("orderSummary", "Order summary")}
              </h2>

              <div className="mt-7 space-y-4 text-sm">

                <div className="flex justify-between text-gray-500">
                  <span>{t("items", "Items")}</span>
                  <span>{cart.itemCount}</span>
                </div>

                <div className="flex justify-between text-gray-500">
                  <span>{t("subtotal")}</span>
                  <span>
                    {subtotal.toLocaleString("fr-FR")} FCFA
                  </span>
                </div>

                <div className="flex justify-between text-gray-500">
                  <span>{t("deliveryFee", "Delivery fee")}</span>
                  <span>{t("toBeCalculated", "To be calculated")}</span>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <div className="flex justify-between font-bold text-[#183b32]">
                    <span>{t("total")}</span>
                    <span>
                      {subtotal.toLocaleString("fr-FR")} FCFA
                    </span>
                  </div>
                </div>

              </div>

              <Link
                to="/checkout"
                onClick={(e) => {
                  if (cart.items.length === 0) e.preventDefault();
                }}
                className={`mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-4 text-center font-bold text-white hover:bg-green-700 ${
                  cart.items.length === 0
                    ? "pointer-events-none opacity-50"
                    : ""
                }`}
              >
                {t("proceedToCheckout", "Proceed to checkout")}
                <ArrowRight size={18} />
              </Link>

              <p className="mt-4 text-center text-xs text-gray-400">
                {t("somoneDeliveryNotice", "Your delivery address must be within our Somone service area.")}
              </p>

            </aside>

          </div>
        )}

      </div>
    </main>
  );
}

export default Cart;
