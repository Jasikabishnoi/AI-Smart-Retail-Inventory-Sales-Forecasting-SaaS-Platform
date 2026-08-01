import React, { useState } from 'react';
import { AdminSettingsView } from './components/AdminSettingsView';
import { AIForecastingView } from './components/AIForecastingView';
import { AIReorderRecommendationsView } from './components/AIReorderRecommendationsView';
import { AuthModal } from './components/AuthModal';
import { BusinessInsightsCopilotView } from './components/BusinessInsightsCopilotView';
import { DashboardView } from './components/DashboardView';
import { Navbar } from './components/Navbar';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { ProductManagementView } from './components/ProductManagementView';
import { ProductsForecastTable } from './components/ProductsForecastTable';
import { ReportsView } from './components/ReportsView';
import { ActiveTab, Sidebar } from './components/Sidebar';
import { StoreProvider, useStore } from './context/StoreContext';
import { Product } from './types';

function AppContent() {
  const { products } = useStore();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot' | 'changePassword'>('login');
  const [selectedProductDetails, setSelectedProductDetails] = useState<Product | null>(null);

  const urgentReorderCount = products.filter(
    (p) => p.availabilityStatus === 'Low Stock' || p.availabilityStatus === 'Out of Stock'
  ).length;

  const openAuth = (mode: 'login' | 'register' | 'forgot' | 'changePassword') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 font-sans text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Top Navigation */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenAuthModal={openAuth}
      />

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          urgentReorderCount={urgentReorderCount}
        />

        {/* Dynamic Main Workspace Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">
            {activeTab === 'dashboard' && (
              <DashboardView
                setActiveTab={setActiveTab}
                onSelectProductForDetails={(id) => {
                  const prod = products.find((p) => p.id === id || p.productId === id);
                  if (prod) setSelectedProductDetails(prod);
                }}
              />
            )}

            {activeTab === 'products' && (
              <ProductManagementView
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onSelectProductForDetails={(prod) => setSelectedProductDetails(prod)}
              />
            )}

            {activeTab === 'forecasting' && <AIForecastingView />}

            {activeTab === 'reorder' && <AIReorderRecommendationsView />}

            {activeTab === 'forecast_table' && <ProductsForecastTable />}

            {activeTab === 'insights' && <BusinessInsightsCopilotView />}

            {activeTab === 'reports' && <ReportsView />}

            {activeTab === 'settings' && <AdminSettingsView />}
          </div>
        </main>
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />

      {/* Product Details Modal */}
      <ProductDetailsModal
        product={selectedProductDetails}
        onClose={() => setSelectedProductDetails(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
