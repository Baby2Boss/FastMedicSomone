
import { Link } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  Tags,
  ClipboardList,
  Truck,
  CreditCard,
  Users,
  FileText,
} from "lucide-react";

const adminSections = [
  { title: "Products", path: "/admin/products", icon: Package },
  { title: "Categories", path: "/admin/categories", icon: Tags },
  { title: "Inventory", path: "/admin/inventory", icon: ClipboardList },
  { title: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { title: "Prescriptions", path: "/admin/prescriptions", icon: FileText },
  { title: "Deliveries", path: "/admin/deliveries", icon: Truck },
  { title: "Payments", path: "/admin/payments", icon: CreditCard },
  { title: "Users", path: "/admin/users", icon: Users },
];

function AdminDashboard() {
  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-extrabold text-gray-900">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-gray-500">
          Welcome to FastMedicSomone administration.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {adminSections.map((section) => {
            const Icon = section.icon;

            return (
              <Link
                key={section.path}
                to={section.path}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700">
                  <Icon size={24} />
                </div>

                <h2 className="text-lg font-bold text-gray-800">
                  {section.title}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Manage {section.title.toLowerCase()}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export default AdminDashboard;
