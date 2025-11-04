from flask import Blueprint, request, jsonify
from src.models.user import db, User
from src.models.notification import Notification
from src.routes.auth import token_required
from datetime import datetime

notifications_bp = Blueprint('notifications', __name__)

@notifications_bp.route('', methods=['GET'])
@token_required
def get_notifications(current_user):
    """Récupérer les notifications de l'utilisateur connecté"""
    try:
        # Paramètres de pagination
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 20, type=int)
        unread_only = request.args.get('unread_only', 'false').lower() == 'true'
        
        # Query de base
        query = Notification.query.filter_by(user_id=current_user.id)
        
        # Filtrer par non lues si demandé
        if unread_only:
            query = query.filter_by(lue=False)
        
        # Trier par date décroissante
        query = query.order_by(Notification.created_at.desc())
        
        # Pagination
        notifications = query.paginate(
            page=page,
            per_page=limit,
            error_out=False
        )
        
        return jsonify({
            'success': True,
            'notifications': [notif.to_dict() for notif in notifications.items],
            'pagination': {
                'page': page,
                'pages': notifications.pages,
                'per_page': limit,
                'total': notifications.total
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des notifications: {str(e)}'
        }), 500

@notifications_bp.route('/count', methods=['GET'])
@token_required
def get_notifications_count(current_user):
    """Compter les notifications non lues"""
    try:
        unread_count = Notification.query.filter_by(
            user_id=current_user.id,
            lue=False
        ).count()
        
        return jsonify({
            'success': True,
            'unread_count': unread_count
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur: {str(e)}'
        }), 500

@notifications_bp.route('/<int:notification_id>/read', methods=['PUT'])
@token_required
def mark_notification_read(current_user, notification_id):
    """Marquer une notification comme lue"""
    try:
        notification = Notification.query.get_or_404(notification_id)
        
        # Vérifier que c'est bien la notification de l'utilisateur
        if notification.user_id != current_user.id:
            return jsonify({
                'success': False,
                'message': 'Non autorisé'
            }), 403
        
        notification.lue = True
        notification.read_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Notification marquée comme lue',
            'notification': notification.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur: {str(e)}'
        }), 500

@notifications_bp.route('/read-all', methods=['PUT'])
@token_required
def mark_all_read(current_user):
    """Marquer toutes les notifications comme lues"""
    try:
        notifications = Notification.query.filter_by(
            user_id=current_user.id,
            lue=False
        ).all()
        
        for notif in notifications:
            notif.lue = True
            notif.read_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'{len(notifications)} notification(s) marquée(s) comme lue(s)'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur: {str(e)}'
        }), 500

@notifications_bp.route('/<int:notification_id>', methods=['DELETE'])
@token_required
def delete_notification(current_user, notification_id):
    """Supprimer une notification"""
    try:
        notification = Notification.query.get_or_404(notification_id)
        
        # Vérifier que c'est bien la notification de l'utilisateur
        if notification.user_id != current_user.id:
            return jsonify({
                'success': False,
                'message': 'Non autorisé'
            }), 403
        
        db.session.delete(notification)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Notification supprimée'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur: {str(e)}'
        }), 500

# Fonction utilitaire pour créer une notification
def create_notification(user_id, titre, message, type='info', order_id=None):
    """Créer une nouvelle notification avec logs de debug"""
    print(f"      🔔 create_notification() appelée:")
    print(f"         - user_id: {user_id}")
    print(f"         - titre: {titre}")
    print(f"         - message: {message[:50]}...")
    
    try:
        notification = Notification(
            user_id=user_id,
            titre=titre,
            message=message,
            type=type,
            order_id=order_id,
            lue=False,
            created_at=datetime.utcnow()
        )
        
        db.session.add(notification)
        db.session.commit()
        
        print(f"         ✅ Notification #{notification.id} créée et commitée")
        return notification
        
    except Exception as e:
        db.session.rollback()
        print(f"         ❌ Erreur : {e}")
        import traceback
        traceback.print_exc()
        return None