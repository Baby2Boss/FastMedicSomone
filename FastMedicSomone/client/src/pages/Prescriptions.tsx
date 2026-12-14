
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Upload,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Trash2,
} from "lucide-react";

import api from "../services/api";

interface Prescription {
  id: number;
  fileUrl: string;
  notes?: string | null;
  status: string;
  rejectionReason?: string | null;
  createdAt: string;
  order?: {
    id: number;
    status: string;
  } | null;
  reviewedBy?: {
    firstName: string;
    lastName: string;
  } | null;
}

function Prescriptions() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        const response = await api.get("/prescriptions/mine");
        setPrescriptions(response.data.data || []);
      } catch (err: any) {
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.message ||
            "Unable to load your prescriptions."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptions();
  }, [navigate]);

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError(
        t(
          "invalidPrescriptionFile",
          "Only JPG, PNG and PDF files are allowed."
        )
      );
      event.target.value = "";
      setFile(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError(
        t(
          "prescriptionFileTooLarge",
          "The file must not exceed 5 MB."
        )
      );
      event.target.value = "";
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!file) {
      setError(
        t(
          "selectPrescription",
          "Please select a prescription file."
        )
      );
      return;
    }

    const formData = new FormData();
    formData.append("prescription", file);
    formData.append("notes", notes);

    if (orderId.trim()) {
      formData.append("orderId", orderId.trim());
    }

    setUploading(true);

    try {
      const response = await api.post(
        "/prescriptions",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccess(
        response.data.message ||
          t(
            "prescriptionUploaded",
            "Prescription uploaded successfully."
          )
      );

      setFile(null);
      setNotes("");
      setOrderId("");

      const fileInput = document.getElementById(
        "prescription-file"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }

      const updatedResponse = await api.get(
        "/prescriptions/mine"
      );

      setPrescriptions(updatedResponse.data.data || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          t(
            "prescriptionUploadError",
            "Failed to upload prescription."
          )
      );
    } finally {
      setUploading(false);
    }
  };

  const getStatus = (status: string) => {
    switch (status) {
      case "APPROVED":
        return {
          label: t("approved", "Approved"),
          color: "bg-green-100 text-green-700",
          icon: <CheckCircle size={16} />,
        };

      case "REJECTED":
        return {
          label: t("rejected", "Rejected"),
          color: "bg-red-100 text-red-700",
          icon: <XCircle size={16} />,
        };

      default:
        return {
          label: t("awaitingReview", "Awaiting review"),
          color: "bg-orange-100 text-orange-700",
          icon: <Clock size={16} />,
        };
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(
      i18n.language === "fr" ? "fr-FR" : "en-GB"
    );
  };

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-10">
      <div className="mx-auto max-w-5xl">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/profile"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-800"
            >
              <ArrowLeft size={17} />
              {t("back", "Back")}
            </Link>

            <h1 className="text-3xl font-extrabold text-[#183b32]">
              {t("myPrescriptions", "My prescriptions")}
            </h1>

            <p className="mt-2 text-gray-500">
              {t(
                "prescriptionDescription",
                "Upload and manage your medical prescriptions."
              )}
            </p>
          </div>

         
        </div>

        {error && (
          <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <Upload size={24} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#183b32]">
                {t("uploadPrescription", "Upload prescription")}
              </h2>

              <p className="text-sm text-gray-500">
                {t(
                  "prescriptionUploadHint",
                  "Upload a clear photo or PDF of your prescription."
                )}
              </p>
            </div>
          </div>

          <form onSubmit={handleUpload} className="mt-7 space-y-5">

            <div>
              <label
                htmlFor="prescription-file"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                {t("prescriptionFile", "Prescription file")}
              </label>

              <div className="rounded-2xl border-2 border-dashed border-green-200 bg-green-50/50 p-8 text-center">
                <FileText
                  size={38}
                  className="mx-auto text-green-600"
                />

                <p className="mt-3 font-semibold text-[#183b32]">
                  {file
                    ? file.name
                    : t(
                        "choosePrescription",
                        "Choose your prescription file"
                      )}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  JPG, PNG or PDF · Maximum 5 MB
                </p>

                <input
                  id="prescription-file"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileChange}
                  className="mt-5 block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-green-600 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-green-700"
                />
              </div>

              {file && (
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    const input = document.getElementById(
                      "prescription-file"
                    ) as HTMLInputElement | null;

                    if (input) input.value = "";
                  }}
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-700"
                >
                  <Trash2 size={16} />
                  {t("remove", "Remove file")}
                </button>
              )}
            </div>

            <div>
              <label
                htmlFor="orderId"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                {t("relatedOrder", "Related order ID")} (
                {t("optional", "Optional")})
              </label>

              <input
                id="orderId"
                type="number"
                min="1"
                value={orderId}
                onChange={(event) => setOrderId(event.target.value)}
                placeholder={t(
                  "orderIdPlaceholder",
                  "Enter your order number"
                )}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <div>
              <label
                htmlFor="notes"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                {t("additionalNotes", "Additional notes")} (
                {t("optional", "Optional")})
              </label>

              <textarea
                id="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={4}
                placeholder={t(
                  "prescriptionNotesPlaceholder",
                  "Add any useful information for the pharmacist..."
                )}
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <button
              type="submit"
              disabled={uploading || !file}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-4 font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Upload size={19} />

              {uploading
                ? t("uploading", "Uploading...")
                : t("submitPrescription", "Submit prescription")}
            </button>

            <p className="text-center text-xs text-gray-500">
              {t(
                "pharmacistReviewNotice",
                "Your prescription will be reviewed by a pharmacist before approval."
              )}
            </p>
          </form>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-[#183b32]">
            {t("prescriptionHistory", "Prescription history")}
          </h2>

          {loading ? (
            <p className="mt-6 text-gray-500">
              {t("loading", "Loading...")}
            </p>
          ) : prescriptions.length === 0 ? (
            <div className="mt-5 rounded-2xl bg-white p-10 text-center shadow-sm">
              <FileText
                size={40}
                className="mx-auto text-gray-300"
              />

              <p className="mt-4 font-semibold text-gray-600">
                {t(
                  "noPrescriptions",
                  "You have not uploaded any prescriptions yet."
                )}
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {prescriptions.map((prescription) => {
                const status = getStatus(prescription.status);

                return (
                  <article
                    key={prescription.id}
                    className="rounded-2xl bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
                          <FileText size={23} />
                        </div>

                        <div>
                          <h3 className="font-bold text-[#183b32]">
                            {t("prescription", "Prescription")} #
                            {prescription.id}
                          </h3>

                          <p className="text-sm text-gray-500">
                            {formatDate(prescription.createdAt)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${status.color}`}
                      >
                        {status.icon}
                        {status.label}
                      </span>
                    </div>

                    {prescription.order && (
                      <p className="mt-4 text-sm text-gray-600">
                        {t("relatedOrder", "Related order")}: #
                        {prescription.order.id}
                      </p>
                    )}

                    {prescription.notes && (
                      <p className="mt-3 text-sm text-gray-600">
                        <strong>
                          {t("additionalNotes", "Notes")}:
                        </strong>{" "}
                        {prescription.notes}
                      </p>
                    )}

                    {prescription.rejectionReason && (
                      <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                        <strong>
                          {t("rejectionReason", "Rejection reason")}:
                        </strong>{" "}
                        {prescription.rejectionReason}
                      </div>
                    )}

                    {prescription.reviewedBy && (
                      <p className="mt-3 text-xs text-gray-500">
                        {t("reviewedBy", "Reviewed by")}:{" "}
                        {prescription.reviewedBy.firstName}{" "}
                        {prescription.reviewedBy.lastName}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}

export default Prescriptions;
