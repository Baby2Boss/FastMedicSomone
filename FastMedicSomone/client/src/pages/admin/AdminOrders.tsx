
import { useCallback, useEffect, useState } from "react";
import {
  ShoppingBag,
  Search,
  Eye,
  X,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";

interface OrderItem {
  id: number;
  productName: string;
  quantity: number;
  unitPrice: number | string;
  lineTotal: number | string;
}

interface Order {
  id: number;
  totalAmount: number | string;
  currency: string;
  status: string;
  createdAt: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryPhone: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
  };
  items: OrderItem[];
  payments: {
    id: number;
    status: string;
    method: string;
  }[];
  delivery: {
    status: string;
    trackingNumber: string;
  } | null;
}

function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders/admin/all");

      setOrders(response.data.data ?? []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const statuses = [
    "ALL",
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
  ];

  const filteredOrders = orders.filter((order) => {
    const customer =
      `${order.user.firstName} ${order.user.lastName}`.toLowerCase();

    const matchesSearch =
      customer.includes(search.toLowerCase()) ||
      order.user.email.toLowerCase().includes(search.toLowerCase()) ||
      String(order.id).includes(search);

    const matchesStatus =
      statusFilter === "ALL" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatPrice = (amount: number | string) =>
    `${Number(amount).toLocaleString("fr-FR")} FCFA`;

  const formatStatus = (status: string) =>
    status.replaceAll("_", " ");

  const statusStyle = (status: string) => {
    switch (status) {
      case "DELIVERED":
        return "bg-green-100 text-green-700";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      case "PENDING":
        return "bg-blue-100 text-blue-700";

      case "CONFIRMED":
        return "bg-indigo-100 text-indigo-700";

      case "PREPARING":
        return "bg-yellow-100 text-yellow-700";

      case "OUT_FOR_DELIVERY":
        return "bg-purple-100 text-purple-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">
            Order Management
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            View customer orders and their current status.
          </p>
        </div>

        <button
          onClick={loadOrders}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Orders
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 text-green-700">
              <ShoppingBag size={23} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Total Orders</p>

              <p className="text-2xl font-extrabold text-gray-900">
                {orders.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Pending Orders
          </p>

          <p className="mt-1 text-2xl font-extrabold text-yellow-600">
            {orders.filter(
              (order) =>
                order.status === "PENDING" ||
                order.status === "AWAITING_PRESCRIPTION"
            ).length}
          </p>
        </div>
      </div>

      {/* Search and filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, customer or email..."
            className="w-full rounded-xl border bg-white py-3 pl-11 pr-4 outline-none focus:border-green-600"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border bg-white px-4 py-3 outline-none focus:border-green-600"
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status === "ALL"
                ? "All statuses"
                : formatStatus(status)}
            </option>
          ))}
        </select>
      </div>

      {/* Orders table */}
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        {loading ? (
          <p className="p-10 text-center text-gray-500">
            Loading orders...
          </p>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-red-600">{error}</p>

            <button
              onClick={loadOrders}
              className="mt-4 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <p className="p-10 text-center text-gray-500">
            No orders found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-bold">
                      #{order.id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {order.user.firstName}{" "}
                        {order.user.lastName}
                      </p>

                      <p className="text-xs text-gray-500">
                        {order.user.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {formatPrice(order.totalAmount)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(order.status)}`}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 font-semibold text-green-700 hover:bg-green-100"
                      >
                        <Eye size={16} />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order details modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">
                Order #{selectedOrder.id}
              </h3>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <section>
                <h4 className="font-bold text-gray-800">
                  Customer
                </h4>

                <p className="mt-2 text-sm text-gray-600">
                  {selectedOrder.user.firstName}{" "}
                  {selectedOrder.user.lastName}
                </p>

                <p className="text-sm text-gray-600">
                  {selectedOrder.user.email}
                </p>

                <p className="text-sm text-gray-600">
                  {selectedOrder.user.phone || "No phone provided"}
                </p>
              </section>

              <section>
                <h4 className="font-bold text-gray-800">
                  Delivery Address
                </h4>

                <p className="mt-2 text-sm text-gray-600">
                  {selectedOrder.deliveryAddress},{" "}
                  {selectedOrder.deliveryCity}
                </p>

                <p className="text-sm text-gray-600">
                  Phone: {selectedOrder.deliveryPhone}
                </p>
              </section>

              <section>
                <h4 className="mb-3 font-bold text-gray-800">
                  Ordered Products
                </h4>

                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-4 rounded-lg bg-gray-50 p-3"
                    >
                      <div>
                        <p className="font-semibold text-gray-800">
                          {item.productName}
                        </p>

                        <p className="text-xs text-gray-500">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="font-semibold">
                        {formatPrice(item.lineTotal)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h4 className="font-bold text-gray-800">
                  Payment
                </h4>

                {selectedOrder.payments.length === 0 ? (
                  <p className="mt-2 text-sm text-gray-500">
                    No payment record.
                  </p>
                ) : (
                  selectedOrder.payments.map((payment) => (
                    <p
                      key={payment.id}
                      className="mt-2 text-sm text-gray-600"
                    >
                      {payment.method} — {payment.status}
                    </p>
                  ))
                )}
              </section>

              <section>
                <h4 className="font-bold text-gray-800">
                  Delivery
                </h4>

                {selectedOrder.delivery ? (
                  <div className="mt-2 text-sm text-gray-600">
                    <p>
                      Status: {selectedOrder.delivery.status}
                    </p>

                    <p>
                      Tracking: {selectedOrder.delivery.trackingNumber}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-gray-500">
                    No delivery record yet.
                  </p>
                )}
              </section>

              <div className="flex justify-between border-t pt-4">
                <span className="font-bold">Order Total</span>

                <span className="font-extrabold text-green-700">
                  {formatPrice(selectedOrder.totalAmount)}
                </span>
              </div>

              <p className="text-xs text-gray-400">
                Order status is displayed for monitoring. Status
                changes are not available in this admin page.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
