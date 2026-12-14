
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Lock, Mail, Plus } from "lucide-react";

import api from "../services/api";

function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      // Authenticate user
      await api.post("/auth/login", formData);

      // Retrieve authenticated user's profile and role
      const response = await api.get("/profile");

      const user = response.data.data ?? response.data;

      // Redirect according to user role
      if (user.role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#f7faf8] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
            <Plus size={32} />
          </div>

          <h1 className="text-xl font-extrabold text-[#183b32]">
            FastMedic<span className="text-green-600">Somone</span>
          </h1>
        </Link>

        <h2 className="text-center text-3xl font-extrabold text-[#183b32]">
          {t("welcomeBack")}
        </h2>

        <p className="mt-2 text-center text-gray-500">
          {t("signIn")} {t("toYourAccount", "to your account")}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              {t("email")}
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4">
              <Mail size={19} className="text-gray-400" />

              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="you@example.com"
                required
                className="w-full py-4 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              {t("password")}
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4">
              <Lock size={19} className="text-gray-400" />

              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                placeholder={t("enterPassword", "Enter your password")}
                required
                className="w-full py-4 outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-sm text-green-600"
              >
                {showPassword ? t("hide", "Hide") : t("show", "Show")}
              </button>
            </div>
          </div>

          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-sm font-semibold text-green-600"
            >
              {t("forgotPassword")}
            </Link>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-green-600 py-4 font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? t("loading") : t("signIn")}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-gray-500">
          {t("noAccount")}{" "}
          <Link to="/register" className="font-bold text-green-600">
            {t("createAccount")}
          </Link>
        </p>

        <Link
          to="/"
          className="mt-6 block text-center text-sm text-gray-400 hover:text-green-600"
        >
          ← {t("back")} {t("home")}
        </Link>
      </div>
    </main>
  );
}

export default Login;
