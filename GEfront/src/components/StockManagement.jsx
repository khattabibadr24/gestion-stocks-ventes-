import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import ProductDialog from './ProductDialog';
import StockStats from './StockStats';
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Download,
  Upload,
  Eye,
  Loader2,
  Sparkles,
  RefreshCw,
  Grid3X3,
  List
} from 'lucide-react';

const StockManagement = ({ setActiveTab }) => {
  const { apiCall } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showStatsDialog, setShowStatsDialog] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // 'table' ou 'cards'
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Charger les produits
      const productsResponse = await apiCall('/products');
      if (productsResponse.ok) {
        const productsData = await productsResponse.json();
        setProducts(productsData.products || []);
      }

      // Charger les catégories
      const categoriesResponse = await apiCall('/categories');
      if (categoriesResponse.ok) {
        const categoriesData = await categoriesResponse.json();
        setCategories(categoriesData.categories || []);
      }

      // Charger les statistiques
      const statsResponse = await apiCall('/products/stats');
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData.stats);
      }

    } catch (error) {
      console.error('Erreur lors du chargement:', error);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleProductSuccess = () => {
    setSuccess('Produit sauvegardé avec succès !');
    loadData();
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${product.nom}" ?`)) {
      return;
    }

    try {
      const response = await apiCall(`/products/${product.id}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        setSuccess('Produit supprimé avec succès !');
        loadData();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur de connexion au serveur');
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.reference.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || 
                           (product.category_id && product.category_id.toString() === selectedCategory);
    return matchesSearch && matchesCategory;
  });

  const getStockStatusIcon = (status) => {
    switch (status.status) {
      case 'rupture':
        return <AlertTriangle className="w-4 h-4" style={{ color: status.color }} />;
      case 'faible':
        return <AlertCircle className="w-4 h-4" style={{ color: status.color }} />;
      default:
        return <CheckCircle className="w-4 h-4" style={{ color: status.color }} />;
    }
  };

  const StatsCard = ({ title, value, subtitle, icon: Icon, color, trend }) => (
    <Card className="hover:shadow-md transition-shadow duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          </div>
          <div className={`p-3 rounded-full bg-${color}-100`}>
            <Icon className={`w-6 h-6 text-${color}-600`} />
          </div>
        </div>
        {trend && (
          <div className="flex items-center mt-4 text-sm">
            {trend > 0 ? (
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
            )}
            <span className={trend > 0 ? 'text-green-600' : 'text-red-600'}>
              {Math.abs(trend)}%
            </span>
            <span className="text-gray-500 ml-1">vs mois dernier</span>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const ProductsTable = () => (
    <Card className="shadow-sm">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Image</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Nom</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Référence</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Catégorie</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Stock Dispo</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Prix</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Valeur</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Statut</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.nom}
                        className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div 
                      className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center"
                      style={{ display: product.image_url ? 'none' : 'flex' }}
                    >
                      <Package className="w-6 h-6 text-gray-600" />
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-medium text-gray-900">{product.nom}</div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-mono text-sm text-gray-600">{product.reference}</div>
                  </td>
                  <td className="py-4 px-6">
                    {product.category ? (
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: product.category.couleur }}
                        ></div>
                        <span className="text-sm text-gray-700">{product.category.nom}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">Aucune catégorie</span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-gray-900">{product.stock_disponible}</span>
                      <span className="text-sm text-gray-500">/ {product.stock_minimum} min</span>
                    </div>
                    <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className="h-2 rounded-full transition-all duration-500"
                        style={{ 
                          width: `${Math.min((product.stock_disponible / (product.stock_minimum * 2)) * 100, 100)}%`,
                          backgroundColor: product.stock_status?.color || '#10b981'
                        }}
                      ></div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-semibold text-gray-900">{product.prix_unitaire} MAD</div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-semibold text-gray-900">
                      {(product.stock_disponible * product.prix_unitaire).toLocaleString()} MAD
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      {product.stock_status && getStockStatusIcon(product.stock_status)}
                      <Badge 
                        variant="outline" 
                        className="text-xs"
                        style={{ 
                          borderColor: product.stock_status?.color || '#10b981',
                          color: product.stock_status?.color || '#10b981'
                        }}
                      >
                        {product.stock_status?.label || 'Normal'}
                      </Badge>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="hover:scale-105 transition-transform"
                        onClick={() => {
                          setSelectedProduct(product);
                          setShowEditDialog(true);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="hover:scale-105 transition-transform text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteProduct(product)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun produit trouvé</h3>
            <p className="text-gray-600 mb-4">Aucun produit ne correspond à vos critères de recherche.</p>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter un produit
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const ProductCard = ({ product }) => (
    <Card className="group hover:shadow-lg transition-all duration-300 hover:scale-[1.02] border-l-4" 
          style={{ borderLeftColor: product.category?.couleur || '#2563EB' }}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3 flex-1">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.nom}
                className="w-16 h-16 rounded-lg object-cover border border-gray-200"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div 
              className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center"
              style={{ display: product.image_url ? 'none' : 'flex' }}
            >
              <Package className="w-8 h-8 text-gray-600" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-primary transition-colors">
                {product.nom}
              </CardTitle>
              <CardDescription className="text-sm text-gray-500 mt-1">
                Réf: {product.reference}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {product.stock_status && getStockStatusIcon(product.stock_status)}
            <Badge 
              variant="outline" 
              className="text-xs"
              style={{ 
                borderColor: product.stock_status?.color || '#10b981',
                color: product.stock_status?.color || '#10b981'
              }}
            >
              {product.stock_status?.label || 'Normal'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Stock:</span>
              <span className="ml-2 font-medium">{product.stock_disponible}</span>
            </div>
            <div>
              <span className="text-gray-500">Prix:</span>
              <span className="ml-2 font-medium">{product.prix_unitaire} MAD</span>
            </div>
            <div>
              <span className="text-gray-500">Minimum:</span>
              <span className="ml-2 font-medium">{product.stock_minimum}</span>
            </div>
            <div>
              <span className="text-gray-500">Valeur:</span>
              <span className="ml-2 font-medium">
                {(product.stock_disponible * product.prix_unitaire).toFixed(2)} MAD
              </span>
            </div>
          </div>

          {product.category && (
            <div className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: product.category.couleur }}
              ></div>
              <span className="text-sm text-gray-600">{product.category.nom}</span>
            </div>
          )}

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Stock actuel</span>
              <span>{Math.round((product.stock_disponible / (product.stock_minimum * 2)) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="h-2 rounded-full transition-all duration-500"
                style={{ 
                  width: `${Math.min((product.stock_disponible / (product.stock_minimum * 2)) * 100, 100)}%`,
                  backgroundColor: product.stock_status?.color || '#10b981'
                }}
              ></div>
            </div>
          </div>

          <div className="flex space-x-2 pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 hover:scale-105 transition-transform"
              onClick={() => {
                setSelectedProduct(product);
                setShowEditDialog(true);
              }}
            >
              <Edit className="w-4 h-4 mr-1" />
              Modifier
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="hover:scale-105 transition-transform"
              onClick={() => handleDeleteProduct(product)}
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-gray-600">Chargement des données...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen">
      {/* Header avec animations */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Package className="w-8 h-8 mr-3 text-primary" />
            Gestion des Stocks
            <Sparkles className="w-6 h-6 ml-2 text-yellow-500 animate-pulse" />
          </h1>
          <p className="text-gray-600 mt-1">
            Gérez vos produits et surveillez vos stocks en temps réel
          </p>
        </div>
        <div className="flex space-x-3">
          <Button 
            variant="outline"
            onClick={loadData}
            className="hover:scale-105 transition-transform"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualiser
          </Button>
          <Button 
            variant="outline"
            onClick={() => setActiveTab('stock-statistics')}
            className="hover:scale-105 transition-transform"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            Statistiques
          </Button>
          <Button 
            onClick={() => setShowAddDialog(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:scale-105 transition-all"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouveau Produit
          </Button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <Alert variant="destructive" className="animate-in slide-in-from-top-2">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50 text-green-800 animate-in slide-in-from-top-2">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* Statistiques rapides */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Produits"
            value={stats.general.total_products}
            subtitle="Produits actifs"
            icon={Package}
            color="blue"
            trend={5.2}
          />
          <StatsCard
            title="Valeur Stock"
            value={`${stats.general.total_stock_value.toFixed(0)} MAD`}
            subtitle="Valeur totale"
            icon={TrendingUp}
            color="green"
            trend={12.5}
          />
          <StatsCard
            title="Stock Faible"
            value={stats.general.low_stock}
            subtitle="Produits à réapprovisionner"
            icon={AlertCircle}
            color="orange"
            trend={-2.1}
          />
          <StatsCard
            title="Ruptures"
            value={stats.general.out_of_stock}
            subtitle="Produits en rupture"
            icon={AlertTriangle}
            color="red"
            trend={-8.3}
          />
        </div>
      )}

      {/* Filtres et recherche */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Rechercher par nom ou référence..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
            <div className="min-w-[200px]">
              <select 
                value={selectedCategory} 
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="all">Toutes les catégories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id.toString()}>
                    {category.nom}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex space-x-2">
              <Button
                variant={viewMode === 'table' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('table')}
                className="hover:scale-105 transition-transform"
              >
                <List className="w-4 h-4 mr-1" />
                Tableau
              </Button>
              <Button
                variant={viewMode === 'cards' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('cards')}
                className="hover:scale-105 transition-transform"
              >
                <Grid3X3 className="w-4 h-4 mr-1" />
                Cartes
              </Button>
            </div>
            <Button variant="outline" className="hover:scale-105 transition-transform">
              <Filter className="w-4 h-4 mr-2" />
              Filtres
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Affichage des produits */}
      {viewMode === 'table' ? (
        <ProductsTable />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} className="animate-in fade-in-50 duration-500">
              <ProductCard product={product} />
            </div>
          ))}
          {filteredProducts.length === 0 && (
            <div className="col-span-full">
              <Card className="text-center py-12">
                <CardContent>
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Aucun produit trouvé
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Aucun produit ne correspond à vos critères de recherche.
                  </p>
                  <Button onClick={() => setShowAddDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Ajouter un produit
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Dialogs */}
      <ProductDialog
        isOpen={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        categories={categories}
        onSuccess={handleProductSuccess}
        onCategoriesUpdate={loadData} // ← Ajoutez cette ligne
      />

      <ProductDialog
        isOpen={showEditDialog}
        onClose={() => {
          setShowEditDialog(false);
          setSelectedProduct(null);
        }}
        product={selectedProduct}
        categories={categories}
        onSuccess={handleProductSuccess}
        onCategoriesUpdate={loadData} // ← Ajoutez cette ligne
      />

      <StockStats
        isOpen={showStatsDialog}
        onClose={() => setShowStatsDialog(false)}
        stats={stats}
      />
    </div>
  );
};

export default StockManagement;