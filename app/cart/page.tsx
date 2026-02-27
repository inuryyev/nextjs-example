"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import Link from "next/link";

import { FeedbackState, LoadingState } from "@/app/components/feedback-state";
import { Cart } from "@/app/types/shop";
import { getOrCreateCartSessionId } from "@/lib/cart-session";

const emptyCart: Cart = {
  id: null,
  sessionId: "",
  items: [],
  totalItems: 0,
  totalPrice: 0,
  createdAt: null,
  updatedAt: null,
};

export default function CartPage() {
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);

  const loadCart = async () => {
    try {
      setLoading(true);
      setError(null);
      const sessionId = getOrCreateCartSessionId();
      const res = await fetch(`/api/cart?sessionId=${encodeURIComponent(sessionId)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load cart");
      }
      setCart(data.cart);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQuantity = async (productId: string, quantity: number) => {
    try {
      setBusyProductId(productId);
      const sessionId = getOrCreateCartSessionId();
      const res = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, productId, quantity }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update cart");
      }
      setCart(data.cart);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to update cart");
    } finally {
      setBusyProductId(null);
    }
  };

  const removeItem = async (productId: string) => {
    try {
      setBusyProductId(productId);
      const sessionId = getOrCreateCartSessionId();
      const res = await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, productId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to remove item");
      }
      setCart(data.cart);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to remove item");
    } finally {
      setBusyProductId(null);
    }
  };

  if (loading) {
    return <LoadingState title="Loading cart..." />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Shopping Cart</h1>
          <p className="text-default-500 text-sm">Items are stored in MongoDB by local demo session.</p>
        </div>
        <Button as={Link} href="/products" color="primary" variant="flat">
          Continue Shopping
        </Button>
      </div>

      {error && (
        <FeedbackState title="Could not load cart" description={error} tone="danger" />
      )}

      {cart.items.length === 0 ? (
        <FeedbackState
          title="Your cart is empty"
          description="Add products from the storefront to see them here."
          action={
            <Button as={Link} href="/products" color="primary">
              Browse Products
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
          <div className="rounded-large border border-default-200 bg-content1 shadow-sm overflow-hidden">
            <div className="hidden md:grid grid-cols-[80px_1fr_120px_140px_120px] gap-4 px-4 py-3 border-b text-xs font-semibold text-default-500 uppercase tracking-wide">
              <span>Image</span>
              <span>Product</span>
              <span>Price</span>
              <span>Qty</span>
              <span>Total</span>
            </div>
            <div className="divide-y divide-default-100">
              {cart.items.map((item) => {
                const rowBusy = busyProductId === item.productId;
                return (
                  <div
                    key={item.productId}
                    className="grid grid-cols-1 md:grid-cols-[80px_1fr_120px_140px_120px] gap-4 px-4 py-4 items-center"
                  >
                    <div className="w-16 h-16 rounded-medium border border-default-100 bg-white flex items-center justify-center p-2">
                      <img src={item.image} alt={item.title} className="max-h-full max-w-full object-contain" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium line-clamp-2">{item.title}</p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-danger text-sm mt-1"
                        disabled={rowBusy}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="text-sm font-medium">${item.price.toFixed(2)}</div>
                    <div className="flex items-center gap-2">
                      <Button
                        isIconOnly
                        size="sm"
                        variant="flat"
                        onPress={() => updateQuantity(item.productId, item.quantity - 1)}
                        isDisabled={rowBusy}
                      >
                        -
                      </Button>
                      <span className="min-w-8 text-center">{item.quantity}</span>
                      <Button
                        isIconOnly
                        size="sm"
                        variant="flat"
                        onPress={() => updateQuantity(item.productId, item.quantity + 1)}
                        isDisabled={rowBusy}
                      >
                        +
                      </Button>
                    </div>
                    <div className="font-semibold">${(item.quantity * item.price).toFixed(2)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="rounded-large border border-default-200 bg-content1 shadow-sm p-5 h-fit">
            <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-default-500">Items</span>
                <span>{cart.totalItems}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-default-500">Subtotal</span>
                <span>${cart.totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-default-500">Shipping</span>
                <span>$0.00</span>
              </div>
              <div className="border-t pt-3 mt-3 flex justify-between font-semibold text-base">
                <span>Total</span>
                <span>${cart.totalPrice.toFixed(2)}</span>
              </div>
            </div>
            <Button color="primary" className="w-full mt-5">
              Checkout (Demo)
            </Button>
          </aside>
        </div>
      )}
    </div>
  );
}
