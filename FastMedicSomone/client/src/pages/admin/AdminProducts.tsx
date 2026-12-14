
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Package,
} from "lucide-react";

import api from "../../services/api";

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  sku: string | null;
  manufacturer: string | null;
  activeIngredient: string | null;
  dosage: string | null;
  form: string | null;
  price: string | number;
  stock: number;
  imageUrl: string | null;
  requiresPrescription: boolean;
  isAvailable: boolean;
  category: Category;
}

interface ProductForm {
  categoryId: string;
  name: string;
  description: string;
  sku: string;
  manufacturer: string;
  activeIngredient: string;
  dosage: string;
  form: string;
  price: string;
  stock: string;
  imageUrl: string;
  requiresPrescription: boolean;
}

const emptyForm: ProductForm = {
  categoryId: "",
  name: "",
  description: "",
  sku: "",
  manufacturer: "",
  activeIngredient: "",
  dosage: "",
  form: "",
  price: "",
  stock: "0",
  imageUrl: "",
  requiresPrescription: false,
};

function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null);

  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);

      const [productsResponse, categoriesResponse] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
      ]);

      setProducts(productsResponse.data.data ?? []);
      setCategories(categoriesResponse.data.data ?? []);
    } catch (err) {
      setError("Unable to load products or categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.sku ?? ""} ${product.category?.name ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openCreateForm = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);

    setForm({
      categoryId: String(product.categoryId),
      name: product.name,
      description: product.description,
      sku: product.sku ?? "",
      manufacturer: product.manufacturer ?? "",
      activeIngredient: product.activeIngredient ?? "",
      dosage: product.dosage ?? "",
      form: product.form ?? "",
      price: String(product.price),
      stock: String(product.stock),
      imageUrl: product.imageUrl ?? "",
      requiresPrescription: product.requiresPrescription,
    });

    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        ...form,
        categoryId: Number(form.categoryId),
        price: Number(form.price),
        stock: Number(form.stock),
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload);
        setMessage("Product updated successfully!");
      } else {
        await api.post("/products", payload);
        setMessage("Product created successfully!");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingProduct(null);

      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (product: Product) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`/products/${product.id}`);

      setMessage("Product deactivated successfully!");
      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Unable to deactivate product."
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">
            Products Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your pharmacy products and catalogue.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800"
        >
          <Plus size={19} />
          Add Product
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div className="rounded-xl bg-green-50 p-4 text-sm font-medium text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          size={20}
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name, SKU or category..."
          className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 outline-none focus:border-green-600"
        />
      </div>

      {/* Products table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            <Package className="mx-auto mb-3 text-gray-300" size={40} />
            No products found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Prescription</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
                            <Package className="text-gray-400" />
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-gray-800">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {product.sku || "No SKU"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {product.category?.name ?? "—"}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                      {Number(product.price).toLocaleString()} FCFA
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          product.stock > 10
                            ? "bg-green-100 text-green-700"
                            : product.stock > 0
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm">
                      {product.requiresPrescription ? (
                        <span className="text-orange-600">Required</span>
                      ) : (
                        <span className="text-green-600">Not required</span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditForm(product)}
                          title="Edit product"
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDeactivate(product)}
                          title="Deactivate product"
                          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h3>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-semibold">
                    Product Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-semibold">
                    Description *
                  </label>
                  <textarea
                    required
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Category *
                  </label>
                  <select
                    required
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm({ ...form, categoryId: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    SKU
                  </label>
                  <input
                    value={form.sku}
                    onChange={(e) =>
                      setForm({ ...form, sku: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Price (FCFA) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Stock *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Manufacturer
                  </label>
                  <input
                    value={form.manufacturer}
                    onChange={(e) =>
                      setForm({ ...form, manufacturer: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Active Ingredient
                  </label>
                  <input
                    value={form.activeIngredient}
                    onChange={(e) =>
                      setForm({ ...form, activeIngredient: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Dosage
                  </label>
                  <input
                    value={form.dosage}
                    onChange={(e) =>
                      setForm({ ...form, dosage: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Form
                  </label>
                  <input
                    value={form.form}
                    onChange={(e) =>
                      setForm({ ...form, form: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-semibold">
                    Image URL
                  </label>
                  <input
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm({ ...form, imageUrl: e.target.value })
                    }
                    placeholder="/products/paracetamol-500mg.jpg"
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <label className="flex items-center gap-3 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={form.requiresPrescription}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        requiresPrescription: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-green-700"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    This product requires a prescription
                  </span>
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border px-5 py-2.5 font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                    ? "Save Changes"
                    : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
