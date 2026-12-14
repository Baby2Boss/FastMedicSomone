
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { User, Mail, Phone, Lock, Plus } from "lucide-react";

import api from "../services/api";

function Register() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/auth/register", formData);

      setSuccess(
        response.data.message || t("accountCreated", "Account created successfully!")
      );

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          t("registrationFailed", "Registration failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#f7faf8] px-5 py-12">

      <div className="absolute right-6 top-6">
        
      </div>

      <div className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-xl">

        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
            <Plus size={32} />
          </div>

          <h1 className="text-xl font-extrabold text-[#183b32]">
            FastMedic<span className="text-green-600">Somone</span>
          </h1>
        </Link>

        <h2 className="text-center text-3xl font-extrabold text-[#183b32]">
          {t("createAccount")}
        </h2>

        <p className="mt-2 text-center text-gray-500">
          {t("joinToday", "Join FastMedicSomone today")}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                {t("firstName")}
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4">
                <User size={19} className="text-gray-400" />

                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder={t("firstName")}
                  required
                  className="w-full py-4 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                {t("lastName")}
              </label>

              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder={t("lastName")}
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-4 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              {t("email")}
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4">
              <Mail size={19} className="text-gray-400" />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full py-4 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              {t("phone")}
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4">
              <Phone size={19} className="text-gray-400" />

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+221 77 000 00 00"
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
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder={t("createPassword", "Create a password")}
                required
                minLength={8}
                className="w-full py-4 outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-sm text-green-600"
              >
                {showPassword
                  ? t("hide", "Hide")
                  : t("show", "Show")}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-green-600 py-4 font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? t("loading")
              : t("createAccount")}
          </button>

        </form>

        <p className="mt-7 text-center text-sm text-gray-500">
          {t("haveAccount")}{" "}
          <Link to="/login" className="font-bold text-green-600">
            {t("signIn")}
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

export default Register;
