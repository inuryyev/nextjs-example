"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { FeedbackState, LoadingState } from "@/app/components/feedback-state";
import { Product } from "@/app/types/shop";
import { getOrCreateCartSessionId } from "@/lib/cart-session";

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/products/${params.id}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to load product");
        }
        setProduct(data.product);
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : "Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      load();
    }
  }, [params.id]);

  const addToCart = async () => {
    if (!product) return;

    try {
      setAdding(true);
      const sessionId = getOrCreateCartSessionId();
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, productId: product.id, quantity: 1 }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to add to cart");
      }
      router.push("/cart");
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <LoadingState title="Loading product..." />;
  }

  if (error || !product) {
    return (
      <FeedbackState
        title={error ? "Could not load product" : "Product not found"}
        description={error ? undefined : "The product may have been removed."}
        tone="danger"
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Product Details</h1>
          <p className="text-default-500 text-sm">MongoDB-backed product detail page</p>
        </div>
        <Button as={Link} href="/products" variant="flat">
          Back to Products
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6 rounded-large border border-default-200 bg-content1 shadow-sm p-5">
        <div className="rounded-large border border-default-100 bg-white h-[380px] flex items-center justify-center p-8">
          <img src={product.image} alt={product.title} className="max-h-full max-w-full object-contain" />
        </div>
        <div className="flex flex-col gap-4">
          <span className="text-xs uppercase tracking-wider text-default-500 font-semibold">
            {product.category}
          </span>
          <h2 className="text-2xl font-bold">{product.title}</h2>
          <div className="flex items-center gap-4 text-sm text-default-600">
            <span>Rating: {product.rating?.rate ?? 0} / 5</span>
            <span>Reviews: {product.rating?.count ?? 0}</span>
            <span>Stock: {product.stock}</span>
          </div>
          <p className="text-default-700 leading-7">{product.description}</p>
          <div className="text-3xl font-bold text-primary">${product.price.toFixed(2)}</div>
          <div className="flex gap-3 pt-2">
            <Button color="primary" onPress={addToCart} isLoading={adding}>
              Add to Cart
            </Button>
            <Button as={Link} href="/cart" variant="flat">
              View Cart
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
