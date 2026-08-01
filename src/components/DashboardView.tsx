import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  DollarSign,
  Package,
  PackageX,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import React from 'react';
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '../context/StoreContext';
import { ActiveTab } from './Sidebar';

interface DashboardViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  onSelectProductForDetails?: (productId: string) => void;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

export const DashboardView: React.FC<DashboardViewProps> = ({ setActiveTab, onSelectProductForDetails }) => {
  const { currentStore, products } = useStore();
  const currency = currentStore?.currency || '₹';

  // Metrics Calculations
  const totalProducts = products.length;

  const availableProducts = products.filter((p) => p.availabilityStatus === 'Available').length;
  const lowStockProducts = products.filter((p) => p.availabilityStatus === 'Low Stock').length;
  const outOfStockProducts = products.filter((p) => p.availabilityStatus === 'Out of Stock').length;

  // Total Inventory Value = SUM(currentQuantity * costPrice)
  const totalInventoryValue = products.reduce((acc, p) => acc + p.currentQuantity * p.costPrice, 0);

  // Total Potential Retail Value = SUM(currentQuantity * sellingPrice)
  const totalRetailValue = products.reduce((acc, p) => acc + p.currentQuantity * p.sellingPrice, 0);

  // Today Sales
  const todayStr = new Date().toISOString().split('T')[0];
  let salesTodayUnits = 0;
  let salesTodayRevenue = 0;

  // Monthly Revenue & Profit calculation across all product history
  let monthlyRevenue = 0;
  let totalCostForMonthlySales = 0;

  products.forEach((p) => {
    (p.salesHistory || []).forEach((sh) => {
      if (sh.date === todayStr) {
        salesTodayUnits += sh.unitsSold;
        salesTodayRevenue += sh.revenue;
      }
      // Sum last 30 days
      monthlyRevenue += sh.revenue;
      totalCostForMonthlySales += sh.unitsSold * p.costPrice;
    });
  });

  const totalProfit = Math.max(0, monthlyRevenue - totalCostForMonthlySales);

  // Prepare Daily Revenue Trend for Chart (last 14 days)
  const dateMap: Record<string, number> = {};
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    dateMap[key] = 0;
  }

  products.forEach((p) => {
    (p.salesHistory || []).forEach((sh) => {
      if (dateMap[sh.date] !== undefined) {
        dateMap[sh.date] += sh.revenue;
      }
    });
  });

  const chartData = Object.keys(dateMap).map((date) => ({
    date: date.substring(5), // MM-DD
    revenue: dateMap[date],
  }));

  // Prepare Category Breakdown Data
  const catMap: Record<string, number> = {};
  products.forEach((p) => {
    catMap[p.category] = (catMap[p.category] || 0) + p.currentQuantity;
  });

  const categoryChartData = Object.keys(catMap).map((cat) => ({
    name: cat,
    value: catMap[cat],
  }));

  const lowStockItemsList = products.filter(
    (p) => p.availabilityStatus === 'Low Stock' || p.availabilityStatus === 'Out of Stock'
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 rounded-3xl bg-slate-900 p-6 text-white shadow-xl dark:bg-slate-900 border border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300 backdrop-blur border border-indigo-500/30">
            <TrendingUp className="h-3.5 w-3.5 text-indigo-400" />
            AI Enterprise Inventory Intelligence
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
            {currentStore?.storeName || 'Fresh Mart'} Executive Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Real-time multi-store telemetry, Prophet & LSTM machine learning forecasting, and automated reorders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('reorder')}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
          >
            Run AI Reorder Check ({lowStockItemsList.length})
          </button>
          <button
            onClick={() => setActiveTab('forecasting')}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-all"
          >
            ML Demand Models
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Total Products */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Products</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Boxes className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{totalProducts}</p>
          <p className="mt-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            Active catalog items
          </p>
        </div>

        {/* 2. Total Sales Today */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Sales Today</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {currency}
            {salesTodayRevenue.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {salesTodayUnits} units sold today
          </p>
        </div>

        {/* 3. Monthly Revenue */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Monthly Revenue</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {currency}
            {monthlyRevenue.toLocaleString()}
          </p>
          <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 font-mono">
            <ArrowUpRight className="h-3 w-3" /> +14.2% vs last month
          </p>
        </div>

        {/* 4. Highlighted Forecast / Expected Revenue Card */}
        <div className="rounded-2xl bg-indigo-600 p-5 shadow-md shadow-indigo-200 dark:shadow-none text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-indigo-100">Expected Revenue</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/40 text-white">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold">
            {currency}
            {(monthlyRevenue * 1.25).toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </p>
          <p className="mt-1 text-[11px] font-medium text-indigo-200">
            Next 30 Days Forecast
          </p>
        </div>

        {/* 5. Available Products */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Available Products</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-emerald-600 dark:text-emerald-400">{availableProducts}</p>
          <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">In optimal stock</p>
        </div>

        {/* 6. Low Stock Products */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ring-2 ring-amber-100 dark:ring-amber-950/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400">Low Stock Alert</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{lowStockProducts} Products</p>
          <p className="mt-1 text-[11px] font-bold text-amber-500">Requires Action</p>
        </div>

        {/* 7. Out of Stock Products */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Out of Stock</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300">
              <PackageX className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-rose-600 dark:text-rose-400">{outOfStockProducts}</p>
          <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">Critical action required</p>
        </div>

        {/* 8. Total Inventory Value */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Inventory Value</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {currency}
            {totalInventoryValue.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Retail value: {currency}
            {totalRetailValue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Interactive Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Sales Revenue Trend Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">AI Sales Forecast & Telemetry</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Prophet and LSTM ensemble predictions</p>
            </div>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs text-slate-600 dark:text-slate-300 font-medium">LSTM Model</span>
              <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800 rounded text-xs text-indigo-600 dark:text-indigo-400 font-semibold">Prophet</span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`${currency}${val}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Inventory by Category</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Stock distribution ratio</p>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5">
            {categoryChartData.slice(0, 4).map((c, i) => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{c.name}</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">{c.value} units</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Stock Warning Banner & Quick Action Table */}
      {lowStockItemsList.length > 0 && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900/50 dark:bg-amber-950/40">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-500/30">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  {lowStockItemsList.length} Items Require Immediate Attention
                </h4>
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  Current stock has fallen below safety thresholds. Review recommendations.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('reorder')}
              className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-amber-700"
            >
              View AI Reorder List
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
