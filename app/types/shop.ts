export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  image: string;
  category: string;
  stock: number;
  rating: {
    rate: number;
    count: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  productId: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Cart {
  id: string | null;
  sessionId: string;
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  createdAt: string | null;
  updatedAt: string | null;
}

