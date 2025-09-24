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
  Users, 
  UserCheck, 
  UserX, 
  Shield,
  User,
  Calendar,
  Clock,
  TrendingUp,
  Activity,
  Crown,
  Award,
  Target
} from 'lucide-react';

const UserStats = ({ isOpen, onClose, stats, users }) => {
  if (!stats || !users) return null;

  // Données pour le graphique en barres des rôles
  const roleData = [
    {
      name: 'Administrateurs',
      count: stats.roles.admin,
      color: '#8B5CF6'
    },
    {
      name: 'Commerciaux',
      count: stats.roles.commercial,
      color: '#3B82F6'
    }
  ];

  // Données pour le graphique en secteurs du statut
  const statusData = [
    {
      name: 'Actifs',
      value: stats.active_users,
      color: '#10B981'
    },
    {
      name: 'Inactifs',
      value: stats.inactive_users,
      color: '#EF4444'
    }
  ];

  // Données pour l'évolution des inscriptions (simulé)
  const registrationData = [
    { month: 'Jan', users: Math.max(1, stats.total_users - 5) },
    { month: 'Fév', users: Math.max(1, stats.total_users - 4) },
    { month: 'Mar', users: Math.max(1, stats.total_users - 3) },
    { month: 'Avr', users: Math.max(1, stats.total_users - 2) },
    { month: 'Mai', users: Math.max(1, stats.total_users - 1) },
    { month: 'Juin', users: stats.total_users }
  ];

  // Analyse des utilisateurs récents
  const recentUsers = users
    .filter(user => {
      const createdDate = new Date(user.created_at);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return createdDate >= thirtyDaysAgo;
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  const COLORS = ['#10B981', '#EF4444', '#3B82F6', '#8B5CF6', '#F59E0B'];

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
            <Users className="w-7 h-7 mr-3 text-primary" />
            Statistiques des Utilisateurs
          </DialogTitle>
          <DialogDescription>
            Analyse détaillée des comptes utilisateurs et de l'activité
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Statistiques générales avec gradients */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Utilisateurs"
              value={stats.total_users}
              subtitle="Comptes créés"
              icon={Users}
              gradient="bg-gradient-to-br from-blue-500 to-blue-600"
            />
            <StatCard
              title="Utilisateurs Actifs"
              value={stats.active_users}
              subtitle="Comptes activés"
              icon={UserCheck}
              gradient="bg-gradient-to-br from-green-500 to-green-600"
            />
            <StatCard
              title="Nouveaux ce mois"
              value={stats.recent_users}
              subtitle="Inscriptions récentes"
              icon={TrendingUp}
              gradient="bg-gradient-to-br from-purple-500 to-purple-600"
            />
            <StatCard
              title="Activité récente"
              value={stats.recent_activity}
              subtitle="Connexions récentes"
              icon={Activity}
              gradient="bg-gradient-to-br from-orange-500 to-orange-600"
            />
          </div>

          {/* Graphiques principaux */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Graphique en barres des rôles */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-primary" />
                  Répartition par Rôle
                </CardTitle>
                <CardDescription>
                  Distribution des utilisateurs par type de compte
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={roleData}>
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
                      dataKey="count" 
                      fill="#8B5CF6"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Graphique en secteurs du statut */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="w-5 h-5 mr-2 text-primary" />
                  Statut des Comptes
                </CardTitle>
                <CardDescription>
                  Répartition des comptes actifs et inactifs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => [value, 'Utilisateurs']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Évolution des inscriptions */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
                Évolution des Inscriptions
              </CardTitle>
              <CardDescription>
                Nombre d'utilisateurs inscrits au fil du temps
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={registrationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip 
                    formatter={(value) => [value, 'Utilisateurs']}
                    labelStyle={{ color: '#666' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="users" 
                    stroke="#8B5CF6" 
                    fill="url(#colorGradient)" 
                    strokeWidth={3}
                  />
                  <defs>
                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Utilisateurs récents */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-blue-500" />
                Utilisateurs Récents
              </CardTitle>
              <CardDescription>
                Les 5 derniers utilisateurs inscrits
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentUsers.length > 0 ? (
                  recentUsers.map((user, index) => (
                    <div 
                      key={user.id}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-purple-50 rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center space-x-4">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                          style={{ backgroundColor: user.role_info.color }}
                        >
                          {user.prenom.charAt(0)}{user.nom.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 flex items-center">
                            {user.full_name}
                            {user.role === 'admin' && (
                              <Crown className="w-4 h-4 ml-2 text-yellow-500" />
                            )}
                          </h4>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge 
                          variant="outline"
                          style={{ 
                            borderColor: user.role_info.color,
                            color: user.role_info.color 
                          }}
                        >
                          {user.role_info.label}
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(user.created_at).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>Aucun utilisateur récent</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Insights et recommandations */}
          <Card className="shadow-lg border-l-4 border-l-blue-500">
            <CardHeader>
              <CardTitle className="flex items-center text-blue-700">
                <Award className="w-5 h-5 mr-2" />
                Insights et Recommandations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                  <Users className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="font-medium text-blue-800">
                      Taux d'activation: {((stats.active_users / stats.total_users) * 100).toFixed(1)}%
                    </p>
                    <p className="text-sm text-blue-600">
                      {stats.active_users} utilisateurs actifs sur {stats.total_users} comptes
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="font-medium text-green-800">
                      Croissance récente: +{stats.recent_users} utilisateurs
                    </p>
                    <p className="text-sm text-green-600">
                      Nouvelles inscriptions ce mois
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                  <Shield className="w-5 h-5 text-purple-500" />
                  <div>
                    <p className="font-medium text-purple-800">
                      Ratio Admin/Commercial: 1:{Math.round(stats.roles.commercial / Math.max(stats.roles.admin, 1))}
                    </p>
                    <p className="text-sm text-purple-600">
                      Équilibre des rôles dans l'équipe
                    </p>
                  </div>
                </div>

                {stats.inactive_users > 0 && (
                  <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
                    <UserX className="w-5 h-5 text-orange-500" />
                    <div>
                      <p className="font-medium text-orange-800">
                        {stats.inactive_users} compte(s) inactif(s)
                      </p>
                      <p className="text-sm text-orange-600">
                        Considérez la réactivation ou la suppression
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UserStats;

