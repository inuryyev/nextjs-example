import { NextRequest, NextResponse } from "next/server";
import { Filter, Sort } from "mongodb";

import {
  ApiProduct,
  COLLECTIONS,
  ProductDoc,
  ProductRating,
  asNumber,
  escapeRegex,
  normalizeProduct,
  sanitizeText,
} from "@/lib/ecommerce";
import { getDb } from "@/lib/mongodb";

function parseProductPayload(body: unknown) {
  const data = (body ?? {}) as Record<string, unknown>;
  const title = sanitizeText(data.title);
  const description = sanitizeText(data.description);
  const image = sanitizeText(data.image);
  const category = sanitizeText(data.category);
  const price = asNumber(data.price);
  const stock = Math.max(0, Math.floor(asNumber(data.stock, 0)));
  const rate = asNumber((data.rating as ProductRating | undefined)?.rate, 0);
  const count = Math.max(0, Math.floor(asNumber((data.rating as ProductRating | undefined)?.count, stock)));

  if (!title || !description || !image || !category) {
    return { error: "title, description, image, and category are required" };
  }

  if (price < 0) {
    return { error: "price must be >= 0" };
  }

  const now = new Date();
  const product: ProductDoc = {
    title,
    description,
    image,
    category,
    price,
    stock,
    rating: {
      rate: Math.max(0, Math.min(5, rate)),
      count,
    },
    createdAt: now,
    updatedAt: now,
  };

  return { product };
}

export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    const products = db.collection<ProductDoc>(COLLECTIONS.products);
    const { searchParams } = new URL(request.url);

    const search = sanitizeText(searchParams.get("search"));
    const category = sanitizeText(searchParams.get("category"));
    const sortParam = sanitizeText(searchParams.get("sort")) || "newest";
    const rawLimit = searchParams.get("limit");
    const limit = Math.min(
      200,
      Math.max(1, rawLimit ? asNumber(rawLimit, 100) : 100),
    );

    const filter: Filter<ProductDoc> = {};

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    if (category && category !== "all") {
      filter.category = category;
    }

    const sortMap: Record<string, Sort> = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
      "title-asc": { title: 1 },
      "title-desc": { title: -1 },
    };

    const [docs, totalCount] = await Promise.all([
      products.find(filter).sort(sortMap[sortParam] ?? sortMap.newest).limit(limit).toArray(),
      products.countDocuments(filter),
    ]);
    const payload: ApiProduct[] = docs.map(normalizeProduct);

    return NextResponse.json({
      products: payload,
      count: payload.length,
      totalCount,
    });
  } catch (error) {
    console.error("GET /api/products failed", error);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = parseProductPayload(body);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const db = await getDb();
    const products = db.collection<ProductDoc>(COLLECTIONS.products);
    const categories = db.collection(COLLECTIONS.categories);

    const result = await products.insertOne(parsed.product);
    await categories.updateOne(
      { name: parsed.product.category },
      {
        $set: { updatedAt: new Date() },
        $setOnInsert: { name: parsed.product.category, createdAt: new Date() },
      },
      { upsert: true },
    );

    const created = await products.findOne({ _id: result.insertedId });
    return NextResponse.json({ product: created ? normalizeProduct(created) : null }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products failed", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
