import {
  ArrowDown,
  ArrowUp,
  Download,
  FileSpreadsheet,
  Filter,
  Search,
} from 'lucide-react';
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { exportProductsForecastPDF, exportToCSV } from '../lib/exportUtils';
import { getProductForecastSummary } from '../lib/forecasting';
import { ProductForecastSummary } from '../types';

export const ProductsForecastTable: React.FC = () => {
  const { currentStore, products } = useStore();
  const currency = currentStore?.currency || '₹';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortField, setSortField] = useState<keyof ProductForecastSummary | 'name' | 'currentStock'>('predictedSales30Days');
  const [sortAsc, setSortAsc] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Generate summaries
  const summaries: ProductForecastSummary[] = products.map((p) => getProductForecastSummary(p));

  // Filter & Search
  const filtered = summaries.filter((s) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      s.product.name.toLowerCase().includes(q) ||
      s.product.category.toLowerCase().includes(q) ||
      s.product.brand.toLowerCase().includes(q) ||
      s.product.supplier.toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'All' || s.product.availabilityStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    let valA: any = a[sortField as keyof ProductForecastSummary];
    let valB: any = b[sortField as keyof ProductForecastSummary];

    if (sortField === 'name') {
      valA = a.product.name;
      valB = b.product.name;
    } else if (sortField === 'currentStock') {
      valA = a.product.currentQuantity;
      valB = b.product.currentQuantity;
    }

    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (field: keyof ProductForecastSummary | 'name' | 'currentStock') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Products Forecast Master Table</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Comprehensive product intelligence, Prophet & LSTM 30-day demand predictions, and reorder dates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportProductsForecastPDF(summaries, currentStore?.storeName || 'Store', currency)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            PDF Export
          </button>
          <button
            onClick={() =>
              exportToCSV(
                summaries.map((s) => ({
                  Product: s.product.name,
                  CurrentStock: s.product.currentQuantity,
                  Available: s.product.currentQuantity > 0 ? 'Yes' : 'No',
                  LastOrderedQty: s.product.purchaseHistory?.[0]?.quantity || 100,
                  LastOrderedDate: s.product.purchaseHistory?.[0]?.orderDate || '12 Jul',
                  AvgDailySales: s.avgDailySales,
                  PredictedSales30Days: s.predictedSales30Days,
                  RecommendedOrderQty: s.recommendedOrderQty,
                  NextOrderDate: s.nextOrderDate,
                  Status: s.product.availabilityStatus,
                })),
                'Products_Forecast_Table'
              )
            }
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <FileSpreadsheet className="h-4 w-4 text-blue-600" />
            CSV Export
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search forecast table by product, brand, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Complete Products Forecast Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-400">
              <tr>
                <th
                  onClick={() => handleSort('name')}
                  className="cursor-pointer px-4 py-3.5 font-bold hover:text-slate-900 dark:hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    Product
                    {sortField === 'name' && (sortAsc ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('currentStock')}
                  className="cursor-pointer px-4 py-3.5 text-right font-bold hover:text-slate-900 dark:hover:text-white"
                >
                  Current Stock
                </th>
                <th className="px-4 py-3.5 text-center font-bold">Available</th>
                <th className="px-4 py-3.5 text-right font-bold">Last Ordered Qty</th>
                <th className="px-4 py-3.5 font-bold">Last Ordered Date</th>
                <th
                  onClick={() => handleSort('avgDailySales')}
                  className="cursor-pointer px-4 py-3.5 text-right font-bold hover:text-slate-900 dark:hover:text-white"
                >
                  Avg Daily Sales
                </th>
                <th
                  onClick={() => handleSort('predictedSales30Days')}
                  className="cursor-pointer px-4 py-3.5 text-right font-bold text-blue-600 dark:text-blue-400"
                >
                  Predicted Sales (30 Days)
                </th>
                <th
                  onClick={() => handleSort('recommendedOrderQty')}
                  className="cursor-pointer px-4 py-3.5 text-right font-bold text-amber-600 dark:text-amber-400"
                >
                  Recommended Order Qty
                </th>
                <th className="px-4 py-3.5 font-bold">Next Order Date</th>
                <th className="px-4 py-3.5 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    No forecast records matching your query.
                  </td>
                </tr>
              ) : (
                paginated.map((s) => {
                  const lastOrderQty = s.product.purchaseHistory?.[0]?.quantity || 100;
                  const lastOrderDate = s.product.purchaseHistory?.[0]?.orderDate || '12 Jul';

                  return (
                    <tr key={s.product.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{s.product.name}</td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">
                        {s.product.currentQuantity}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            s.product.currentQuantity > 0
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {s.product.currentQuantity > 0 ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">{lastOrderQty}</td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">{lastOrderDate}</td>
                      <td className="px-4 py-3 text-right font-semibold">{s.avgDailySales}</td>
                      <td className="px-4 py-3 text-right font-black text-blue-600 dark:text-blue-400">
                        {s.predictedSales30Days}
                      </td>
                      <td className="px-4 py-3 text-right font-black text-amber-600 dark:text-amber-400">
                        {s.recommendedOrderQty}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        {s.nextOrderDate}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            s.product.availabilityStatus === 'Available'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : s.product.availabilityStatus === 'Low Stock'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {s.product.availabilityStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center justify-between border-t border-slate-200/80 px-6 py-3.5 text-xs dark:border-slate-800">
          <p className="text-slate-500 dark:text-slate-400">
            Showing Page <strong className="text-slate-900 dark:text-white">{currentPage}</strong> of{' '}
            <strong className="text-slate-900 dark:text-white">{totalPages}</strong> ({sorted.length} Products)
          </p>
          <div className="flex gap-2">
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="rounded-xl border border-slate-200 px-3 py-1.5 font-bold disabled:opacity-40 dark:border-slate-700"
            >
              Previous
            </button>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-xl border border-slate-200 px-3 py-1.5 font-bold disabled:opacity-40 dark:border-slate-700"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
