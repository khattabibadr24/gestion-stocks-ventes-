from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.invoice import Invoice
from src.models.order import Order
from src.models.client import Client
from datetime import datetime, timedelta
from sqlalchemy import func

invoices_bp = Blueprint('invoices', __name__, url_prefix='/api/invoices')

def generate_invoice_number():
    """Générer un numéro de facture unique"""
    today = datetime.now()
    prefix = f"INV-{today.year}{today.month:02d}"
    
    last_invoice = Invoice.query.filter(
        Invoice.invoice_number.like(f"{prefix}%")
    ).order_by(Invoice.id.desc()).first()
    
    if last_invoice:
        last_num = int(last_invoice.invoice_number.split('-')[-1])
        new_num = last_num + 1
    else:
        new_num = 1
    
    return f"{prefix}-{new_num:04d}"

# GET - Récupérer toutes les factures
@invoices_bp.route('', methods=['GET'])
def get_invoices():
    try:
        status = request.args.get('status')
        client_id = request.args.get('client_id')
        
        query = Invoice.query
        
        if status:
            # Mapper les statuts anglais vers français
            status_map = {
                'paid': 'Payée',
                'pending': 'En attente',
                'overdue': 'En retard',
                'cancelled': 'Annulée'
            }
            query = query.filter(Invoice.status == status_map.get(status.lower(), status))
        
        if client_id:
            query = query.filter(Invoice.client_id == int(client_id))
        
        invoices = query.order_by(Invoice.invoice_date.desc()).all()
        return jsonify([invoice.to_dict() for invoice in invoices]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# GET - Récupérer une facture par ID
@invoices_bp.route('/<int:invoice_id>', methods=['GET'])
def get_invoice(invoice_id):
    try:
        invoice = Invoice.query.get(invoice_id)
        if not invoice:
            return jsonify({'error': 'Facture non trouvée'}), 404
        return jsonify(invoice.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# POST - Créer une nouvelle facture
@invoices_bp.route('', methods=['POST'])
def create_invoice():
    try:
        data = request.json
        
        # Vérifier si la commande existe
        order = Order.query.get(data['order_id'])
        if not order:
            return jsonify({'error': 'Commande non trouvée'}), 404
        
        # Générer le numéro de facture
        invoice_number = generate_invoice_number()
        
        # Calculer la date d'échéance
        payment_days = data.get('payment_days', 30)
        due_date = datetime.now() + timedelta(days=payment_days)
        
        # Déterminer le client_id
        if 'client_id' in data:
            client_id = data['client_id']
        elif hasattr(order, 'client_id') and order.client_id:
            client_id = order.client_id
        else:
            # Si pas de client_id, utiliser le premier client disponible ou créer une erreur
            return jsonify({'error': 'client_id est requis'}), 400
        
        # Créer la nouvelle facture
        new_invoice = Invoice(
            invoice_number=invoice_number,
            order_id=data['order_id'],
            client_id=client_id,
            payment_type=data.get('payment_type', 'Espèces'),
            total_amount=data.get('total_amount', float(order.montant_total)),
            paid_amount=data.get('paid_amount', 0.0),
            due_date=due_date,
            status=data.get('status', 'En attente'),
            notes=data.get('notes')
        )
        
        db.session.add(new_invoice)
        db.session.commit()
        
        return jsonify(new_invoice.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# PUT - Mettre à jour une facture
@invoices_bp.route('/<int:invoice_id>', methods=['PUT'])
def update_invoice(invoice_id):
    try:
        invoice = Invoice.query.get(invoice_id)
        if not invoice:
            return jsonify({'error': 'Facture non trouvée'}), 404
        
        data = request.json
        
        if 'payment_type' in data:
            invoice.payment_type = data['payment_type']
        
        if 'paid_amount' in data:
            invoice.paid_amount = data['paid_amount']
            # Mettre à jour le statut automatiquement
            if invoice.paid_amount >= invoice.total_amount:
                invoice.status = 'Payée'
                invoice.payment_date = datetime.now()
            elif invoice.paid_amount > 0:
                invoice.status = 'En attente'
        
        if 'status' in data:
            # Mapper les statuts anglais vers français
            status_map = {
                'PAID': 'Payée',
                'PENDING': 'En attente',
                'OVERDUE': 'En retard',
                'CANCELLED': 'Annulée'
            }
            invoice.status = status_map.get(data['status'], data['status'])
        
        if 'due_date' in data:
            invoice.due_date = datetime.fromisoformat(data['due_date'].replace('Z', '+00:00'))
        
        if 'notes' in data:
            invoice.notes = data['notes']
        
        db.session.commit()
        
        return jsonify(invoice.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# DELETE - Supprimer une facture
@invoices_bp.route('/<int:invoice_id>', methods=['DELETE'])
def delete_invoice(invoice_id):
    try:
        invoice = Invoice.query.get(invoice_id)
        if not invoice:
            return jsonify({'error': 'Facture non trouvée'}), 404
        
        db.session.delete(invoice)
        db.session.commit()
        
        return jsonify({'message': 'Facture supprimée avec succès'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# GET - Statistiques des factures
@invoices_bp.route('/stats', methods=['GET'])
def get_invoice_stats():
    try:
        total_invoices = Invoice.query.count()
        paid = Invoice.query.filter(Invoice.status == 'Payée').count()
        pending = Invoice.query.filter(Invoice.status == 'En attente').count()
        
        # En retard = En attente ET date d'échéance dépassée
        overdue = Invoice.query.filter(
            Invoice.status == 'En attente',
            Invoice.due_date < datetime.now()
        ).count()
        
        # Montants
        total_amount = db.session.query(func.sum(Invoice.total_amount)).scalar() or 0
        paid_amount = db.session.query(func.sum(Invoice.paid_amount)).scalar() or 0
        
        return jsonify({
            'total_invoices': total_invoices,
            'paid': paid,
            'pending': pending,
            'overdue': overdue,
            'total_amount': float(total_amount),
            'paid_amount': float(paid_amount),
            'unpaid_amount': float(total_amount - paid_amount)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500