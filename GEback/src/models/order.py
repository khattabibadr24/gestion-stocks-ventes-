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
    
    # Relations
    items = db.relationship('OrderItem', backref='order', lazy=True, cascade='all, delete-orphan')

    def __repr__(self):
        return f'<Order {self.id} - {self.montant_total} MAD>'

    def to_dict(self, include_items=False):
        result = {
            'id': self.id,
            'commercial_id': self.commercial_id,
            'commercial_nom': f"{self.commercial.prenom} {self.commercial.nom}" if self.commercial else None,
            'commercial_email': self.commercial.email if self.commercial else None,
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
        return f'<OrderItem {self.product.nom} x{self.quantite}>'

    def to_dict(self):
        return {
            'id': self.id,
            'order_id': self.order_id,
            'product_id': self.product_id,
            'product_nom': self.product.nom if self.product else None,
            'product_reference': self.product.reference if self.product else None,
            'quantite': self.quantite,
            'prix_unitaire': float(self.prix_unitaire),
            'total_ligne': float(self.total_ligne),
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

    def calculate_total(self):
        """Calcule le total de la ligne"""
        self.total_ligne = self.quantite * self.prix_unitaire
        return self.total_ligne

