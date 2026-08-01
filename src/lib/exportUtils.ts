import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Product, ProductForecastSummary } from '../types';

/**
 * Download arbitrary data as CSV file
 */
export function exportToCSV(data: any[], filename: string) {
  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Download arbitrary data as Excel XLSX file
 */
export function exportToExcel(data: any[], sheetName: string, filename: string) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

/**
 * Export Products List to PDF
 */
export function exportProductsPDF(products: Product[], storeName: string, currency: string) {
  const doc = new jsPDF({ orientation: 'landscape' });

  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59);
  doc.text(`${storeName} - Product Inventory Report`, 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated on: ${new Date().toLocaleDateString()} | Total Items: ${products.length}`, 14, 25);

  const tableData = products.map((p) => [
    p.productId,
    p.name,
    p.brand,
    p.category,
    p.barcode,
    `${currency}${p.sellingPrice}`,
    `${currency}${p.costPrice}`,
    p.supplier,
    p.currentQuantity,
    p.availabilityStatus,
  ]);

  autoTable(doc, {
    startY: 30,
    head: [
      [
        'ID',
        'Product Name',
        'Brand',
        'Category',
        'Barcode',
        'Selling Price',
        'Cost Price',
        'Supplier',
        'Stock',
        'Status',
      ],
    ],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 8 },
  });

  doc.save(`${storeName.replace(/\s+/g, '_')}_Products_Report.pdf`);
}

/**
 * Export Master Products Forecast Table to PDF
 */
export function exportProductsForecastPDF(summaries: ProductForecastSummary[], storeName: string, currency: string) {
  const doc = new jsPDF({ orientation: 'landscape' });

  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59);
  doc.text(`${storeName} - AI Sales & Inventory Forecast Table`, 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Prophet & LSTM AI Model Forecast (30 Days Horizon) | ${new Date().toLocaleDateString()}`, 14, 25);

  const tableData = summaries.map((s) => [
    s.product.name,
    s.product.currentQuantity,
    s.product.currentQuantity > 0 ? 'Yes' : 'No',
    s.product.purchaseHistory?.[0]?.quantity || 100,
    s.product.purchaseHistory?.[0]?.orderDate || '12 Jul',
    s.avgDailySales,
    s.predictedSales30Days,
    s.recommendedOrderQty > 0 ? s.recommendedOrderQty : 0,
    s.nextOrderDate,
    s.product.availabilityStatus,
  ]);

  autoTable(doc, {
    startY: 30,
    head: [
      [
        'Product',
        'Current Stock',
        'Available',
        'Last Ord Qty',
        'Last Ord Date',
        'Avg Daily Sales',
        'Predicted (30D)',
        'Rec. Order Qty',
        'Next Order Date',
        'Status',
      ],
    ],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 8 },
  });

  doc.save(`${storeName.replace(/\s+/g, '_')}_Forecast_Report.pdf`);
}

/**
 * Parse CSV file into product objects
 */
export function parseProductsCSV(
  file: File,
  onSuccess: (products: Partial<Product>[]) => void,
  onError: (err: string) => void
) {
  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      try {
        const parsed = results.data.map((row: any, idx: number) => ({
          productId: row.productId || row['Product ID'] || `PRD-${Date.now()}-${idx}`,
          name: row.name || row['Product Name'] || 'Sample Product',
          brand: row.brand || row['Brand'] || 'General',
          category: row.category || row['Category'] || 'General',
          barcode: row.barcode || row['Barcode'] || `${Math.floor(100000000000 + Math.random() * 900000000000)}`,
          image: row.image || row['Image'] || '',
          sellingPrice: parseFloat(row.sellingPrice || row['Selling Price'] || '10'),
          costPrice: parseFloat(row.costPrice || row['Cost Price'] || '7'),
          discount: parseFloat(row.discount || row['Discount'] || '0'),
          supplier: row.supplier || row['Supplier'] || 'Main Wholesale',
          currentQuantity: parseInt(row.currentQuantity || row['Current Quantity'] || '50', 10),
          minimumQuantity: parseInt(row.minimumQuantity || row['Minimum Quantity'] || '10', 10),
          maximumQuantity: parseInt(row.maximumQuantity || row['Maximum Quantity'] || '200', 10),
          reservedQuantity: 0,
          incomingQuantity: 0,
          availabilityStatus: (parseInt(row.currentQuantity || '50', 10) <= 0 ? 'Out of Stock' : parseInt(row.currentQuantity || '50', 10) <= 10 ? 'Low Stock' : 'Available') as Product['availabilityStatus'],
        }));
        onSuccess(parsed);
      } catch (err: any) {
        onError('Failed to parse CSV file: ' + err.message);
      }
    },
    error: (error) => {
      onError('CSV Parser Error: ' + error.message);
    },
  });
}
