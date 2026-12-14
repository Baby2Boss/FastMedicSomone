
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  X,
  Package,
  CalendarDays,
  AlertTriangle,
} from "lucide-react";

import api from "../../services/api";

interface Product {
  id: number;
  name: string;
  sku: string | null;
  stock: number;
}

interface Batch {
  id: number;
  productId: number;
  batchNumber: string;
  quantity: number;
  expiryDate: string;
  unitCost: string | number | null;
  product?: Product;
}

interface InventoryForm {
  productId: string;
  batchNumber: string;
  quantity: string;
  expiryDate: string;
  unitCost: string;
}

const emptyForm: InventoryForm = {
  productId: "",
  batchNumber: "",
  quantity: "",
  expiryDate: "",
  unitCost: "",
};

function AdminInventory() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<InventoryForm>(emptyForm);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadInventory = async () => {
    try {
      setLoading(true);

      const [inventoryResponse, productsResponse] = await Promise.all([
        api.get("/inventory"),
        api.get("/products"),
      ]);

      setBatches(inventoryResponse.data.data ?? []);

      const productList: Product[] = productsResponse.data.data ?? [];

      setProducts(productList);
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Unable to load inventory."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const filteredBatches = batches.filter((batch) =>
    `${batch.product?.name ?? ""} ${batch.product?.sku ?? ""} ${batch.batchNumber}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const getExpiryStatus = (expiryDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(expiryDate);
    const difference = expiry.getTime() - today.getTime();
    const days = Math.ceil(difference / (1000 * 60 * 60 * 24));

    if (days < 0) {
      return {
        label: "Expired",
        style: "bg-red-100 text-red-700",
      };
    }

    if (days <= 90) {
      return {
        label: "Expiring soon",
        style: "bg-yellow-100 text-yellow-700",
      };
    }

    return {
      label: "Valid",
      style: "bg-green-100 text-green-700",
    };
  };

  const openForm = () => {
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        productId: Number(form.productId),
        batchNumber: form.batchNumber,
        quantity: Number(form.quantity),
        expiryDate: form.expiryDate,
        ...(form.unitCost !== "" && {
          unitCost: Number(form.unitCost),
        }),
      };

      await api.post("/inventory", payload);

      setShowForm(false);
      setForm(emptyForm);
      setMessage("Inventory batch received successfully!");

      await loadInventory();
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Unable to receive inventory."
      );
    } finally {
      setSaving(false);
    }
  };

  const totalBatches = batches.length;

  const totalUnits = batches.reduce(
    (total, batch) => total + batch.quantity,
    0
  );

  const expiringBatches = batches.filter((batch) => {
    const expiry = getExpiryStatus(batch.expiryDate);
    return expiry.label === "Expiring soon" || expiry.label === "Expired";
  }).length;

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">
            Inventory Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Monitor product batches, stock quantities and expiry dates.
          </p>
        </div>

        <button
          onClick={openForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
        >
          <Plus size={19} />
          Receive Stock
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div className="rounded-xl bg-green-50 p-4 text-sm font-medium text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Package size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Batches</p>
              <h3 className="text-2xl font-extrabold text-gray-900">
                {totalBatches}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-700">
              <Package size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Units in Batches</p>
              <h3 className="text-2xl font-extrabold text-gray-900">
                {totalUnits.toLocaleString()}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-yellow-50 p-3 text-yellow-700">
              <AlertTriangle size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Expiry Alerts</p>
              <h3 className="text-2xl font-extrabold text-gray-900">
                {expiringBatches}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by product, SKU or batch number..."
          className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 outline-none focus:border-green-600"
        />
      </div>

      {/* Inventory table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading inventory...
          </div>
        ) : filteredBatches.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No inventory batches found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Batch Number</th>
                  <th className="px-5 py-4">Quantity</th>
                  <th className="px-5 py-4">Expiry Date</th>
                  <th className="px-5 py-4">Unit Cost</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredBatches.map((batch) => {
                  const expiryStatus = getExpiryStatus(batch.expiryDate);

                  return (
                    <tr key={batch.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-800">
                          {batch.product?.name ?? "Unknown product"}
                        </p>
                        <p className="text-xs text-gray-400">
                          {batch.product?.sku ?? "No SKU"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {batch.batchNumber}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                        {batch.quantity}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {new Date(batch.expiryDate).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {batch.unitCost != null
                          ? `${Number(batch.unitCost).toLocaleString()} FCFA`
                          : "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${expiryStatus.style}`}
                        >
                          {expiryStatus.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Receive stock modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">
                Receive New Stock
              </h3>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Product *
                </label>

                <select
                  required
                  value={form.productId}
                  onChange={(e) =>
                    setForm({ ...form, productId: e.target.value })
                  }
                  className="w-full rounded-lg border p-3"
                >
                  <option value="">Select product</option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} — Current stock: {product.stock}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Batch Number *
                </label>

                <input
                  required
                  value={form.batchNumber}
                  onChange={(e) =>
                    setForm({ ...form, batchNumber: e.target.value })
                  }
                  className="w-full rounded-lg border p-3"
                  placeholder="e.g. BATCH-2026-001"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Quantity *
                </label>

                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Expiry Date *
                </label>

                <div className="relative">
                  <CalendarDays
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    required
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={form.expiryDate}
                    onChange={(e) =>
                      setForm({ ...form, expiryDate: e.target.value })
                    }
                    className="w-full rounded-lg border p-3 pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Unit Cost (FCFA)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.unitCost}
                  onChange={(e) =>
                    setForm({ ...form, unitCost: e.target.value })
                  }
                  className="w-full rounded-lg border p-3"
                  placeholder="Optional"
                />
              </div>

              <div className="flex justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border px-5 py-2.5 font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Receive Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminInventory;
