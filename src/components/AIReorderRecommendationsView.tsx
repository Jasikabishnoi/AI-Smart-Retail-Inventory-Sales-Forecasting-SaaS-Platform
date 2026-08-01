import { AlertTriangle, CheckCircle2, Clock, PackageCheck, ShoppingBag, Sparkles, Truck } from 'lucide-react';
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { getProductForecastSummary } from '../lib/forecasting';
import { ProductForecastSummary } from '../types';

export const AIReorderRecommendationsView: React.FC = () => {
  const { currentStore, products, createPurchaseOrder } = useStore();
  const currency = currentStore?.currency || '₹';

  const [orderModalSummary, setOrderModalSummary] = useState<ProductForecastSummary | null>(null);
  const [orderQuantity, setOrderQuantity] = useState<number>(100);

  // Compute summary for all products
  const summaries: ProductForecastSummary[] = products.map((p) => getProductForecastSummary(p));

  // Sort urgent reorder items first
  const urgentItems = summaries.filter((s) => s.recommendedOrderQty > 0);
  const healthyItems = summaries.filter((s) => s.recommendedOrderQty === 0);

  const handleOpenOrderModal = (s: ProductForecastSummary) => {
    setOrderModalSummary(s);
    setOrderQuantity(s.recommendedOrderQty || 50);
  };

  const handleConfirmOrder = () => {
    if (!orderModalSummary) return;
    const cost = orderQuantity * orderModalSummary.product.costPrice;
    createPurchaseOrder(
      orderModalSummary.product.id,
      orderQuantity,
      orderModalSummary.product.supplier,
      cost
    );
    alert(`Purchase Order of ${orderQuantity} units generated for ${orderModalSummary.product.name}!`);
    setOrderModalSummary(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 rounded-3xl bg-slate-900 p-6 text-white shadow-xl dark:bg-slate-900 border border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300 backdrop-blur border border-indigo-500/30">
            <PackageCheck className="h-3.5 w-3.5 text-indigo-400" />
            Automated Reorder Optimization Engine
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
            AI Inventory Reorder Recommendations
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Calculates safety stock, lead times, estimated stock-out dates, and automated purchase orders.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-slate-800 p-3 text-center border border-slate-700">
            <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider">Reorder Alerts</p>
            <p className="text-xl font-black text-white">{urgentItems.length} Products</p>
          </div>
        </div>
      </div>

      {/* Urgent Reorder Cards Grid */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Products Requiring Stock Replenishment ({urgentItems.length})
        </h2>

        {urgentItems.length === 0 ? (
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-6 text-center text-xs font-semibold text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
            All inventory levels are optimal! No immediate reorders required.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {urgentItems.map((s) => (
              <div
                key={s.product.id}
                className="relative flex flex-col justify-between rounded-3xl border border-amber-200/80 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-amber-900/50 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={s.product.image}
                        alt={s.product.name}
                        className="h-12 w-12 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{s.product.name}</h3>
                        <p className="text-[11px] text-slate-400">{s.product.category} • Supplier: {s.product.supplier}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      {s.product.availabilityStatus}
                    </span>
                  </div>

                  {/* AI Formula Box */}
                  <div className="my-4 space-y-2 rounded-2xl bg-amber-50/80 p-3 text-xs dark:bg-amber-950/30">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Current Stock:</span>
                      <span className="font-bold text-slate-900 dark:text-white">{s.product.currentQuantity} Units</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Predicted Sales (30 Days):</span>
                      <span className="font-bold text-blue-600 dark:text-blue-400">{s.predictedSales30Days} Units</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-amber-200/60 pt-1.5 dark:border-amber-900/40">
                      <span className="font-bold text-amber-900 dark:text-amber-200">Recommended Order Qty:</span>
                      <span className="font-black text-amber-600 dark:text-amber-400 text-sm">{s.recommendedOrderQty} Units</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-amber-500" />
                      Estimated Stock-Out: <strong className="text-slate-800 dark:text-slate-200">{s.daysUntilStockout} Days</strong>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5 text-blue-500" />
                      Recommended Order Date: <strong className="text-slate-800 dark:text-slate-200">{s.nextOrderDate}</strong>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                      Model Confidence: <strong className="text-emerald-600 dark:text-emerald-400">{s.confidenceScore}%</strong>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleOpenOrderModal(s)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Order {s.recommendedOrderQty} Units Now
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Healthy Items Reference List */}
      {healthyItems.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Optimally Stocked Items</h3>
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-bold uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Product Name</th>
                  <th className="px-4 py-3">Current Stock</th>
                  <th className="px-4 py-3">Avg Daily Sales</th>
                  <th className="px-4 py-3">Stockout Estimate</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {healthyItems.map((s) => (
                  <tr key={s.product.id}>
                    <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-white">{s.product.name}</td>
                    <td className="px-4 py-2.5">{s.product.currentQuantity} units</td>
                    <td className="px-4 py-2.5">{s.avgDailySales} units/day</td>
                    <td className="px-4 py-2.5">{s.daysUntilStockout} days</td>
                    <td className="px-4 py-2.5">
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        Optimal
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Purchase Order Modal */}
      {orderModalSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create Purchase Order</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Supplier: <strong className="text-slate-800 dark:text-slate-200">{orderModalSummary.product.supplier}</strong>
            </p>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300">Order Quantity</label>
                <input
                  type="number"
                  value={orderQuantity}
                  onChange={(e) => setOrderQuantity(parseInt(e.target.value, 10) || 0)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/50">
                <div className="flex justify-between">
                  <span className="text-slate-500">Unit Cost Price:</span>
                  <span className="font-bold">{currency}{orderModalSummary.product.costPrice}</span>
                </div>
                <div className="mt-1 flex justify-between border-t border-slate-200 pt-1 dark:border-slate-700 font-bold text-slate-900 dark:text-white">
                  <span>Total Purchase Cost:</span>
                  <span className="text-blue-600 dark:text-blue-400">{currency}{(orderQuantity * orderModalSummary.product.costPrice).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setOrderModalSummary(null)}
                className="w-1/2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmOrder}
                className="w-1/2 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700"
              >
                Confirm Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
