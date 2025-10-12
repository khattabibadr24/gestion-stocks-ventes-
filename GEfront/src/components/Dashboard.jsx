import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Package, 
  FileText, 
  TrendingUp, 
  AlertTriangle,
  Users,
  UserCheck,
  DollarSign,
  Clock,
  CheckCircle
} from 'lucide-react';

const Dashboard = ({ setActiveTab }) => {
  const { apiCall, user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Charger les statistiques des commandes
      const statsResponse = await apiCall('/orders/stats');
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData.stats);
      }

      // Charger les commandes récentes
      const ordersResponse = await apiCall('/orders?limit=5');
      if (ordersResponse.ok) {
        const ordersData = await ordersResponse.json();
        setRecentOrders(ordersData.orders);
      }

    } catch (error) {
      console.error('Erreur lors du chargement du dashboard:', error);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'en_attente':
        return 'text-yellow-600 bg-yellow-100';
      case 'validee':
        return 'text-green-600 bg-green-100';
      case 'rejetee':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'en_attente':
        return 'En attente';
      case 'validee':
        return 'Validée';
      case 'rejetee':
        return 'Rejetée';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Bienvenue, {user?.prenom} !
        </h1>
        <p className="text-gray-600 mt-1">
          Voici un aperçu de votre activité
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Statistiques */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {isAdmin ? 'Total Commandes' : 'Mes Commandes'}
              </CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_orders}</div>
              <p className="text-xs text-muted-foreground">
                Toutes les commandes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Attente</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {stats.pending_orders}
              </div>
              <p className="text-xs text-muted-foreground">
                Commandes en attente
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Validées</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats.validated_orders}
              </div>
              <p className="text-xs text-muted-foreground">
                Commandes validées
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {isAdmin ? 'Chiffre d\'affaires' : 'Mon CA'}
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.total_revenue.toFixed(2)} MAD
              </div>
              <p className="text-xs text-muted-foreground">
                Commandes validées
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Commandes récentes */}
      <Card>
        <CardHeader>
          <CardTitle>
            {isAdmin ? 'Commandes Récentes' : 'Mes Commandes Récentes'}
          </CardTitle>
          <CardDescription>
            Les dernières commandes {isAdmin ? 'reçues' : 'passées'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              Aucune commande trouvée
            </p>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-4">
                      <div>
                        <p className="font-medium text-gray-900">
                          Commande #{order.id.toString().padStart(6, '0')}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(order.date_commande).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      {isAdmin && order.commercial_nom && (
                        <div>
                          <p className="text-sm text-gray-600">
                            Commercial: {order.commercial_nom}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        {order.montant_total.toFixed(2)} MAD
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.statut)}`}>
                      {getStatusLabel(order.statut)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions rapides */}
      <Card>
        <CardHeader>
          <CardTitle>Actions Rapides</CardTitle>
          <CardDescription>
            Accès rapide aux fonctionnalités principales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {isAdmin ? (
              <>
                <div 
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => setActiveTab('stocks')}
                >
                  <Package className="h-8 w-8 text-primary mb-2" />
                  <h3 className="font-medium text-gray-900">Gérer le Stock</h3>
                  <p className="text-sm text-gray-500">Ajouter, modifier ou supprimer des produits</p>
                </div>
                <div 
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => setActiveTab('orders')}
                >
                  <FileText className="h-8 w-8 text-primary mb-2" />
                  <h3 className="font-medium text-gray-900">Voir les Commandes</h3>
                  <p className="text-sm text-gray-500">Consulter et traiter les commandes</p>
                </div>
                <div 
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => setActiveTab('clients')}
                >
                  <UserCheck className="h-8 w-8 text-primary mb-2" />
                  <h3 className="font-medium text-gray-900">Gérer les Clients</h3>
                  <p className="text-sm text-gray-500">Ajouter et consulter les clients</p>
                </div>
              </>
            ) : (
              <>
                <div 
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => setActiveTab('catalog')}
                >
                  <Package className="h-8 w-8 text-primary mb-2" />
                  <h3 className="font-medium text-gray-900">Consulter le Stock</h3>
                  <p className="text-sm text-gray-500">Voir les produits disponibles</p>
                </div>
                <div 
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => setActiveTab('new-order')}
                >
                  <FileText className="h-8 w-8 text-primary mb-2" />
                  <h3 className="font-medium text-gray-900">Nouvelle Commande</h3>
                  <p className="text-sm text-gray-500">Passer une nouvelle commande</p>
                </div>
                <div 
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => setActiveTab('clients')}
                >
                  <UserCheck className="h-8 w-8 text-primary mb-2" />
                  <h3 className="font-medium text-gray-900">Mes Clients</h3>
                  <p className="text-sm text-gray-500">Gérer mes clients</p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;