from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default='commercial')  # 'admin' or 'commercial'
    nom = db.Column(db.String(100), nullable=False)
    prenom = db.Column(db.String(100), nullable=False)
    telephone = db.Column(db.String(20), default='')
    adresse = db.Column(db.Text, default='')
    actif = db.Column(db.Boolean, default=True)
    last_login = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relations
    orders = db.relationship('Order', backref='commercial', lazy=True)

    def __repr__(self):
        return f'<User {self.email}>'

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def get_full_name(self):
        """Retourne le nom complet de l'utilisateur"""
        return f"{self.prenom} {self.nom}"

    def get_status_info(self):
        """Retourne les informations de statut avec couleur et label"""
        if self.actif:
            return {
                'status': 'active',
                'label': 'Actif',
                'color': '#10B981',
                'icon': 'CheckCircle'
            }
        else:
            return {
                'status': 'inactive',
                'label': 'Inactif',
                'color': '#EF4444',
                'icon': 'XCircle'
            }

    def get_role_info(self):
        """Retourne les informations du rôle avec couleur et label"""
        role_info = {
            'admin': {
                'label': 'Administrateur',
                'color': '#8B5CF6',
                'icon': 'Shield',
                'permissions': ['read', 'write', 'delete', 'manage_users']
            },
            'commercial': {
                'label': 'Commercial',
                'color': '#3B82F6',
                'icon': 'User',
                'permissions': ['read', 'write']
            }
        }
        return role_info.get(self.role, role_info['commercial'])

    def update_last_login(self):
        """Met à jour la date de dernière connexion"""
        self.last_login = datetime.utcnow()
        self.updated_at = datetime.utcnow()

    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'role': self.role,
            'nom': self.nom,
            'prenom': self.prenom,
            'telephone': self.telephone,
            'adresse': self.adresse,
            'actif': self.actif,
            'full_name': self.get_full_name(),
            'status_info': self.get_status_info(),
            'role_info': self.get_role_info(),
            'last_login': self.last_login.isoformat() if self.last_login else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
