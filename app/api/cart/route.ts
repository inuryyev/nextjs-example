import { NextRequest, NextResponse } from "next/server";

import {
  COLLECTIONS,
  CartDoc,
  CartItemDoc,
  ProductDoc,
  isValidObjectId,
  normalizeCart,
  toObjectId,
} from "@/lib/ecommerce";
import { getDb } from "@/lib/mongodb";

function getSessionId(request: NextRequest, body?: { sessionId?: string }) {
  const fromQuery = new URL(request.url).searchParams.get("sessionId");
  const value = (fromQuery ?? body?.sessionId ?? "").trim();
  return value;
}

async function loadCart(db: Awaited<ReturnType<typeof getDb>>, sessionId: string) {
  return db.collection<CartDoc>(COLLECTIONS.carts).findOne({ sessionId });
}

export async function GET(request: NextRequest) {
  const sessionId = getSessionId(request);
  if (!sessionId) {
    return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
  }

  try {
    const db = await getDb();
    const cart = await loadCart(db, sessionId);
    return NextResponse.json({ cart: normalizeCart(cart, sessionId) });
  } catch (error) {
    console.error("GET /api/cart failed", error);
    return NextResponse.json({ error: "Failed to load cart" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { sessionId?: string; productId?: string; quantity?: number };
    const sessionId = getSessionId(request, body);
    const productId = body.productId?.trim() ?? "";
    const quantity = Math.max(1, Math.floor(Number(body.quantity ?? 1)));

    if (!sessionId) {
      return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
    }
    if (!isValidObjectId(productId)) {
      return NextResponse.json({ error: "Valid productId is required" }, { status: 400 });
    }

    const db = await getDb();
    const products = db.collection<ProductDoc>(COLLECTIONS.products);
    const carts = db.collection<CartDoc>(COLLECTIONS.carts);

    const product = await products.findOne({ _id: toObjectId(productId) });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const existing = await loadCart(db, sessionId);
    const items: CartItemDoc[] = [...(existing?.items ?? [])];
    const index = items.findIndex((item) => item.productId === productId);

    if (index >= 0) {
      items[index] = {
        ...items[index],
        quantity: items[index].quantity + quantity,
      };
    } else {
      items.push({
        productId,
        title: product.title,
        image: product.image,
        price: product.price,
        quantity,
      });
    }

    const now = new Date();
    await carts.updateOne(
      { sessionId },
      {
        $set: { items, updatedAt: now },
        $setOnInsert: { createdAt: now, sessionId },
      },
      { upsert: true },
    );

    const updated = await loadCart(db, sessionId);
    return NextResponse.json({ cart: normalizeCart(updated, sessionId) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/cart failed", error);
    return NextResponse.json({ error: "Failed to add item to cart" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as { sessionId?: string; productId?: string; quantity?: number };
    const sessionId = getSessionId(request, body);
    const productId = body.productId?.trim() ?? "";
    const quantity = Math.max(0, Math.floor(Number(body.quantity ?? 0)));

    if (!sessionId) {
      return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
    }
    if (!isValidObjectId(productId)) {
      return NextResponse.json({ error: "Valid productId is required" }, { status: 400 });
    }

    const db = await getDb();
    const carts = db.collection<CartDoc>(COLLECTIONS.carts);
    const existing = await loadCart(db, sessionId);
    const items = [...(existing?.items ?? [])];
    const index = items.findIndex((item) => item.productId === productId);

    if (index === -1) {
      return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
    }

    if (quantity <= 0) {
      items.splice(index, 1);
    } else {
      items[index] = { ...items[index], quantity };
    }

    const now = new Date();
    await carts.updateOne(
      { sessionId },
      {
        $set: { items, updatedAt: now },
        $setOnInsert: { createdAt: now, sessionId },
      },
      { upsert: true },
    );

    const updated = await loadCart(db, sessionId);
    return NextResponse.json({ cart: normalizeCart(updated, sessionId) });
  } catch (error) {
    console.error("PUT /api/cart failed", error);
    return NextResponse.json({ error: "Failed to update cart item" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = (await request.json()) as { sessionId?: string; productId?: string };
    const sessionId = getSessionId(request, body);
    const productId = body.productId?.trim() ?? "";

    if (!sessionId) {
      return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
    }
    if (!isValidObjectId(productId)) {
      return NextResponse.json({ error: "Valid productId is required" }, { status: 400 });
    }

    const db = await getDb();
    const carts = db.collection<CartDoc>(COLLECTIONS.carts);
    const existing = await loadCart(db, sessionId);
    const items = (existing?.items ?? []).filter((item) => item.productId !== productId);
    const now = new Date();

    await carts.updateOne(
      { sessionId },
      {
        $set: { items, updatedAt: now },
        $setOnInsert: { createdAt: now, sessionId },
      },
      { upsert: true },
    );

    const updated = await loadCart(db, sessionId);
    return NextResponse.json({ cart: normalizeCart(updated, sessionId) });
  } catch (error) {
    console.error("DELETE /api/cart failed", error);
    return NextResponse.json({ error: "Failed to remove cart item" }, { status: 500 });
  }
}

