
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  Package,
  LogOut,
  FileText,
  ArrowRight,
  Settings,
  LayoutDashboard,
} from "lucide-react";

import api from "../services/api";

interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
}

interface Address {
  id: number;
  label: string;
  recipientName: string;
  phone: string;
  streetAddress: string;
  city: string;
  region: string;
  isDefault: boolean;
}

function Profile() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const isAdmin = profile?.role === "ADMIN";

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [profileResponse, addressResponse] = await Promise.all([
          api.get("/profile"),
          api.get("/addresses"),
        ]);

        setProfile(profileResponse.data.data);
        setAddresses(addressResponse.data.data || []);
      } catch (err: any) {
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.message || "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      navigate("/login");
    } catch {
      setError(t("logoutError", "Unable to log out. Please try again."));
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7faf8] p-12 text-center">
        {t("loading")}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-4xl font-extrabold text-[#183b32]">
          {t("myAccount", "My account")}
        </h1>

        <p className="mt-3 text-gray-500">
          {t(
            "accountDescription",
            "Manage your personal information and account settings."
          )}
        </p>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 p-4 text-red-600">
            {error}
          </p>
        )}

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {/* PROFILE SIDEBAR */}
          <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-4 border-b border-gray-100 pb-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
                <User size={28} />
              </div>

              <div>
                <h2 className="font-bold text-[#183b32]">
                  {profile?.firstName} {profile?.lastName}
                </h2>

                <p className="text-sm text-gray-400">
                  {isAdmin ? "Administrator account" : t("customerAccount", "Customer account")}
                </p>
              </div>
            </div>

            <nav className="space-y-5 text-sm font-semibold">
              <a
                href="#personal"
                className="flex items-center gap-3 text-green-600"
              >
                <User size={19} />
                {t("personalInformation")}
              </a>

              <Link
                to="/orders"
                className="flex items-center gap-3 text-gray-500 hover:text-green-600"
              >
                <Package size={19} />
                {t("myOrders")}
              </Link>

              <Link
                to="/prescriptions"
                className="flex items-center gap-3 text-gray-500 hover:text-green-600"
              >
                <FileText size={19} />
                {t("myPrescriptions", "My prescriptions")}
              </Link>

              <a
                href="#addresses"
                className="flex items-center gap-3 text-gray-500 hover:text-green-600"
              >
                <MapPin size={19} />
                {t("myAddresses", "My addresses")}
              </a>

              <a
                href="#security"
                className="flex items-center gap-3 text-gray-500 hover:text-green-600"
              >
                <Lock size={19} />
                {t("security", "Security")}
              </a>

              <button
                onClick={handleLogout}
                className="flex items-center gap-3 text-red-500"
              >
                <LogOut size={19} />
                {t("logout")}
              </button>
            </nav>
          </aside>

          {/* MAIN PROFILE CONTENT */}
          <div className="space-y-7 md:col-span-2">
            {/* ADMIN SETTINGS */}
            {isAdmin && (
              <section className="rounded-2xl border border-green-100 bg-white p-7 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700">
                    <Settings size={25} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-[#183b32]">
                      Admin Settings
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Manage FastMedicSomone administration.
                    </p>
                  </div>
                </div>

                <Link
                  to="/admin"
                  className="mt-6 flex items-center justify-between rounded-xl bg-[#183b32] px-5 py-4 font-semibold text-white transition hover:bg-green-800"
                >
                  <span className="flex items-center gap-3">
                    <LayoutDashboard size={21} />
                    Go to Admin Dashboard
                  </span>

                  <ArrowRight size={20} />
                </Link>
              </section>
            )}

            {/* PERSONAL INFORMATION */}
            <section
              id="personal"
              className="rounded-2xl bg-white p-7 shadow-sm"
            >
              <h2 className="text-xl font-bold text-[#183b32]">
                {t("personalInformation")}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {t("accountDetails", "Your account details.")}
              </p>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    {t("firstName")}
                  </label>
                  <input
                    value={profile?.firstName || ""}
                    readOnly
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-4"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    {t("lastName")}
                  </label>
                  <input
                    value={profile?.lastName || ""}
                    readOnly
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-4"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    {t("email")}
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4">
                    <Mail size={18} className="text-gray-400" />
                    <input
                      value={profile?.email || ""}
                      readOnly
                      className="w-full bg-transparent py-4 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    {t("phone")}
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4">
                    <Phone size={18} className="text-gray-400" />
                    <input
                      value={profile?.phone || ""}
                      readOnly
                      className="w-full bg-transparent py-4 outline-none"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* PRESCRIPTIONS */}
            <section className="rounded-2xl bg-white p-7 shadow-sm">
              <div className="flex items-center gap-3">
                <FileText className="text-green-600" size={24} />
                <h2 className="text-xl font-bold text-[#183b32]">
                  {t("myPrescriptions", "My prescriptions")}
                </h2>
              </div>

              <p className="mt-3 text-sm text-gray-500">
                {t(
                  "prescriptionDescription",
                  "Upload and manage your medical prescriptions."
                )}
              </p>

              <Link
                to="/prescriptions"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700"
              >
                {t("managePrescriptions", "Manage prescriptions")}
                <ArrowRight size={18} />
              </Link>
            </section>

            {/* SAVED ADDRESSES */}
            <section
              id="addresses"
              className="rounded-2xl bg-white p-7 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <MapPin className="text-green-600" />
                <h2 className="text-xl font-bold text-[#183b32]">
                  {t("myDeliveryAddresses", "My delivery addresses")}
                </h2>
              </div>

              {addresses.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">
                  {t(
                    "noSavedAddresses",
                    "You haven't saved any delivery addresses yet."
                  )}
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {addresses.map((address) => (
                    <div
                      key={address.id}
                      className="rounded-xl border border-gray-200 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-[#183b32]">
                          {address.label}
                        </h3>

                        {address.isDefault && (
                          <span className="text-sm font-semibold text-green-600">
                            {t("default", "Default")}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm text-gray-600">
                        {address.recipientName} · {address.phone}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {address.streetAddress}, {address.city},{" "}
                        {address.region}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ACCOUNT SECURITY */}
            <section
              id="security"
              className="rounded-2xl bg-white p-7 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <Lock className="text-green-600" />
                <h2 className="text-xl font-bold text-[#183b32]">
                  {t("accountSecurity", "Account security")}
                </h2>
              </div>

              <p className="mt-3 text-sm text-gray-500">
                {t(
                  "securityDescription",
                  "Manage your password and account security."
                )}
              </p>

              <Link
                to="/forgot-password"
                className="mt-5 inline-block font-semibold text-green-600"
              >
                {t("resetPassword", "Reset password")} →
              </Link>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Profile;
