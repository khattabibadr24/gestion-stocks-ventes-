import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { 
  Users, 
  Save, 
  X, 
  Mail,
  Lock,
  User,
  Phone,
  MapPin,
  Shield,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff
} from 'lucide-react';

const UserDialog = ({ 
  isOpen, 
  onClose, 
  user = null, 
  onSuccess 
}) => {
  const { apiCall } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nom: '',
    prenom: '',
    role: 'commercial',
    telephone: '',
    adresse: '',
    actif: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const isEdit = !!user;

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email || '',
        password: '', // Ne pas pré-remplir le mot de passe
        nom: user.nom || '',
        prenom: user.prenom || '',
        role: user.role || 'commercial',
        telephone: user.telephone || '',
        adresse: user.adresse || '',
        actif: user.actif !== undefined ? user.actif : true
      });
    } else {
      setFormData({
        email: '',
        password: '',
        nom: '',
        prenom: '',
        role: 'commercial',
        telephone: '',
        adresse: '',
        actif: true
      });
    }
    setError('');
    setShowPassword(false);
  }, [user, isOpen]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.email.trim()) {
      setError('L\'email est requis');
      return false;
    }
    if (!formData.nom.trim()) {
      setError('Le nom est requis');
      return false;
    }
    if (!formData.prenom.trim()) {
      setError('Le prénom est requis');
      return false;
    }
    if (!isEdit && !formData.password.trim()) {
      setError('Le mot de passe est requis pour un nouvel utilisateur');
      return false;
    }
    if (formData.password && formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = { ...formData };
      
      // Ne pas envoyer le mot de passe vide en mode édition
      if (isEdit && !payload.password) {
        delete payload.password;
      }

      let response;
      if (isEdit) {
        response = await apiCall(`/users/${user.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        response = await apiCall('/users', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }

      const data = await response.json();

      if (data.success) {
        onSuccess();
        onClose();
      } else {
        setError(data.message || 'Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <Users className="w-6 h-6 mr-2 text-primary" />
            {isEdit ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
          </DialogTitle>
          <DialogDescription>
            {isEdit 
              ? 'Modifiez les informations de l\'utilisateur ci-dessous.'
              : 'Ajoutez un nouvel utilisateur au système.'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive" className="animate-in slide-in-from-top-2">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Informations personnelles */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 border-b pb-2">
              Informations personnelles
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prenom" className="text-sm font-medium">
                  Prénom *
                </Label>
                <Input
                  id="prenom"
                  value={formData.prenom}
                  onChange={(e) => handleInputChange('prenom', e.target.value)}
                  placeholder="Ex: Ahmed"
                  className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nom" className="text-sm font-medium">
                  Nom *
                </Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) => handleInputChange('nom', e.target.value)}
                  placeholder="Ex: Benali"
                  className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium flex items-center">
                <Mail className="w-4 h-4 mr-1" />
                Email *
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Ex: ahmed.benali@entreprise.com"
                className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium flex items-center">
                <Lock className="w-4 h-4 mr-1" />
                Mot de passe {!isEdit && '*'}
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  placeholder={isEdit ? "Laisser vide pour ne pas modifier" : "Minimum 6 caractères"}
                  className="pr-10 transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                  required={!isEdit}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Informations de contact */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 border-b pb-2">
              Informations de contact
            </h3>
            
            <div className="space-y-2">
              <Label htmlFor="telephone" className="text-sm font-medium flex items-center">
                <Phone className="w-4 h-4 mr-1" />
                Téléphone
              </Label>
              <Input
                id="telephone"
                value={formData.telephone}
                onChange={(e) => handleInputChange('telephone', e.target.value)}
                placeholder="Ex: +212 6 12 34 56 78"
                className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="adresse" className="text-sm font-medium flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                Adresse
              </Label>
              <Textarea
                id="adresse"
                value={formData.adresse}
                onChange={(e) => handleInputChange('adresse', e.target.value)}
                placeholder="Adresse complète..."
                className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                rows={3}
              />
            </div>
          </div>

          {/* Paramètres du compte */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 border-b pb-2">
              Paramètres du compte
            </h3>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center">
                <Shield className="w-4 h-4 mr-1" />
                Rôle *
              </Label>
              <Select 
                value={formData.role} 
                onValueChange={(value) => handleInputChange('role', value)}
              >
                <SelectTrigger className="transition-all duration-300 focus:ring-2 focus:ring-primary/20">
                  <SelectValue placeholder="Sélectionner un rôle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="commercial">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-blue-600" />
                      <div>
                        <div className="font-medium">Commercial</div>
                        <div className="text-xs text-gray-500">Accès aux ventes et commandes</div>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="admin">
                    <div className="flex items-center space-x-2">
                      <Shield className="w-4 h-4 text-purple-600" />
                      <div>
                        <div className="font-medium">Administrateur</div>
                        <div className="text-xs text-gray-500">Accès complet au système</div>
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="space-y-1">
                <Label className="text-sm font-medium">Compte actif</Label>
                <p className="text-xs text-gray-500">
                  L'utilisateur peut se connecter et utiliser le système
                </p>
              </div>
              <Switch
                checked={formData.actif}
                onCheckedChange={(checked) => handleInputChange('actif', checked)}
              />
            </div>
          </div>

          <DialogFooter className="flex space-x-2 pt-6">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              disabled={loading}
            >
              <X className="w-4 h-4 mr-2" />
              Annuler
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {loading ? 'Sauvegarde...' : (isEdit ? 'Modifier' : 'Créer')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UserDialog;

