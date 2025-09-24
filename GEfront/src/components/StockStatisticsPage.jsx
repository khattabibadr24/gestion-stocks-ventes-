import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Package, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  DollarSign,
  BarChart3,
  PieChart,
  Activity,
  Boxes,
  ShoppingCart
} from 'lucide-react';

const StockStatisticsPage = () => {
  const { apiCall } = useAuth();
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      
      // Charger les produits
      const productsResponse = await apiCall('/api/products');
      if (productsResponse.success) {
        setProducts(productsResponse.data);
      }

      // Charger les catégories
      const categoriesResponse = await apiCall('/api/categories');
      if (categoriesResponse.success) {
        setCategories(categoriesResponse.data);
      }

      // Calculer les statistiques
      calculateStatistics(productsResponse.data || []);
      
    } catch (err) {
      setError('Erreur lors du chargement des statistiques');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStatistics = (productsData) => {
    if (!productsData || productsData.length === 0) {
      setStats({
        totalProducts: 0,
        totalValue: 0,
        lowStockProducts: 0,
        outOfStockProducts: 0,
        averagePrice: 0,
        categoryStats: [],
        topProducts: [],
        stockAlerts: []
      });
      return;
    }

    const totalProducts = productsData.length;
    const totalValue = productsData.reduce((sum, product) => 
      sum + (product.stock_disponible * product.prix_unitaire), 0
    );
    const lowStockProducts = productsData.filter(product => 
      product.stock_disponible <= product.stock_minimum && product.stock_disponible > 0
    ).length;
    const outOfStockProducts = productsData.filter(product => 
      product.stock_disponible === 0
    ).length;
    const averagePrice = totalProducts > 0 ? 
      productsData.reduce((sum, product) => sum + product.prix_unitaire, 0) / totalProducts : 0;

    // Statistiques par catégorie
    const categoryStats = categories.map(category => {
      const categoryProducts = productsData.filter(product => 
        product.category_id === category.id
      );
      return {
        name: category.nom,
        count: categoryProducts.length,
        value: categoryProducts.reduce((sum, product) => 
          sum + (product.stock_disponible * product.prix_unitaire), 0
        ),
        color: category.couleur
      };
    });

    // Top produits par valeur
    const topProducts = [...productsData]
      .sort((a, b) => (b.stock_disponible * b.prix_unitaire) - (a.stock_disponible * a.prix_unitaire))
      .slice(0, 5);

    // Alertes de stock
    const stockAlerts = productsData.filter(product => 
      product.stock_disponible <= product.stock_minimum
    );

    setStats({
      totalProducts,
      totalValue,
      lowStockProducts,
      outOfStockProducts,
      averagePrice,
      categoryStats,
      topProducts,
      stockAlerts
    });
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <BarChart3 className="mr-3 h-8 w-8 text-primary" />
            Statistiques des Stocks
          </h1>
          <p className="text-gray-600 mt-2">
            Analyse détaillée de votre inventaire et performances
          </p>
        </div>
      </div>

      {/* Cartes de statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Produits</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalProducts || 0}</div>
            <p className="text-xs text-muted-foreground">
              Produits en inventaire
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valeur Totale</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.totalValue?.toFixed(2) || '0.00'} MAD
            </div>
            <p className="text-xs text-muted-foreground">
              Valeur de l'inventaire
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock Faible</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {stats?.lowStockProducts || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Produits à réapprovisionner
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rupture Stock</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {stats?.outOfStockProducts || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Produits épuisés
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Statistiques par catégorie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="mr-2 h-5 w-5" />
              Répartition par Catégorie
            </CardTitle>
            <CardDescription>
              Distribution des produits par catégorie
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.categoryStats?.map((category, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: category.color || '#3B82F6' }}
                    ></div>
                    <span className="font-medium">{category.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{category.count} produits</div>
                    <div className="text-sm text-gray-500">
                      {category.value.toFixed(2)} MAD
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5" />
              Top Produits par Valeur
            </CardTitle>
            <CardDescription>
              Produits avec la plus grande valeur en stock
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.topProducts?.map((product, index) => (
                <div key={product.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary">
                        {index + 1}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium">{product.nom}</div>
                      <div className="text-sm text-gray-500">{product.reference}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">
                      {(product.stock_disponible * product.prix_unitaire).toFixed(2)} MAD
                    </div>
                    <div className="text-sm text-gray-500">
                      {product.stock_disponible} × {product.prix_unitaire} MAD
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alertes de stock */}
      {stats?.stockAlerts?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-yellow-600">
              <AlertTriangle className="mr-2 h-5 w-5" />
              Alertes de Stock
            </CardTitle>
            <CardDescription>
              Produits nécessitant un réapprovisionnement
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stats.stockAlerts.map((product) => (
                <div 
                  key={product.id} 
                  className="p-4 border border-yellow-200 bg-yellow-50 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{product.nom}</h4>
                    <span className="text-xs bg-yellow-200 text-yellow-800 px-2 py-1 rounded">
                      {product.stock_disponible === 0 ? 'Épuisé' : 'Stock faible'}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <div>Réf: {product.reference}</div>
                    <div>Stock: {product.stock_disponible} / Min: {product.stock_minimum}</div>
                    <div>Prix: {product.prix_unitaire} MAD</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Métriques supplémentaires */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="mr-2 h-5 w-5" />
              Prix Moyen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.averagePrice?.toFixed(2) || '0.00'} MAD
            </div>
            <p className="text-sm text-gray-500">
              Prix moyen par produit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Boxes className="mr-2 h-5 w-5" />
              Taux de Rotation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.totalProducts > 0 ? 
                ((stats.totalProducts - stats.outOfStockProducts) / stats.totalProducts * 100).toFixed(1) : 0}%
            </div>
            <p className="text-sm text-gray-500">
              Produits disponibles
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <ShoppingCart className="mr-2 h-5 w-5" />
              Catégories Actives
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.categoryStats?.filter(cat => cat.count > 0).length || 0}
            </div>
            <p className="text-sm text-gray-500">
              Sur {categories.length} catégories
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StockStatisticsPage;

