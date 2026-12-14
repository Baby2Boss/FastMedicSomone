
import { useEffect, useState } from "react";
import {
  FileText,
  CheckCircle,
  XCircle,
  ExternalLink,
  Search,
  Eye,
} from "lucide-react";

import api from "../../services/api";

interface Prescription {
  id: number;
  userId: number;
  orderId: number | null;
  fileUrl: string;
  notes: string | null;
  status: string;
  createdAt: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
  };
  order: {
    id: number;
    status: string;
  } | null;
}

function AdminPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [selectedPrescription, setSelectedPrescription] =
    useState<Prescription | null>(null);

  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadPrescriptions = async () => {
    try {
      setLoading(true);

      const response = await api.get("/prescriptions/pending");

      setPrescriptions(response.data.data ?? []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ??
          "Unable to load pending prescriptions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const filteredPrescriptions = prescriptions.filter((prescription) => {
    const customerName =
      `${prescription.user.firstName} ${prescription.user.lastName}`;

    return `${customerName} ${prescription.user.email} ${prescription.id}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const handleApprove = async (prescription: Prescription) => {
    const confirmed = window.confirm(
      `Are you sure you want to approve the prescription from ${prescription.user.firstName} ${prescription.user.lastName}?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await api.patch(`/prescriptions/${prescription.id}/review`, {
        status: "APPROVED",
      });

      setMessage("Prescription approved successfully!");
      setSelectedPrescription(null);

      await loadPrescriptions();
    } catch (err: any) {
      setError(
        err.response?.data?.message ??
          "Unable to approve prescription."
      );
    } finally {
      setSaving(false);
    }
  };

  const openRejectForm = (prescription: Prescription) => {
    setSelectedPrescription(prescription);
    setRejectionReason("");
    setShowRejectForm(true);
    setError("");
  };

  const handleReject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedPrescription) return;

    if (!rejectionReason.trim()) {
      setError("Please provide a rejection reason.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await api.patch(
        `/prescriptions/${selectedPrescription.id}/review`,
        {
          status: "REJECTED",
          rejectionReason: rejectionReason.trim(),
        }
      );

      setMessage("Prescription rejected successfully!");
      setShowRejectForm(false);
      setSelectedPrescription(null);
      setRejectionReason("");

      await loadPrescriptions();
    } catch (err: any) {
      setError(
        err.response?.data?.message ??
          "Unable to reject prescription."
      );
    } finally {
      setSaving(false);
    }
  };

  const getDocumentUrl = (fileUrl: string) => {
    const baseURL = api.defaults.baseURL ?? "";
    const serverURL = baseURL.replace(/\/api\/?$/, "");

    return `${serverURL}/${fileUrl.replace(/^\/+/, "")}`;
  };

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">
          Prescription Management
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Review customer prescriptions and make approval decisions.
        </p>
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

      {/* Summary */}
      <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-yellow-100 p-3 text-yellow-700">
            <FileText size={24} />
          </div>

          <div>
            <p className="text-sm text-yellow-700">
              Pending prescriptions
            </p>
            <h3 className="text-2xl font-extrabold text-yellow-900">
              {prescriptions.length}
            </h3>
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
          placeholder="Search by customer name, email or prescription ID..."
          className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 outline-none focus:border-green-600"
        />
      </div>

      {/* Prescription list */}
      <div className="space-y-4">
        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center text-gray-500">
            Loading prescriptions...
          </div>
        ) : filteredPrescriptions.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center text-gray-500">
            <FileText
              size={42}
              className="mx-auto mb-3 text-gray-300"
            />
            No pending prescriptions found.
          </div>
        ) : (
          filteredPrescriptions.map((prescription) => (
            <div
              key={prescription.id}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-gray-900">
                      {prescription.user.firstName}{" "}
                      {prescription.user.lastName}
                    </h3>

                    <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                      Pending Review
                    </span>
                  </div>

                  <p className="text-sm text-gray-500">
                    {prescription.user.email}
                  </p>

                  <p className="text-sm text-gray-500">
                    Phone: {prescription.user.phone || "Not provided"}
                  </p>

                  <p className="text-sm text-gray-500">
                    Prescription ID: #{prescription.id}
                  </p>

                  <p className="text-sm text-gray-500">
                    Order:{" "}
                    {prescription.order
                      ? `#${prescription.order.id} (${prescription.order.status})`
                      : "Not linked to an order"}
                  </p>

                  <p className="text-sm text-gray-500">
                    Submitted:{" "}
                    {new Date(prescription.createdAt).toLocaleString()}
                  </p>

                  {prescription.notes && (
                    <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                      <strong>Customer notes:</strong>{" "}
                      {prescription.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={getDocumentUrl(prescription.fileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    <Eye size={17} />
                    View Document
                    <ExternalLink size={14} />
                  </a>

                  <button
                    disabled={saving}
                    onClick={() => handleApprove(prescription)}
                    className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    <CheckCircle size={17} />
                    Approve
                  </button>

                  <button
                    disabled={saving}
                    onClick={() => openRejectForm(prescription)}
                    className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    <XCircle size={17} />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Rejection modal */}
      {showRejectForm && selectedPrescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-xl font-bold text-gray-900">
              Reject Prescription
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Provide a clear reason for rejecting this prescription.
              The reason is required.
            </p>

            <form onSubmit={handleReject} className="mt-5 space-y-4">
              <textarea
                required
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter rejection reason..."
                className="w-full rounded-lg border p-3 outline-none focus:border-red-500"
              />

              <div className="flex justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setShowRejectForm(false);
                    setSelectedPrescription(null);
                    setError("");
                  }}
                  className="rounded-lg border px-5 py-2.5 font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !rejectionReason.trim()}
                  className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {saving ? "Processing..." : "Confirm Rejection"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPrescriptions;
