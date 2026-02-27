const CART_SESSION_KEY = "demo-cart-session-id";

export function getOrCreateCartSessionId() {
  if (typeof window === "undefined") {
    return "";
  }

  const existing = window.localStorage.getItem(CART_SESSION_KEY);
  if (existing) {
    return existing;
  }

  const id = window.crypto?.randomUUID?.() ?? `cart-${Date.now()}`;
  window.localStorage.setItem(CART_SESSION_KEY, id);
  return id;
}

