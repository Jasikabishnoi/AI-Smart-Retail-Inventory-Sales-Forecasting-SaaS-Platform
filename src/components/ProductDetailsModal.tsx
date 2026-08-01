import {
  AlertCircle,
  BarChart2,
  Calendar,
  CheckCircle,
  History,
  LineChart,
  PackageCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { Area, AreaChart, Line, LineChart as ReLineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({ product, onClose }) => {
  const { currentStore } = useStore();
  const currency = currentStore?.currency || '₹';
  const [activeTab, setActiveTab] = useState<'price' | 'sales' | 'purchase' | 'inventory'>('price');

  if (!product) return null;

  const marginPct =
    product.sellingPrice > 0
      ? Math.round(((product.sellingPrice - product.costPrice) / product.sellingPrice) * 100)
      : 0;

  // Sales History Metrics
  const history = product.salesHistory || [];
  const totalUnitsSold = history.reduce((acc, h) => acc + h.unitsSold, 0);
  const totalSalesRevenue = history.reduce((acc, h) => acc + h.revenue, 0);
  const avgDailySales =
    history.length > 0 ? Number((totalUnitsSold / history.length).toFixed(1)) : 0;

  let highestSalesDay = { date: 'N/A', units: 0 };
  let lowestSalesDay = { date: 'N/A', units: 99999 };

  history.forEach((h) => {
    if (h.unitsSold > highestSalesDay.units) highestSalesDay = { date: h.date, units: h.unitsSold };
    if (h.unitsSold < lowestSalesDay.units) lowestSalesDay = { date: h.date, units: h.unitsSold };
  });

  if (lowestSalesDay.units === 99999) lowestSalesDay = { date: 'N/A', units: 0 };

  // Purchase History Metrics
  const purchases = product.purchaseHistory || [];
  const lastOrder = purchases[0] || {
    orderDate: '12 Jul',
    quantity: 200,
    supplierName: product.supplier,
    purchaseCost: product.costPrice * 200,
  };

  const totalPurchasesCount = purchases.length || 1;
  const totalPurchasedUnits = purchases.reduce((acc, p) => acc + p.quantity, 0) || lastOrder.quantity;
  const avgPurchaseQuantity = Math.round(totalPurchasedUnits / totalPurchasesCount);

  // Inventory Health Badge
  const stockValue = product.currentQuantity * product.sellingPrice;
  const healthBadge =
    product.currentQuantity <= 0
      ? { label: 'CRITICAL OUT OF STOCK', color: 'bg-rose-500 text-white' }
      : product.currentQuantity <= product.minimumQuantity
      ? { label: 'WARNING LOW STOCK', color: 'bg-amber-500 text-white' }
      : { label: 'HEALTHY INVENTORY', color: 'bg-emerald-500 text-white' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <img
              src={product.image}
              alt={product.name}
              className="h-16 w-16 rounded-2xl object-cover border border-slate-200 shadow-sm dark:border-slate-700"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{product.name}</h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    product.availabilityStatus === 'Available'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : product.availabilityStatus === 'Low Stock'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                  }`}
                >
                  {product.availabilityStatus}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                ID: {product.productId} • Barcode: {product.barcode} • Supplier: {product.supplier}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Highlights Summary Grid */}
        <div className="my-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <span className="text-[11px] font-semibold text-slate-400">Current Selling Price</span>
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              {currency}
              {product.sellingPrice}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <span className="text-[11px] font-semibold text-slate-400">Cost Price</span>
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              {currency}
              {product.costPrice}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <span className="text-[11px] font-semibold text-slate-400">Profit Margin</span>
            <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{marginPct}%</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <span className="text-[11px] font-semibold text-slate-400">Current Stock</span>
            <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{product.currentQuantity} units</p>
          </div>
        </div>

        {/* Tabs Header */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('price')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 transition-colors ${
              activeTab === 'price'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <LineChart className="h-4 w-4" /> Price History
          </button>
          <button
            onClick={() => setActiveTab('sales')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 transition-colors ${
              activeTab === 'sales'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <BarChart2 className="h-4 w-4" /> Sales History
          </button>
          <button
            onClick={() => setActiveTab('purchase')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 transition-colors ${
              activeTab === 'purchase'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Truck className="h-4 w-4" /> Purchase History
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 transition-colors ${
              activeTab === 'inventory'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <PackageCheck className="h-4 w-4" /> Inventory Monitoring
          </button>
        </div>

        {/* Tab Content */}
        <div className="pt-5 text-xs">
          {/* TAB 1: Price History */}
          {activeTab === 'price' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Historical Selling Price Changes</h3>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="h-56 w-full rounded-2xl border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                  <ResponsiveContainer width="100%" height="100%">
                    <ReLineChart data={product.priceHistory}>
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                      <YAxis stroke="#94a3b8" fontSize={10} />
                      <Tooltip formatter={(v: any) => [`${currency}${v}`, 'Price']} />
                      <Line type="stepAfter" dataKey="price" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
                    </ReLineChart>
                  </ResponsiveContainer>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 font-bold uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      <tr>
                        <th className="px-3 py-2">Date</th>
                        <th className="px-3 py-2">Historical Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {product.priceHistory.map((ph, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2">{ph.date}</td>
                          <td className="px-3 py-2 font-bold text-slate-900 dark:text-white">
                            {currency}
                            {ph.price}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Sales History */}
          {activeTab === 'sales' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-400">Total Units Sold</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">{totalUnitsSold} units</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-400">Monthly Revenue</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {currency}
                    {totalSalesRevenue.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-400">Avg Daily Sales</p>
                  <p className="text-base font-bold text-blue-600 dark:text-blue-400">{avgDailySales} units/day</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-400">Highest Sales Day</p>
                  <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                    {highestSalesDay.units} units ({highestSalesDay.date})
                  </p>
                </div>
              </div>

              <div className="h-56 w-full rounded-2xl border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={product.salesHistory.slice(-30)}>
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={10} />
                    <Tooltip formatter={(v: any) => [`${v} units`, 'Units Sold']} />
                    <Area type="monotone" dataKey="unitsSold" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* TAB 3: Purchase History */}
          {activeTab === 'purchase' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-400">Last Ordered Date</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">{lastOrder.orderDate}</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-400">Last Ordered Quantity</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">{lastOrder.quantity} units</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-400">Supplier Name</p>
                  <p className="text-base font-bold text-blue-600 dark:text-blue-400">{lastOrder.supplierName}</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-400">Avg Purchase Interval</p>
                  <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">Every 14 Days</p>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 font-bold uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    <tr>
                      <th className="px-3 py-2">Order Date</th>
                      <th className="px-3 py-2">Quantity</th>
                      <th className="px-3 py-2">Supplier</th>
                      <th className="px-3 py-2">Total Purchase Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {purchases.map((po) => (
                      <tr key={po.id}>
                        <td className="px-3 py-2">{po.orderDate}</td>
                        <td className="px-3 py-2 font-bold">{po.quantity} units</td>
                        <td className="px-3 py-2">{po.supplierName}</td>
                        <td className="px-3 py-2 font-bold text-slate-900 dark:text-white">
                          {currency}
                          {po.purchaseCost}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: Inventory Monitoring */}
          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Inventory Health Status</p>
                  <p className="text-base font-black text-slate-900 dark:text-white">{product.name}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${healthBadge.color}`}>
                  {healthBadge.label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] text-slate-400">Current Quantity</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">{product.currentQuantity} units</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] text-slate-400">Available Quantity</p>
                  <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                    {Math.max(0, product.currentQuantity - product.reservedQuantity)} units
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] text-slate-400">Reserved Quantity</p>
                  <p className="text-base font-bold text-amber-600 dark:text-amber-400">{product.reservedQuantity} units</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] text-slate-400">Incoming Shipment</p>
                  <p className="text-base font-bold text-blue-600 dark:text-blue-400">{product.incomingQuantity} units</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] text-slate-400">Min Reorder Level</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">{product.minimumQuantity} units</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 p-3 dark:border-slate-800">
                  <p className="text-[11px] text-slate-400">Total Stock Value</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {currency}
                    {stockValue.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Color Indicators */}
              <div className="flex items-center gap-6 rounded-2xl bg-slate-100 p-3 text-xs font-semibold dark:bg-slate-800">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-emerald-500"></span> Green = Available (&gt; Min)
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-amber-500"></span> Yellow = Low Stock (&le; Min)
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500"></span> Red = Out of Stock (0)
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
