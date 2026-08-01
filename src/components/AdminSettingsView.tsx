import {
  Building2,
  Database,
  Download,
  Plus,
  ShieldCheck,
  Trash2,
  Truck,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';

export const AdminSettingsView: React.FC = () => {
  const {
    currentStore,
    employees,
    suppliers,
    categories,
    addEmployee,
    deleteEmployee,
    addSupplier,
    deleteSupplier,
    addCategory,
    deleteCategory,
    exportDatabaseBackup,
    importDatabaseRestore,
  } = useStore();

  const [activeSubTab, setActiveSubTab] = useState<'employees' | 'suppliers' | 'categories' | 'backup'>('employees');

  // New Employee state
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState<'Admin' | 'Store Manager' | 'Cashier' | 'Inventory Lead'>('Cashier');
  const [empEmail, setEmpEmail] = useState('');

  // New Supplier state
  const [supName, setSupName] = useState('');
  const [supContact, setSupContact] = useState('');
  const [supLeadTime, setSupLeadTime] = useState('3');

  // New Category state
  const [catName, setCatName] = useState('');

  const backupInputRef = useRef<HTMLInputElement>(null);

  const handleAddEmp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName) return;
    addEmployee({ name: empName, role: empRole, email: empEmail, phone: '9876543210' });
    setEmpName('');
    setEmpEmail('');
  };

  const handleAddSup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName) return;
    addSupplier({ name: supName, contact: supContact, address: 'Main Warehouse City', deliveryLeadDays: parseInt(supLeadTime, 10) || 3 });
    setSupName('');
    setSupContact('');
  };

  const handleAddCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName) return;
    addCategory(catName);
    setCatName('');
  };

  const handleRestoreJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        const ok = importDatabaseRestore(content);
        if (ok) alert('Store database restored successfully!');
        else alert('Invalid JSON backup file.');
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl bg-slate-900 p-6 text-white shadow-xl sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
            Store Administration & Security
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
            {currentStore?.storeName} Admin Panel
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Manage employees, suppliers, categories, and perform database backup/restore.
          </p>
        </div>
      </div>

      {/* Subtabs */}
      <div className="flex border-b border-slate-200 text-xs font-bold dark:border-slate-800">
        <button
          onClick={() => setActiveSubTab('employees')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 transition-colors ${
            activeSubTab === 'employees'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <Users className="h-4 w-4" /> Employees ({employees.length})
        </button>
        <button
          onClick={() => setActiveSubTab('suppliers')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 transition-colors ${
            activeSubTab === 'suppliers'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <Truck className="h-4 w-4" /> Suppliers ({suppliers.length})
        </button>
        <button
          onClick={() => setActiveSubTab('categories')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 transition-colors ${
            activeSubTab === 'categories'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <Building2 className="h-4 w-4" /> Categories ({categories.length})
        </button>
        <button
          onClick={() => setActiveSubTab('backup')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 transition-colors ${
            activeSubTab === 'backup'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <Database className="h-4 w-4" /> Database Backup & Restore
        </button>
      </div>

      {/* Subtab Content */}
      <div className="pt-2 text-xs">
        {/* EMPLOYEES */}
        {activeSubTab === 'employees' && (
          <div className="space-y-6">
            <form onSubmit={handleAddEmp} className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <input
                type="text"
                placeholder="Employee Name"
                required
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="email"
                placeholder="Employee Email"
                value={empEmail}
                onChange={(e) => setEmpEmail(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <select
                value={empRole}
                onChange={(e) => setEmpRole(e.target.value as any)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Admin">Admin</option>
                <option value="Store Manager">Store Manager</option>
                <option value="Cashier">Cashier</option>
                <option value="Inventory Lead">Inventory Lead</option>
              </select>
              <button type="submit" className="flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-2 font-bold text-white shadow hover:bg-blue-700">
                <Plus className="h-4 w-4" /> Add Employee
              </button>
            </form>

            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-left">
                <thead className="bg-slate-50 font-bold uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{emp.name}</td>
                      <td className="px-4 py-3 font-semibold text-blue-600 dark:text-blue-400">{emp.role}</td>
                      <td className="px-4 py-3 text-slate-500">{emp.email}</td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => deleteEmployee(emp.id)} className="text-rose-600 hover:underline">
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUPPLIERS */}
        {activeSubTab === 'suppliers' && (
          <div className="space-y-6">
            <form onSubmit={handleAddSup} className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <input
                type="text"
                placeholder="Supplier Name"
                required
                value={supName}
                onChange={(e) => setSupName(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                placeholder="Contact Number / Email"
                value={supContact}
                onChange={(e) => setSupContact(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="number"
                placeholder="Delivery Lead (Days)"
                value={supLeadTime}
                onChange={(e) => setSupLeadTime(e.target.value)}
                className="w-32 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button type="submit" className="flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-2 font-bold text-white shadow hover:bg-blue-700">
                <Plus className="h-4 w-4" /> Add Supplier
              </button>
            </form>

            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-left">
                <thead className="bg-slate-50 font-bold uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Supplier Name</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Lead Time</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {suppliers.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{s.name}</td>
                      <td className="px-4 py-3 text-slate-500">{s.contact}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-600 dark:text-emerald-400">{s.deliveryLeadDays} Days</td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => deleteSupplier(s.id)} className="text-rose-600 hover:underline">
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {activeSubTab === 'categories' && (
          <div className="space-y-6">
            <form onSubmit={handleAddCat} className="flex gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 max-w-md">
              <input
                type="text"
                placeholder="Category Name"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button type="submit" className="flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-2 font-bold text-white shadow hover:bg-blue-700">
                <Plus className="h-4 w-4" /> Add
              </button>
            </form>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 max-w-2xl">
              {categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3 font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                  <span>{c.name}</span>
                  <button onClick={() => deleteCategory(c.id)} className="text-slate-400 hover:text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BACKUP & RESTORE */}
        {activeSubTab === 'backup' && (
          <div className="space-y-4 max-w-xl">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Store Database Backup & Disaster Recovery</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Export a full JSON backup file containing all store products, prices, history, and settings.
              </p>

              <div className="mt-5 flex gap-3">
                <button
                  onClick={exportDatabaseBackup}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 font-bold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700"
                >
                  <Download className="h-4 w-4" /> Export Backup (JSON)
                </button>

                <input type="file" ref={backupInputRef} accept=".json" onChange={handleRestoreJSON} className="hidden" />
                <button
                  onClick={() => backupInputRef.current?.click()}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-bold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Upload className="h-4 w-4 text-emerald-600" /> Restore Database
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
