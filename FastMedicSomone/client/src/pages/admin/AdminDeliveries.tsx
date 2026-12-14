
import { useCallback, useEffect, useState } from "react";
import {
  Truck,
  Search,
  RefreshCw,
  MapPin,
  X,
} from "lucide-react";

import api from "../../services/api";

interface Courier {
  id: number;
  firstName: string;
  lastName: string;
  phone: string | null;
}

interface Delivery {
  id: number;
  orderId: number;
  trackingNumber: string;
  status: string;
  courierId: number | null;
  courier: Courier | null;
  order: {
    id: number;
    deliveryRecipientName: string | null;
    deliveryPhone: string;
    deliveryAddress: string;
    deliveryCity: string;
    status: string;
  };
  updates: {
    id: number;
    status: string;
    description: string | null;
    location: string | null;
    createdAt: string;
  }[];
}

interface AvailableOrder {
  id: number;
  status: string;
  delivery: unknown;
}

function AdminDeliveries() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedDelivery, setSelectedDelivery] =
    useState<Delivery | null>(null);

  const [courierId, setCourierId] = useState("");
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [availableOrders, setAvailableOrders] = useState<AvailableOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadDeliveries = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/delivery");
      setDeliveries(response.data.data ?? []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Unable to load deliveries."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeliveries();
  }, [loadDeliveries]);

  const filteredDeliveries = deliveries.filter((delivery) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      String(delivery.orderId).includes(searchValue) ||
      delivery.trackingNumber.toLowerCase().includes(searchValue) ||
      (delivery.courier
        ? `${delivery.courier.firstName} ${delivery.courier.lastName}`
            .toLowerCase()
            .includes(searchValue)
        : false) ||
      (delivery.order.deliveryRecipientName ?? "")
        .toLowerCase()
        .includes(searchValue);

    const matchesStatus =
      statusFilter === "ALL" || delivery.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatStatus = (status: string) =>
    status.replaceAll("_", " ");

  const statusStyle = (status: string) => {
    switch (status) {
      case "DELIVERED":
        return "bg-green-100 text-green-700";
      case "FAILED":
        return "bg-red-100 text-red-700";
      case "IN_TRANSIT":
        return "bg-blue-100 text-blue-700";
      case "PICKED_UP":
        return "bg-purple-100 text-purple-700";
      case "ASSIGNED":
        return "bg-indigo-100 text-indigo-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const openAssignModal = (delivery: Delivery) => {
    setSelectedDelivery(delivery);
    setCourierId(
      delivery.courierId ? String(delivery.courierId) : ""
    );
    setShowAssignModal(true);
    setError("");
    setMessage("");
  };

  const handleAssign = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedDelivery || !courierId) {
      setError("Please enter a courier ID.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await api.patch(
        `/delivery/${selectedDelivery.id}/assign`,
        { courierId: Number(courierId) }
      );

      setMessage("Courier assigned successfully!");
      setShowAssignModal(false);
      setSelectedDelivery(null);

      await loadDeliveries();
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Unable to assign courier."
      );
    } finally {
      setSaving(false);
    }
  };

  const openCreateModal = async () => {
    try {
      setError("");
      setMessage("");

      const response = await api.get("/orders/admin/all");
      const orders = response.data.data ?? [];

      const eligibleOrders = orders.filter(
        (order: any) =>
          order.status !== "CANCELLED" &&
          order.status !== "AWAITING_PRESCRIPTION" &&
          !order.delivery
      );

      setAvailableOrders(eligibleOrders);
      setSelectedOrderId("");
      setShowCreateModal(true);
    } catch (err: any) {
      setError(
        err.response?.data?.message ??
          "Unable to retrieve eligible orders."
      );
    }
  };

  const handleCreateDelivery = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!selectedOrderId) {
      setError("Please select an order.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await api.post("/delivery", {
        orderId: Number(selectedOrderId),
      });

      setMessage("Delivery created successfully!");
      setShowCreateModal(false);

      await loadDeliveries();
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Unable to create delivery."
      );
    } finally {
      setSaving(false);
    }
  };

  const statuses = [
    "ALL",
    "PENDING",
    "ASSIGNED",
    "PICKED_UP",
    "IN_TRANSIT",
    "DELIVERED",
    "FAILED",
  ];

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">
            Delivery Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Monitor deliveries and manage courier assignments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadDeliveries}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700"
          >
            <Truck size={17} />
            Create Delivery
          </button>
        </div>
      </div>

      {/* Feedback */}
      {message && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Deliveries",
            value: deliveries.length,
          },
          {
            label: "Awaiting Assignment",
            value: deliveries.filter((d) => d.status === "PENDING").length,
          },
          {
            label: "In Progress",
            value: deliveries.filter((d) =>
              ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"].includes(d.status)
            ).length,
          },
          {
            label: "Delivered",
            value: deliveries.filter((d) => d.status === "DELIVERED").length,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="mt-1 text-2xl font-extrabold text-gray-900">
              {item.value}
            </p>
          </div>
        ))}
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
            placeholder="Search order, tracking number or recipient..."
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
              {status === "ALL" ? "All statuses" : formatStatus(status)}
            </option>
          ))}
        </select>
      </div>

      {/* Delivery table */}
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        {loading ? (
          <p className="p-10 text-center text-gray-500">
            Loading deliveries...
          </p>
        ) : filteredDeliveries.length === 0 ? (
          <p className="p-10 text-center text-gray-500">
            No deliveries found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-4">Delivery</th>
                  <th className="px-5 py-4">Recipient</th>
                  <th className="px-5 py-4">Courier</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Tracking</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredDeliveries.map((delivery) => (
                  <tr key={delivery.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-bold">
                      #{delivery.orderId}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold">
                        {delivery.order.deliveryRecipientName || "Customer"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {delivery.order.deliveryCity}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {delivery.courier ? (
                        <p className="font-medium">
                          {delivery.courier.firstName}{" "}
                          {delivery.courier.lastName}
                        </p>
                      ) : (
                        <span className="text-yellow-700">
                          Not assigned
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(delivery.status)}`}
                      >
                        {formatStatus(delivery.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-xs text-gray-600">
                      {delivery.trackingNumber}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedDelivery(delivery)}
                          className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          Details
                        </button>

                        {!["DELIVERED", "FAILED"].includes(delivery.status) && (
                          <button
                            onClick={() => openAssignModal(delivery)}
                            className="rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-100"
                          >
                            Assign
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delivery details modal */}
      {selectedDelivery && !showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">
                Delivery #{selectedDelivery.id}
              </h3>

              <button
                onClick={() => setSelectedDelivery(null)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <section>
                <h4 className="font-bold">Recipient</h4>
                <p className="mt-2 text-sm text-gray-600">
                  {selectedDelivery.order.deliveryRecipientName || "Customer"}
                </p>
                <p className="text-sm text-gray-600">
                  {selectedDelivery.order.deliveryPhone}
                </p>
                <p className="text-sm text-gray-600">
                  {selectedDelivery.order.deliveryAddress},{" "}
                  {selectedDelivery.order.deliveryCity}
                </p>
              </section>

              <section>
                <h4 className="font-bold">Tracking Information</h4>
                <p className="mt-2 text-sm text-gray-600">
                  {selectedDelivery.trackingNumber}
                </p>
                <p className="text-sm text-gray-600">
                  Status: {formatStatus(selectedDelivery.status)}
                </p>
              </section>

              <section>
                <h4 className="font-bold">Courier</h4>
                <p className="mt-2 text-sm text-gray-600">
                  {selectedDelivery.courier
                    ? `${selectedDelivery.courier.firstName} ${selectedDelivery.courier.lastName}`
                    : "No courier assigned"}
                </p>
                {selectedDelivery.courier?.phone && (
                  <p className="text-sm text-gray-600">
                    {selectedDelivery.courier.phone}
                  </p>
                )}
              </section>

              <section>
                <h4 className="mb-3 font-bold">Delivery History</h4>

                {selectedDelivery.updates.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No delivery updates available.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedDelivery.updates.map((update) => (
                      <div
                        key={update.id}
                        className="rounded-lg bg-gray-50 p-3"
                      >
                        <p className="font-semibold text-gray-800">
                          {formatStatus(update.status)}
                        </p>
                        {update.description && (
                          <p className="mt-1 text-sm text-gray-600">
                            {update.description}
                          </p>
                        )}
                        {update.location && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                            <MapPin size={13} />
                            {update.location}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-gray-400">
                          {new Date(update.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {/* Assign courier modal */}
      {showAssignModal && selectedDelivery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleAssign}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 className="text-xl font-bold">
              Assign Courier
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Delivery #{selectedDelivery.id}
            </p>

            <label className="mt-5 block text-sm font-semibold">
              Courier ID
            </label>

            <input
              type="number"
              min="1"
              required
              value={courierId}
              onChange={(e) => setCourierId(e.target.value)}
              placeholder="Enter the courier's user ID"
              className="mt-2 w-full rounded-lg border p-3 outline-none focus:border-green-600"
            />

            <p className="mt-2 text-xs text-gray-500">
              Enter the ID of an existing user whose role is COURIER.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedDelivery(null);
                  setError("");
                }}
                className="rounded-lg border px-4 py-2 font-semibold text-gray-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || !courierId}
                className="rounded-lg bg-green-600 px-5 py-2 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Confirm Assignment"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create delivery modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateDelivery}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 className="text-xl font-bold">
              Create Delivery
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Select an eligible order without an existing delivery.
            </p>

            <label className="mt-5 block text-sm font-semibold">
              Order
            </label>

            <select
              required
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
              className="mt-2 w-full rounded-lg border p-3 outline-none focus:border-green-600"
            >
              <option value="">Select an order</option>
              {availableOrders.map((order) => (
                <option key={order.id} value={order.id}>
                  Order #{order.id} — {order.status}
                </option>
              ))}
            </select>

            {availableOrders.length === 0 && (
              <p className="mt-3 text-sm text-gray-500">
                No eligible orders are available.
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg border px-4 py-2 font-semibold text-gray-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || !selectedOrderId}
                className="rounded-lg bg-green-600 px-5 py-2 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
              >
                {saving ? "Creating..." : "Create Delivery"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminDeliveries;
