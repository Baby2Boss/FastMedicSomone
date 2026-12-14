
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  MapPin,
  Phone,
  ArrowLeft,
} from "lucide-react";
import api from "../services/api";

interface DeliveryUpdate {
  id: number;
  status: string;
  description: string | null;
  location: string | null;
  createdAt: string;
}

interface Delivery {
  id: number;
  trackingNumber: string;
  status: string;
  courier?: {
    firstName: string;
    phone: string;
  } | null;
  order: {
    id: number;
    status: string;
    deliveryAddress: string;
    deliveryCity: string;
  };
  updates: DeliveryUpdate[];
}

function DeliveryTracking() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDelivery = async () => {
      try {
        const response = await api.get(`/delivery/track/${orderId}`);
        setDelivery(response.data.data);
      } catch (err: any) {
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.message ||
            t("trackingError", "Unable to load delivery tracking.")
        );
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchDelivery();
    }
  }, [orderId, navigate, t]);

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      PENDING: t("pending", "Pending"),
      ASSIGNED: t("assigned", "Courier assigned"),
      PICKED_UP: t("pickedUp", "Order picked up"),
      IN_TRANSIT: t("inTransit", "In transit"),
      DELIVERED: t("delivered", "Delivered"),
      FAILED: t("deliveryFailed", "Delivery failed"),
    };

    return labels[status] || status.replaceAll("_", " ");
  };

  const steps = [
    {
      status: "ASSIGNED",
      icon: Package,
      label: t("assigned", "Courier assigned"),
    },
    {
      status: "PICKED_UP",
      icon: Truck,
      label: t("pickedUp", "Order picked up"),
    },
    {
      status: "IN_TRANSIT",
      icon: MapPin,
      label: t("inTransit", "In transit"),
    },
    {
      status: "DELIVERED",
      icon: CheckCircle,
      label: t("delivered", "Delivered"),
    },
  ];

  const statusOrder = [
    "PENDING",
    "ASSIGNED",
    "PICKED_UP",
    "IN_TRANSIT",
    "DELIVERED",
  ];

  const currentStep = delivery
    ? statusOrder.indexOf(delivery.status)
    : -1;

  const dateFormat = i18n.language === "fr" ? "fr-FR" : "en-GB";

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-12">
      <div className="mx-auto max-w-4xl">

        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold text-[#183b32]">
            {t("deliveryTracking", "Delivery tracking")}
          </h1>
        </div>

        <p className="mt-3 text-gray-500">
          {t(
            "trackingDescription",
            "Follow your order from preparation to delivery."
          )}
        </p>

        {loading ? (
          <p className="mt-10 text-center text-gray-500">
            {t("loading")}
          </p>
        ) : error ? (
          <div className="mt-10 rounded-2xl bg-red-50 p-6 text-center text-red-600">
            {error}
          </div>
        ) : delivery ? (
          <div className="mt-8 space-y-6">

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-500">
                    {t("trackingNumber", "Tracking number")}
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-[#183b32]">
                    {delivery.trackingNumber}
                  </h2>
                </div>

                <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-700">
                  {getStatusLabel(delivery.status)}
                </span>
              </div>

              <div className="mt-6 border-t border-gray-100 pt-5">
                <p className="text-sm text-gray-500">
                  {t("orderNumber")} #{delivery.order.id}
                </p>
              </div>
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#183b32]">
                {t("deliveryProgress", "Delivery progress")}
              </h2>

              {delivery.status === "FAILED" ? (
                <div className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">
                  {t("deliveryFailed", "Delivery failed")}
                </div>
              ) : delivery.status === "PENDING" ? (
                <div className="mt-5 flex items-center gap-3 rounded-xl bg-orange-50 p-4 text-orange-700">
                  <Clock size={24} />
                  {t(
                    "awaitingCourier",
                    "Your order is waiting for a courier."
                  )}
                </div>
              ) : (
                <div className="mt-8 space-y-6">
                  {steps.map((step) => {
                    const Icon = step.icon;
                    const stepIndex = statusOrder.indexOf(step.status);
                    const completed = currentStep >= stepIndex;

                    return (
                      <div key={step.status} className="flex gap-4">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                            completed
                              ? "bg-green-100 text-green-600"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          <Icon size={22} />
                        </div>

                        <div>
                          <h3
                            className={`font-bold ${
                              completed
                                ? "text-[#183b32]"
                                : "text-gray-400"
                            }`}
                          >
                            {step.label}
                          </h3>
                          <p className="text-sm text-gray-400">
                            {completed
                              ? t("completed", "Completed")
                              : t("waiting", "Waiting")}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#183b32]">
                {t("deliveryInformation", "Delivery information")}
              </h2>

              <div className="mt-5 flex gap-3">
                <MapPin className="shrink-0 text-green-600" size={22} />
                <div>
                  <p className="font-semibold text-gray-700">
                    {delivery.order.deliveryAddress}
                  </p>
                  <p className="text-sm text-gray-500">
                    {delivery.order.deliveryCity}
                  </p>
                </div>
              </div>

              {delivery.courier && (
                <div className="mt-6 border-t border-gray-100 pt-5">
                  <h3 className="font-bold text-[#183b32]">
                    {t("yourCourier", "Your courier")}
                  </h3>

                  <p className="mt-3 text-gray-600">
                    {delivery.courier.firstName}
                  </p>

                  <a
                    href={`tel:${delivery.courier.phone}`}
                    className="mt-2 inline-flex items-center gap-2 font-semibold text-green-700"
                  >
                    <Phone size={17} />
                    {delivery.courier.phone}
                  </a>
                </div>
              )}
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#183b32]">
                {t("trackingHistory", "Tracking history")}
              </h2>

              {delivery.updates.length === 0 ? (
                <p className="mt-4 text-gray-500">
                  {t("noUpdates", "No tracking updates yet.")}
                </p>
              ) : (
                <div className="mt-5 space-y-5">
                  {delivery.updates.map((update) => (
                    <div key={update.id} className="flex gap-3">
                      <div className="mt-1 text-green-600">
                        <CheckCircle size={20} />
                      </div>

                      <div>
                        <p className="font-semibold text-[#183b32]">
                          {getStatusLabel(update.status)}
                        </p>

                        {update.description && (
                          <p className="mt-1 text-sm text-gray-500">
                            {update.description}
                          </p>
                        )}

                        {update.location && (
                          <p className="mt-1 text-sm text-gray-500">
                            <MapPin size={14} className="mr-1 inline" />
                            {update.location}
                          </p>
                        )}

                        <p className="mt-1 text-xs text-gray-400">
                          {new Date(update.createdAt).toLocaleString(dateFormat)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

          </div>
        ) : null}

        <Link
          to="/orders"
          className="mt-8 inline-flex items-center gap-2 font-semibold text-green-700 hover:text-green-800"
        >
          <ArrowLeft size={18} />
          {t("backToOrders", "Back to my orders")}
        </Link>

      </div>
    </main>
  );
}

export default DeliveryTracking;
