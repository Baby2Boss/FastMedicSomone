
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

import api from "../../services/api";
import AdminSidebar from "./AdminSidebar";

function AdminLayout() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdminAccess = async () => {
      try {
        const response = await api.get("/profile");
        const user = response.data.data ?? response.data;

        setIsAdmin(user.role === "ADMIN");
      } catch (error) {
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    checkAdminAccess();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="font-semibold text-green-700">
          Verifying administrator access...
        </p>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="hidden md:block">
        <AdminSidebar />
      </div>

      {/* Main content */}
      <main className="min-w-0 flex-1">
        <header className="border-b border-gray-200 bg-white px-6 py-5">
          <h1 className="text-lg font-bold text-gray-800">
            FastMedicSomone Administration
          </h1>
        </header>

        <div className="p-5 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
