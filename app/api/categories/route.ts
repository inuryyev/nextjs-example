import { NextRequest, NextResponse } from "next/server";

import { COLLECTIONS, CategoryDoc, ProductDoc, sanitizeText, syncCategoriesFromProducts } from "@/lib/ecommerce";
import { getDb } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await getDb();
    const categories = db.collection<CategoryDoc>(COLLECTIONS.categories);
    const docs = await categories.find({}).sort({ name: 1 }).toArray();

    if (docs.length === 0) {
      const synced = await syncCategoriesFromProducts(db);
      return NextResponse.json({ categories: synced });
    }

    return NextResponse.json({ categories: docs.map((item) => item.name) });
  } catch (error) {
    console.error("GET /api/categories failed", error);
    return NextResponse.json({ error: "Failed to load categories" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { name?: string };
    const name = sanitizeText(body?.name);

    if (!name) {
      return NextResponse.json({ error: "Category name is required" }, { status: 400 });
    }

    const db = await getDb();
    const categories = db.collection<CategoryDoc>(COLLECTIONS.categories);
    const products = db.collection<ProductDoc>(COLLECTIONS.products);
    const now = new Date();

    await categories.updateOne(
      { name },
      { $set: { updatedAt: now }, $setOnInsert: { name, createdAt: now } },
      { upsert: true },
    );

    const productCount = await products.countDocuments({ category: name });
    return NextResponse.json({ category: { name, productCount } }, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories failed", error);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}

