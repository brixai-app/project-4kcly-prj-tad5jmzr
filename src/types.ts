export type ID = string;

export interface ProductImage {
  url: string;
  alt?: string;
  order?: number;
}

export interface Product {
  id: ID;
  slug: string;
  name: string;
  description?: string;
  price: number;
  compareAtPrice?: number | null;
  currency?: string;
  category?: string;
  collection?: string;
  color?: string;
  sizes?: string[];
  images: ProductImage[];
  featured?: boolean;
  inStock?: boolean;
  stock?: number;
  rating?: number;
  reviewCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  productId: ID;
  product: Product;
  quantity: number;
  selectedSize?: string | null;
  selectedColor?: string | null;
}

export interface Review {
  id: ID;
  productId: ID;
  userId?: ID;
  userName?: string;
  rating: number;
  title?: string;
  body?: string;
  createdAt?: string;
}

export interface OrderItem {
  productId: ID;
  name: string;
  price: number;
  quantity: number;
  selectedSize?: string | null;
  selectedColor?: string | null;
  imageUrl?: string;
}

export interface Order {
  id: ID;
  userId?: ID;
  email?: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status?: "pending" | "paid" | "fulfilled" | "cancelled";
  createdAt?: string;
  updatedAt?: string;
}

export interface CheckoutAddress {
  fullName: string;
  email: string;
  phone?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CheckoutPayload {
  items: Array<{
    productId: ID;
    quantity: number;
    selectedSize?: string | null;
    selectedColor?: string | null;
  }>;
  shippingAddress: CheckoutAddress;
  billingAddress?: CheckoutAddress;
  notes?: string;
}

export interface FilterState {
  query: string;
  categories: string[];
  collections: string[];
  sizes: string[];
  colors: string[];
  minPrice?: number | null;
  maxPrice?: number | null;
  sortBy?: "featured" | "newest" | "price-asc" | "price-desc" | "rating";
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ProductsQuery {
  search?: string;
  category?: string;
  collection?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: FilterState["sortBy"];
  page?: number;
  pageSize?: number;
}

export interface CreateReviewPayload {
  productId: ID;
  rating: number;
  title?: string;
  body?: string;
}

export interface CreateOrderPayload extends CheckoutPayload {}

export default {};