export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export type ActiveTab = 'pos' | 'inventory' | 'sales';

export type PaymentMethod = 'Card' | 'Cash';

export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  description: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
  stockStatus: StockStatus;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface ProductFormValues {
  name: string;
  sku: string;
  category: string;
  description: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
}

export interface OrderItem {
  id: number;
  productId: number | null;
  productName: string;
  productSku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  createdAtUtc: string;
  paymentMethod: string;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  totalItems: number;
  items: OrderItem[];
}

export interface CreateOrderRequest {
  paymentMethod: PaymentMethod;
  items: {
    productId: number;
    quantity: number;
  }[];
}

export interface DashboardSummary {
  todaysSales: number;
  todaysOrderCount: number;
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  lowStockItemCount: number;
  outOfStockItemCount: number;
  totalProducts: number;
  taxRate: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
