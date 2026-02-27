import { NextRequest, NextResponse } from "next/server";

import { COLLECTIONS, ProductDoc, syncCategoriesFromProducts } from "@/lib/ecommerce";
import { getDb } from "@/lib/mongodb";

type FakeStoreProduct = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: {
    rate: number;
    count: number;
  };
};

function mapFakeStoreProduct(item: FakeStoreProduct): ProductDoc {
  const now = new Date();
  return {
    sourceId: item.id,
    title: item.title,
    description: item.description,
    price: item.price,
    image: item.image,
    category: item.category,
    stock: Math.max(1, item.rating?.count ?? 10),
    rating: {
      rate: item.rating?.rate ?? 0,
      count: item.rating?.count ?? 0,
    },
    createdAt: now,
    updatedAt: now,
  };
}

export async function GET() {
  return NextResponse.json({
    message: "Use POST /api/seed to import products into MongoDB",
    mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017",
    database: process.env.MONGODB_DB || "csc600_ecommerce",
  });
}

export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    const products = db.collection<ProductDoc>(COLLECTIONS.products);
    const force = new URL(request.url).searchParams.get("force") === "true";

    const existingCount = await products.countDocuments();
    if (existingCount > 0 && !force) {
      return NextResponse.json({
        message: "Products already exist. Use POST /api/seed?force=true to reseed.",
        count: existingCount,
      });
    }

    const response = await fetch("https://fakestoreapi.com/products", { cache: "no-store" });
    if (!response.ok) {
      return NextResponse.json({ error: "Failed to fetch Fake Store API" }, { status: 502 });
    }

    const data = (await response.json()) as FakeStoreProduct[];
    const docs = data.map(mapFakeStoreProduct);

    if (force) {
      await products.deleteMany({});
    }

    if (docs.length > 0) {
      await products.insertMany(docs);
    }
    const categories = await syncCategoriesFromProducts(db);

    return NextResponse.json({
      message: "Seed completed",
      inserted: docs.length,
      categoriesCount: categories.length,
    });
  } catch (error) {
    console.error("POST /api/seed failed", error);
    return NextResponse.json({ error: "Failed to seed products" }, { status: 500 });
  }
}

