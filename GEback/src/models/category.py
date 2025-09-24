from src.models.user import db
from datetime import datetime

class Category(db.Model):
    __tablename__ = 'categories'
    
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(100), nullable=False, unique=True)
    description = db.Column(db.Text)
    couleur = db.Column(db.String(7), default='#2563EB')  # Couleur hex pour l'affichage
    icone = db.Column(db.String(50), default='Package')  # Nom de l'icône Lucide
    date_creation = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relation avec les produits
    products = db.relationship('Product', backref='category', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'nom': self.nom,
            'description': self.description,
            'couleur': self.couleur,
            'icone': self.icone,
            'date_creation': self.date_creation.isoformat() if self.date_creation else None,
            'nombre_produits': len(self.products)
        }
    
    def __repr__(self):
        return f'<Category {self.nom}>'

