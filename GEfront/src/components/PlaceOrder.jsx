import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Minus, Package, Search, CheckCircle, AlertCircle, Trash2, ArrowRight, Edit2 } from 'lucide-react';

const PlaceOrder = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [step, setStep] = useState(1); // 1: Sélection, 2: Révision, 3: Confirmation
  const [editingPrice, setEditingPrice] = useState(null); // ID du produit dont on édite le prix

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/products/available', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data.products);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des produits:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(product =>
    product.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.reference.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    if (existingItem) {
      updateQuantity(product.id, existingItem.quantite + 1);
    } else {
      setCart([...cart, { 
        product, 
        quantite: 1,
        prix_unitaire: product.prix_unitaire, // Prix personnalisé (par défaut = prix catalogue)
        prix_catalogue: product.prix_unitaire  // Prix catalogue de référence
      }]);
    }
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const product = products.find(p => p.id === productId);
    if (newQuantity > product.stock_disponible) {
      return; // Ne pas dépasser le stock disponible
    }

    setCart(cart.map(item =>
      item.product.id === productId
        ? { ...item, quantite: newQuantity }
        : item
    ));
  };

  // 🎯 NOUVEAU : Mettre à jour le prix personnalisé
  const updatePrice = (productId, newPrice) => {
    const price = parseFloat(newPrice) || 0;
    if (price < 0) return;

    setCart(cart.map(item =>
      item.product.id === productId
        ? { ...item, prix_unitaire: price }
        : item
    ));
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product.id !== productId));
    setEditingPrice(null);
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.prix_unitaire * item.quantite), 0);
  };

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantite, 0);
  };

  const isInCart = (productId) => {
    return cart.some(item => item.product.id === productId);
  };

  const getCartQuantity = (productId) => {
    const item = cart.find(item => item.product.id === productId);
    return item ? item.quantite : 0;
  };

  const submitOrder = async () => {
    if (cart.length === 0) {
      setOrderError('Votre panier est vide');
      return;
    }

    // Vérifier que tous les prix sont valides
    const invalidPrices = cart.filter(item => item.prix_unitaire <= 0);
    if (invalidPrices.length > 0) {
      setOrderError('Tous les prix doivent être supérieurs à 0');
      return;
    }

    try {
      setSubmitting(true);
      setOrderError('');
      
      const token = localStorage.getItem('token');
      const orderData = {
        items: cart.map(item => ({
          product_id: item.product.id,
          quantite: item.quantite,
          prix_unitaire: item.prix_unitaire // 🎯 Envoyer le prix personnalisé
        }))
      };

      const response = await fetch('http://localhost:5000/api/orders/place', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      });

      const data = await response.json();

      if (response.ok) {
        setOrderSuccess(true);
        setCart([]);
        setStep(3);
        // Recharger les produits pour mettre à jour les stocks
        fetchProducts();
      } else {
        setOrderError(data.message || 'Erreur lors de la création de la commande');
      }
    } catch (error) {
      setOrderError('Erreur de connexion au serveur');
      console.error('Erreur lors de la soumission de la commande:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const resetOrder = () => {
    setStep(1);
    setOrderSuccess(false);
    setOrderError('');
    setCart([]);
    setEditingPrice(null);
  };

  if (orderSuccess && step === 3) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Commande passée avec succès !</h2>
          <p className="text-gray-600 mb-6">
            Votre commande a été enregistrée et sera traitée dans les plus brefs délais.
          </p>
          <div className="space-x-4">
            <button
              onClick={resetOrder}
              className="inline-flex items-center px-6 py-3 border border-gray-300 rounded-md shadow-sm text-base font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Nouvelle commande
            </button>
            <button
              onClick={() => window.location.href = '#/mes-commandes'}
              className="inline-flex items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Voir mes commandes
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <ShoppingCart className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Passer une Commande</h1>
            <p className="text-gray-600">Sélectionnez vos produits et ajustez les prix si nécessaire</p>
          </div>
        </div>

        {/* Indicateur d'étapes */}
        <div className="flex items-center space-x-4">
          <div className={`flex items-center ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              1
            </div>
            <span className="ml-2 text-sm font-medium">Sélection</span>
          </div>
          <ArrowRight className="h-4 w-4 text-gray-400" />
          <div className={`flex items-center ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              2
            </div>
            <span className="ml-2 text-sm font-medium">Révision</span>
          </div>
        </div>
      </div>

      {/* Erreur */}
      {orderError && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <p className="text-sm text-red-800">{orderError}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne principale - Produits */}
        <div className="lg:col-span-2 space-y-6">
          {step === 1 && (
            <>
              {/* Barre de recherche */}
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    placeholder="Rechercher un produit..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Grille des produits */}
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[...Array(6)].map((_, index) => (
                    <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 animate-pulse">
                      <div className="w-full h-32 bg-gray-200 rounded-lg mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded mb-4"></div>
                      <div className="h-8 bg-gray-200 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredProducts.map((product) => (
                    <div
                      key={product.id}
                      className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200 overflow-hidden"
                    >
                      {/* Image du produit */}
                      <div className="w-full h-32 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.nom}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Package className="h-12 w-12 text-gray-400" />
                        )}
                      </div>

                      {/* Contenu */}
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-sm font-semibold text-gray-900 truncate">
                            {product.nom}
                          </h3>
                          <span className="text-sm font-bold text-blue-600">
                            {product.prix_unitaire} MAD
                          </span>
                        </div>

                        <p className="text-xs text-gray-600 mb-1">
                          Réf: {product.reference}
                        </p>

                        <p className="text-xs text-gray-500 mb-3">
                          Stock: {product.stock_disponible}
                        </p>

                        {/* Contrôles de quantité */}
                        {isInCart(product.id) ? (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => updateQuantity(product.id, getCartQuantity(product.id) - 1)}
                                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
                              >
                                <Minus className="h-4 w-4 text-gray-600" />
                              </button>
                              <span className="w-8 text-center text-sm font-medium">
                                {getCartQuantity(product.id)}
                              </span>
                              <button
                                onClick={() => updateQuantity(product.id, getCartQuantity(product.id) + 1)}
                                disabled={getCartQuantity(product.id) >= product.stock_disponible}
                                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <Plus className="h-4 w-4 text-gray-600" />
                              </button>
                            </div>
                            <button
                              onClick={() => removeFromCart(product.id)}
                              className="text-red-600 hover:text-red-800 p-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(product)}
                            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            Ajouter au panier
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!loading && filteredProducts.length === 0 && (
                <div className="text-center py-12">
                  <Package className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun produit trouvé</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Essayez de modifier votre recherche.
                  </p>
                </div>
              )}
            </>
          )}

          {step === 2 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Révision de votre commande</h2>
              
              {/* 🎯 Info : Prix modifiables */}
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
                <p className="text-sm text-blue-800">
                  💡 <strong>Astuce :</strong> Vous pouvez ajuster les prix de vente pour cette commande en cliquant sur l'icône 
                  <Edit2 className="h-3 w-3 inline mx-1" />
                </p>
              </div>

              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-b-0">
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Package className="h-6 w-6 text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-sm font-medium text-gray-900">{item.product.nom}</h3>
                        <p className="text-xs text-gray-500">Réf: {item.product.reference}</p>
                        
                        {/* 🎯 Prix modifiable */}
                        <div className="flex items-center gap-2 mt-1">
                          {editingPrice === item.product.id ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={item.prix_unitaire}
                                onChange={(e) => updatePrice(item.product.id, e.target.value)}
                                onBlur={() => setEditingPrice(null)}
                                autoFocus
                                className="w-20 px-2 py-1 text-xs border border-blue-500 rounded focus:ring-2 focus:ring-blue-500"
                              />
                              <span className="text-xs text-gray-500">MAD × {item.quantite}</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-700 font-medium">
                                {item.prix_unitaire.toFixed(2)} MAD × {item.quantite}
                              </span>
                              <button
                                onClick={() => setEditingPrice(item.product.id)}
                                className="text-blue-600 hover:text-blue-800"
                                title="Modifier le prix"
                              >
                                <Edit2 className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                        
                        {/* Afficher le prix catalogue si différent */}
                        {item.prix_unitaire !== item.prix_catalogue && (
                          <p className="text-xs text-orange-600 mt-1">
                            Prix catalogue: {item.prix_catalogue.toFixed(2)} MAD
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-sm font-medium text-gray-900">
                        {(item.prix_unitaire * item.quantite).toFixed(2)} MAD
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-medium text-gray-900">Total</span>
                  <span className="text-lg font-bold text-blue-600">{getCartTotal().toFixed(2)} MAD</span>
                </div>
              </div>

              <div className="mt-6 flex space-x-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-md text-sm font-medium hover:bg-gray-200"
                >
                  Retour
                </button>
                <button
                  onClick={submitOrder}
                  disabled={submitting}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Validation...' : 'Valider la commande'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar - Panier */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">Panier</h2>
              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {getCartItemCount()} article(s)
              </span>
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingCart className="mx-auto h-8 w-8 text-gray-400" />
                <p className="mt-2 text-sm text-gray-500">Votre panier est vide</p>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.product.id} className="flex items-center justify-between text-sm">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 truncate">{item.product.nom}</p>
                        <p className="text-gray-500">
                          {item.quantite} × {item.prix_unitaire.toFixed(2)} MAD
                        </p>
                        {item.prix_unitaire !== item.prix_catalogue && (
                          <p className="text-xs text-orange-600">
                            Prix ajusté (catalogue: {item.prix_catalogue} MAD)
                          </p>
                        )}
                      </div>
                      <p className="font-medium text-gray-900 ml-2">
                        {(item.prix_unitaire * item.quantite).toFixed(2)} MAD
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-base font-medium text-gray-900">Total</span>
                    <span className="text-lg font-bold text-blue-600">{getCartTotal().toFixed(2)} MAD</span>
                  </div>

                  {step === 1 && (
                    <button
                      onClick={() => setStep(2)}
                      disabled={cart.length === 0}
                      className="w-full bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Réviser la commande
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaceOrder;