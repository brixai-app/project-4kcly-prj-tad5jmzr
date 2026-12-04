export type ProductStatus = 'draft' | 'active' | 'archived';
export type OrderStatus = 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'authorized' | 'paid' | 'refunded' | 'failed';
export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'rating';
export type Gender = 'women' | 'men' | 'unisex' | 'kids';
export type Size = 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl' | string;
export type CurrencyCode = 'INR' | 'USD' | 'EUR' | string;

export interface ProductVariant {
  id: string;
  label: string;
  size?: Size;
  color?: string;
  sku?: string;
  price?: number;
  stock?: number;
  isDefault?: boolean;
}

export interface ProductImage {
  id?: string;
  url: string;
  alt?: string;
  order?: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description?: string;
  category?: string;
  collection?: string;
  gender?: Gender;
  price: number;
  compareAtPrice?: number;
  currency?: CurrencyCode;
  rating?: number;
  reviewCount?: number;
  status?: ProductStatus;
  featured?: boolean;
  inStock?: boolean;
  stock?: number;
  sizes?: Size[];
  colors?: string[];
  tags?: string[];
  images?: ProductImage[];
  variants?: ProductVariant[];
  createdAt?: string;
  updatedAt?: string;
}

export interface NormalizedProduct extends Product {
  title: string;
  imageUrl: string;
  imageAlt: string;
  priceLabel: string;
  compareAtPriceLabel?: string;
  isOnSale: boolean;
  isNew: boolean;
  availableSizes: Size[];
  availableColors: string[];
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  slug?: string;
  imageUrl: string;
  price: number;
  currency?: CurrencyCode;
  quantity: number;
  size?: Size;
  color?: string;
  variantId?: string;
  stock?: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode?: string;
  country: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  imageUrl?: string;
  price: number;
  quantity: number;
  size?: Size;
  color?: string;
  variantId?: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customer?: Customer;
  items: OrderItem[];
  subtotal: number;
  shipping?: number;
  tax?: number;
  discount?: number;
  total: number;
  currency?: CurrencyCode;
  status: OrderStatus;
  paymentStatus?: PaymentStatus;
  shippingAddress?: Address;
  billingAddress?: Address;
  createdAt?: string;
  updatedAt?: string;
}

export interface FilterState {
  query: string;
  categories: string[];
  collections: string[];
  sizes: Size[];
  colors: string[];
  minPrice?: number;
  maxPrice?: number;
  sort: SortOption;
  onlyInStock: boolean;
  featuredOnly: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ProductListPayload {
  products: Product[];
  filters?: Partial<FilterState>;
}

export interface ProductDetailPayload {
  product: Product;
  relatedProducts?: Product[];
}

export interface CartPayload {
  items: CartItem[];
  subtotal: number;
  total: number;
  currency?: CurrencyCode;
}

export interface OrderPayload {
  order: Order;
}

export interface AuthUserPayload {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

export default Product;