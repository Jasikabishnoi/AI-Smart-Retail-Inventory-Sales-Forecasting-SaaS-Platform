import {
  BarChart3,
  Bot,
  BrainCircuit,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  PackageCheck,
  PackageSearch,
  Settings,
} from 'lucide-react';
import React from 'react';

export type ActiveTab =
  | 'dashboard'
  | 'products'
  | 'forecasting'
  | 'reorder'
  | 'forecast_table'
  | 'insights'
  | 'reports'
  | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  urgentReorderCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, urgentReorderCount }) => {
  const menuItems = [
    { id: 'dashboard' as ActiveTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products' as ActiveTab, label: 'Product Management', icon: PackageSearch },
    { id: 'forecasting' as ActiveTab, label: 'AI Demand Forecasting', icon: BrainCircuit, tag: 'AI' },
    {
      id: 'reorder' as ActiveTab,
      label: 'AI Reorder Engine',
      icon: PackageCheck,
      badge: urgentReorderCount > 0 ? urgentReorderCount : undefined,
    },
    { id: 'forecast_table' as ActiveTab, label: 'Products Forecast Table', icon: FileSpreadsheet },
    { id: 'insights' as ActiveTab, label: 'Business Insights & Copilot', icon: Bot },
    { id: 'reports' as ActiveTab, label: 'Reports & Export', icon: FileText },
    { id: 'settings' as ActiveTab, label: 'Admin Settings', icon: Settings },
  ];

  return (
    <aside className="hidden w-64 flex-shrink-0 flex-col border-r border-slate-800 bg-slate-900 p-4 transition-colors md:flex">
      <div className="mb-6 px-2 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-md shadow-indigo-500/30">
          <BrainCircuit className="h-4 w-4" />
        </div>
        <div>
          <span className="block text-sm font-bold tracking-tight text-white">Fresh Mart ERP</span>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">AI Intelligence</span>
        </div>
      </div>
      <nav className="flex-1 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {item.tag && !isActive && (
                  <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[9px] font-bold text-indigo-300">
                    {item.tag}
                  </span>
                )}
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? 'bg-white text-indigo-700'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Prophet / LSTM Status Box */}
      <div className="mt-auto rounded-xl bg-slate-800/90 border border-slate-700/60 p-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Forecast Confidence</p>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-400 rounded-full w-[94%]"></div>
          </div>
          <span className="text-emerald-400 text-xs font-bold font-mono">94%</span>
        </div>
        <p className="mt-2 text-[11px] text-slate-400">Prophet & LSTM models active</p>
      </div>
    </aside>
  );
};
