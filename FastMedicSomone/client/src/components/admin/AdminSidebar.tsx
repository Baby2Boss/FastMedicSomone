
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  ClipboardList,
  ShoppingBag,
  FileText,
  Truck,
  CreditCard,
  Users,
  ArrowLeft,
} from "lucide-react";

const links = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Categories", path: "/admin/categories", icon: Tags },
  { name: "Inventory", path: "/admin/inventory", icon: ClipboardList },
  { name: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { name: "Prescriptions", path: "/admin/prescriptions", icon: FileText },
  { name: "Deliveries", path: "/admin/deliveries", icon: Truck },
  { name: "Payments", path: "/admin/payments", icon: CreditCard },
  { name: "Users", path: "/admin/users", icon: Users },
];

function AdminSidebar() {
  return (
    <aside className="flex min-h-screen w-64 flex-col bg-[#183b32] text-white">
      {/* BRAND */}
      <div className="border-b border-white/10 px-6 py-6">
        <h1 className="text-xl font-extrabold">
          FastMedic<span className="text-green-400">Somone</span>
        </h1>
        <p className="mt-1 text-xs text-gray-300">
          Administration Panel
        </p>
      </div>

      {/* ADMIN NAVIGATION */}
      <nav className="flex-1 space-y-1 px-3 py-5">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-green-600 text-white"
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {link.name}
            </NavLink>
          );
        })}
      </nav>

      {/* STORE NAVIGATION */}
      <div className="border-t border-white/10 p-4">
        <NavLink
          to="/"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-300 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft size={19} />
          Back to Store
        </NavLink>
      </div>
    </aside>
  );
}

export default AdminSidebar;
