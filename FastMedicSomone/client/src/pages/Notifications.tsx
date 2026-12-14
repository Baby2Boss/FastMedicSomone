
import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  Package,
  CreditCard,
  Truck,
  FileText,
  BellRing,
  RefreshCw,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import api from "../services/api";

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

function Notifications() {
  const { t, i18n } = useTranslation();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications");

      setNotifications(response.data.data.notifications);
      setUnreadCount(response.data.data.unreadCount);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          t("notificationsError", "Failed to load notifications.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id: number) => {
    try {
      setActionLoading(id);

      await api.patch(`/notifications/${id}/read`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          t("notificationUpdateError", "Could not update notification.")
      );
    } finally {
      setActionLoading(null);
    }
  };

  const markAllAsRead = async () => {
    try {
      setMarkingAll(true);
      setError("");

      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          t("notificationUpdateError", "Could not update notifications.")
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      setActionLoading(id);

      await api.delete(`/notifications/${id}`);

      const deletedNotification = notifications.find(
        (notification) => notification.id === id
      );

      setNotifications((previous) =>
        previous.filter((notification) => notification.id !== id)
      );

      if (deletedNotification && !deletedNotification.isRead) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          t("notificationDeleteError", "Could not delete notification.")
      );
    } finally {
      setActionLoading(null);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type.toUpperCase()) {
      case "ORDER":
        return Package;
      case "PAYMENT":
        return CreditCard;
      case "DELIVERY":
        return Truck;
      case "PRESCRIPTION":
        return FileText;
      default:
        return Bell;
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString(
      i18n.language === "fr" ? "fr-FR" : "en-US",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );
  };

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-10">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#183b32]">
              {t("notificationsTitle", "My notifications")}
            </h1>

            <p className="mt-2 text-gray-500">
              {t(
                "notificationsDescription",
                "Stay updated about your orders and pharmacy activities."
              )}
            </p>
          </div>

          
        </div>

        {/* Summary */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <BellRing size={28} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                {t("unreadNotifications", "Unread notifications")}
              </p>

              <p className="text-2xl font-extrabold text-[#183b32]">
                {unreadCount}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchNotifications}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={17} />
              {t("refresh", "Refresh")}
            </button>

            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0 || markingAll}
              className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCheck size={17} />
              {markingAll
                ? t("loading", "Loading...")
                : t("markAllRead", "Mark all as read")}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="rounded-2xl bg-white py-16 text-center shadow-sm">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-green-200 border-t-green-600" />

            <p className="mt-4 text-gray-500">
              {t("loadingNotifications", "Loading notifications...")}
            </p>
          </div>
        ) : notifications.length === 0 ? (
          /* Empty state */
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
              <Bell size={38} />
            </div>

            <h2 className="mt-6 text-xl font-bold text-[#183b32]">
              {t("noNotifications", "No notifications yet")}
            </h2>

            <p className="mt-3 text-gray-500">
              {t(
                "noNotificationsDescription",
                "Your notifications will appear here when there are updates."
              )}
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex rounded-xl bg-green-600 px-6 py-3 font-bold text-white hover:bg-green-700"
            >
              {t("exploreProducts", "Explore products")}
            </Link>
          </div>
        ) : (
          /* Notification list */
          <div className="space-y-4">
            {notifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type);

              return (
                <div
                  key={notification.id}
                  className={`rounded-2xl border bg-white p-5 shadow-sm transition ${
                    notification.isRead
                      ? "border-gray-100"
                      : "border-green-200 bg-green-50/40"
                  }`}
                >
                  <div className="flex items-start gap-4">

                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                        notification.isRead
                          ? "bg-gray-100 text-gray-500"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      <Icon size={24} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-[#183b32]">
                          {notification.title}
                        </h3>

                        {!notification.isRead && (
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                            {t("new", "New")}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 leading-7 text-gray-600">
                        {notification.message}
                      </p>

                      <p className="mt-3 text-xs text-gray-400">
                        {formatDate(notification.createdAt)}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-3">
                        {!notification.isRead && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            disabled={actionLoading === notification.id}
                            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            <CheckCheck size={15} />
                            {t("markAsRead", "Mark as read")}
                          </button>
                        )}

                        <button
                          onClick={() =>
                            deleteNotification(notification.id)
                          }
                          disabled={actionLoading === notification.id}
                          className="flex items-center gap-2 rounded-lg border border-red-100 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                          {t("delete", "Delete")}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Back to profile */}
        <div className="mt-8">
          <Link
            to="/profile"
            className="font-semibold text-green-700 hover:text-green-800"
          >
            ← {t("backToProfile", "Back to profile")}
          </Link>
        </div>

      </div>
    </main>
  );
}

export default Notifications;
