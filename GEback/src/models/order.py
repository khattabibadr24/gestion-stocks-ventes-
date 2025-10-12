# src/models/order.py - Version temporaire sans relation conflictuelle
from src.models.user import db
from datetime import datetime

class Order(db.Model):
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    commercial_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    date_commande = db.Column(db.DateTime, default=datetime.utcnow)
    montant_total = db.Column(db.Numeric(10, 2), nullable=False)
    statut = db.Column(db.String(20), default='en_attente')  # 'en_attente', 'validee', 'rejetee', 'en_preparation', 'expediee', 'livree'
    pdf_path = db.Column(db.String(500))
    commentaire_admin = db.Column(db.Text)  # Commentaire de l'admin sur la commande
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relations sans backref conflictuel
    items = db.relationship('OrderItem', backref='order', lazy=True, cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<Order {self.id} - {self.montant_total} MAD>'
    
    @property
    def commercial(self):
        """Récupérer le commercial manuellement pour éviter le conflit de backref"""
        from src.models.user import User
        return User.query.get(self.commercial_id)
    
    def to_dict(self, include_items=False):
        # Récupérer le commercial manuellement
        commercial_user = self.commercial
        
        result = {
            'id': self.id,
            'commercial_id': self.commercial_id,
            'commercial_nom': f"{commercial_user.prenom} {commercial_user.nom}" if commercial_user else None,
            'commercial_email': commercial_user.email if commercial_user else None,
            'date_commande': self.date_commande.isoformat() if self.date_commande else None,
            'montant_total': float(self.montant_total),
            'statut': self.statut,
            'pdf_path': self.pdf_path,
            'commentaire_admin': self.commentaire_admin,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        
        if include_items:
            result['items'] = [item.to_dict() for item in self.items]
        
        return result
    
    def calculate_total(self):
        """Calcule le montant total de la commande"""
        total = sum(item.total_ligne for item in self.items)
        self.montant_total = total
        return total

class OrderItem(db.Model):
    __tablename__ = 'order_items'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    quantite = db.Column(db.Integer, nullable=False)
    prix_unitaire = db.Column(db.Numeric(10, 2), nullable=False)
    total_ligne = db.Column(db.Numeric(10, 2), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        # Récupération manuelle du produit pour éviter les conflits
        return f'<OrderItem {self.product_id} x{self.quantite}>'
    
    @property
    def product(self):
        """Récupérer le produit manuellement"""
        from src.models.product import Product
        return Product.query.get(self.product_id)
    
    def to_dict(self):
        # Récupérer le produit manuellement
        product_item = self.product
        
        result = {
            'id': self.id,
            'order_id': self.order_id,
            'product_id': self.product_id,
            'quantite': self.quantite,
            'prix_unitaire': float(self.prix_unitaire),
            'total_ligne': float(self.total_ligne),
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
        
        # Ajouter les informations du produit si disponible
        if product_item:
            result['product'] = {
                'id': product_item.id,
                'nom': product_item.nom,
                'reference': product_item.reference,
                'prix_unitaire': float(product_item.prix_unitaire),
                'categorie': product_item.category.nom if hasattr(product_item, 'category') and product_item.category else None
            }
        else:
            # Produit supprimé - données de fallback
            result['product'] = {
                'id': self.product_id,
                'nom': 'Produit supprimé',
                'reference': 'N/A',
                'prix_unitaire': float(self.prix_unitaire),
                'categorie': None
            }
        
        return result
    
    def calculate_total(self):
        """Calcule le total de la ligne"""
        self.total_ligne = self.quantite * self.prix_unitaire
        return self.total_ligne