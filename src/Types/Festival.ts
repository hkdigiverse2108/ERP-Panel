export interface FestivalTagItem {
  tag: string;
  label: string;
  icon: string;
  description: string;
  years: number[];
  isCustom: boolean;
}

export interface FestivalEventItem {
  _id: string;
  name: string;
  tag: string;
  year: number;
  startDate: string;
  endDate: string;
  isPreset: boolean;
  description?: string;
}

export interface FestivalProductRow {
  _id: string;
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentQty: number;
  currentRevenue: number;
  prevQty: number;
  prevRevenue: number;
  qtyGrowth: number;
  revenueGrowth: number;
  stockRecommendation: "HIGH_DEMAND_INCREASE" | "HIGH_DEMAND_PREPARE" | "STABLE" | "LOW_DEMAND_CAUTION";
  recommendationReason: string;
  suggestedOrderQty: number;
}

export interface FestivalPeriodStats {
  startDate: string;
  endDate: string;
  totalSales: number;
  totalOrders: number;
  totalItemsSold: number;
  averageOrderValue: number;
}

export interface FestivalDailyTrendItem {
  date: string;
  dayLabel: string;
  sales: number;
  orders: number;
}

export interface FestivalTopCustomer {
  _id: string;
  name: string;
  phone: string;
  whatsapp: string;
  ordersCount: number;
  totalSpent: number;
}

export interface FestivalAnalyticsData {
  tag: string;
  selectedEventName: string;
  compareEventName: string;
  isCustomDates?: boolean;
  currentEventId?: string | null;
  currentPeriod: FestivalPeriodStats;
  comparePeriod: FestivalPeriodStats;
  growth: {
    salesGrowth: number;
    ordersGrowth: number;
  };
  products: FestivalProductRow[];
  dailyTrend: FestivalDailyTrendItem[];
  topCustomers: FestivalTopCustomer[];
}
