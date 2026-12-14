
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Mail, CheckCircle } from "lucide-react";

import api from "../services/api";

function ForgotPassword() {
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await api.post("/password-reset/request", {
        email,
      });

      setMessage(
        response.data.message ||
          t("resetEmailSent", "If an account exists with that email, a reset link has been sent.")
      );
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          t("resetRequestError", "Unable to send the reset link. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7faf8] px-5 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm">

        <div className="flex justify-end">
          
        </div>

        <div className="mx-auto mt-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-green-100 text-green-600">
          <Mail size={38} />
        </div>

        <h1 className="mt-6 text-center text-3xl font-extrabold text-[#183b32]">
          {t("forgotPassword", "Forgot password?")}
        </h1>

        <p className="mt-3 text-center text-gray-500">
          {t(
            "forgotPasswordDescription",
            "Enter your email address and we will send you a password reset link."
          )}
        </p>

        {message ? (
          <div className="mt-6 rounded-xl bg-green-50 p-5 text-center text-green-700">
            <CheckCircle className="mx-auto mb-3" size={28} />
            <p>{message}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                {t("email")}
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("email", "Email address")}
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-green-600 px-5 py-4 font-bold text-white hover:bg-green-700 disabled:opacity-60"
            >
              {loading
                ? t("sending", "Sending...")
                : t("sendResetLink", "Send reset link")}
            </button>

          </form>
        )}

        <Link
          to="/login"
          className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-green-700 hover:text-green-800"
        >
          <ArrowLeft size={17} />
          {t("backToLogin", "Back to login")}
        </Link>

      </div>
    </main>
  );
}

export default ForgotPassword;
