from flask import Blueprint, request, jsonify
from src.models.user import db, User
from src.routes.auth import token_required, admin_required
from sqlalchemy import or_
from datetime import datetime
import re

users_bp = Blueprint('users', __name__)

def validate_email(email):
    """Valide le format de l'email"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_password(password):
    """Valide la force du mot de passe"""
    if len(password) < 6:
        return False, "Le mot de passe doit contenir au moins 6 caractères"
    if not re.search(r'[A-Za-z]', password):
        return False, "Le mot de passe doit contenir au moins une lettre"
    if not re.search(r'[0-9]', password):
        return False, "Le mot de passe doit contenir au moins un chiffre"
    return True, ""

@users_bp.route('', methods=['GET'])
@token_required
@admin_required
def get_users(current_user):
    """Liste tous les utilisateurs (Admin uniquement)"""
    try:
        search = request.args.get('search', '')
        role_filter = request.args.get('role', '')
        status_filter = request.args.get('status', '')
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 20))
        
        query = User.query
        
        # Recherche par nom, prénom ou email
        if search:
            search_term = f'%{search}%'
            query = query.filter(or_(
                User.nom.ilike(search_term),
                User.prenom.ilike(search_term),
                User.email.ilike(search_term)
            ))
        
        # Filtre par rôle
        if role_filter:
            query = query.filter(User.role == role_filter)
        
        # Filtre par statut
        if status_filter == 'active':
            query = query.filter(User.actif == True)
        elif status_filter == 'inactive':
            query = query.filter(User.actif == False)
        
        # Pagination
        users_paginated = query.order_by(User.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        users_data = []
        for user in users_paginated.items:
            user_dict = user.to_dict()
            # Ne pas inclure le hash du mot de passe
            user_dict.pop('password_hash', None)
            users_data.append(user_dict)
        
        return jsonify({
            'success': True,
            'users': users_data,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': users_paginated.total,
                'pages': users_paginated.pages,
                'has_next': users_paginated.has_next,
                'has_prev': users_paginated.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des utilisateurs: {str(e)}'
        }), 500

@users_bp.route('/<int:user_id>', methods=['GET'])
@token_required
@admin_required
def get_user(current_user, user_id):
    """Détails d'un utilisateur (Admin uniquement)"""
    try:
        user = User.query.get_or_404(user_id)
        user_dict = user.to_dict()
        user_dict.pop('password_hash', None)
        
        return jsonify({
            'success': True,
            'user': user_dict
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération de l\'utilisateur: {str(e)}'
        }), 500

@users_bp.route('', methods=['POST'])
@token_required
@admin_required
def create_user(current_user):
    """Créer un nouvel utilisateur (Admin uniquement)"""
    try:
        data = request.get_json()
        
        # Validation des données requises
        required_fields = ['email', 'password', 'nom', 'prenom', 'role']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'message': f'Le champ {field} est requis'
                }), 400
        
        # Validation de l'email
        if not validate_email(data['email']):
            return jsonify({
                'success': False,
                'message': 'Format d\'email invalide'
            }), 400
        
        # Vérification de l'unicité de l'email
        if User.query.filter_by(email=data['email']).first():
            return jsonify({
                'success': False,
                'message': 'Cet email est déjà utilisé'
            }), 400
        
        # Validation du mot de passe
        is_valid, password_message = validate_password(data['password'])
        if not is_valid:
            return jsonify({
                'success': False,
                'message': password_message
            }), 400
        
        # Validation du rôle
        valid_roles = ['admin', 'commercial']
        if data['role'] not in valid_roles:
            return jsonify({
                'success': False,
                'message': f'Rôle invalide. Rôles autorisés: {", ".join(valid_roles)}'
            }), 400
        
        # Création de l'utilisateur
        user = User(
            email=data['email'],
            nom=data['nom'],
            prenom=data['prenom'],
            role=data['role'],
            telephone=data.get('telephone', ''),
            adresse=data.get('adresse', ''),
            actif=data.get('actif', True)
        )
        user.set_password(data['password'])
        
        db.session.add(user)
        db.session.commit()
        
        user_dict = user.to_dict()
        user_dict.pop('password_hash', None)
        
        return jsonify({
            'success': True,
            'message': 'Utilisateur créé avec succès',
            'user': user_dict
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la création de l\'utilisateur: {str(e)}'
        }), 500

@users_bp.route('/<int:user_id>', methods=['PUT'])
@token_required
@admin_required
def update_user(current_user, user_id):
    """Modifier un utilisateur existant (Admin uniquement)"""
    try:
        user = User.query.get_or_404(user_id)
        data = request.get_json()
        
        # Vérification de l'unicité de l'email (si modifié)
        if data.get('email') and data['email'] != user.email:
            if not validate_email(data['email']):
                return jsonify({
                    'success': False,
                    'message': 'Format d\'email invalide'
                }), 400
            
            if User.query.filter_by(email=data['email']).first():
                return jsonify({
                    'success': False,
                    'message': 'Cet email est déjà utilisé'
                }), 400
        
        # Validation du rôle (si modifié)
        if data.get('role'):
            valid_roles = ['admin', 'commercial']
            if data['role'] not in valid_roles:
                return jsonify({
                    'success': False,
                    'message': f'Rôle invalide. Rôles autorisés: {", ".join(valid_roles)}'
                }), 400
        
        # Mise à jour des champs
        if 'email' in data:
            user.email = data['email']
        if 'nom' in data:
            user.nom = data['nom']
        if 'prenom' in data:
            user.prenom = data['prenom']
        if 'role' in data:
            user.role = data['role']
        if 'telephone' in data:
            user.telephone = data['telephone']
        if 'adresse' in data:
            user.adresse = data['adresse']
        if 'actif' in data:
            user.actif = data['actif']
        
        # Mise à jour du mot de passe (si fourni)
        if data.get('password'):
            is_valid, password_message = validate_password(data['password'])
            if not is_valid:
                return jsonify({
                    'success': False,
                    'message': password_message
                }), 400
            user.set_password(data['password'])
        
        user.updated_at = datetime.utcnow()
        db.session.commit()
        
        user_dict = user.to_dict()
        user_dict.pop('password_hash', None)
        
        return jsonify({
            'success': True,
            'message': 'Utilisateur modifié avec succès',
            'user': user_dict
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la modification de l\'utilisateur: {str(e)}'
        }), 500

@users_bp.route('/<int:user_id>', methods=['DELETE'])
@token_required
@admin_required
def delete_user(current_user, user_id):
    """Supprimer un utilisateur (Admin uniquement)"""
    try:
        user = User.query.get_or_404(user_id)
        
        # Empêcher la suppression de son propre compte
        if user.id == current_user.id:
            return jsonify({
                'success': False,
                'message': 'Vous ne pouvez pas supprimer votre propre compte'
            }), 400
        
        # Vérifier s'il y a des commandes liées (si applicable)
        # TODO: Ajouter la vérification des relations avec les commandes
        
        db.session.delete(user)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Utilisateur supprimé avec succès'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la suppression de l\'utilisateur: {str(e)}'
        }), 500

@users_bp.route('/<int:user_id>/toggle-status', methods=['POST'])
@token_required
@admin_required
def toggle_user_status(current_user, user_id):
    """Activer/désactiver un utilisateur (Admin uniquement)"""
    try:
        user = User.query.get_or_404(user_id)
        
        # Empêcher la désactivation de son propre compte
        if user.id == current_user.id:
            return jsonify({
                'success': False,
                'message': 'Vous ne pouvez pas désactiver votre propre compte'
            }), 400
        
        user.actif = not user.actif
        user.updated_at = datetime.utcnow()
        db.session.commit()
        
        status = 'activé' if user.actif else 'désactivé'
        
        return jsonify({
            'success': True,
            'message': f'Utilisateur {status} avec succès',
            'user': {
                'id': user.id,
                'actif': user.actif
            }
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors du changement de statut: {str(e)}'
        }), 500

@users_bp.route('/stats', methods=['GET'])
@token_required
@admin_required
def get_users_stats(current_user):
    """Statistiques des utilisateurs (Admin uniquement)"""
    try:
        total_users = User.query.count()
        active_users = User.query.filter_by(actif=True).count()
        inactive_users = User.query.filter_by(actif=False).count()
        
        # Répartition par rôle
        admin_count = User.query.filter_by(role='admin').count()
        commercial_count = User.query.filter_by(role='commercial').count()
        
        # Utilisateurs récents (derniers 30 jours)
        from datetime import timedelta
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        recent_users = User.query.filter(User.created_at >= thirty_days_ago).count()
        
        # Dernière connexion (simulation - à implémenter avec un système de tracking)
        # Pour l'instant, on utilise la date de mise à jour
        recent_activity = User.query.filter(
            User.updated_at >= thirty_days_ago,
            User.actif == True
        ).count()
        
        return jsonify({
            'success': True,
            'stats': {
                'total_users': total_users,
                'active_users': active_users,
                'inactive_users': inactive_users,
                'recent_users': recent_users,
                'recent_activity': recent_activity,
                'roles': {
                    'admin': admin_count,
                    'commercial': commercial_count
                }
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des statistiques: {str(e)}'
        }), 500

@users_bp.route('/profile', methods=['GET'])
@token_required
def get_profile(current_user):
    """Récupérer le profil de l'utilisateur connecté"""
    try:
        user_dict = current_user.to_dict()
        user_dict.pop('password_hash', None)
        
        return jsonify({
            'success': True,
            'user': user_dict
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération du profil: {str(e)}'
        }), 500

@users_bp.route('/profile', methods=['PUT'])
@token_required
def update_profile(current_user):
    """Modifier le profil de l'utilisateur connecté"""
    try:
        data = request.get_json()
        
        # Vérification de l'unicité de l'email (si modifié)
        if data.get('email') and data['email'] != current_user.email:
            if not validate_email(data['email']):
                return jsonify({
                    'success': False,
                    'message': 'Format d\'email invalide'
                }), 400
            
            if User.query.filter_by(email=data['email']).first():
                return jsonify({
                    'success': False,
                    'message': 'Cet email est déjà utilisé'
                }), 400
        
        # Mise à jour des champs autorisés
        if 'email' in data:
            current_user.email = data['email']
        if 'nom' in data:
            current_user.nom = data['nom']
        if 'prenom' in data:
            current_user.prenom = data['prenom']
        if 'telephone' in data:
            current_user.telephone = data['telephone']
        if 'adresse' in data:
            current_user.adresse = data['adresse']
        
        # Mise à jour du mot de passe (si fourni)
        if data.get('password'):
            is_valid, password_message = validate_password(data['password'])
            if not is_valid:
                return jsonify({
                    'success': False,
                    'message': password_message
                }), 400
            current_user.set_password(data['password'])
        
        current_user.updated_at = datetime.utcnow()
        db.session.commit()
        
        user_dict = current_user.to_dict()
        user_dict.pop('password_hash', None)
        
        return jsonify({
            'success': True,
            'message': 'Profil modifié avec succès',
            'user': user_dict
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la modification du profil: {str(e)}'
        }), 500

