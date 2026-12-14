
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Home as HomeIcon,
  Pill,
  ShoppingCart,
  Package,
  User,
  Bot,
  Bell,
  Menu,
  X,
} from "lucide-react";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Profile from "./pages/Profile";
import Orders from "./pages/Orders";
import NotFound from "./pages/NotFound";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import DeliveryTracking from "./pages/DeliveryTracking";
import Prescriptions from "./pages/Prescriptions";
import AIAssistant from "./pages/AIAssistant";
import Notifications from "./pages/Notifications";

import Footer from "./components/Footer";
import LanguageSelector from "./components/LanguageSelector";

// Admin components
import AdminLayout from "./components/admin/AdminLayout";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminInventory from "./pages/admin/AdminInventory";
import AdminPrescriptions from "./pages/admin/AdminPrescriptions";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminDeliveries from "./pages/admin/AdminDeliveries";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminUsers from "./pages/admin/AdminUsers";

// =====================================================
// CUSTOMER NAVIGATION
// =====================================================

function Navigation() {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { label: t("home", "Home"), path: "/", icon: HomeIcon },
    { label: t("products", "Products"), path: "/products", icon: Pill },
    { label: t("cart", "Cart"), path: "/cart", icon: ShoppingCart },
    { label: t("myOrders", "My orders"), path: "/orders", icon: Package },
    { label: t("myProfile", "My profile"), path: "/profile", icon: User },
    {
      label: t("aiAssistantTitle", "AI Assistant"),
      path: "/ai-assistant",
      icon: Bot,
    },
    {
      label: t("notificationsTitle", "Notifications"),
      path: "/notifications",
      icon: Bell,
    },
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="border-b border-gray-100 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link
          to="/"
          onClick={closeMenu}
          className="text-xl font-extrabold text-green-700"
        >
          FastMedicSomone
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-2 md:flex">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <Link
                key={link.path}
                to={link.path}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-gray-600 transition hover:bg-green-50 hover:text-green-700"
              >
                <Icon size={17} />
                <span>{link.label}</span>
              </Link>
            );
          })}

          <LanguageSelector />
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-gray-700 transition hover:bg-green-50 md:hidden"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-5 py-3 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map((link) => {
              const Icon = link.icon;

              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-green-50 hover:text-green-700"
                >
                  <Icon size={19} />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            <div className="border-t border-gray-100 pt-3">
              <LanguageSelector />
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

// =====================================================
// APPLICATION CONTENT
// =====================================================

function AppContent() {
  const location = useLocation();

  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <>
      {!isAdminPage && <Navigation />}

      <Routes>
        {/* Homepage */}
        <Route path="/" element={<Home />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Products */}
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />

        {/* Shopping */}
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />

        {/* Customer Account */}
        <Route path="/profile" element={<Profile />} />
        <Route path="/orders" element={<Orders />} />

        {/* Delivery */}
        <Route
          path="/orders/:orderId/tracking"
          element={<DeliveryTracking />}
        />

        {/* Additional Features */}
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/prescriptions" element={<Prescriptions />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />

        {/* ADMIN PANEL */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="prescriptions" element={<AdminPrescriptions />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="deliveries" element={<AdminDeliveries />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>

        {/* Not Found */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {!isAdminPage && <Footer />}
    </>
  );
}

// =====================================================
// MAIN APPLICATION
// =====================================================

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
