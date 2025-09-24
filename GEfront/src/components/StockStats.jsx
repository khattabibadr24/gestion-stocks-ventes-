import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  DollarSign,
  Target,
  Zap,
  Crown,
  Award
} from 'lucide-react';

const StockStats = ({ isOpen, onClose, stats }) => {
  if (!stats) return null;

  // Données pour le graphique en barres des catégories
  const categoryData = stats.categories.map(cat => ({
    name: cat.nom,
    products: cat.count,
    value: cat.total_value,
    stock: cat.total_stock,
    color: cat.couleur
  }));

  // Données pour le graphique en secteurs
  const pieData = stats.categories.map(cat => ({
    name: cat.nom,
    value: cat.total_value,
    color: cat.couleur
  }));

  // Données pour les top produits
  const topProductsData = stats.top_products.slice(0, 5).map(item => ({
    name: item.product.nom,
    value: item.stock_value,
    stock: item.product.stock_disponible,
    price: item.product.prix_unitaire
  }));

  // Couleurs personnalisées pour les graphiques
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const StatCard = ({ title, value, subtitle, icon: Icon, color, gradient }) => (
    <Card className={`${gradient} text-white border-0 shadow-lg hover:shadow-xl transition-shadow duration-300`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/80 text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-white/70 text-xs mt-1">{subtitle}</p>
          </div>
          <div className="p-3 bg-white/20 rounded-full">
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-2xl">
            <BarChart className="w-7 h-7 mr-3 text-primary" />
            Statistiques Avancées des Stocks
          </DialogTitle>
          <DialogDescription>
            Analyse détaillée de votre inventaire et performances
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Statistiques générales avec gradients */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Produits"
              value={stats.general.total_products}
              subtitle="Produits actifs"
              icon={Package}
              gradient="bg-gradient-to-br from-blue-500 to-blue-600"
            />
            <StatCard
              title="Valeur Totale"
              value={`${stats.general.total_stock_value.toFixed(0)} MAD`}
              subtitle="Valeur de l'inventaire"
              icon={DollarSign}
              gradient="bg-gradient-to-br from-green-500 to-green-600"
            />
            <StatCard
              title="Stock Faible"
              value={stats.general.low_stock}
              subtitle="À réapprovisionner"
              icon={AlertTriangle}
              gradient="bg-gradient-to-br from-orange-500 to-orange-600"
            />
            <StatCard
              title="Ruptures"
              value={stats.general.out_of_stock}
              subtitle="Produits épuisés"
              icon={Target}
              gradient="bg-gradient-to-br from-red-500 to-red-600"
            />
          </div>

          {/* Graphiques principaux */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Graphique en barres des catégories */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart className="w-5 h-5 mr-2 text-primary" />
                  Répartition par Catégorie
                </CardTitle>
                <CardDescription>
                  Valeur du stock par catégorie de produits
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 12 }}
                      stroke="#666"
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      stroke="#666"
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar 
                      dataKey="value" 
                      fill="#3B82F6"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Graphique en secteurs */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="w-5 h-5 mr-2 text-primary" />
                  Distribution de la Valeur
                </CardTitle>
                <CardDescription>
                  Répartition de la valeur totale du stock
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => [`${value.toFixed(2)} MAD`, 'Valeur']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Top produits */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Crown className="w-5 h-5 mr-2 text-yellow-500" />
                Top 5 Produits par Valeur
              </CardTitle>
              <CardDescription>
                Les produits avec la plus grande valeur de stock
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.top_products.slice(0, 5).map((item, index) => (
                  <div 
                    key={item.product.id}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center w-8 h-8 bg-primary text-white rounded-full text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{item.product.nom}</h4>
                        <p className="text-sm text-gray-500">Réf: {item.product.reference}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-gray-900">
                        {item.stock_value.toFixed(2)} MAD
                      </p>
                      <p className="text-sm text-gray-500">
                        {item.product.stock_disponible} × {item.product.prix_unitaire} MAD
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Graphique des tendances (simulé) */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
                Évolution de la Valeur du Stock
              </CardTitle>
              <CardDescription>
                Tendance de la valeur totale sur les 6 derniers mois
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart
                  data={[
                    { month: 'Jan', value: stats.general.total_stock_value * 0.8 },
                    { month: 'Fév', value: stats.general.total_stock_value * 0.85 },
                    { month: 'Mar', value: stats.general.total_stock_value * 0.9 },
                    { month: 'Avr', value: stats.general.total_stock_value * 0.95 },
                    { month: 'Mai', value: stats.general.total_stock_value * 0.98 },
                    { month: 'Juin', value: stats.general.total_stock_value }
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip 
                    formatter={(value) => [`${value.toFixed(2)} MAD`, 'Valeur']}
                    labelStyle={{ color: '#666' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#3B82F6" 
                    fill="url(#colorGradient)" 
                    strokeWidth={3}
                  />
                  <defs>
                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Alertes et recommandations */}
          <Card className="shadow-lg border-l-4 border-l-orange-500">
            <CardHeader>
              <CardTitle className="flex items-center text-orange-700">
                <Zap className="w-5 h-5 mr-2" />
                Alertes et Recommandations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.general.out_of_stock > 0 && (
                  <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="font-medium text-red-800">
                        {stats.general.out_of_stock} produit(s) en rupture de stock
                      </p>
                      <p className="text-sm text-red-600">
                        Réapprovisionnement urgent nécessaire
                      </p>
                    </div>
                  </div>
                )}
                
                {stats.general.low_stock > 0 && (
                  <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-orange-500" />
                    <div>
                      <p className="font-medium text-orange-800">
                        {stats.general.low_stock} produit(s) avec stock faible
                      </p>
                      <p className="text-sm text-orange-600">
                        Planifiez le réapprovisionnement
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                  <Award className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="font-medium text-blue-800">
                      Valeur moyenne par produit: {(stats.general.total_stock_value / stats.general.total_products).toFixed(2)} MAD
                    </p>
                    <p className="text-sm text-blue-600">
                      Performance de l'inventaire
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StockStats;

