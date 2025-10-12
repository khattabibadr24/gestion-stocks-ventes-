from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.client import Client

clients_bp = Blueprint('clients', __name__)

@clients_bp.route('', methods=['GET'])  # ← CHANGÉ : '/' vers ''
def get_clients():
    """Récupérer tous les clients avec recherche optionnelle"""
    try:
        search = request.args.get('search', '').strip()
        
        if search:
            # Recherche sur nom, prénom, email ou entreprise
            clients = Client.query.filter(
                db.or_(
                    Client.nom.ilike(f'%{search}%'),
                    Client.prenom.ilike(f'%{search}%'),
                    Client.email.ilike(f'%{search}%'),
                    Client.entreprise.ilike(f'%{search}%')
                )
            ).order_by(Client.created_at.desc()).all()
        else:
            clients = Client.query.order_by(Client.created_at.desc()).all()
        
        return jsonify({
            'success': True,
            'clients': [client.to_dict() for client in clients],
            'total': len(clients)
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@clients_bp.route('/<int:client_id>', methods=['GET'])
def get_client(client_id):
    """Récupérer un client spécifique"""
    try:
        client = Client.query.get(client_id)
        
        if not client:
            return jsonify({
                'success': False,
                'error': 'Client non trouvé'
            }), 404
        
        return jsonify({
            'success': True,
            'client': client.to_dict()
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@clients_bp.route('', methods=['POST'])  # ← CHANGÉ : '/' vers ''
def create_client():
    """Créer un nouveau client"""
    try:
        data = request.get_json()
        
        # Validation des champs requis
        required_fields = ['nom', 'prenom', 'email']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'error': f'Le champ {field} est requis'
                }), 400
        
        # Vérifier si l'email existe déjà
        existing_client = Client.query.filter_by(email=data['email']).first()
        if existing_client:
            return jsonify({
                'success': False,
                'error': 'Cet email est déjà utilisé'
            }), 400
        
        # Créer le nouveau client
        client = Client(
            nom=data.get('nom'),
            prenom=data.get('prenom'),
            email=data.get('email'),
            telephone=data.get('telephone', ''),
            adresse=data.get('adresse', ''),
            ville=data.get('ville', ''),
            code_postal=data.get('code_postal', ''),
            pays=data.get('pays', 'Maroc'),
            entreprise=data.get('entreprise', ''),
            note=data.get('note', '')
        )
        
        db.session.add(client)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Client créé avec succès',
            'client': client.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@clients_bp.route('/<int:client_id>', methods=['PUT'])
def update_client(client_id):
    """Mettre à jour un client"""
    try:
        data = request.get_json()
        
        # Validation des champs requis
        required_fields = ['nom', 'prenom', 'email']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'error': f'Le champ {field} est requis'
                }), 400
        
        # Récupérer le client
        client = Client.query.get(client_id)
        if not client:
            return jsonify({
                'success': False,
                'error': 'Client non trouvé'
            }), 404
        
        # Vérifier si l'email est déjà utilisé par un autre client
        existing_client = Client.query.filter(
            Client.email == data['email'],
            Client.id != client_id
        ).first()
        
        if existing_client:
            return jsonify({
                'success': False,
                'error': 'Cet email est déjà utilisé par un autre client'
            }), 400
        
        # Mettre à jour les champs
        client.nom = data.get('nom')
        client.prenom = data.get('prenom')
        client.email = data.get('email')
        client.telephone = data.get('telephone', '')
        client.adresse = data.get('adresse', '')
        client.ville = data.get('ville', '')
        client.code_postal = data.get('code_postal', '')
        client.pays = data.get('pays', 'Maroc')
        client.entreprise = data.get('entreprise', '')
        client.note = data.get('note', '')
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Client mis à jour avec succès',
            'client': client.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@clients_bp.route('/<int:client_id>', methods=['DELETE'])
def delete_client(client_id):
    """Supprimer un client"""
    try:
        client = Client.query.get(client_id)
        
        if not client:
            return jsonify({
                'success': False,
                'error': 'Client non trouvé'
            }), 404
        
        db.session.delete(client)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Client supprimé avec succès'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500