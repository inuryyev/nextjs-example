"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Button, Drawer, DrawerContent, Input, Textarea } from "@heroui/react";
import { Icon } from "@iconify/react";

import { FeedbackState } from "@/app/components/feedback-state";
import { Product } from "@/app/types/shop";

type AdminProductForm = {
  title: string;
  category: string;
  price: string;
  stock: string;
  image: string;
  description: string;
  ratingRate: string;
  ratingCount: string;
};

const emptyForm: AdminProductForm = {
  title: "",
  category: "",
  price: "",
  stock: "",
  image: "",
  description: "",
  ratingRate: "0",
  ratingCount: "0",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<AdminProductForm>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    const res = await fetch("/api/categories", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to load categories");
    }
    setCategories(data.categories ?? []);
  }, []);

  const loadProducts = useCallback(async () => {
    const res = await fetch("/api/products?sort=newest&limit=200", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to load products");
    }
    setProducts(data.products ?? []);
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([loadProducts(), loadCategories()]);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to refresh data");
    } finally {
      setLoading(false);
    }
  }, [loadCategories, loadProducts]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const updateField = <K extends keyof AdminProductForm>(key: K, value: AdminProductForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    resetForm();
  };

  const openCreateForm = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      title: product.title,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock ?? 0),
      image: product.image,
      description: product.description,
      ratingRate: String(product.rating?.rate ?? 0),
      ratingCount: String(product.rating?.count ?? 0),
    });
    setIsFormOpen(true);
    setNotice(null);
    setError(null);
  };

  const submitForm = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const payload = {
        title: form.title.trim(),
        category: form.category.trim(),
        image: form.image.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        rating: {
          rate: Number(form.ratingRate),
          count: Number(form.ratingCount),
        },
      };

      const endpoint = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save product");
      }

      setNotice(editingId ? "Product updated." : "Product created.");
      closeForm();
      await Promise.all([loadProducts(), loadCategories()]);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (productId: string) => {
    const confirmed = window.confirm("Delete this product?");
    if (!confirmed) {
      return;
    }

    setDeletingId(productId);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(`/api/products/${productId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete product");
      }

      if (editingId === productId) {
        closeForm();
      }

      setNotice("Product deleted.");
      await Promise.all([loadProducts(), loadCategories()]);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  };

  const seedDatabase = async () => {
    setSeeding(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to seed database");
      }
      setNotice(data.message || "Seed completed.");
      await refreshData();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to seed database");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Product Admin</h1>
          <p className="text-default-500 text-sm">Create, update, delete, and seed products in MongoDB.</p>
        </div>
        <div className="flex gap-2">
          <Button
            color="primary"
            onPress={openCreateForm}
            startContent={<Icon icon="lucide:plus" />}
          >
            New Product
          </Button>
          <Button
            variant="flat"
            color="secondary"
            onPress={seedDatabase}
            isLoading={seeding}
            startContent={<Icon icon="lucide:database" />}
          >
            Seed MongoDB
          </Button>
          <Button variant="flat" onPress={refreshData} isDisabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {error && <FeedbackState title="Admin request failed" description={error} tone="danger" />}
      {notice && <div className="rounded-large border border-success-200 bg-success-50 p-3 text-success-700 text-sm">{notice}</div>}

      <div className="rounded-large border border-default-200 bg-content1 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <h2 className="font-semibold">Products ({products.length})</h2>
          {loading && <span className="text-xs text-default-500">Loading...</span>}
        </div>

        <div className="max-h-[70vh] overflow-auto">
          {products.length === 0 ? (
            <div className="p-4">
              <FeedbackState
                title="No products found"
                description="Use Seed MongoDB or create a product manually."
              />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-default-100 text-default-600">
                <tr>
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-left px-4 py-3">Price</th>
                  <th className="text-left px-4 py-3">Stock</th>
                  <th className="text-left px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-t border-default-100 align-top">
                    <td className="px-4 py-3">
                      <div className="flex gap-3">
                        <div className="w-12 h-12 rounded-medium border border-default-100 bg-white flex items-center justify-center p-1 shrink-0">
                          <img src={product.image} alt={product.title} className="max-h-full max-w-full object-contain" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium line-clamp-2">{product.title}</div>
                          <div className="text-xs text-default-500">{product.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{product.category}</td>
                    <td className="px-4 py-3">${product.price.toFixed(2)}</td>
                    <td className="px-4 py-3">{product.stock}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button size="sm" variant="flat" onPress={() => startEdit(product)}>
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          color="danger"
                          variant="flat"
                          onPress={() => deleteProduct(product.id)}
                          isLoading={deletingId === product.id}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Drawer
        isOpen={isFormOpen}
        onOpenChange={(open) => {
          if (!open) {
            closeForm();
            return;
          }
          setIsFormOpen(open);
        }}
        placement="right"
        size="lg"
        radius="none"
      >
        <DrawerContent>
          <div className="flex h-full flex-col p-5 gap-4 overflow-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-lg">{editingId ? "Edit Product" : "Create Product"}</h2>
                <p className="text-xs text-default-500">
                  {editingId ? "Update existing product fields." : "Add a new product to MongoDB."}
                </p>
              </div>
              <Button size="sm" variant="light" onPress={closeForm}>
                Close
              </Button>
            </div>

            <form onSubmit={submitForm} className="space-y-3">
              <Input label="Title" value={form.title} onValueChange={(v) => updateField("title", v)} isRequired />
              <Input
                label="Category"
                value={form.category}
                onValueChange={(v) => updateField("category", v)}
                isRequired
              />
              {categories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {categories.slice(0, 8).map((category) => (
                    <Button
                      key={category}
                      size="sm"
                      variant="flat"
                      type="button"
                      onPress={() => updateField("category", category)}
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              )}
              <Input
                label="Image URL"
                value={form.image}
                onValueChange={(v) => updateField("image", v)}
                isRequired
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onValueChange={(v) => updateField("price", v)}
                  isRequired
                />
                <Input
                  label="Stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onValueChange={(v) => updateField("stock", v)}
                  isRequired
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Rating"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={form.ratingRate}
                  onValueChange={(v) => updateField("ratingRate", v)}
                />
                <Input
                  label="Rating Count"
                  type="number"
                  min="0"
                  step="1"
                  value={form.ratingCount}
                  onValueChange={(v) => updateField("ratingCount", v)}
                />
              </div>
              <Textarea
                label="Description"
                minRows={4}
                value={form.description}
                onValueChange={(v) => updateField("description", v)}
                isRequired
              />

              <div className="flex gap-2 pt-2">
                <Button color="primary" type="submit" isLoading={saving} className="flex-1">
                  {editingId ? "Update Product" : "Create Product"}
                </Button>
                <Button type="button" variant="flat" onPress={resetForm}>
                  Reset
                </Button>
              </div>
            </form>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
