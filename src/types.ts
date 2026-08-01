export type AvailabilityStatus = 'Available' | 'Low Stock' | 'Out of Stock';

export type Role = 'Store Owner' | 'Store Manager' | 'Inventory Specialist' | 'Cashier';

export type ForecastHorizon = 7 | 30 | 90 | 180;

export interface PricePoint {
  date: string;
  price: number;
}

export interface SalesRecord {
  date: string;
  unitsSold: number;
  revenue: number;
  price: number;
  isHoliday?: boolean;
  isPromotion?: boolean;
}

export interface PurchaseHistoryItem {
  id: string;
  orderDate: string;
  quantity: number;
  supplierName: string;
  purchaseCost: number;
  status: 'Delivered' | 'Pending' | 'In Transit';
}

export interface Product {
  id: string;
  productId: string;
  name: string;
  brand: string;
  category: string;
  barcode: string;
  image: string;
  sellingPrice: number;
  costPrice: number;
  discount: number;
  supplier: string;
  currentQuantity: number;
  minimumQuantity: number;
  maximumQuantity: number;
  reservedQuantity: number;
  incomingQuantity: number;
  availabilityStatus: AvailabilityStatus;
  priceHistory: PricePoint[];
  salesHistory: SalesRecord[];
  purchaseHistory: PurchaseHistoryItem[];
  createdDate: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  category: string;
  leadTimeDays: number;
  rating: number;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  assignedStoreId: string;
  status: 'Active' | 'Inactive';
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface StoreInfo {
  storeId: string;
  storeName: string;
  username: string;
  currency: string; // e.g. "₹" or "$"
  address: string;
  contactNumber: string;
  email: string;
  businessType: string; // e.g. "Grocery & Supermarket", "Electronics", "Pharmacy"
}

export interface StoreAccount extends StoreInfo {
  passwordHash: string;
}

export interface ModelMetrics {
  mae: number;
  rmse: number;
  mape: number;
}

export interface ForecastPoint {
  date: string;
  predictedUnits: number;
  prophetUnits: number;
  lstmUnits: number;
  lowerBound: number;
  upperBound: number;
  expectedRevenue: number;
  isHoliday?: boolean;
  eventNote?: string;
}

export interface ModelComparison {
  prophetMetrics: ModelMetrics;
  lstmMetrics: ModelMetrics;
  bestModel: 'Prophet' | 'LSTM' | 'Ensemble';
  ensembleWeights: { prophet: number; lstm: number };
}

export interface ProductForecastSummary {
  product: Product;
  avgDailySales: number;
  predictedSales30Days: number;
  recommendedOrderQty: number;
  nextOrderDate: string;
  daysUntilStockout: number;
  safetyStock: number;
  confidenceScore: number;
  reorderLevel: number;
}

export interface AIInsight {
  type: 'top_selling' | 'slow_moving' | 'stockout_risk' | 'increasing_demand' | 'decreasing_demand' | 'revenue_trend' | 'reorder_now';
  title: string;
  description: string;
  metric?: string;
  impact: 'high' | 'medium' | 'low';
  recommendedAction?: string;
}
