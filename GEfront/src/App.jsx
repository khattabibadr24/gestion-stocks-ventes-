import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './components/LoginPage';
import Navbar from './components/Navbar'; // ✅ MODIFIÉ : Navbar au lieu de Sidebar
import Dashboard from './components/Dashboard';
import StockManagement from './components/StockManagement';
import StockStatisticsPage from './components/StockStatisticsPage';
import UserManagement from './components/UserManagement';
import ProductCatalog from './components/ProductCatalog';
import MyOrders from './components/MyOrders';
import PlaceOrder from './components/PlaceOrder';
import OrdersReceived from './components/OrdersReceived';
import Support from './components/Support';
import ClientManagement from './components/ClientManagement';
import InvoiceManagement from './components/InvoiceManagement';
import { Loader2 } from 'lucide-react';
import './App.css';

// Composant principal de l'application
const AppContent = () => {
  const { user, loading, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'stocks':
        return <StockManagement setActiveTab={setActiveTab} />;
      case 'stock-statistics':
        return <StockStatisticsPage />;
      case 'users':
        return <UserManagement />;
      case 'orders':
        return (
          <div className="p-6">
            <OrdersReceived />
          </div>
        );
      case 'invoices':
        return <InvoiceManagement />;
      case 'catalog':
        return (
          <div className="p-6">
            <ProductCatalog />
          </div>
        );
      case 'new-order':
        return (
          <div className="p-6">
            <PlaceOrder />
          </div>
        );
      case 'my-orders':
        return (
          <div className="p-6">
            <MyOrders />
          </div>
        );
      case 'clients':
        return <ClientManagement />;
      case 'support':
        return (
          <div className="p-6">
            <Support />
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    // ✅ MODIFIÉ : flex flex-col au lieu de flex h-screen
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ✅ MODIFIÉ : Navbar en haut au lieu de Sidebar à gauche */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* ✅ MODIFIÉ : Main prend le reste de l'espace */}
      <main className="flex-1 overflow-auto">
        {renderContent()}
      </main>
    </div>
  );
};

// Composant App avec le provider d'authentification
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;