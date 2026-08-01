import {
  Calendar,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  Table,
} from 'lucide-react';
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  exportProductsForecastPDF,
  exportProductsPDF,
  exportToCSV,
  exportToExcel,
} from '../lib/exportUtils';
import { getProductForecastSummary } from '../lib/forecasting';

export const ReportsView: React.FC = () => {
  const { currentStore, products, suppliers, purchaseOrders } = useStore();
  const currency = currentStore?.currency || '₹';

  const [startDate, setStartDate] = useState('2026-07-01');
  const [endDate, setEndDate] = useState('2026-07-30');

  const summaries = products.map((p) => getProductForecastSummary(p));

  // Export handlers
  const handleExportDailySalesCSV = () => {
    const salesData: any[] = [];
    products.forEach((p) => {
      (p.salesHistory || []).forEach((sh) => {
        if (sh.date >= startDate && sh.date <= endDate) {
          salesData.push({
            Date: sh.date,
            Product: p.name,
            Category: p.category,
            UnitsSold: sh.unitsSold,
            Revenue: sh.revenue,
          });
        }
      });
    });
    exportToCSV(salesData, `Daily_Sales_${startDate}_to_${endDate}`);
  };

  const handleExportLowStockPDF = () => {
    const lowStockList = products.filter(
      (p) => p.availabilityStatus === 'Low Stock' || p.availabilityStatus === 'Out of Stock'
    );
    exportProductsPDF(lowStockList, `${currentStore?.storeName || 'Store'} - Low Stock Report`, currency);
  };

  const handleExportForecastPDF = () => {
    exportProductsForecastPDF(summaries, currentStore?.storeName || 'Store', currency);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 p-6 text-white shadow-xl sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-300 backdrop-blur">
            <FileText className="h-3.5 w-3.5 text-blue-400" />
            Enterprise Data Export Hub
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
            Reports & Analytical Exports
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Generate formal CSV, Excel (.xlsx), and PDF document reports for auditing and management.
          </p>
        </div>
      </div>

      {/* Date Filter Card */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <Calendar className="h-4 w-4 text-blue-600" />
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Date Range Filter:</span>

        <div className="flex items-center gap-2 text-xs">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      {/* Available Reports Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Report 1: Catalog */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
              <Table className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Master Catalog Report</h3>
              <p className="text-[11px] text-slate-400">All products, barcodes, costs, prices</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => exportProductsPDF(products, currentStore?.storeName || 'Store', currency)}
              className="flex-1 rounded-xl bg-blue-600 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              PDF
            </button>
            <button
              onClick={() =>
                exportToExcel(
                  products.map((p) => ({
                    ID: p.productId,
                    Name: p.name,
                    Category: p.category,
                    Price: p.sellingPrice,
                    Cost: p.costPrice,
                    Stock: p.currentQuantity,
                  })),
                  'Catalog',
                  'Master_Catalog'
                )
              }
              className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Excel
            </button>
          </div>
        </div>

        {/* Report 2: Low Stock */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Low Stock & Out of Stock</h3>
              <p className="text-[11px] text-slate-400">Items below minimum reorder levels</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={handleExportLowStockPDF}
              className="flex-1 rounded-xl bg-amber-600 py-2 text-xs font-bold text-white hover:bg-amber-700"
            >
              PDF
            </button>
            <button
              onClick={() =>
                exportToCSV(
                  products
                    .filter((p) => p.availabilityStatus !== 'Available')
                    .map((p) => ({
                      Name: p.name,
                      Stock: p.currentQuantity,
                      Min: p.minimumQuantity,
                      Status: p.availabilityStatus,
                    })),
                  'Low_Stock_Audit'
                )
              }
              className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              CSV
            </button>
          </div>
        </div>

        {/* Report 3: AI Forecast */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">AI Sales Demand Forecast</h3>
              <p className="text-[11px] text-slate-400">30-day Prophet & LSTM predictions</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={handleExportForecastPDF}
              className="flex-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              PDF
            </button>
            <button
              onClick={() =>
                exportToExcel(
                  summaries.map((s) => ({
                    Product: s.product.name,
                    Predicted30Days: s.predictedSales30Days,
                    RecommendedOrderQty: s.recommendedOrderQty,
                    NextOrderDate: s.nextOrderDate,
                  })),
                  'Forecast',
                  'AI_Forecast_30Days'
                )
              }
              className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Excel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
