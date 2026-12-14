
import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  MapPin,
  CreditCard,
  ShoppingBag,
  ArrowLeft,
  Truck,
} from "lucide-react";

import api from "../services/api";

interface Address {
  id: number;
  label: string | null;
  recipientName: string;
  phone: string;
  streetAddress: string;
  city: string;
  deliveryInstructions: string | null;
  isDefault: boolean;
}

interface CartItem {
  id: number;
  quantity: number;
  product: {
    name: string;
    price: number | string;
  };
}

interface CartData {
  items: CartItem[];
  subtotal: number;
  itemCount: number;
}

function Checkout() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [cart, setCart] = useState<CartData | null>(null);
  const [selectedAddress, setSelectedAddress] = useState("");

  const [addingAddress, setAddingAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("CASH_ON_DELIVERY");

  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");

  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchCheckoutData = async () => {
      try {
        const [cartResponse, addressResponse] = await Promise.all([
          api.get("/cart"),
          api.get("/addresses"),
        ]);

        setCart(cartResponse.data.data);

        const savedAddresses: Address[] = addressResponse.data.data;

        setAddresses(savedAddresses);

        const defaultAddress = savedAddresses.find(
          (address) => address.isDefault
        );

        if (defaultAddress) {
          setSelectedAddress(String(defaultAddress.id));
        } else if (savedAddresses.length > 0) {
          setSelectedAddress(String(savedAddresses[0].id));
        } else {
          setAddingAddress(true);
        }
      } catch (err: any) {
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.message ||
            "Unable to load checkout information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCheckoutData();
  }, [navigate]);

  const handlePlaceOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setError("");
      setSuccess("");
      setPlacingOrder(true);

      if (!cart || cart.items.length === 0) {
        setError(t("emptyCart"));
        return;
      }

      let addressId = Number(selectedAddress);

      // Create a new address if the customer chooses to add one
      if (addingAddress) {
        if (!recipientName.trim() || !phone.trim() || !streetAddress.trim()) {
          setError(t("completeAddressFields", "Please complete all required delivery address fields."));
          return;
        }

        const addressResponse = await api.post("/addresses", {
          recipientName,
          phone,
          streetAddress,
          city: "Somone",
          deliveryInstructions,
          isDefault: addresses.length === 0,
        });

        addressId = addressResponse.data.data.id;
      }

      if (!addressId || !Number.isInteger(addressId)) {
        setError(t("selectValidAddress", "Please select a valid delivery address."));
        return;
      }

      // Create the order
      await api.post("/orders", {
        addressId,
      });

      setSuccess(t("orderSuccess"));

    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message || t("orderError", "Unable to place your order.")
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7faf8]">
        <div className="text-center">
          <div className="mb-5 flex justify-center">
    
          </div>
          <p className="text-gray-500">{t("loading")}</p>
        </div>
      </main>
    );
  }

  if (error && !cart) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7faf8] px-5">
        <div className="text-center">
          <div className="mb-5 flex justify-center">
            
          </div>

          <h1 className="text-2xl font-bold text-[#183b32]">
            {t("checkoutError", "Unable to load checkout")}
          </h1>

          <p className="mt-3 text-red-500">{error}</p>

          <Link
            to="/cart"
            className="mt-6 inline-flex rounded-xl bg-green-600 px-6 py-3 font-bold text-white"
          >
            {t("back")} {t("shoppingCart")}
          </Link>
        </div>
      </main>
    );
  }

  if (success) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7faf8] px-5">
        <div className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="mb-5 flex justify-center">
            
          </div>

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
            <ShoppingBag size={38} />
          </div>

          <h1 className="mt-6 text-2xl font-extrabold text-[#183b32]">
            {t("orderSuccess")}
          </h1>

          <p className="mt-3 text-gray-500">{success}</p>

          <Link
            to="/orders"
            className="mt-7 inline-flex rounded-xl bg-green-600 px-6 py-4 font-bold text-white hover:bg-green-700"
          >
            {t("viewMyOrders", "View my orders")}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-12">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex items-center justify-between">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 font-semibold text-green-600"
          >
            <ArrowLeft size={18} />
            {t("back")} {t("shoppingCart")}
          </Link>

          
        </div>

        <h1 className="text-4xl font-extrabold text-[#183b32]">
          {t("checkout")}
        </h1>

        <p className="mt-3 text-gray-500">
          {t("checkoutDescription", "Complete your delivery information and payment method.")}
        </p>

        {error && (
          <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {!cart || cart.items.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white p-8 text-center shadow-sm">
            <ShoppingBag size={40} className="mx-auto text-green-400" />

            <h2 className="mt-4 text-xl font-bold text-[#183b32]">
              {t("emptyCart")}
            </h2>

            <Link
              to="/products"
              className="mt-5 inline-flex rounded-xl bg-green-600 px-6 py-3 font-bold text-white"
            >
              {t("exploreProducts")}
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder}>
            <div className="mt-10 grid gap-8 lg:grid-cols-3">

              <div className="space-y-7 lg:col-span-2">

                {/* Delivery address */}
                <section className="rounded-2xl bg-white p-7 shadow-sm">
                  <div className="mb-6 flex items-center gap-3">
                    <MapPin className="text-green-600" size={23} />

                    <h2 className="text-xl font-bold text-[#183b32]">
                      {t("deliveryAddress")}
                    </h2>
                  </div>

                  {addresses.length > 0 && !addingAddress && (
                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        {t("chooseSavedAddress", "Choose a saved address")}
                      </label>

                      <select
                        value={selectedAddress}
                        onChange={(e) => setSelectedAddress(e.target.value)}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-4 outline-green-600"
                      >
                        {addresses.map((address) => (
                          <option key={address.id} value={address.id}>
                            {address.label || address.streetAddress}
                            {address.isDefault
                              ? ` (${t("default", "Default")})`
                              : ""}
                          </option>
                        ))}
                      </select>

                      {addresses.map((address) =>
                        String(address.id) === selectedAddress ? (
                          <div
                            key={address.id}
                            className="mt-4 rounded-xl bg-green-50 p-4 text-sm text-green-900"
                          >
                            <p className="font-bold">
                              {address.recipientName}
                            </p>
                            <p className="mt-1">{address.phone}</p>
                            <p className="mt-1">{address.streetAddress}</p>
                            <p className="mt-1">{address.city}</p>

                            {address.deliveryInstructions && (
                              <p className="mt-2 text-green-700">
                                {address.deliveryInstructions}
                              </p>
                            )}
                          </div>
                        ) : null
                      )}
                    </div>
                  )}

                  {addingAddress && (
                    <div className="grid gap-5 sm:grid-cols-2">

                      <div>
                        <label className="mb-2 block text-sm font-semibold">
                          {t("recipientName")} *
                        </label>

                        <input
                          required
                          value={recipientName}
                          onChange={(e) => setRecipientName(e.target.value)}
                          type="text"
                          placeholder={t("fullNamePlaceholder", "Your full name")}
                          className="w-full rounded-xl border border-gray-200 px-4 py-4 outline-green-600"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold">
                          {t("phone")} *
                        </label>

                        <input
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          type="tel"
                          placeholder="+221 77 000 00 00"
                          className="w-full rounded-xl border border-gray-200 px-4 py-4 outline-green-600"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-semibold">
                          {t("streetAddress")} *
                        </label>

                        <input
                          required
                          value={streetAddress}
                          onChange={(e) => setStreetAddress(e.target.value)}
                          type="text"
                          placeholder={t("addressPlaceholder", "House, street or neighborhood in Somone")}
                          className="w-full rounded-xl border border-gray-200 px-4 py-4 outline-green-600"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-semibold">
                          {t("deliveryInstructions")}
                        </label>

                        <textarea
                          value={deliveryInstructions}
                          onChange={(e) =>
                            setDeliveryInstructions(e.target.value)
                          }
                          rows={3}
                          placeholder={t("instructionsPlaceholder", "Landmarks or delivery instructions...")}
                          className="w-full rounded-xl border border-gray-200 px-4 py-4 outline-green-600"
                        />
                      </div>

                      <p className="text-sm text-gray-500 sm:col-span-2">
                        {t("addressSavedNotice", "Your new address will be saved to your account.")}
                        {" "}
                        {t("city")}: Somone.
                      </p>
                    </div>
                  )}

                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAddingAddress(!addingAddress)}
                      className="mt-5 font-semibold text-green-600 hover:underline"
                    >
                      {addingAddress
                        ? t("chooseSavedAddress", "Choose a saved address")
                        : `+ ${t("addAddress")}`}
                    </button>
                  )}

                  <div className="mt-5 flex items-start gap-3 rounded-xl bg-green-50 p-4 text-sm text-green-800">
                    <Truck size={21} />

                    {t("somoneDeliveryNotice", "Delivery is currently available within our Somone service area.")}
                  </div>
                </section>

                {/* Payment method */}
                <section className="rounded-2xl bg-white p-7 shadow-sm">

                  <div className="mb-6 flex items-center gap-3">
                    <CreditCard className="text-green-600" size={23} />

                    <h2 className="text-xl font-bold text-[#183b32]">
                      {t("paymentMethod")}
                    </h2>
                  </div>

                  <div className="space-y-4">
                    {[
                      {
                        label: t("cashOnDelivery", "Cash on delivery"),
                        value: "CASH_ON_DELIVERY",
                      },
                      { label: "Wave", value: "WAVE" },
                      { label: "Orange Money", value: "ORANGE_MONEY" },
                      {
                        label: t("bankCard", "Bank card"),
                        value: "CARD",
                      },
                    ].map((method) => (
                      <label
                        key={method.value}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                          paymentMethod === method.value
                            ? "border-green-500 bg-green-50"
                            : "border-gray-200"
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={method.value}
                          checked={paymentMethod === method.value}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="accent-green-600"
                        />

                        <span className="font-semibold text-[#183b32]">
                          {method.label}
                        </span>
                      </label>
                    ))}
                  </div>

                  <p className="mt-4 text-xs text-gray-400">
                    {t("paymentNotConnected", "Payment processing will be connected separately. Your selected method is not submitted to the order API yet.")}
                  </p>
                </section>
              </div>

              {/* Order summary */}
              <aside className="h-fit rounded-2xl bg-white p-7 shadow-sm">

                <div className="flex items-center gap-3">
                  <ShoppingBag className="text-green-600" size={22} />

                  <h2 className="text-xl font-bold text-[#183b32]">
                    {t("orderSummary", "Order summary")}
                  </h2>
                </div>

                <div className="mt-7 space-y-4 text-sm">

                  {cart.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-3 text-gray-500"
                    >
                      <span>
                        {item.product.name} × {item.quantity}
                      </span>

                      <span className="shrink-0">
                        {(Number(item.product.price) * item.quantity).toLocaleString("fr-FR")} FCFA
                      </span>
                    </div>
                  ))}

                  <div className="border-t border-gray-100 pt-4">
                    <div className="flex justify-between text-gray-500">
                      <span>{t("subtotal")}</span>

                      <span>
                        {cart.subtotal.toLocaleString("fr-FR")} FCFA
                      </span>
                    </div>

                    <div className="mt-4 flex justify-between text-gray-500">
                      <span>{t("deliveryFee", "Delivery fee")}</span>
                      <span>0 FCFA</span>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <div className="flex justify-between font-bold text-[#183b32]">
                      <span>{t("total")}</span>

                      <span>
                        {cart.subtotal.toLocaleString("fr-FR")} FCFA
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={placingOrder}
                  className="mt-7 w-full rounded-xl bg-green-600 py-4 font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {placingOrder
                    ? t("placingOrder", "Placing order...")
                    : t("placeOrder")}
                </button>

                <p className="mt-4 text-center text-xs text-gray-400">
                  {t("orderConfirmationNotice", "Your order will be confirmed after the required checks.")}
                </p>

              </aside>
            </div>
          </form>
        )}

      </div>
    </main>
  );
}

export default Checkout;
