
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LockKeyhole, CheckCircle } from "lucide-react";

import api from "../services/api";

function ResetPassword() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (
    e: React.SyntheticEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!token) {
      setError(t("invalidResetLink", "Invalid or missing reset link."));
      return;
    }

    if (password.length < 8) {
      setError(
        t("passwordTooShort", "Password must contain at least 8 characters.")
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(t("passwordsDoNotMatch", "Passwords do not match."));
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/password-reset/reset", {
        token,
        newPassword: password,
      });

      setMessage(
        response.data.message ||
          t("passwordResetSuccess", "Password reset successfully.")
      );

      setPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          t("passwordResetError", "Unable to reset your password.")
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
          <LockKeyhole size={38} />
        </div>

        <h1 className="mt-6 text-center text-3xl font-extrabold text-[#183b32]">
          {t("resetPassword", "Reset password")}
        </h1>

        <p className="mt-3 text-center text-gray-500">
          {t(
            "resetPasswordDescription",
            "Create a new password for your account."
          )}
        </p>

        {message ? (
          <div className="mt-6 rounded-xl bg-green-50 p-5 text-center text-green-700">
            <CheckCircle className="mx-auto mb-3" size={28} />
            <p>{message}</p>

            <Link
              to="/login"
              className="mt-5 inline-block font-bold text-green-700 hover:text-green-800"
            >
              {t("backToLogin", "Back to login")}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                {t("newPassword", "New password")}
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("enterNewPassword", "Enter new password")}
                minLength={8}
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                {t("confirmPassword")}
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t("confirmPassword")}
                minLength={8}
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
              disabled={loading || !token}
              className="w-full rounded-xl bg-green-600 px-5 py-4 font-bold text-white hover:bg-green-700 disabled:opacity-60"
            >
              {loading
                ? t("saving", "Saving...")
                : t("resetPassword", "Reset password")}
            </button>

          </form>
        )}

        {!token && !message && (
          <p className="mt-4 text-center text-sm text-red-600">
            {t("invalidResetLink", "Invalid or missing reset link.")}
          </p>
        )}

        {!message && (
          <Link
            to="/login"
            className="mt-7 block text-center text-sm font-semibold text-green-700 hover:text-green-800"
          >
            {t("backToLogin", "Back to login")}
          </Link>
        )}

      </div>
    </main>
  );
}

export default ResetPassword;
