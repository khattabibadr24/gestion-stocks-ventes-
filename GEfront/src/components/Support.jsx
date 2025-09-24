import React, { useState } from 'react';
import { 
  HelpCircle, 
  MessageCircle, 
  Phone, 
  Mail, 
  Clock, 
  MapPin, 
  Send, 
  CheckCircle, 
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Book,
  Users,
  Settings,
  Zap
} from 'lucide-react';

const Support = () => {
  const [activeTab, setActiveTab] = useState('contact');
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    sujet: '',
    message: '',
    priorite: 'normale'
  });
  const [formStatus, setFormStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState(null);

  const faqData = [
    {
      id: 1,
      question: "Comment puis-je réinitialiser mon mot de passe ?",
      answer: "Pour réinitialiser votre mot de passe, contactez votre administrateur système. Il pourra générer un nouveau mot de passe temporaire que vous devrez changer lors de votre première connexion."
    },
    {
      id: 2,
      question: "Comment passer une commande ?",
      answer: "En tant que commercial, accédez à la section 'Passer une commande' depuis le menu principal. Sélectionnez vos produits, ajustez les quantités, puis validez votre commande. Un PDF sera automatiquement généré."
    },
    {
      id: 3,
      question: "Pourquoi ma commande a-t-elle été rejetée ?",
      answer: "Une commande peut être rejetée pour plusieurs raisons : stock insuffisant, erreur dans les quantités, ou problème de validation. Consultez les commentaires de l'administrateur dans vos commandes pour plus de détails."
    },
    {
      id: 4,
      question: "Comment consulter l'état de mes commandes ?",
      answer: "Rendez-vous dans la section 'Mes commandes' pour voir toutes vos commandes avec leur statut actuel : en attente, validée, rejetée, en préparation, expédiée, ou livrée."
    },
    {
      id: 5,
      question: "Comment ajouter un nouveau produit au catalogue ?",
      answer: "Seuls les administrateurs peuvent ajouter des produits. Accédez à la section 'Gestion des stocks', puis cliquez sur 'Ajouter un produit'. Remplissez tous les champs obligatoires et définissez le stock initial."
    },
    {
      id: 6,
      question: "Comment gérer les utilisateurs ?",
      answer: "Les administrateurs peuvent gérer les utilisateurs via la section 'Gestion des utilisateurs'. Vous pouvez créer, modifier, activer/désactiver des comptes et attribuer des rôles (Admin ou Commercial)."
    },
    {
      id: 7,
      question: "Comment exporter les données ?",
      answer: "Plusieurs sections offrent des fonctionnalités d'export : commandes (CSV), produits (CSV), et rapports. Utilisez les boutons 'Export' disponibles dans chaque section."
    },
    {
      id: 8,
      question: "Que faire en cas de problème technique ?",
      answer: "En cas de problème technique, utilisez ce formulaire de support en sélectionnant la priorité 'Urgente'. Décrivez précisément le problème rencontré et les étapes pour le reproduire."
    }
  ];

  const contactInfo = {
    phone: "+212 5 22 XX XX XX",
    email: "support@gestion-entreprise.ma",
    address: "123 Avenue Mohammed V, Casablanca, Maroc",
    hours: "Lundi - Vendredi : 9h00 - 18h00"
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormStatus('');

    // Simulation d'envoi (remplacer par vraie API)
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setFormStatus('success');
      setFormData({
        nom: '',
        email: '',
        sujet: '',
        message: '',
        priorite: 'normale'
      });
    } catch (error) {
      setFormStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'faible': return 'bg-green-100 text-green-800';
      case 'normale': return 'bg-blue-100 text-blue-800';
      case 'elevee': return 'bg-orange-100 text-orange-800';
      case 'urgente': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <HelpCircle className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Centre de Support</h1>
            <p className="text-gray-600">Trouvez de l'aide et contactez notre équipe</p>
          </div>
        </div>
      </div>

      {/* Navigation par onglets */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('contact')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'contact'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <MessageCircle className="h-4 w-4 inline mr-2" />
              Nous contacter
            </button>
            <button
              onClick={() => setActiveTab('faq')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'faq'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Book className="h-4 w-4 inline mr-2" />
              FAQ
            </button>
            <button
              onClick={() => setActiveTab('guides')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'guides'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Settings className="h-4 w-4 inline mr-2" />
              Guides d'utilisation
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Onglet Contact */}
          {activeTab === 'contact' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Formulaire de contact */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">Envoyer un message</h2>
                
                {formStatus === 'success' && (
                  <div className="mb-4 bg-green-50 border border-green-200 rounded-md p-4">
                    <div className="flex">
                      <CheckCircle className="h-5 w-5 text-green-400" />
                      <div className="ml-3">
                        <p className="text-sm text-green-800">
                          Votre message a été envoyé avec succès ! Notre équipe vous répondra dans les plus brefs délais.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {formStatus === 'error' && (
                  <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
                    <div className="flex">
                      <AlertCircle className="h-5 w-5 text-red-400" />
                      <div className="ml-3">
                        <p className="text-sm text-red-800">
                          Une erreur s'est produite lors de l'envoi. Veuillez réessayer.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nom complet *
                      </label>
                      <input
                        type="text"
                        name="nom"
                        value={formData.nom}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Votre nom"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="votre@email.com"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sujet *
                      </label>
                      <input
                        type="text"
                        name="sujet"
                        value={formData.sujet}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Objet de votre demande"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Priorité
                      </label>
                      <select
                        name="priorite"
                        value={formData.priorite}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      >
                        <option value="faible">Faible</option>
                        <option value="normale">Normale</option>
                        <option value="elevee">Élevée</option>
                        <option value="urgente">Urgente</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Message *
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                      rows={6}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="Décrivez votre problème ou votre question en détail..."
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(formData.priorite)}`}>
                      Priorité: {formData.priorite}
                    </span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Envoi...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Envoyer
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Informations de contact */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">Autres moyens de contact</h2>
                
                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-lg border border-purple-100">
                    <div className="flex items-start space-x-4">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Phone className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">Téléphone</h3>
                        <p className="text-sm text-gray-600 mt-1">{contactInfo.phone}</p>
                        <p className="text-xs text-gray-500 mt-1">Support technique disponible</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-lg border border-blue-100">
                    <div className="flex items-start space-x-4">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Mail className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">Email</h3>
                        <p className="text-sm text-gray-600 mt-1">{contactInfo.email}</p>
                        <p className="text-xs text-gray-500 mt-1">Réponse sous 24h</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-lg border border-green-100">
                    <div className="flex items-start space-x-4">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Clock className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">Horaires</h3>
                        <p className="text-sm text-gray-600 mt-1">{contactInfo.hours}</p>
                        <p className="text-xs text-gray-500 mt-1">Support en français et arabe</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-lg border border-orange-100">
                    <div className="flex items-start space-x-4">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <MapPin className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">Adresse</h3>
                        <p className="text-sm text-gray-600 mt-1">{contactInfo.address}</p>
                        <p className="text-xs text-gray-500 mt-1">Visite sur rendez-vous</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Onglet FAQ */}
          {activeTab === 'faq' && (
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-6">Questions Fréquemment Posées</h2>
              
              <div className="space-y-4">
                {faqData.map((faq) => (
                  <div key={faq.id} className="bg-gray-50 rounded-lg border border-gray-200">
                    <button
                      onClick={() => toggleFaq(faq.id)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-100 transition-colors duration-200"
                    >
                      <span className="text-sm font-medium text-gray-900">{faq.question}</span>
                      {expandedFaq === faq.id ? (
                        <ChevronUp className="h-5 w-5 text-gray-500" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-gray-500" />
                      )}
                    </button>
                    
                    {expandedFaq === faq.id && (
                      <div className="px-6 pb-4">
                        <div className="border-t border-gray-200 pt-4">
                          <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-8 bg-purple-50 border border-purple-200 rounded-lg p-6">
                <div className="flex items-start space-x-3">
                  <HelpCircle className="h-6 w-6 text-purple-600 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-medium text-purple-900">Vous ne trouvez pas votre réponse ?</h3>
                    <p className="text-sm text-purple-700 mt-1">
                      N'hésitez pas à nous contacter via le formulaire ou par téléphone. Notre équipe est là pour vous aider !
                    </p>
                    <button
                      onClick={() => setActiveTab('contact')}
                      className="mt-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700"
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Nous contacter
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Onglet Guides */}
          {activeTab === 'guides' && (
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-6">Guides d'utilisation</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-6 rounded-lg border border-blue-200 hover:shadow-md transition-shadow duration-200">
                  <div className="flex items-center mb-4">
                    <div className="p-2 bg-blue-100 rounded-lg mr-3">
                      <Users className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">Guide Commercial</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Apprenez à consulter les produits, passer des commandes et suivre vos ventes.
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Consultation du catalogue</li>
                    <li>• Passage de commandes</li>
                    <li>• Suivi des commandes</li>
                    <li>• Statistiques personnelles</li>
                  </ul>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-emerald-100 p-6 rounded-lg border border-green-200 hover:shadow-md transition-shadow duration-200">
                  <div className="flex items-center mb-4">
                    <div className="p-2 bg-green-100 rounded-lg mr-3">
                      <Settings className="h-6 w-6 text-green-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">Guide Administrateur</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Gérez les stocks, les utilisateurs et validez les commandes efficacement.
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Gestion des stocks</li>
                    <li>• Gestion des utilisateurs</li>
                    <li>• Validation des commandes</li>
                    <li>• Rapports et statistiques</li>
                  </ul>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-pink-100 p-6 rounded-lg border border-purple-200 hover:shadow-md transition-shadow duration-200">
                  <div className="flex items-center mb-4">
                    <div className="p-2 bg-purple-100 rounded-lg mr-3">
                      <Zap className="h-6 w-6 text-purple-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">Démarrage Rapide</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Les étapes essentielles pour commencer à utiliser l'application.
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Première connexion</li>
                    <li>• Configuration du profil</li>
                    <li>• Navigation dans l'interface</li>
                    <li>• Fonctionnalités de base</li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6">
                <div className="flex items-start space-x-3">
                  <Book className="h-6 w-6 text-gray-600 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Documentation complète</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Pour une documentation détaillée avec captures d'écran et vidéos tutoriels, contactez notre équipe support.
                    </p>
                    <div className="mt-4 flex space-x-3">
                      <button
                        onClick={() => setActiveTab('contact')}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                      >
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Demander la documentation
                      </button>
                      <a
                        href="tel:+212522XXXXXX"
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gray-600 hover:bg-gray-700"
                      >
                        <Phone className="h-4 w-4 mr-2" />
                        Formation téléphonique
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Support;

