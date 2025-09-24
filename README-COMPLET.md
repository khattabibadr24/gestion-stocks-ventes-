# 🏢 Gestion Entreprise - Application Complète

## 📋 Description

Application web complète de gestion d'entreprise développée avec **React** (frontend) et **Flask** (backend). Cette solution moderne permet la gestion des stocks, des commandes, des utilisateurs avec des interfaces spécialisées par rôle (Admin/Commercial) et un design avancé.

## ✨ Fonctionnalités Principales

### 🔐 **Authentification et Sécurité**
- Système de connexion sécurisé avec JWT
- Gestion des rôles (Administrateur / Commercial)
- Permissions différenciées par rôle
- Sessions persistantes

### 👨‍💼 **Interface Administrateur**
- **Tableau de bord** : Vue d'ensemble avec statistiques
- **Gestion des stocks** : CRUD complet des produits et catégories
- **Commandes reçues** : Validation, suivi et gestion des commandes
- **Gestion des utilisateurs** : Création, modification, activation/désactivation
- **Statistiques avancées** : Graphiques interactifs et métriques
- **Export de données** : CSV pour tous les modules

### 👨‍💻 **Interface Commercial**
- **Tableau de bord** : Dashboard personnalisé
- **Catalogue produits** : Consultation des produits disponibles
- **Passer une commande** : Interface intuitive en 2 étapes
- **Mes commandes** : Suivi personnel des commandes
- **Statistiques personnelles** : Métriques de performancee

### 🎨 **Design Moderne et Avancé**
- **Interface responsive** : Compatible desktop et mobile
- **Animations fluides** : Transitions CSS et micro-interactions
- **Gradients sophistiqués** : Effets visuels sur cartes et boutons
- **Graphiques interactifs** : Recharts avec tooltips personnalisés
- **Couleurs cohérentes** : Palette moderne bleu (#2563EB)
- **Composants UI élégants** : shadcn/ui avec Tailwind CSS

### 🆘 **Centre de Support**
- **Formulaire de contact** : Avec système de priorité
- **FAQ interactive** : Questions fréquemment posées
- **Guides d'utilisation** : Documentation par rôle
- **Informations de contact** : Coordonnées complètes

## 🛠️ Technologies Utilisées

### Frontend
- **React 18** : Framework JavaScript moderne
- **Tailwind CSS** : Framework CSS utilitaire
- **shadcn/ui** : Composants UI modernes
- **Lucide Icons** : Icônes vectorielles
- **Recharts** : Graphiques interactifs
- **Vite** : Build tool rapide

### Backend
- **Flask** : Framework web Python
- **SQLAlchemy** : ORM pour base de données
- **Flask-JWT-Extended** : Authentification JWT
- **Flask-CORS** : Gestion des CORS
- **ReportLab** : Génération de PDF
- **SQLite** : Base de données (développement)

## 📦 Structure du Projet

```
gestion-entreprise/
├── gestion-entreprise-backend/     # Backend Flask
│   ├── src/
│   │   ├── main.py                 # Point d'entrée
│   │   ├── models/                 # Modèles de données
│   │   │   ├── user.py
│   │   │   ├── product.py
│   │   │   ├── category.py
│   │   │   └── order.py
│   │   ├── routes/                 # Routes API
│   │   │   ├── auth.py
│   │   │   ├── products.py
│   │   │   ├── categories.py
│   │   │   ├── orders.py
│   │   │   └── users.py
│   │   └── database/               # Base de données
│   └── requirements.txt
├── gestion-entreprise-frontend/    # Frontend React
│   ├── src/
│   │   ├── App.jsx                 # Composant principal
│   │   ├── contexts/               # Contextes React
│   │   │   └── AuthContext.jsx
│   │   └── components/             # Composants UI
│   │       ├── LoginPage.jsx
│   │       ├── Dashboard.jsx
│   │       ├── Sidebar.jsx
│   │       ├── StockManagement.jsx
│   │       ├── UserManagement.jsx
│   │       ├── OrdersReceived.jsx
│   │       ├── ProductCatalog.jsx
│   │       ├── PlaceOrder.jsx
│   │       ├── MyOrders.jsx
│   │       └── Support.jsx
│   ├── package.json
│   └── vite.config.js
└── README-COMPLET.md
```

## 🚀 Installation et Démarrage

### Prérequis
- **Python 3.11+**
- **Node.js 20+**
- **pnpm** (gestionnaire de paquets)

### 1. Installation du Backend

```bash
cd gestion-entreprise-backend

# Installation des dépendances
pip install -r requirements.txt

# Démarrage du serveur
python src/main.py
```

Le serveur backend sera accessible sur `http://localhost:5000`

### 2. Installation du Frontend

```bash
cd gestion-entreprise-frontend

# Installation des dépendances
pnpm install

# Démarrage du serveur de développement
pnpm run dev --host
```

Le serveur frontend sera accessible sur `http://localhost:5173`

## 👤 Comptes de Test

### Administrateur
- **Email** : `admin@entreprise.com`
- **Mot de passe** : `admin123`
- **Accès** : Toutes les fonctionnalités

### Commercial
- **Email** : `yassine@entreprise.com`
- **Mot de passe** : `yassine123`
- **Accès** : Catalogue, commandes, support

## 📊 Données Préchargées

L'application est livrée avec des données de démonstration :

### Utilisateurs (4)
- 1 Administrateur système
- 3 Commerciaux avec différents statuts

### Produits (4)
- Casquette bleue (Stock: 34)
- T-shirt blanc (Stock: 56)
- T-shirt noir (Stock: 2 - Stock faible)
- Polo rouge (Stock: 0 - Rupture)

### Catégories (2)
- Accessoires (couleur bleue)
- Vêtements (couleur verte)

## 🔧 Fonctionnalités Avancées

### Gestion des Stocks
- **CRUD complet** : Création, lecture, modification, suppression
- **Catégorisation** : Organisation par catégories colorées
- **Alertes de stock** : Notifications automatiques (faible/rupture)
- **Recherche avancée** : Filtres multiples
- **Statistiques visuelles** : Graphiques de répartition

### Gestion des Commandes
- **Workflow complet** : 6 statuts de commande
- **Validation admin** : Contrôle des commandes reçues
- **Génération PDF** : Bons de commande automatiques
- **Gestion des stocks** : Mise à jour automatique
- **Traçabilité** : Historique complet des modifications

### Gestion des Utilisateurs
- **Profils détaillés** : Informations personnelles et professionnelles
- **Contrôle d'accès** : Activation/désactivation des comptes
- **Statistiques utilisateurs** : Métriques d'activité
- **Validation sécurisée** : Contrôles email/mot de passe

## 📈 Statistiques et Rapports

### Tableaux de Bord
- **Métriques en temps réel** : Commandes, stocks, utilisateurs
- **Graphiques interactifs** : Barres, secteurs, courbes
- **Indicateurs visuels** : Cartes colorées avec icônes
- **Actions rapides** : Accès direct aux fonctions principales

### Exports
- **Format CSV** : Toutes les données exportables
- **Filtres personnalisables** : Export sélectif
- **Bons de commande PDF** : Génération automatique

## 🎨 Guide de Design

### Palette de Couleurs
- **Primaire** : Bleu moderne (#2563EB)
- **Secondaire** : Indigo (#4F46E5)
- **Succès** : Vert (#10B981)
- **Attention** : Orange (#F59E0B)
- **Erreur** : Rouge (#EF4444)

### Composants UI
- **Cartes** : Ombres subtiles et coins arrondis
- **Boutons** : Gradients et états hover
- **Formulaires** : Validation en temps réel
- **Modales** : Overlays avec animations
- **Graphiques** : Couleurs cohérentes et tooltips

## 🔒 Sécurité

### Authentification
- **JWT Tokens** : Sécurisation des API
- **Expiration automatique** : Sessions limitées dans le temps
- **Validation côté serveur** : Contrôles stricts

### Permissions
- **Contrôle d'accès** : Routes protégées par rôle
- **Validation des données** : Sanitisation des entrées
- **Gestion d'erreurs** : Messages sécurisés

## 📱 Responsive Design

### Breakpoints
- **Mobile** : < 768px
- **Tablet** : 768px - 1024px
- **Desktop** : > 1024px

### Adaptations
- **Navigation** : Sidebar responsive
- **Tableaux** : Défilement horizontal sur mobile
- **Formulaires** : Disposition adaptative
- **Graphiques** : Redimensionnement automatique

## 🚀 Déploiement

### Développement
```bash
# Backend
cd gestion-entreprise-backend && python src/main.py

# Frontend
cd gestion-entreprise-frontend && pnpm run dev --host
```

### Production
```bash
# Build frontend
cd gestion-entreprise-frontend && pnpm run build

# Serveur de production (exemple avec gunicorn)
cd gestion-entreprise-backend && gunicorn -w 4 -b 0.0.0.0:5000 src.main:app
```

## 🐛 Dépannage

### Problèmes Courants

1. **Erreur de connexion à la base de données**
   - Vérifiez que le fichier `app.db` est créé
   - Redémarrez le serveur backend

2. **Erreur CORS**
   - Vérifiez que Flask-CORS est installé
   - Contrôlez la configuration CORS dans `main.py`

3. **Erreur de dépendances**
   - Réinstallez les dépendances : `pip install -r requirements.txt`
   - Vérifiez la version de Python (3.11+)

4. **Interface non responsive**
   - Videz le cache du navigateur
   - Vérifiez que Tailwind CSS est correctement chargé

## 📞 Support

### Contact
- **Email** : support@gestion-entreprise.ma
- **Téléphone** : +212 5 22 XX XX XX
- **Horaires** : Lundi - Vendredi : 9h00 - 18h00

### Documentation
- **FAQ** : Disponible dans l'application
- **Guides** : Documentation contextuelle par rôle
- **Support technique** : Via formulaire intégré

## 📄 Licence

Ce projet est développé pour un usage interne d'entreprise. Tous droits réservés.

## 🎯 Roadmap

### Fonctionnalités Futures
- [ ] Notifications en temps réel
- [ ] Module de facturation
- [ ] Intégration e-commerce
- [ ] Application mobile
- [ ] Rapports avancés
- [ ] Multi-langues
- [ ] API publique

---

**Développé avec ❤️ pour une gestion d'entreprise moderne et efficace**


