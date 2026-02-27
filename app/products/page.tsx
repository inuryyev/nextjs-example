"use client";
import React, { useCallback, useDeferredValue, useEffect, useState } from "react";
import { ProductCards } from "@/app/components/product-cards";
import { FeedbackState, LoadingState } from "@/app/components/feedback-state";
import { Button, Input } from "@heroui/react";
import { Icon } from "@iconify/react";
import { Product } from "@/app/types/shop";
import { getOrCreateCartSessionId } from "@/lib/cart-session";
import { useRouter } from "next/navigation";

type SortValue = "newest" | "price-asc" | "price-desc" | "title-asc" | "title-desc";

function ProductsPage() {
    const router = useRouter();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const deferredSearch = useDeferredValue(search);
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [sort, setSort] = useState<SortValue>("newest");
    const [addingProductId, setAddingProductId] = useState<string | null>(null);

    const loadCategories = useCallback(async () => {
        try {
            const res = await fetch("/api/categories", { cache: "no-store" });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to load categories");
            }
            setCategories(data.categories ?? []);
        } catch (err) {
            console.error(err);
        }
    }, []);

    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams();
            if (deferredSearch.trim()) params.set("search", deferredSearch.trim());
            if (selectedCategory !== "all") params.set("category", selectedCategory);
            params.set("sort", sort);

            const res = await fetch(`/api/products?${params.toString()}`, { cache: "no-store" });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to load products");
            }
            setProducts(data.products ?? []);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Failed to load products");
        } finally {
            setLoading(false);
        }
    }, [deferredSearch, selectedCategory, sort]);

    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    const addToCart = async (product: Product) => {
        try {
            setAddingProductId(product.id);
            const sessionId = getOrCreateCartSessionId();
            const res = await fetch("/api/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sessionId,
                    productId: product.id,
                    quantity: 1,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to add to cart");
            }
        } catch (err) {
            console.error(err);
            alert(err instanceof Error ? err.message : "Failed to add to cart");
        } finally {
            setAddingProductId(null);
        }
    };

    if (loading) return (
        <LoadingState title="Loading products..." />
    );

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 bg-white dark:bg-default-100 p-4 rounded-large shadow-sm">
                <div className="flex flex-wrap justify-between items-center gap-3">
                    <div>
                        <h1 className="text-xl font-bold">Products</h1>
                        <p className="text-default-500 text-sm">Browse, search, and add items to your cart.</p>
                    </div>
                    <div className="flex gap-2 items-center">
                        <Button
                            size="sm"
                            color="primary"
                            onPress={() => router.push("/cart")}
                            startContent={<Icon icon="lucide:shopping-bag" />}
                        >
                            Go to Cart
                        </Button>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Input
                        label="Search"
                        placeholder="Title, description, category..."
                        value={search}
                        onValueChange={setSearch}
                        variant="bordered"
                    />
                    <label className="flex flex-col text-sm gap-1">
                        <span className="text-default-600">Category</span>
                        <select
                            className="h-10 rounded-medium border border-default-200 bg-transparent px-3"
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="all">All categories</option>
                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="flex flex-col text-sm gap-1">
                        <span className="text-default-600">Sort</span>
                        <select
                            className="h-10 rounded-medium border border-default-200 bg-transparent px-3"
                            value={sort}
                            onChange={(e) => setSort(e.target.value as SortValue)}
                        >
                            <option value="newest">Newest</option>
                            <option value="price-asc">Price (Low to High)</option>
                            <option value="price-desc">Price (High to Low)</option>
                            <option value="title-asc">Title (A-Z)</option>
                            <option value="title-desc">Title (Z-A)</option>
                        </select>
                    </label>
                </div>
                {error && (
                    <FeedbackState title="Could not load products" description={error} tone="danger" />
                )}
            </div>

            {!loading && products.length === 0 && !error && (
                <FeedbackState
                    title="No products found"
                    description="Try a different search term or category filter."
                    tone="warning"
                />
            )}

            <ProductCards data={products} onAddToCart={addToCart} addingProductId={addingProductId} />
        </div>
    );
}

export default ProductsPage;
