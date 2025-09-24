from src.models.user import db
from datetime import datetime

class Product(db.Model):
    __tablename__ = 'products'
    
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(255), nullable=False)
    reference = db.Column(db.String(100), unique=True, nullable=False)
    designation = db.Column(db.Text)
    stock_disponible = db.Column(db.Integer, nullable=False, default=0)
    stock_minimum = db.Column(db.Integer, default=10)  # Seuil d'alerte
    prix_unitaire = db.Column(db.Numeric(10, 2), nullable=False)
    image_url = db.Column(db.String(500))
    actif = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relation avec les catégories
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'), nullable=True)
    
    # Relations
    order_items = db.relationship('OrderItem', backref='product', lazy=True)

    def __repr__(self):
        return f'<Product {self.nom} ({self.reference})>'

    def to_dict(self):
        return {
            'id': self.id,
            'nom': self.nom,
            'reference': self.reference,
            'designation': self.designation,
            'stock_disponible': self.stock_disponible,
            'stock_minimum': self.stock_minimum,
            'prix_unitaire': float(self.prix_unitaire),
            'image_url': self.image_url,
            'actif': self.actif,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'category_id': self.category_id,
            'category': self.category.to_dict() if self.category else None,
            'stock_status': self.get_stock_status()
        }

    def get_stock_status(self):
        """Retourne le statut du stock avec couleur et label"""
        if self.stock_disponible <= 0:
            return {'status': 'rupture', 'color': '#EF4444', 'label': 'Rupture de stock', 'icon': 'AlertTriangle'}
        elif self.stock_disponible <= self.stock_minimum:
            return {'status': 'faible', 'color': '#F59E0B', 'label': 'Stock faible', 'icon': 'AlertCircle'}
        else:
            return {'status': 'normal', 'color': '#10B981', 'label': 'Stock normal', 'icon': 'CheckCircle'}

    def update_stock(self, quantity_change):
        """Met à jour le stock disponible"""
        self.stock_disponible += quantity_change
        if self.stock_disponible < 0:
            self.stock_disponible = 0
        self.updated_at = datetime.utcnow()

