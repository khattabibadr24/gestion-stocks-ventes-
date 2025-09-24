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
import UserDialog from './UserDialog';
import UserStats from './UserStats';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  UserCheck,
  UserX,
  Shield,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  MoreVertical,
  Loader2,
  Sparkles,
  RefreshCw,
  Crown,
  Star
} from 'lucide-react';

const UserManagement = () => {
  const { apiCall, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showStatsDialog, setShowStatsDialog] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Charger les utilisateurs
      const usersResponse = await apiCall('/users');
      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        setUsers(usersData.users || []);
      }

      // Charger les statistiques
      const statsResponse = await apiCall('/users/stats');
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

  const handleUserSuccess = () => {
    setSuccess('Utilisateur sauvegardé avec succès !');
    loadData();
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${user.full_name}" ?`)) {
      return;
    }

    try {
      const response = await apiCall(`/users/${user.id}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        setSuccess('Utilisateur supprimé avec succès !');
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

  const handleToggleStatus = async (user) => {
    try {
      const response = await apiCall(`/users/${user.id}/toggle-status`, {
        method: 'POST'
      });

      const data = await response.json();
      if (data.success) {
        setSuccess(data.message);
        loadData();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Erreur lors du changement de statut');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur de connexion au serveur');
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === 'all' || user.role === selectedRole;
    const matchesStatus = selectedStatus === 'all' || 
                         (selectedStatus === 'active' && user.actif) ||
                         (selectedStatus === 'inactive' && !user.actif);
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <Shield className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  const UserCard = ({ user }) => (
    <Card className="group hover:shadow-lg transition-all duration-300 hover:scale-[1.02] border-l-4" 
          style={{ borderLeftColor: user.role_info.color }}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div 
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
              style={{ backgroundColor: user.role_info.color }}
            >
              {user.prenom.charAt(0)}{user.nom.charAt(0)}
            </div>
            <div className="flex-1">
              <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-primary transition-colors">
                {user.full_name}
                {user.role === 'admin' && (
                  <Crown className="w-4 h-4 ml-2 text-yellow-500 inline" />
                )}
              </CardTitle>
              <CardDescription className="text-sm text-gray-500 mt-1">
                {user.email}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge 
              variant="outline" 
              className="text-xs"
              style={{ 
                borderColor: user.role_info.color,
                color: user.role_info.color 
              }}
            >
              {getRoleIcon(user.role)}
              <span className="ml-1">{user.role_info.label}</span>
            </Badge>
            <Badge 
              variant="outline" 
              className="text-xs"
              style={{ 
                borderColor: user.status_info.color,
                color: user.status_info.color 
              }}
            >
              {user.status_info.label}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Informations de contact */}
          <div className="space-y-2 text-sm">
            {user.telephone && (
              <div className="flex items-center space-x-2 text-gray-600">
                <Phone className="w-4 h-4" />
                <span>{user.telephone}</span>
              </div>
            )}
            {user.adresse && (
              <div className="flex items-center space-x-2 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span className="truncate">{user.adresse}</span>
              </div>
            )}
          </div>

          {/* Informations temporelles */}
          <div className="grid grid-cols-1 gap-2 text-xs text-gray-500">
            <div className="flex items-center space-x-2">
              <Calendar className="w-3 h-3" />
              <span>Créé le {new Date(user.created_at).toLocaleDateString('fr-FR')}</span>
            </div>
            {user.last_login && (
              <div className="flex items-center space-x-2">
                <Clock className="w-3 h-3" />
                <span>Dernière connexion: {new Date(user.last_login).toLocaleDateString('fr-FR')}</span>
              </div>
            )}
          </div>

          {/* Indicateur d'activité */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2">
              <div 
                className={`w-2 h-2 rounded-full ${user.actif ? 'bg-green-500' : 'bg-red-500'}`}
              ></div>
              <span className="text-xs text-gray-500">
                {user.actif ? 'Compte actif' : 'Compte désactivé'}
              </span>
            </div>
            
            {user.role === 'admin' && (
              <Star className="w-4 h-4 text-yellow-500" />
            )}
          </div>

          {/* Actions */}
          <div className="flex space-x-2 pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 hover:scale-105 transition-transform"
              onClick={() => {
                setSelectedUser(user);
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
              onClick={() => handleToggleStatus(user)}
              style={{ 
                borderColor: user.actif ? '#EF4444' : '#10B981',
                color: user.actif ? '#EF4444' : '#10B981'
              }}
            >
              {user.actif ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="hover:scale-105 transition-transform"
              onClick={() => handleDeleteUser(user)}
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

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
            <span className="text-green-600">+{trend}</span>
            <span className="text-gray-500 ml-1">ce mois</span>
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-gray-600">Chargement des utilisateurs...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-gray-50 to-purple-50 min-h-screen">
      {/* Header avec animations */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Users className="w-8 h-8 mr-3 text-primary" />
            Gestion des Utilisateurs
            <Sparkles className="w-6 h-6 ml-2 text-purple-500 animate-pulse" />
          </h1>
          <p className="text-gray-600 mt-1">
            Gérez les comptes utilisateurs et leurs permissions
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
            onClick={() => setShowStatsDialog(true)}
            className="hover:scale-105 transition-transform"
          >
            <Users className="w-4 h-4 mr-2" />
            Statistiques
          </Button>
          <Button 
            onClick={() => setShowAddDialog(true)}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 hover:scale-105 transition-all"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvel Utilisateur
          </Button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <Alert variant="destructive" className="animate-in slide-in-from-top-2">
          <UserX className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50 text-green-800 animate-in slide-in-from-top-2">
          <UserCheck className="h-4 w-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* Statistiques rapides */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Utilisateurs"
            value={stats.total_users}
            subtitle="Comptes créés"
            icon={Users}
            color="blue"
            trend={stats.recent_users}
          />
          <StatsCard
            title="Utilisateurs Actifs"
            value={stats.active_users}
            subtitle="Comptes activés"
            icon={UserCheck}
            color="green"
            trend={stats.recent_activity}
          />
          <StatsCard
            title="Administrateurs"
            value={stats.roles.admin}
            subtitle="Comptes admin"
            icon={Shield}
            color="purple"
          />
          <StatsCard
            title="Commerciaux"
            value={stats.roles.commercial}
            subtitle="Comptes commerciaux"
            icon={User}
            color="orange"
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
                  placeholder="Rechercher par nom ou email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Tous les rôles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les rôles</SelectItem>
                  <SelectItem value="admin">
                    <div className="flex items-center space-x-2">
                      <Shield className="w-4 h-4 text-purple-600" />
                      <span>Administrateur</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="commercial">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-blue-600" />
                      <span>Commercial</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full md:w-48">
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="active">
                    <div className="flex items-center space-x-2">
                      <UserCheck className="w-4 h-4 text-green-600" />
                      <span>Actifs</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="inactive">
                    <div className="flex items-center space-x-2">
                      <UserX className="w-4 h-4 text-red-600" />
                      <span>Inactifs</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste des utilisateurs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((user) => (
          <div key={user.id} className="animate-in fade-in-50 duration-500">
            <UserCard user={user} />
          </div>
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun utilisateur trouvé
            </h3>
            <p className="text-gray-500 mb-4">
              Aucun utilisateur ne correspond à vos critères de recherche.
            </p>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter un utilisateur
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Dialogs */}
      <UserDialog
        isOpen={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onSuccess={handleUserSuccess}
      />

      <UserDialog
        isOpen={showEditDialog}
        onClose={() => {
          setShowEditDialog(false);
          setSelectedUser(null);
        }}
        user={selectedUser}
        onSuccess={handleUserSuccess}
      />

      <UserStats
        isOpen={showStatsDialog}
        onClose={() => setShowStatsDialog(false)}
        stats={stats}
        users={users}
      />
    </div>
  );
};

export default UserManagement;

