
import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Package,
  Truck,
  Clock,
  CheckCircle,
  ArrowRight,
  XCircle,
  Loader2,
  AlertTriangle,
  X
} from "lucide-react";

import api from "../services/api";

interface OrderItem {
  id: number;
  productName: string;
  quantity: number;
  lineTotal: number;
}

interface Order {
  id: number;
  status: string;
  totalAmount: number;
  currency: string;
  createdAt: string;
  items: OrderItem[];
}

function Orders() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<number | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/orders");
      setOrders(response.data.data || []);
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          t("unableToLoadOrders", "Unable to load your orders.")
      );
    } finally {
      setLoading(false);
    }
  }, [navigate, t]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async () => {
    if (selectedOrder === null) return;

    try {
      setCancellingId(selectedOrder);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/orders/${selectedOrder}/cancel`
      );

      setSuccess(
        response.data.message ||
          t("orderCancelledSuccessfully", "Order cancelled successfully!")
      );

      setSelectedOrder(null);

      await fetchOrders();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          t("cancelOrderFailed", "Unable to cancel this order.")
      );
    } finally {
      setCancellingId(null);
    }
  };

  const filters = [
    { label: t("allOrders", "All orders"), value: "ALL" },
    { label: t("pending", "Pending"), value: "PENDING" },
    { label: t("processing", "Processing"), value: "PROCESSING" },
    { label: t("delivered", "Delivered"), value: "DELIVERED" },
    { label: t("cancelled", "Cancelled"), value: "CANCELLED" }
  ];

  const filteredOrders = orders.filter((order) => {
    if (filter === "ALL") return true;

    if (filter === "PENDING") {
      return [
        "PENDING",
        "AWAITING_PRESCRIPTION"
      ].includes(order.status);
    }

    if (filter === "PROCESSING") {
      return [
        "CONFIRMED",
        "PREPARING",
        "OUT_FOR_DELIVERY"
      ].includes(order.status);
    }

    return order.status === filter;
  });

  const getStatusLabel = (status: string) => {
    const statusTranslations: Record<string, string> = {
      PENDING: t("pending", "Pending"),
      AWAITING_PRESCRIPTION: t("awaitingPrescription", "Awaiting prescription"),
      CONFIRMED: t("confirmed", "Confirmed"),
      PREPARING: t("preparing", "Preparing"),
      OUT_FOR_DELIVERY: t("outForDelivery", "Out for delivery"),
      DELIVERED: t("delivered", "Delivered"),
      CANCELLED: t("cancelled", "Cancelled")
    };

    return statusTranslations[status] || status.replaceAll("_", " ");
  };

  const getStatusColor = (status: string) => {
    if (status === "DELIVERED") return "bg-green-100 text-green-700";
    if (status === "CANCELLED") return "bg-red-100 text-red-700";
    if (status === "OUT_FOR_DELIVERY") return "bg-blue-100 text-blue-700";

    return "bg-orange-100 text-orange-700";
  };

  const isFrench = i18n.language === "fr";

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-12">
      <div className="mx-auto max-w-6xl">

        <h1 className="text-4xl font-extrabold text-[#183b32]">
          {t("myOrders", "My orders")}
        </h1>

        <p className="mt-3 text-gray-500">
          {t(
            "ordersDescription",
            "View your purchases and follow your deliveries."
          )}
        </p>

        {success && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
            {success}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`rounded-full px-5 py-3 text-sm font-semibold ${
                filter === item.value
                  ? "bg-green-600 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-green-600"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="mt-10 text-center text-gray-500">
            {t("loading", "Loading...")}
          </p>
        ) : filteredOrders.length === 0 ? (
          <section className="mt-10 rounded-3xl bg-white px-6 py-20 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-green-100 text-green-600">
              <Package size={40} />
            </div>

            <h2 className="mt-6 text-2xl font-bold text-[#183b32]">
              {t("noOrders", "No orders found")}
            </h2>

            <p className="mx-auto mt-3 max-w-md text-gray-500">
              {t(
                "noOrdersDescription",
                "When you place an order, its details and delivery progress will appear here."
              )}
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-4 font-bold text-white hover:bg-green-700"
            >
              {t("startShopping", "Start shopping")}
              <ArrowRight size={18} />
            </Link>
          </section>
        ) : (
          <div className="mt-10 space-y-5">
            {filteredOrders.map((order) => (
              <section
                key={order.id}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-bold text-[#183b32]">
                      {t("orderNumber", "Order")} #{order.id}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString(
                        isFrench ? "fr-FR" : "en-GB"
                      )}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-xs font-bold ${getStatusColor(order.status)}`}
                  >
                    {getStatusLabel(order.status)}
                  </span>
                </div>

                <div className="my-5 border-t border-gray-100" />

                <div className="space-y-3">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-4 text-sm"
                    >
                      <span className="text-gray-600">
                        {item.productName} × {item.quantity}
                      </span>

                      <span className="font-semibold text-[#183b32]">
                        {Number(item.lineTotal).toLocaleString(
                          isFrench ? "fr-FR" : "en-GB"
                        )}{" "}
                        {order.currency}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">
                  <span className="font-semibold text-gray-600">
                    {t("total", "Total")}
                  </span>

                  <span className="text-lg font-extrabold text-[#183b32]">
                    {Number(order.totalAmount).toLocaleString(
                      isFrench ? "fr-FR" : "en-GB"
                    )}{" "}
                    {order.currency}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-5">
                  {order.status !== "CANCELLED" && (
                    <Link
                      to={`/orders/${order.id}/tracking`}
                      className="inline-flex items-center gap-2 font-semibold text-green-700 hover:text-green-800"
                    >
                      <Truck size={18} />
                      {t("trackOrder", "Track delivery")}
                    </Link>
                  )}

                  {[
                    "PENDING",
                    "AWAITING_PRESCRIPTION"
                  ].includes(order.status) && (
                    <button
                      onClick={() => setSelectedOrder(order.id)}
                      disabled={cancellingId !== null}
                      className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2 font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={18} />
                      {t("cancelOrder", "Cancel order")}
                    </button>
                  )}
                </div>
              </section>
            ))}
          </div>
        )}

        <section className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Clock className="text-orange-500" size={28} />
            <h3 className="mt-4 font-bold text-[#183b32]">
              {t("pending", "Pending")}
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              {t("pendingDescription", "Orders awaiting confirmation.")}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Truck className="text-blue-500" size={28} />
            <h3 className="mt-4 font-bold text-[#183b32]">
              {t("inDelivery", "In delivery")}
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              {t("inDeliveryDescription", "Orders being delivered to you.")}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <CheckCircle className="text-green-600" size={28} />
            <h3 className="mt-4 font-bold text-[#183b32]">
              {t("delivered", "Delivered")}
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              {t("deliveredDescription", "Successfully completed orders.")}
            </p>
          </div>
        </section>
      </div>

      {/* CANCEL ORDER CONFIRMATION MODAL */}
      {selectedOrder !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm"
          onClick={() => {
            if (cancellingId === null) setSelectedOrder(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            className="relative w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={() => setSelectedOrder(null)}
              disabled={cancellingId !== null}
              aria-label={t("close", "Close")}
              className="absolute right-5 top-5 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
            >
              <X size={20} />
            </button>

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle size={32} />
            </div>

            <h2
              id="cancel-dialog-title"
              className="mt-5 text-center text-2xl font-extrabold text-[#183b32]"
            >
              {t("confirmCancellationTitle", "Cancel your order?")}
            </h2>

            <p className="mt-3 text-center text-gray-500">
              {isFrench
                ? `Êtes-vous sûr de vouloir annuler la commande #${selectedOrder} ?`
                : `Are you sure you want to cancel order #${selectedOrder}?`}
            </p>

            <p className="mt-3 rounded-xl bg-red-50 p-3 text-center text-sm text-red-700">
              {t(
                "cancelWarning",
                "This action cannot be undone. The order will be marked as cancelled."
              )}
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                onClick={() => setSelectedOrder(null)}
                disabled={cancellingId !== null}
                className="flex-1 rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                {t("keepMyOrder", "Keep my order")}
              </button>

              <button
                onClick={handleCancelOrder}
                disabled={cancellingId !== null}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancellingId !== null ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    {t("cancelling", "Cancelling...")}
                  </>
                ) : (
                  <>
                    <XCircle size={18} />
                    {t("confirmCancel", "Yes, cancel order")}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default Orders;
