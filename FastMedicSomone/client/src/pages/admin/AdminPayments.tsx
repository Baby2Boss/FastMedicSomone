
import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  Search,
  RefreshCw,
  X,
  Wallet,
  CalendarDays,
} from "lucide-react";

import api from "../../services/api";

interface Payment {
  id: number;
  orderId: number;
  amount: string | number;
  method: string;
  status: string;
  transactionId?: string | null;
  createdAt: string;
  updatedAt: string;
  order: {
    id: number;
    userId: number;
    status: string;
    totalAmount: string | number;
    currency: string;
  };
}

function AdminPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);
  const [error, setError] = useState("");

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/payments");
      setPayments(response.data.data ?? []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Unable to load payments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const formatStatus = (status: string) =>
    status.replaceAll("_", " ");

  const formatAmount = (
    amount: string | number,
    currency: string
  ) => {
    const value = Number(amount);

    return `${value.toLocaleString("fr-FR")} ${currency}`;
  };

  const statusStyle = (status: string) => {
    switch (status) {
      case "PAID":
        return "bg-green-100 text-green-700";
      case "FAILED":
        return "bg-red-100 text-red-700";
      case "REFUNDED":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const filteredPayments = payments.filter((payment) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      String(payment.id).includes(searchValue) ||
      String(payment.orderId).includes(searchValue) ||
      String(payment.order.userId).includes(searchValue) ||
      payment.method.toLowerCase().includes(searchValue) ||
      (payment.transactionId ?? "").toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "ALL" || payment.status === statusFilter;

    const matchesMethod =
      methodFilter === "ALL" || payment.method === methodFilter;

    return matchesSearch && matchesStatus && matchesMethod;
  });

  const totalPayments = payments.length;

  const paidPayments = payments.filter(
    (payment) => payment.status === "PAID"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "PENDING"
  );

  const failedPayments = payments.filter(
    (payment) => payment.status === "FAILED"
  );

  const totalPaid = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount),
    0
  );

  const methods = Array.from(
    new Set(payments.map((payment) => payment.method))
  );

  const statuses = Array.from(
    new Set(payments.map((payment) => payment.status))
  );

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">
            Payments Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Monitor customer payments and transaction records.
          </p>
        </div>

        <button
          onClick={loadPayments}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Payments</p>
            <CreditCard className="text-blue-600" size={22} />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-gray-900">
            {totalPayments}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Paid</p>
            <Wallet className="text-green-600" size={22} />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-green-700">
            {totalPaid.toLocaleString("fr-FR")} FCFA
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Pending Payments</p>
          <p className="mt-2 text-2xl font-extrabold text-yellow-600">
            {pendingPayments.length}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Failed Payments</p>
          <p className="mt-2 text-2xl font-extrabold text-red-600">
            {failedPayments.length}
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search payment, order, customer ID..."
            className="w-full rounded-xl border bg-white py-3 pl-11 pr-4 outline-none focus:border-green-600"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border bg-white px-4 py-3 outline-none focus:border-green-600"
        >
          <option value="ALL">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {formatStatus(status)}
            </option>
          ))}
        </select>

        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className="rounded-xl border bg-white px-4 py-3 outline-none focus:border-green-600"
        >
          <option value="ALL">All methods</option>
          {methods.map((method) => (
            <option key={method} value={method}>
              {formatStatus(method)}
            </option>
          ))}
        </select>
      </div>

      {/* Payments table */}
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        {loading ? (
          <p className="p-10 text-center text-gray-500">
            Loading payments...
          </p>
        ) : filteredPayments.length === 0 ? (
          <p className="p-10 text-center text-gray-500">
            No payments found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-4">Payment ID</th>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer ID</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Method</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-bold">
                      #{payment.id}
                    </td>

                    <td className="px-5 py-4">
                      #{payment.orderId}
                    </td>

                    <td className="px-5 py-4">
                      {payment.order.userId}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {formatAmount(
                        payment.amount,
                        payment.order.currency
                      )}
                    </td>

                    <td className="px-5 py-4">
                      {formatStatus(payment.method)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(payment.status)}`}
                      >
                        {formatStatus(payment.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedPayment(payment)}
                        className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                      >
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

      {/* Payment details modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">
                Payment Details
              </h3>

              <button
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-sm text-gray-500">Payment ID</p>
                <p className="font-semibold">
                  #{selectedPayment.id}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Order ID</p>
                <p className="font-semibold">
                  #{selectedPayment.orderId}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Customer ID</p>
                <p className="font-semibold">
                  {selectedPayment.order.userId}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Amount</p>
                <p className="text-xl font-extrabold text-green-700">
                  {formatAmount(
                    selectedPayment.amount,
                    selectedPayment.order.currency
                  )}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Payment Method</p>
                <p className="font-semibold">
                  {formatStatus(selectedPayment.method)}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Payment Status</p>
                <span
                  className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(selectedPayment.status)}`}
                >
                  {formatStatus(selectedPayment.status)}
                </span>
              </div>

              <div>
                <p className="text-sm text-gray-500">Order Status</p>
                <p className="font-semibold">
                  {formatStatus(selectedPayment.order.status)}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Transaction ID</p>
                <p className="break-all font-semibold">
                  {selectedPayment.transactionId || "Not available"}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-2 text-sm text-gray-500">
                  <CalendarDays size={16} />
                  Created At
                </p>
                <p className="font-semibold">
                  {new Date(selectedPayment.createdAt).toLocaleString()}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Last Updated</p>
                <p className="font-semibold">
                  {new Date(selectedPayment.updatedAt).toLocaleString()}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedPayment(null)}
              className="mt-7 w-full rounded-xl bg-gray-100 py-3 font-semibold text-gray-700 hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPayments;
