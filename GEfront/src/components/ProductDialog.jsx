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
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Package, 
  Save, 
  X, 
  Upload, 
  Plus, 
  Trash2, 
  Check,
  Palette,
  Tag,
  FileImage,
  Loader2,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Composant CategoryManager intégré
const CategoryManager = ({ 
  categories, 
  selectedCategory, 
  onCategoryChange, 
  onCategoriesUpdate 
}) => {
  const { apiCall } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [newCategory, setNewCategory] = useState({ nom: '', description: '', couleur: '#3B82F6', icone: 'Package' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Couleurs prédéfinies
  const predefinedColors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16',
    '#F97316', '#6366F1', '#14B8A6', '#F43F5E'
  ];

  const handleAddCategory = async () => {
    if (!newCategory.nom.trim()) {
      setError('Le nom de la catégorie est requis');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:5000/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          nom: newCategory.nom.trim(),
          description: newCategory.description,
          couleur: newCategory.couleur,
          icone: newCategory.icone
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        onCategoriesUpdate();
        onCategoryChange(data.category.id.toString());
        setNewCategory({ nom: '', description: '', couleur: '#3B82F6', icone: 'Package' });
        setShowAddForm(false);
      } else {
        if (response.status === 403) {
          setError('Vous devez être administrateur pour créer une catégorie');
        } else if (response.status === 400 && data.message?.includes('existe déjà')) {
          setError('Cette catégorie existe déjà');
        } else {
          setError(data.message || 'Erreur lors de l\'ajout de la catégorie');
        }
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`http://localhost:5000/api/categories/${categoryId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();
      if (response.ok && data.success) {
        if (selectedCategory === categoryId.toString()) {
          onCategoryChange('');
        }
        onCategoriesUpdate();
        setShowDeleteConfirm(null);
      } else {
        if (response.status === 403) {
          setError('Vous devez être administrateur pour supprimer une catégorie');
        } else if (response.status === 400 && data.message?.includes('contient')) {
          setError('Impossible de supprimer cette catégorie car elle contient des produits');
        } else {
          setError(data.message || 'Erreur lors de la suppression de la catégorie');
        }
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">Catégorie</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowAddForm(!showAddForm)}
          className="text-xs h-7"
        >
          <Plus className="w-3 h-3 mr-1" />
          Nouvelle
        </Button>
      </div>

      {error && (
        <Alert variant="destructive" className="py-2">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-sm">{error}</AlertDescription>
        </Alert>
      )}

      {/* Formulaire d'ajout de catégorie */}
      {showAddForm && (
        <Card className="border-dashed border-2 border-blue-200 bg-blue-50/30">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <Tag className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">Nouvelle catégorie</span>
            </div>
            
            <div className="space-y-3">
              <Input
                placeholder="Nom de la catégorie"
                value={newCategory.nom}
                onChange={(e) => setNewCategory({...newCategory, nom: e.target.value})}
                className="text-sm h-8"
              />
              
              <Input
                placeholder="Description (optionnelle)"
                value={newCategory.description}
                onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                className="text-sm h-8"
              />
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-600">Couleur</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {predefinedColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`w-6 h-6 rounded-full border-2 transition-all hover:scale-110 ${
                        newCategory.couleur === color 
                          ? 'border-gray-400 shadow-md' 
                          : 'border-gray-200'
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setNewCategory({...newCategory, couleur: color})}
                    >
                      {newCategory.couleur === color && (
                        <Check className="w-3 h-3 text-white mx-auto" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="color"
                    value={newCategory.couleur}
                    onChange={(e) => setNewCategory({...newCategory, couleur: e.target.value})}
                    className="w-6 h-6 rounded border border-gray-200 cursor-pointer"
                  />
                  <span className="text-xs text-gray-500">Couleur personnalisée</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                size="sm"
                onClick={handleAddCategory}
                disabled={loading || !newCategory.nom.trim()}
                className="flex-1 h-8"
              >
                <Check className="w-3 h-3 mr-1" />
                Ajouter
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowAddForm(false);
                  setNewCategory({ nom: '', description: '', couleur: '#3B82F6', icone: 'Package' });
                  setError('');
                }}
                className="h-8"
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sélection de catégorie */}
      <select 
        value={selectedCategory || ''} 
        onChange={(e) => onCategoryChange(e.target.value)}
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        <option value="">Aucune catégorie</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id.toString()}>
            {category.nom}
          </option>
        ))}
      </select>

      {/* Liste des catégories avec possibilité de suppression */}
      {categories.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-600">Catégories existantes</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>
          
          <div className="flex flex-wrap gap-1">
            {categories.map((category) => (
              <div key={category.id} className="relative group">
                <Badge
                  variant="outline"
                  className="pr-6 text-xs cursor-pointer hover:bg-gray-50 transition-colors"
                  style={{ borderColor: category.couleur, color: category.couleur }}
                  onClick={() => onCategoryChange(category.id.toString())}
                  title={category.description || category.nom}
                >
                  <div
                    className="w-2 h-2 rounded-full mr-1"
                    style={{ backgroundColor: category.couleur }}
                  ></div>
                  {category.nom}
                </Badge>
                
                {showDeleteConfirm === category.id ? (
                  <div className="absolute -top-1 -right-1 flex">
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(category.id)}
                      disabled={loading}
                      className="w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                      title="Confirmer la suppression"
                    >
                      <Check className="w-2 h-2" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(null)}
                      className="w-4 h-4 bg-gray-500 text-white rounded-full flex items-center justify-center hover:bg-gray-600 transition-colors ml-1"
                      title="Annuler"
                    >
                      <X className="w-2 h-2" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(category.id)}
                    className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all"
                    title="Supprimer la catégorie"
                  >
                    <Trash2 className="w-2 h-2" />
                  </button>
                )}
              </div>
            ))}
          </div>
          
          <div className="text-xs text-gray-500 mt-2 flex items-center justify-between">
            <span>💡 Cliquez sur une catégorie pour la sélectionner, survolez pour la supprimer</span>
            {loading && (
              <div className="flex items-center gap-1 text-blue-600">
                <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <span>Traitement...</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Composant principal ProductDialog
const ProductDialog = ({ 
  isOpen, 
  onClose, 
  product = null, 
  categories = [], 
  onSuccess,
  onCategoriesUpdate // Nouvelle prop
}) => {
  const { apiCall } = useAuth();
  const [formData, setFormData] = useState({
    nom: '',
    reference: '',
    designation: '',
    stock_disponible: '',
    stock_minimum: '',
    prix_unitaire: '',
    category_id: '',
    image_url: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const isEdit = !!product;

  useEffect(() => {
    if (product) {
      setFormData({
        nom: product.nom || '',
        reference: product.reference || '',
        designation: product.designation || '',
        stock_disponible: product.stock_disponible?.toString() || '',
        stock_minimum: product.stock_minimum?.toString() || '',
        prix_unitaire: product.prix_unitaire?.toString() || '',
        category_id: product.category_id?.toString() || '',
        image_url: product.image_url || ''
      });
      setImagePreview(product.image_url || '');
    } else {
      setFormData({
        nom: '',
        reference: '',
        designation: '',
        stock_disponible: '',
        stock_minimum: '10',
        prix_unitaire: '',
        category_id: '',
        image_url: ''
      });
      setImagePreview('');
    }
    
    setSelectedFile(null);
    setUploadProgress(0);
    setError('');
  }, [product, isOpen]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImageUrlChange = (url) => {
    setFormData(prev => ({ ...prev, image_url: url }));
    setImagePreview(url);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Veuillez sélectionner un fichier image valide');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        setError('La taille de l\'image ne doit pas dépasser 5MB');
        return;
      }

      setSelectedFile(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async () => {
    if (!selectedFile) return null;

    try {
      setUploadProgress(0);
      
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64 = e.target.result;
          setUploadProgress(100);
          resolve(base64);
        };
        reader.readAsDataURL(selectedFile);
      });
    } catch (error) {
      console.error('Erreur lors de l\'upload:', error);
      throw new Error('Erreur lors de l\'upload de l\'image');
    }
  };

  const validateForm = () => {
    if (!formData.nom.trim()) {
      setError('Le nom du produit est requis');
      return false;
    }
    if (!formData.reference.trim()) {
      setError('La référence est requise');
      return false;
    }
    if (!formData.stock_disponible || isNaN(formData.stock_disponible) || parseInt(formData.stock_disponible) < 0) {
      setError('Le stock disponible doit être un nombre positif');
      return false;
    }
    if (!formData.stock_minimum || isNaN(formData.stock_minimum) || parseInt(formData.stock_minimum) < 0) {
      setError('Le stock minimum doit être un nombre positif');
      return false;
    }
    if (!formData.prix_unitaire || isNaN(formData.prix_unitaire) || parseFloat(formData.prix_unitaire) <= 0) {
      setError('Le prix unitaire doit être un nombre positif');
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
      let imageUrl = formData.image_url;
      if (selectedFile) {
        imageUrl = await uploadImage();
      }

      const payload = {
        ...formData,
        image_url: imageUrl,
        stock_disponible: parseInt(formData.stock_disponible),
        stock_minimum: parseInt(formData.stock_minimum),
        prix_unitaire: parseFloat(formData.prix_unitaire),
        category_id: formData.category_id ? parseInt(formData.category_id) : null
      };

      let response;
      if (isEdit) {
        response = await apiCall(`/products/${product.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        response = await apiCall('/products', {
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
            <Package className="w-6 h-6 mr-2 text-primary" />
            {isEdit ? 'Modifier le produit' : 'Nouveau produit'}
          </DialogTitle>
          <DialogDescription>
            {isEdit 
              ? 'Modifiez les informations du produit ci-dessous.'
              : 'Ajoutez un nouveau produit à votre inventaire.'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {error && (
            <Alert variant="destructive" className="animate-in slide-in-from-top-2">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Informations de base */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nom" className="text-sm font-medium">
                Nom du produit *
              </Label>
              <Input
                id="nom"
                value={formData.nom}
                onChange={(e) => handleInputChange('nom', e.target.value)}
                placeholder="Ex: Nom du produit"
                className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reference" className="text-sm font-medium">
                Référence *
              </Label>
              <Input
                id="reference"
                value={formData.reference}
                onChange={(e) => handleInputChange('reference', e.target.value)}
                placeholder="Ex: REF du produit"
                className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="designation" className="text-sm font-medium">
              Description
            </Label>
            <Textarea
              id="designation"
              value={formData.designation}
              onChange={(e) => handleInputChange('designation', e.target.value)}
              placeholder="Description détaillée du produit..."
              className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
              rows={3}
            />
          </div>

          {/* Stock et prix */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stock_disponible" className="text-sm font-medium">
                Stock disponible *
              </Label>
              <Input
                id="stock_disponible"
                type="number"
                min="0"
                value={formData.stock_disponible}
                onChange={(e) => handleInputChange('stock_disponible', e.target.value)}
                placeholder="0"
                className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="stock_minimum" className="text-sm font-medium">
                Stock minimum *
              </Label>
              <Input
                id="stock_minimum"
                type="number"
                min="0"
                value={formData.stock_minimum}
                onChange={(e) => handleInputChange('stock_minimum', e.target.value)}
                placeholder="10"
                className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prix_unitaire" className="text-sm font-medium">
                Prix unitaire (MAD) *
              </Label>
              <Input
                id="prix_unitaire"
                type="number"
                step="0.01"
                min="0"
                value={formData.prix_unitaire}
                onChange={(e) => handleInputChange('prix_unitaire', e.target.value)}
                placeholder="0.00"
                className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>
          </div>

          {/* Gestionnaire de catégories intégré */}
          <CategoryManager
            categories={categories}
            selectedCategory={formData.category_id}
            onCategoryChange={(categoryId) => handleInputChange('category_id', categoryId)}
            onCategoriesUpdate={onCategoriesUpdate}
          />

          {/* Image */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">Image du produit</Label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Input
                  value={formData.image_url}
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                  placeholder="URL de l'image..."
                  className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="image-upload"
                />
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  className="w-full"
                  onClick={() => document.getElementById('image-upload').click()}
                  disabled={loading}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {selectedFile ? 'Changer l\'image' : 'Télécharger une image'}
                </Button>
                {selectedFile && (
                  <p className="text-xs text-green-600 mt-1">
                    ✓ {selectedFile.name} sélectionné
                  </p>
                )}
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                )}
              </div>

              {/* Aperçu de l'image */}
              <div className="flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-4 min-h-[120px]">
                {imagePreview ? (
                  <img 
                    src={imagePreview} 
                    alt="Aperçu" 
                    className="max-w-full max-h-24 object-contain rounded"
                    onError={() => setImagePreview('')}
                  />
                ) : (
                  <div className="text-center text-gray-400">
                    <FileImage className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-sm">Aperçu de l'image</p>
                  </div>
                )}
              </div>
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
              type="button" 
              onClick={handleSubmit}
              disabled={loading}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {loading ? 'Sauvegarde...' : (isEdit ? 'Modifier' : 'Ajouter')}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDialog;