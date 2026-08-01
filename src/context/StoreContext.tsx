import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_STORES, INITIAL_CATEGORIES, INITIAL_EMPLOYEES, INITIAL_PRODUCTS, INITIAL_SUPPLIERS } from '../data/mockStores';
import { Category, Employee, Product, StoreAccount, StoreInfo, Supplier } from '../types';

interface StoreContextType {
  // Auth state
  currentStore: StoreAccount | null;
  allStores: StoreAccount[];
  isLoggedIn: boolean;

  // Store data state
  products: Product[];
  suppliers: Supplier[];
  employees: Employee[];
  categories: Category[];
  darkMode: boolean;

  // Auth functions
  login: (username: string, pass: string) => boolean;
  registerStore: (
    storeName: string,
    username: string,
    pass: string,
    currency?: string,
    businessType?: string,
    address?: string,
    contactNumber?: string,
    email?: string
  ) => { success: boolean; message: string };
  logout: () => void;
  forgotPassword: (username: string, newPass: string) => boolean;
  changePassword: (currPass: string, newPass: string) => { success: boolean; message: string };

  // Data functions
  addProduct: (product: Omit<Product, 'id' | 'priceHistory' | 'salesHistory' | 'purchaseHistory' | 'createdDate'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  importProducts: (newProducts: Partial<Product>[]) => void;
  recordSale: (productId: string, unitsSold: number) => void;
  createPurchaseOrder: (productId: string, quantity: number, supplierName: string, purchaseCost: number) => void;
  
  // Settings & Management
  updateStoreInfo: (info: Partial<StoreInfo>) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  deleteEmployee: (id: string) => void;
  
  // Backup / Restore
  backupData: () => string;
  restoreData: (jsonStr: string) => boolean;
  
  // Theme
  toggleDarkMode: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const LOCAL_STORAGE_STORES = 'ai_smart_retail_stores_v1';
const LOCAL_STORAGE_ACTIVE_STORE = 'ai_smart_retail_active_store_v1';
const LOCAL_STORAGE_PRODUCTS = 'ai_smart_retail_products_v1';
const LOCAL_STORAGE_SUPPLIERS = 'ai_smart_retail_suppliers_v1';
const LOCAL_STORAGE_EMPLOYEES = 'ai_smart_retail_employees_v1';
const LOCAL_STORAGE_CATEGORIES = 'ai_smart_retail_categories_v1';
const LOCAL_STORAGE_THEME = 'ai_smart_retail_theme_v1';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load stores list
  const [allStores, setAllStores] = useState<StoreAccount[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_STORES);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return DEFAULT_STORES;
  });

  // Current active store user
  const [currentStore, setCurrentStore] = useState<StoreAccount | null>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_ACTIVE_STORE);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const match = DEFAULT_STORES.find((s) => s.storeId === parsed.storeId) || parsed;
        return match;
      } catch (e) {}
    }
    return DEFAULT_STORES[0]; // Default to Fresh Mart
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_THEME);
    return saved ? saved === 'dark' : false;
  });

  // Store Specific Data
  const activeStoreId = currentStore?.storeId || 'store_freshmart';

  const [productsMap, setProductsMap] = useState<Record<string, Product[]>>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_PRODUCTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_PRODUCTS;
  });

  const [suppliersMap, setSuppliersMap] = useState<Record<string, Supplier[]>>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_SUPPLIERS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_SUPPLIERS;
  });

  const [employeesMap, setEmployeesMap] = useState<Record<string, Employee[]>>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_EMPLOYEES);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_EMPLOYEES;
  });

  const [categoriesMap, setCategoriesMap] = useState<Record<string, Category[]>>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CATEGORIES);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_CATEGORIES;
  });

  // Save to LocalStorage on updates
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_STORES, JSON.stringify(allStores));
  }, [allStores]);

  useEffect(() => {
    if (currentStore) {
      localStorage.setItem(LOCAL_STORAGE_ACTIVE_STORE, JSON.stringify(currentStore));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_ACTIVE_STORE);
    }
  }, [currentStore]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_PRODUCTS, JSON.stringify(productsMap));
  }, [productsMap]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_SUPPLIERS, JSON.stringify(suppliersMap));
  }, [suppliersMap]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_EMPLOYEES, JSON.stringify(employeesMap));
  }, [employeesMap]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_CATEGORIES, JSON.stringify(categoriesMap));
  }, [categoriesMap]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_THEME, darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  // Auth Operations
  const login = (username: string, pass: string): boolean => {
    const found = allStores.find(
      (s) => s.username.toLowerCase() === username.trim().toLowerCase() && s.passwordHash === pass
    );
    if (found) {
      setCurrentStore(found);
      return true;
    }
    return false;
  };

  const registerStore = (
    storeName: string,
    username: string,
    pass: string,
    currency = '₹',
    businessType = 'General Retail',
    address = 'City Center',
    contactNumber = '+91 99000 00000',
    email = 'owner@store.com'
  ) => {
    const uClean = username.trim().toLowerCase();
    if (allStores.some((s) => s.username.toLowerCase() === uClean)) {
      return { success: false, message: 'Store username already exists! Please pick another username.' };
    }

    const newStoreId = `store_${Date.now()}`;
    const newStoreObj: StoreAccount = {
      storeId: newStoreId,
      storeName: storeName.trim(),
      username: uClean,
      passwordHash: pass,
      currency,
      businessType,
      address,
      contactNumber,
      email,
    };

    setAllStores((prev) => [...prev, newStoreObj]);
    
    // Initialize empty collections for new store
    setProductsMap((prev) => ({ ...prev, [newStoreId]: [] }));
    setSuppliersMap((prev) => ({ ...prev, [newStoreId]: [] }));
    setEmployeesMap((prev) => ({
      ...prev,
      [newStoreId]: [
        {
          id: `emp-${Date.now()}`,
          name: `${storeName} Owner`,
          email,
          phone: contactNumber,
          role: 'Store Owner',
          assignedStoreId: newStoreId,
          status: 'Active',
        },
      ],
    }));
    setCategoriesMap((prev) => ({
      ...prev,
      [newStoreId]: [
        { id: `cat-${Date.now()}-1`, name: 'General', description: 'General items category' },
      ],
    }));

    setCurrentStore(newStoreObj);
    return { success: true, message: 'Store registered successfully!' };
  };

  const logout = () => {
    setCurrentStore(null);
  };

  const forgotPassword = (username: string, newPass: string): boolean => {
    const uClean = username.trim().toLowerCase();
    const idx = allStores.findIndex((s) => s.username.toLowerCase() === uClean);
    if (idx !== -1) {
      const updated = [...allStores];
      updated[idx] = { ...updated[idx], passwordHash: newPass };
      setAllStores(updated);
      if (currentStore?.username.toLowerCase() === uClean) {
        setCurrentStore(updated[idx]);
      }
      return true;
    }
    return false;
  };

  const changePassword = (currPass: string, newPass: string) => {
    if (!currentStore) return { success: false, message: 'Not logged in' };
    if (currentStore.passwordHash !== currPass) {
      return { success: false, message: 'Current password does not match' };
    }
    const idx = allStores.findIndex((s) => s.storeId === currentStore.storeId);
    if (idx !== -1) {
      const updated = [...allStores];
      updated[idx] = { ...updated[idx], passwordHash: newPass };
      setAllStores(updated);
      setCurrentStore(updated[idx]);
      return { success: true, message: 'Password changed successfully' };
    }
    return { success: false, message: 'Store account error' };
  };

  // Active Store Data Arrays
  const products = productsMap[activeStoreId] || [];
  const suppliers = suppliersMap[activeStoreId] || [];
  const employees = employeesMap[activeStoreId] || [];
  const categories = categoriesMap[activeStoreId] || [];

  // Product CRUD
  const addProduct = (
    newP: Omit<Product, 'id' | 'priceHistory' | 'salesHistory' | 'purchaseHistory' | 'createdDate'>
  ) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const status =
      newP.currentQuantity <= 0
        ? 'Out of Stock'
        : newP.currentQuantity <= newP.minimumQuantity
        ? 'Low Stock'
        : 'Available';

    const fullProduct: Product = {
      ...newP,
      id: `prod_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      availabilityStatus: status,
      createdDate: todayStr,
      priceHistory: [{ date: todayStr, price: newP.sellingPrice }],
      salesHistory: [],
      purchaseHistory: [],
    };

    setProductsMap((prev) => ({
      ...prev,
      [activeStoreId]: [fullProduct, ...(prev[activeStoreId] || [])],
    }));
  };

  const updateProduct = (id: string, updatedFields: Partial<Product>) => {
    setProductsMap((prev) => {
      const list = prev[activeStoreId] || [];
      const newList = list.map((p) => {
        if (p.id === id) {
          const sellingPrice = updatedFields.sellingPrice ?? p.sellingPrice;
          const currentQuantity = updatedFields.currentQuantity ?? p.currentQuantity;
          const minimumQuantity = updatedFields.minimumQuantity ?? p.minimumQuantity;

          let availabilityStatus = p.availabilityStatus;
          if (currentQuantity <= 0) availabilityStatus = 'Out of Stock';
          else if (currentQuantity <= minimumQuantity) availabilityStatus = 'Low Stock';
          else availabilityStatus = 'Available';

          let priceHistory = p.priceHistory;
          if (updatedFields.sellingPrice && updatedFields.sellingPrice !== p.sellingPrice) {
            priceHistory = [
              ...p.priceHistory,
              { date: new Date().toISOString().split('T')[0], price: updatedFields.sellingPrice },
            ];
          }

          return {
            ...p,
            ...updatedFields,
            availabilityStatus,
            priceHistory,
          };
        }
        return p;
      });
      return { ...prev, [activeStoreId]: newList };
    });
  };

  const deleteProduct = (id: string) => {
    setProductsMap((prev) => ({
      ...prev,
      [activeStoreId]: (prev[activeStoreId] || []).filter((p) => p.id !== id),
    }));
  };

  const importProducts = (newParsed: Partial<Product>[]) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const converted: Product[] = newParsed.map((p, idx) => {
      const qty = p.currentQuantity ?? 50;
      const minQty = p.minimumQuantity ?? 10;
      const status = qty <= 0 ? 'Out of Stock' : qty <= minQty ? 'Low Stock' : 'Available';
      return {
        id: `prod_imp_${Date.now()}_${idx}`,
        productId: p.productId || `PRD-${Date.now()}-${idx}`,
        name: p.name || 'Imported Product',
        brand: p.brand || 'Generic',
        category: p.category || 'General',
        barcode: p.barcode || `${Math.floor(100000000000 + Math.random() * 900000000000)}`,
        image: p.image || 'https://images.unsplash.com/photo-1553531384-397c80973a0b?auto=format&fit=crop&w=400&q=80',
        sellingPrice: p.sellingPrice || 100,
        costPrice: p.costPrice || 70,
        discount: p.discount || 0,
        supplier: p.supplier || 'Main Wholesale',
        currentQuantity: qty,
        minimumQuantity: minQty,
        maximumQuantity: p.maximumQuantity || 200,
        reservedQuantity: 0,
        incomingQuantity: 0,
        availabilityStatus: status,
        createdDate: todayStr,
        priceHistory: [{ date: todayStr, price: p.sellingPrice || 100 }],
        salesHistory: [],
        purchaseHistory: [],
      };
    });

    setProductsMap((prev) => ({
      ...prev,
      [activeStoreId]: [...converted, ...(prev[activeStoreId] || [])],
    }));
  };

  const recordSale = (productId: string, unitsSold: number) => {
    const todayStr = new Date().toISOString().split('T')[0];
    setProductsMap((prev) => {
      const list = prev[activeStoreId] || [];
      const updated = list.map((p) => {
        if (p.id === productId) {
          const newQty = Math.max(0, p.currentQuantity - unitsSold);
          const status = newQty <= 0 ? 'Out of Stock' : newQty <= p.minimumQuantity ? 'Low Stock' : 'Available';

          const newRevenue = Math.round(unitsSold * p.sellingPrice * (1 - p.discount / 100));
          const salesHistory = [
            ...(p.salesHistory || []),
            { date: todayStr, unitsSold, revenue: newRevenue, price: p.sellingPrice },
          ];

          return {
            ...p,
            currentQuantity: newQty,
            availabilityStatus: status,
            salesHistory,
          };
        }
        return p;
      });
      return { ...prev, [activeStoreId]: updated };
    });
  };

  const createPurchaseOrder = (
    productId: string,
    quantity: number,
    supplierName: string,
    purchaseCost: number
  ) => {
    const todayStr = new Date().toISOString().split('T')[0];
    setProductsMap((prev) => {
      const list = prev[activeStoreId] || [];
      const updated = list.map((p) => {
        if (p.id === productId) {
          const newHistory = [
            {
              id: `po_${Date.now()}`,
              orderDate: todayStr,
              quantity,
              supplierName,
              purchaseCost,
              status: 'Delivered' as const,
            },
            ...(p.purchaseHistory || []),
          ];

          const newQty = p.currentQuantity + quantity;
          const status = newQty <= 0 ? 'Out of Stock' : newQty <= p.minimumQuantity ? 'Low Stock' : 'Available';

          return {
            ...p,
            currentQuantity: newQty,
            availabilityStatus: status,
            purchaseHistory: newHistory,
          };
        }
        return p;
      });
      return { ...prev, [activeStoreId]: updated };
    });
  };

  // Settings Updates
  const updateStoreInfo = (info: Partial<StoreInfo>) => {
    if (!currentStore) return;
    const updatedStore = { ...currentStore, ...info };
    setCurrentStore(updatedStore);
    setAllStores((prev) => prev.map((s) => (s.storeId === currentStore.storeId ? updatedStore : s)));
  };

  const addCategory = (cat: Omit<Category, 'id'>) => {
    const newCat: Category = { ...cat, id: `cat_${Date.now()}` };
    setCategoriesMap((prev) => ({
      ...prev,
      [activeStoreId]: [...(prev[activeStoreId] || []), newCat],
    }));
  };

  const addSupplier = (sup: Omit<Supplier, 'id'>) => {
    const newSup: Supplier = { ...sup, id: `sup_${Date.now()}` };
    setSuppliersMap((prev) => ({
      ...prev,
      [activeStoreId]: [...(prev[activeStoreId] || []), newSup],
    }));
  };

  const addEmployee = (emp: Omit<Employee, 'id'>) => {
    const newEmp: Employee = { ...emp, id: `emp_${Date.now()}` };
    setEmployeesMap((prev) => ({
      ...prev,
      [activeStoreId]: [...(prev[activeStoreId] || []), newEmp],
    }));
  };

  const deleteEmployee = (id: string) => {
    setEmployeesMap((prev) => ({
      ...prev,
      [activeStoreId]: (prev[activeStoreId] || []).filter((e) => e.id !== id),
    }));
  };

  // Backup & Restore
  const backupData = (): string => {
    const snapshot = {
      store: currentStore,
      products,
      suppliers,
      employees,
      categories,
      backupDate: new Date().toISOString(),
    };
    return JSON.stringify(snapshot, null, 2);
  };

  const restoreData = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.store && parsed.products) {
        setProductsMap((prev) => ({ ...prev, [activeStoreId]: parsed.products }));
        if (parsed.suppliers) setSuppliersMap((prev) => ({ ...prev, [activeStoreId]: parsed.suppliers }));
        if (parsed.employees) setEmployeesMap((prev) => ({ ...prev, [activeStoreId]: parsed.employees }));
        if (parsed.categories) setCategoriesMap((prev) => ({ ...prev, [activeStoreId]: parsed.categories }));
        return true;
      }
    } catch (e) {
      console.error('Restore error:', e);
    }
    return false;
  };

  return (
    <StoreContext.Provider
      value={{
        currentStore,
        allStores,
        isLoggedIn: !!currentStore,
        products,
        suppliers,
        employees,
        categories,
        darkMode,
        login,
        registerStore,
        logout,
        forgotPassword,
        changePassword,
        addProduct,
        updateProduct,
        deleteProduct,
        importProducts,
        recordSale,
        createPurchaseOrder,
        updateStoreInfo,
        addCategory,
        addSupplier,
        addEmployee,
        deleteEmployee,
        backupData,
        restoreData,
        toggleDarkMode,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
};
