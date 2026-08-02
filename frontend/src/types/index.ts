export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  role: "USER" | "ADMIN";
  isVerified: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  category: string;
  image: string;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  stock: number;
}

export interface CartItem {
  id: string; // product id (used as primary identifier in frontend)
  cartItemId: string; // db cart item id
  title: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  category: string;
  image: string;
  quantity: number;
  inStock: boolean;
  stock: number;
}

export interface Cart {
  items: CartItem[];
}

export interface OrderItem {
  id: string;
  productId: string;
  title: string;
  image: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  total: number;
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "PENDING" | "PAID" | "REFUNDED";
  paymentMethod?: "ESEWA" | "COD";
  createdAt: string;
  items: OrderItem[];
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PaginatedProductsResponse {
  success: boolean;
  products: Product[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}
