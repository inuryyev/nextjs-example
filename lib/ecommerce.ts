import { Db, ObjectId, WithId } from "mongodb";

export const COLLECTIONS = {
  products: "products",
  categories: "categories",
  carts: "carts",
} as const;

export interface ProductRating {
  rate: number;
  count: number;
}

export interface ProductDoc {
  title: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  rating: ProductRating;
  sourceId?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  rating: ProductRating;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryDoc {
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItemDoc {
  productId: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
}

export interface CartDoc {
  sessionId: string;
  items: CartItemDoc[];
  createdAt: Date;
  updatedAt: Date;
}

export function isValidObjectId(value: string) {
  return ObjectId.isValid(value) && new ObjectId(value).toHexString() === value;
}

export function toObjectId(value: string) {
  return new ObjectId(value);
}

export function normalizeProduct(doc: WithId<ProductDoc>): ApiProduct {
  return {
    id: doc._id.toHexString(),
    title: doc.title,
    description: doc.description,
    price: doc.price,
    image: doc.image,
    category: doc.category,
    stock: doc.stock,
    rating: doc.rating,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function calculateCartTotals(items: CartItemDoc[]) {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  return {
    totalItems,
    totalPrice: Number(totalPrice.toFixed(2)),
  };
}

export function normalizeCart(doc: WithId<CartDoc> | null, sessionId: string) {
  const items = doc?.items ?? [];
  const totals = calculateCartTotals(items);

  return {
    id: doc?._id.toHexString() ?? null,
    sessionId,
    items,
    ...totals,
    createdAt: doc?.createdAt?.toISOString() ?? null,
    updatedAt: doc?.updatedAt?.toISOString() ?? null,
  };
}

export async function syncCategoriesFromProducts(db: Db) {
  const productCollection = db.collection<ProductDoc>(COLLECTIONS.products);
  const categoryCollection = db.collection<CategoryDoc>(COLLECTIONS.categories);

  const categoryNames = (await productCollection.distinct("category"))
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));

  const now = new Date();
  await categoryCollection.deleteMany({});

  if (categoryNames.length > 0) {
    await categoryCollection.insertMany(
      categoryNames.map((name) => ({
        name,
        createdAt: now,
        updatedAt: now,
      })),
    );
  }

  return categoryNames;
}

export function sanitizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function asNumber(value: unknown, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

