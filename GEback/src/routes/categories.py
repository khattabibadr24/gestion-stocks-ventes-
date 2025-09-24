from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.category import Category
from src.routes.auth import token_required, admin_required
from sqlalchemy import or_

categories_bp = Blueprint('categories', __name__)

@categories_bp.route('', methods=['GET'])
@token_required
def get_categories(current_user):
    """Liste toutes les catégories"""
    try:
        search = request.args.get('search', '')
        
        query = Category.query
        
        # Recherche par nom
        if search:
            query = query.filter(Category.nom.ilike(f'%{search}%'))
        
        categories = query.order_by(Category.nom).all()
        
        return jsonify({
            'success': True,
            'categories': [category.to_dict() for category in categories]
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des catégories: {str(e)}'
        }), 500

@categories_bp.route('/<int:category_id>', methods=['GET'])
@token_required
def get_category(current_user, category_id):
    """Détails d'une catégorie"""
    try:
        category = Category.query.get_or_404(category_id)
        
        return jsonify({
            'success': True,
            'category': category.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération de la catégorie: {str(e)}'
        }), 500

@categories_bp.route('', methods=['POST'])
@token_required
@admin_required
def create_category(current_user):
    """Créer une nouvelle catégorie (Admin uniquement)"""
    try:
        data = request.get_json()
        
        # Validation des données requises
        if not data.get('nom'):
            return jsonify({
                'success': False,
                'message': 'Le nom de la catégorie est requis'
            }), 400
        
        # Vérification de l'unicité du nom
        if Category.query.filter_by(nom=data['nom']).first():
            return jsonify({
                'success': False,
                'message': 'Cette catégorie existe déjà'
            }), 400
        
        # Création de la catégorie
        category = Category(
            nom=data['nom'],
            description=data.get('description', ''),
            couleur=data.get('couleur', '#2563EB'),
            icone=data.get('icone', 'Package')
        )
        
        db.session.add(category)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Catégorie créée avec succès',
            'category': category.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la création de la catégorie: {str(e)}'
        }), 500

@categories_bp.route('/<int:category_id>', methods=['PUT'])
@token_required
@admin_required
def update_category(current_user, category_id):
    """Modifier une catégorie existante (Admin uniquement)"""
    try:
        category = Category.query.get_or_404(category_id)
        data = request.get_json()
        
        # Vérification de l'unicité du nom (si modifié)
        if data.get('nom') and data['nom'] != category.nom:
            if Category.query.filter_by(nom=data['nom']).first():
                return jsonify({
                    'success': False,
                    'message': 'Cette catégorie existe déjà'
                }), 400
        
        # Mise à jour des champs
        if 'nom' in data:
            category.nom = data['nom']
        if 'description' in data:
            category.description = data['description']
        if 'couleur' in data:
            category.couleur = data['couleur']
        if 'icone' in data:
            category.icone = data['icone']
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Catégorie modifiée avec succès',
            'category': category.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la modification de la catégorie: {str(e)}'
        }), 500

@categories_bp.route('/<int:category_id>', methods=['DELETE'])
@token_required
@admin_required
def delete_category(current_user, category_id):
    """Supprimer une catégorie (Admin uniquement)"""
    try:
        category = Category.query.get_or_404(category_id)
        
        # Vérification qu'il n'y a pas de produits liés
        if category.products:
            return jsonify({
                'success': False,
                'message': f'Impossible de supprimer cette catégorie car elle contient {len(category.products)} produit(s)'
            }), 400
        
        db.session.delete(category)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Catégorie supprimée avec succès'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la suppression de la catégorie: {str(e)}'
        }), 500

@categories_bp.route('/stats', methods=['GET'])
@token_required
@admin_required
def get_categories_stats(current_user):
    """Statistiques des catégories (Admin uniquement)"""
    try:
        categories = Category.query.all()
        
        stats = []
        for category in categories:
            total_stock = sum(product.stock_disponible for product in category.products)
            total_value = sum(product.stock_disponible * float(product.prix_unitaire) for product in category.products)
            
            stats.append({
                'category': category.to_dict(),
                'total_products': len(category.products),
                'total_stock': total_stock,
                'total_value': round(total_value, 2)
            })
        
        return jsonify({
            'success': True,
            'stats': stats
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des statistiques: {str(e)}'
        }), 500

