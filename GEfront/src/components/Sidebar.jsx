import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Home,
  Package,
  FileText,
  Users,
  LogOut,
  ShoppingCart,
  Receipt,
  Building2,
  HelpCircle,
  UserCheck,
  CreditCard // ← NOUVEAU : Icône pour la facturation
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user, logout, isAdmin, isCommercial } = useAuth();

  const adminMenuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: Home },
    { id: 'stocks', label: 'Gestion des stocks', icon: Package },
    { id: 'orders', label: 'Commandes reçues', icon: FileText },
    { id: 'invoices', label: 'Facturation', icon: CreditCard }, // ← NOUVEAU
    { id: 'users', label: 'Gestion des utilisateurs', icon: Users },
    { id: 'clients', label: 'Gestion des clients', icon: UserCheck },
    { id: 'support', label: 'Support', icon: HelpCircle },
  ];

  const commercialMenuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: Home },
    { id: 'catalog', label: 'Consulter le stock', icon: Package },
    { id: 'new-order', label: 'Passer une commande', icon: ShoppingCart },
    { id: 'my-orders', label: 'Mes commandes', icon: Receipt },
    { id: 'clients', label: 'Mes clients', icon: UserCheck },
    { id: 'support', label: 'Support', icon: HelpCircle },
  ];

  const menuItems = isAdmin ? adminMenuItems : commercialMenuItems;

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Gestion Entreprise</h1>
            <p className="text-sm text-gray-500">Stock & Commandes</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <Button
              key={item.id}
              variant={isActive ? "default" : "ghost"}
              className={`w-full justify-start h-12 ${
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon className="mr-3 h-5 w-5" />
              {item.label}
            </Button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        {/*
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm font-medium text-gray-900">
            {user?.prenom} {user?.nom}
          </p>
          <p className="text-xs text-gray-500">{user?.email}</p>
          <p className="text-xs text-primary font-medium capitalize">
            {user?.role}
          </p>
        </div>
        */}
        <Button
          variant="outline"
          className="w-full justify-start text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
          onClick={handleLogout}
        >
          <LogOut className="mr-3 h-4 w-4" />
          Déconnexion
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;