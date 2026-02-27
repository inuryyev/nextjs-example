import { NextRequest, NextResponse } from "next/server";

import {
  COLLECTIONS,
  CartDoc,
  ProductDoc,
  asNumber,
  isValidObjectId,
  normalizeProduct,
  sanitizeText,
  syncCategoriesFromProducts,
  toObjectId,
} from "@/lib/ecommerce";
import { getDb } from "@/lib/mongodb";

function parseUpdate(body: unknown) {
  const data = (body ?? {}) as Record<string, unknown>;
  const update: Partial<ProductDoc> = {};

  if (data.title !== undefined) update.title = sanitizeText(data.title);
  if (data.description !== undefined) update.description = sanitizeText(data.description);
  if (data.image !== undefined) update.image = sanitizeText(data.image);
  if (data.category !== undefined) update.category = sanitizeText(data.category);
  if (data.price !== undefined) update.price = asNumber(data.price);
  if (data.stock !== undefined) update.stock = Math.max(0, Math.floor(asNumber(data.stock)));
  if (data.rating !== undefined) {
    const rating = data.rating as { rate?: unknown; count?: unknown };
    update.rating = {
      rate: Math.max(0, Math.min(5, asNumber(rating?.rate))),
      count: Math.max(0, Math.floor(asNumber(rating?.count))),
    };
  }

  for (const [key, value] of Object.entries(update)) {
    if (typeof value === "string" && !value) {
      return { error: `${key} cannot be empty` };
    }
  }

  if (update.price !== undefined && update.price < 0) {
    return { error: "price must be >= 0" };
  }

  update.updatedAt = new Date();
  return { update };
}

export async function GET(_: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;

  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  try {
    const db = await getDb();
    const products = db.collection<ProductDoc>(COLLECTIONS.products);
    const product = await products.findOne({ _id: toObjectId(id) });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product: normalizeProduct(product) });
  } catch (error) {
    console.error(`GET /api/products/${id} failed`, error);
    return NextResponse.json({ error: "Failed to load product" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;

  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = parseUpdate(body);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const db = await getDb();
    const products = db.collection<ProductDoc>(COLLECTIONS.products);
    const categories = db.collection(COLLECTIONS.categories);

    const result = await products.findOneAndUpdate(
      { _id: toObjectId(id) },
      { $set: parsed.update },
      { returnDocument: "after" },
    );

    if (!result) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (parsed.update.category) {
      await categories.updateOne(
        { name: parsed.update.category },
        {
          $set: { updatedAt: new Date() },
          $setOnInsert: { name: parsed.update.category, createdAt: new Date() },
        },
        { upsert: true },
      );
    }

    return NextResponse.json({ product: normalizeProduct(result) });
  } catch (error) {
    console.error(`PUT /api/products/${id} failed`, error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;

  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  try {
    const db = await getDb();
    const products = db.collection<ProductDoc>(COLLECTIONS.products);
    const carts = db.collection<CartDoc>(COLLECTIONS.carts);

    const result = await products.deleteOne({ _id: toObjectId(id) });
    if (!result.deletedCount) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await carts.updateMany({}, { $pull: { items: { productId: id } } });
    await syncCategoriesFromProducts(db);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`DELETE /api/products/${id} failed`, error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
