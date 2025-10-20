from src.models.user import db
from datetime import datetime

class Invoice(db.Model):
    __tablename__ = 'invoices'
    
    id = db.Column(db.Integer, primary_key=True)
    invoice_number = db.Column(db.String(50), unique=True, nullable=False)
    
    # Relations
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    client_id = db.Column(db.Integer, db.ForeignKey('clients.id'), nullable=False)
    
    # Informations de paiement
    payment_type = db.Column(db.String(50), nullable=False, default='Espèces')
    total_amount = db.Column(db.Float, nullable=False)
    paid_amount = db.Column(db.Float, default=0.0)
    
    # Dates
    invoice_date = db.Column(db.DateTime, default=datetime.utcnow)
    due_date = db.Column(db.DateTime, nullable=False)
    payment_date = db.Column(db.DateTime, nullable=True)
    
    # Statut
    status = db.Column(db.String(20), default='En attente')
    
    # Notes
    notes = db.Column(db.Text, nullable=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relations
    order = db.relationship('Order', backref='invoices')
    client = db.relationship('Client', backref='invoices')
    
    def to_dict(self):
        return {
            'id': self.id,
            'invoice_number': self.invoice_number,
            'order_id': self.order_id,
            'client_id': self.client_id,
            'client_name': f"{self.client.prenom} {self.client.nom}" if self.client else None,
            'payment_type': self.payment_type,
            'total_amount': self.total_amount,
            'paid_amount': self.paid_amount,
            'invoice_date': self.invoice_date.isoformat() if self.invoice_date else None,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'payment_date': self.payment_date.isoformat() if self.payment_date else None,
            'status': self.status,
            'notes': self.notes
        }
    
    def __repr__(self):
        return f'<Invoice {self.invoice_number}>'