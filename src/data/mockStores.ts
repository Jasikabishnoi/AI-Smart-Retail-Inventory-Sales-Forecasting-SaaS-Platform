import { Category, Employee, Product, StoreAccount, Supplier } from '../types';

function generateHistoricalDates(count: number): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

const dates90 = generateHistoricalDates(90);

export const DEFAULT_STORES: StoreAccount[] = [
  {
    storeId: 'store_freshmart',
    storeName: 'Fresh Mart',
    username: 'freshmart',
    passwordHash: 'password123',
    currency: '₹',
    address: '102 Commerce Way, Market Square, Mumbai',
    contactNumber: '+91 98765 43210',
    email: 'contact@freshmart.com',
    businessType: 'Grocery & Supermarket',
  },
  {
    storeId: 'store_techhub',
    storeName: 'TechHub Electronics',
    username: 'techhub',
    passwordHash: 'password123',
    currency: '$',
    address: '450 Innovation Blvd, Tech Park, San Jose',
    contactNumber: '+1 408 555 0199',
    email: 'support@techhub.io',
    businessType: 'Consumer Electronics',
  },
  {
    storeId: 'store_mediplus',
    storeName: 'MediPlus Pharmacy',
    username: 'mediplus',
    passwordHash: 'password123',
    currency: '₹',
    address: '78 Health Care Road, Medical Enclave, Delhi',
    contactNumber: '+91 98111 22334',
    email: 'care@mediplus.org',
    businessType: 'Pharmacy & Wellness',
  },
];

export const INITIAL_CATEGORIES: Record<string, Category[]> = {
  store_freshmart: [
    { id: 'cat-1', name: 'Dairy & Eggs', description: 'Fresh milk, butter, yogurt, and eggs' },
    { id: 'cat-2', name: 'Bakery', description: 'Artisan breads, buns, and morning pastries' },
    { id: 'cat-3', name: 'Grains & Staples', description: 'Rice, wheat flour, lentils, and oats' },
    { id: 'cat-4', name: 'Beverages', description: 'Coffee, teas, fruit juices, and mineral water' },
    { id: 'cat-5', name: 'Snacks & Sweets', description: 'Chocolates, biscuits, and chips' },
  ],
  store_techhub: [
    { id: 'cat-10', name: 'Computer Peripherals', description: 'Mice, keyboards, webcams, and USB docks' },
    { id: 'cat-11', name: 'Audio & Wearables', description: 'Wireless earbuds, noise-canceling headphones' },
    { id: 'cat-12', name: 'Accessories', description: 'Chargers, HDMI cables, and power banks' },
  ],
  store_mediplus: [
    { id: 'cat-20', name: 'OTC Medicines', description: 'Pain relief, fever, allergy, and cold medicines' },
    { id: 'cat-21', name: 'First Aid & Personal Care', description: 'Bandages, sanitizers, and skin care' },
  ],
};

export const INITIAL_SUPPLIERS: Record<string, Supplier[]> = {
  store_freshmart: [
    { id: 'sup-1', name: 'Amul Dairy Co-op', contactPerson: 'Ramesh Patel', email: 'orders@amuldairy.com', phone: '+91 98200 11223', category: 'Dairy & Eggs', leadTimeDays: 2, rating: 4.9 },
    { id: 'sup-2', name: 'Britannia Wholesale', contactPerson: 'Anish Sharma', email: 'b2b@britannia.in', phone: '+91 98333 44556', category: 'Bakery', leadTimeDays: 3, rating: 4.7 },
    { id: 'sup-3', name: 'Fortune Rice Mills', contactPerson: 'Suresh Kumar', email: 'supply@fortunerice.com', phone: '+91 98111 99887', category: 'Grains & Staples', leadTimeDays: 5, rating: 4.8 },
  ],
  store_techhub: [
    { id: 'sup-10', name: 'Logitech Direct', contactPerson: 'Sarah Jenkins', email: 'wholesale@logitech.com', phone: '+1 800 555 3421', category: 'Computer Peripherals', leadTimeDays: 4, rating: 4.9 },
    { id: 'sup-11', name: 'Anker Innovations', contactPerson: 'Mark Lee', email: 'distributors@anker.com', phone: '+1 800 444 9876', category: 'Accessories', leadTimeDays: 3, rating: 4.8 },
  ],
  store_mediplus: [
    { id: 'sup-20', name: 'Cipla Healthcare', contactPerson: 'Dr. V. K. Malhotra', email: 'supply@cipla.com', phone: '+91 98100 88776', category: 'OTC Medicines', leadTimeDays: 2, rating: 5.0 },
  ],
};

export const INITIAL_EMPLOYEES: Record<string, Employee[]> = {
  store_freshmart: [
    { id: 'emp-1', name: 'Rajesh Verma', email: 'rajesh@freshmart.com', phone: '+91 98700 12345', role: 'Store Owner', assignedStoreId: 'store_freshmart', status: 'Active' },
    { id: 'emp-2', name: 'Pooja Nair', email: 'pooja@freshmart.com', phone: '+91 98700 23456', role: 'Store Manager', assignedStoreId: 'store_freshmart', status: 'Active' },
    { id: 'emp-3', name: 'Amit Singh', email: 'amit@freshmart.com', phone: '+91 98700 34567', role: 'Inventory Specialist', assignedStoreId: 'store_freshmart', status: 'Active' },
  ],
  store_techhub: [
    { id: 'emp-10', name: 'David Miller', email: 'david@techhub.io', phone: '+1 408 555 1122', role: 'Store Owner', assignedStoreId: 'store_techhub', status: 'Active' },
  ],
  store_mediplus: [
    { id: 'emp-20', name: 'Dr. Neha Gupta', email: 'neha@mediplus.org', phone: '+91 98111 55443', role: 'Store Owner', assignedStoreId: 'store_mediplus', status: 'Active' },
  ],
};

// Generate realistic sales history with weekly seasonality
function makeSalesHistory(baseQty: number, volatility: number) {
  return dates90.map((dateStr, i) => {
    const d = new Date(dateStr);
    const dayOfWeek = d.getDay(); // 0 = Sun, 6 = Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const seasonality = isWeekend ? 1.4 : 0.95;
    const noise = (Math.sin(i / 5) * 0.2) + ((Math.random() - 0.5) * volatility);
    const unitsSold = Math.max(0, Math.round(baseQty * seasonality * (1 + noise)));
    return {
      date: dateStr,
      unitsSold,
      revenue: unitsSold * 50,
      price: 50,
      isHoliday: isWeekend,
      isPromotion: i % 14 === 0,
    };
  });
}

export const INITIAL_PRODUCTS: Record<string, Product[]> = {
  store_freshmart: [
    {
      id: 'p-1',
      productId: 'PRD-001',
      name: 'Amul Fresh Taza Milk 1L',
      brand: 'Amul',
      category: 'Dairy & Eggs',
      barcode: '8901262010014',
      image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=400&q=80',
      sellingPrice: 52,
      costPrice: 42,
      discount: 0,
      supplier: 'Amul Dairy Co-op',
      currentQuantity: 120,
      minimumQuantity: 80,
      maximumQuantity: 300,
      reservedQuantity: 10,
      incomingQuantity: 150,
      availabilityStatus: 'Low Stock',
      createdDate: '2026-01-01',
      priceHistory: [
        { date: '2026-01-01', price: 45 },
        { date: '2026-01-15', price: 48 },
        { date: '2026-02-01', price: 50 },
        { date: '2026-02-15', price: 52 },
      ],
      salesHistory: makeSalesHistory(12, 0.25),
      purchaseHistory: [
        { id: 'po-1', orderDate: '2026-07-12', quantity: 200, supplierName: 'Amul Dairy Co-op', purchaseCost: 8400, status: 'Delivered' },
        { id: 'po-2', orderDate: '2026-06-25', quantity: 250, supplierName: 'Amul Dairy Co-op', purchaseCost: 10500, status: 'Delivered' },
      ],
    },
    {
      id: 'p-2',
      productId: 'PRD-002',
      name: 'Britannia Whole Wheat Bread 400g',
      brand: 'Britannia',
      category: 'Bakery',
      barcode: '8901063140028',
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=80',
      sellingPrice: 45,
      costPrice: 34,
      discount: 5,
      supplier: 'Britannia Wholesale',
      currentQuantity: 60,
      minimumQuantity: 50,
      maximumQuantity: 150,
      reservedQuantity: 5,
      incomingQuantity: 80,
      availabilityStatus: 'Available',
      createdDate: '2026-01-01',
      priceHistory: [
        { date: '2026-01-01', price: 40 },
        { date: '2026-02-01', price: 42 },
        { date: '2026-03-01', price: 45 },
      ],
      salesHistory: makeSalesHistory(8, 0.3),
      purchaseHistory: [
        { id: 'po-3', orderDate: '2026-07-20', quantity: 100, supplierName: 'Britannia Wholesale', purchaseCost: 3400, status: 'Delivered' },
      ],
    },
    {
      id: 'p-3',
      productId: 'PRD-003',
      name: 'Fortune Everyday Basmati Rice 5kg',
      brand: 'Fortune',
      category: 'Grains & Staples',
      barcode: '8906007281015',
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80',
      sellingPrice: 480,
      costPrice: 390,
      discount: 10,
      supplier: 'Fortune Rice Mills',
      currentQuantity: 25,
      minimumQuantity: 40,
      maximumQuantity: 120,
      reservedQuantity: 2,
      incomingQuantity: 70,
      availabilityStatus: 'Low Stock',
      createdDate: '2026-01-01',
      priceHistory: [
        { date: '2026-01-01', price: 440 },
        { date: '2026-02-15', price: 460 },
        { date: '2026-03-10', price: 480 },
      ],
      salesHistory: makeSalesHistory(4, 0.2),
      purchaseHistory: [
        { id: 'po-4', orderDate: '2026-07-05', quantity: 150, supplierName: 'Fortune Rice Mills', purchaseCost: 58500, status: 'Delivered' },
      ],
    },
    {
      id: 'p-4',
      productId: 'PRD-004',
      name: 'Farm Fresh Organic Eggs (Pack of 12)',
      brand: 'FreshFarm',
      category: 'Dairy & Eggs',
      barcode: '8901234567890',
      image: 'https://images.unsplash.com/photo-1516448620398-c5f44bf9f441?auto=format&fit=crop&w=400&q=80',
      sellingPrice: 110,
      costPrice: 85,
      discount: 0,
      supplier: 'Amul Dairy Co-op',
      currentQuantity: 8,
      minimumQuantity: 25,
      maximumQuantity: 100,
      reservedQuantity: 0,
      incomingQuantity: 50,
      availabilityStatus: 'Low Stock',
      createdDate: '2026-01-01',
      priceHistory: [
        { date: '2026-01-01', price: 95 },
        { date: '2026-02-01', price: 105 },
        { date: '2026-03-01', price: 110 },
      ],
      salesHistory: makeSalesHistory(10, 0.35),
      purchaseHistory: [
        { id: 'po-5', orderDate: '2026-07-15', quantity: 100, supplierName: 'Amul Dairy Co-op', purchaseCost: 8500, status: 'Delivered' },
      ],
    },
    {
      id: 'p-5',
      productId: 'PRD-005',
      name: 'Nescafe Classic Instant Coffee 200g',
      brand: 'Nescafe',
      category: 'Beverages',
      barcode: '8901058000108',
      image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=400&q=80',
      sellingPrice: 385,
      costPrice: 310,
      discount: 0,
      supplier: 'Britannia Wholesale',
      currentQuantity: 0,
      minimumQuantity: 15,
      maximumQuantity: 80,
      reservedQuantity: 0,
      incomingQuantity: 40,
      availabilityStatus: 'Out of Stock',
      createdDate: '2026-01-01',
      priceHistory: [
        { date: '2026-01-01', price: 360 },
        { date: '2026-02-01', price: 385 },
      ],
      salesHistory: makeSalesHistory(3, 0.4),
      purchaseHistory: [
        { id: 'po-6', orderDate: '2026-06-28', quantity: 50, supplierName: 'Britannia Wholesale', purchaseCost: 15500, status: 'Delivered' },
      ],
    },
    {
      id: 'p-6',
      productId: 'PRD-006',
      name: 'Cadbury Dairy Milk Silk 150g',
      brand: 'Cadbury',
      category: 'Snacks & Sweets',
      barcode: '8901233020011',
      image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=400&q=80',
      sellingPrice: 175,
      costPrice: 135,
      discount: 8,
      supplier: 'Britannia Wholesale',
      currentQuantity: 140,
      minimumQuantity: 30,
      maximumQuantity: 200,
      reservedQuantity: 10,
      incomingQuantity: 0,
      availabilityStatus: 'Available',
      createdDate: '2026-01-01',
      priceHistory: [{ date: '2026-01-01', price: 175 }],
      salesHistory: makeSalesHistory(15, 0.3),
      purchaseHistory: [
        { id: 'po-7', orderDate: '2026-07-18', quantity: 200, supplierName: 'Britannia Wholesale', purchaseCost: 27000, status: 'Delivered' },
      ],
    },
  ],
  store_techhub: [
    {
      id: 'pt-1',
      productId: 'TH-001',
      name: 'Logitech MX Master 3S Wireless Mouse',
      brand: 'Logitech',
      category: 'Computer Peripherals',
      barcode: '097855172289',
      image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=400&q=80',
      sellingPrice: 99,
      costPrice: 65,
      discount: 0,
      supplier: 'Logitech Direct',
      currentQuantity: 18,
      minimumQuantity: 10,
      maximumQuantity: 50,
      reservedQuantity: 2,
      incomingQuantity: 20,
      availabilityStatus: 'Available',
      createdDate: '2026-01-01',
      priceHistory: [{ date: '2026-01-01', price: 99 }],
      salesHistory: makeSalesHistory(2, 0.2),
      purchaseHistory: [
        { id: 'poth-1', orderDate: '2026-07-01', quantity: 30, supplierName: 'Logitech Direct', purchaseCost: 1950, status: 'Delivered' },
      ],
    },
  ],
  store_mediplus: [
    {
      id: 'pm-1',
      productId: 'MED-001',
      name: 'Cipla Paracetamol 650mg (Strip of 15)',
      brand: 'Cipla',
      category: 'OTC Medicines',
      barcode: '8901112223334',
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
      sellingPrice: 35,
      costPrice: 22,
      discount: 0,
      supplier: 'Cipla Healthcare',
      currentQuantity: 340,
      minimumQuantity: 100,
      maximumQuantity: 800,
      reservedQuantity: 20,
      incomingQuantity: 200,
      availabilityStatus: 'Available',
      createdDate: '2026-01-01',
      priceHistory: [{ date: '2026-01-01', price: 35 }],
      salesHistory: makeSalesHistory(25, 0.2),
      purchaseHistory: [
        { id: 'pomed-1', orderDate: '2026-07-10', quantity: 500, supplierName: 'Cipla Healthcare', purchaseCost: 11000, status: 'Delivered' },
      ],
    },
  ],
};
