import { useState, useEffect } from 'react';

const EditOrderModal = ({ order, onClose, onSuccess }) => {
  const [products, setProducts] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
    loadOrderItems();
  }, []);

  const loadProducts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/products', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des produits:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOrderItems = () => {
    // Charger les produits existants de la commande
    const items = order.items.map(item => ({
      product_id: item.product_id,
      quantite: item.quantite,
      product_name: item.product_name || item.product?.nom,
      prix_unitaire: item.prix_unitaire, // Prix actuel de la commande
      prix_catalogue: item.prix_unitaire  // Prix de référence du catalogue
    }));
    setSelectedItems(items);
  };

  const addProduct = () => {
    setSelectedItems([
      ...selectedItems,
      { 
        product_id: '', 
        quantite: 1, 
        product_name: '', 
        prix_unitaire: 0,
        prix_catalogue: 0
      }
    ]);
  };

  const removeProduct = (index) => {
    setSelectedItems(selectedItems.filter((_, i) => i !== index));
  };

  const updateProduct = (index, field, value) => {
    const newItems = [...selectedItems];
    
    if (field === 'product_id') {
      const product = products.find(p => p.id === parseInt(value));
      if (product) {
        newItems[index] = {
          ...newItems[index],
          product_id: product.id,
          product_name: product.nom,
          prix_unitaire: product.prix_unitaire,
          prix_catalogue: product.prix_unitaire
        };
      }
    } else if (field === 'quantite') {
      newItems[index][field] = parseInt(value) || 0;
    } else if (field === 'prix_unitaire') {
      // Permettre la modification du prix unitaire
      newItems[index][field] = parseFloat(value) || 0;
    }
    
    setSelectedItems(newItems);
  };

  const calculateTotal = () => {
    return selectedItems.reduce((total, item) => {
      return total + (item.quantite * item.prix_unitaire);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (selectedItems.length === 0) {
      alert('Veuillez sélectionner au moins un produit');
      return;
    }

    const invalidItems = selectedItems.filter(item => !item.product_id || item.quantite <= 0 || item.prix_unitaire <= 0);
    if (invalidItems.length > 0) {
      alert('Veuillez remplir tous les produits, quantités et prix correctement');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/orders/${order.id}/complete`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          items: selectedItems.map(item => ({
            product_id: item.product_id,
            quantite: item.quantite,
            prix_unitaire: item.prix_unitaire // Envoyer le prix personnalisé
          })),
          statut: 'en_attente'
        })
      });

      if (response.ok) {
        alert('Commande modifiée avec succès ! Elle a été remise en attente de validation.');
        onSuccess();
        onClose();
      } else {
        const data = await response.json();
        alert(data.error || 'Erreur lors de la modification de la commande');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la modification de la commande');
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6">
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold">Modifier la Commande #{order.id}</h2>
              <p className="text-sm text-gray-600 mt-1">
                {order.statut === 'validee' && (
                  <span className="text-orange-600 font-semibold">
                    ⚠️ Cette commande sera remise en attente après modification
                  </span>
                )}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Liste des produits */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Produits de la commande</h3>
                <button
                  type="button"
                  onClick={addProduct}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  + Ajouter un produit
                </button>
              </div>

              {selectedItems.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">Aucun produit sélectionné</p>
                  <button
                    type="button"
                    onClick={addProduct}
                    className="mt-2 text-blue-600 hover:text-blue-700"
                  >
                    Ajouter le premier produit
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedItems.map((item, index) => (
                    <div key={index} className="flex gap-3 items-start p-4 bg-gray-50 rounded-lg">
                      {/* Sélection du produit */}
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Produit
                        </label>
                        <select
                          value={item.product_id}
                          onChange={(e) => updateProduct(index, 'product_id', e.target.value)}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Sélectionner un produit</option>
                          {products.map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.nom} - {product.prix_unitaire} MAD (Stock: {product.stock_disponible})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Quantité */}
                      <div className="w-24">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Qté
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantite}
                          onChange={(e) => updateProduct(index, 'quantite', e.target.value)}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Prix unitaire modifiable */}
                      <div className="w-32">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Prix unitaire
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.prix_unitaire}
                            onChange={(e) => updateProduct(index, 'prix_unitaire', e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          />
                          {item.prix_catalogue && item.prix_unitaire !== item.prix_catalogue && (
                            <span className="text-xs text-orange-600 mt-1 block">
                              Catalogue: {item.prix_catalogue} MAD
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Sous-total */}
                      <div className="w-32">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Sous-total
                        </label>
                        <div className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 font-semibold">
                          {(item.quantite * item.prix_unitaire).toFixed(2)} MAD
                        </div>
                      </div>

                      {/* Bouton supprimer */}
                      <div className="pt-8">
                        <button
                          type="button"
                          onClick={() => removeProduct(index)}
                          className="text-red-600 hover:text-red-800 font-semibold p-2 hover:bg-red-50 rounded"
                          title="Supprimer ce produit"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Informations et Total */}
            <div className="border-t pt-4 mb-6">
              {/* Note explicative */}
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
                <p className="text-sm text-blue-800">
                  💡 <strong>Astuce :</strong> Vous pouvez modifier le prix unitaire pour cette commande uniquement. 
                  Le prix du catalogue ne sera pas affecté.
                </p>
              </div>

              {/* Total */}
              <div className="flex justify-between items-center text-xl font-bold">
                <span>Total de la commande :</span>
                <span className="text-blue-600">{calculateTotal().toFixed(2)} MAD</span>
              </div>
              
              {order.montant_total !== calculateTotal() && (
                <div className="mt-2 flex justify-between items-center">
                  <span className="text-sm text-gray-600">Ancien total :</span>
                  <span className="text-sm text-orange-600 font-semibold">
                    {order.montant_total.toFixed(2)} MAD
                  </span>
                </div>
              )}
              
              {calculateTotal() !== order.montant_total && (
                <div className="mt-2 flex justify-between items-center">
                  <span className="text-sm text-gray-600">Différence :</span>
                  <span className={`text-sm font-semibold ${
                    calculateTotal() > order.montant_total ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {calculateTotal() > order.montant_total ? '+' : ''}
                    {(calculateTotal() - order.montant_total).toFixed(2)} MAD
                  </span>
                </div>
              )}
            </div>

            {/* Boutons */}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Enregistrer les modifications
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditOrderModal;