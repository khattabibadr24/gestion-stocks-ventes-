from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.product import Product
from src.routes.auth import token_required, admin_required
from sqlalchemy import or_
from werkzeug.utils import secure_filename
from src.utils.image_converter import save_product_image
import os

products_bp = Blueprint('products', __name__)

@products_bp.route('', methods=['GET'])
@token_required
@admin_required
def get_products(current_user):
    """Liste tous les produits (Admin uniquement)"""
    try:
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 10, type=int)
        search = request.args.get('search', '')
        
        query = Product.query
        
        # Recherche par nom ou référence
        if search:
            query = query.filter(
                or_(
                    Product.nom.ilike(f'%{search}%'),
                    Product.reference.ilike(f'%{search}%')
                )
            )
        
        # Pagination
        products = query.paginate(
            page=page, 
            per_page=limit, 
            error_out=False
        )
        
        return jsonify({
            'success': True,
            'products': [product.to_dict() for product in products.items],
            'pagination': {
                'page': page,
                'pages': products.pages,
                'per_page': limit,
                'total': products.total
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des produits: {str(e)}'
        }), 500

@products_bp.route('/<int:product_id>', methods=['GET'])
@token_required
def get_product(current_user, product_id):
    """Détails d'un produit"""
    try:
        product = Product.query.get_or_404(product_id)
        
        return jsonify({
            'success': True,
            'product': product.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération du produit: {str(e)}'
        }), 500

@products_bp.route('', methods=['POST'])
@token_required
@admin_required
def create_product(current_user):
    """Créer un nouveau produit avec support JSON et FormData"""
    try:
        # ✅ Détecter si c'est JSON ou FormData
        if request.is_json:
            # Cas 1: Requête JSON (sans fichier)
            data = request.get_json()
            image_file = None
        else:
            # Cas 2: Requête FormData (avec fichier possible)
            data = request.form
            image_file = request.files.get('image')
        
        # Validation des données requises
        required_fields = ['nom', 'reference', 'stock_disponible', 'prix_unitaire']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'message': f'Le champ {field} est requis'
                }), 400
        
        # Vérification de l'unicité de la référence
        if Product.query.filter_by(reference=data['reference']).first():
            return jsonify({
                'success': False,
                'message': 'Cette référence existe déjà'
            }), 400
        
        # Création du produit
        product = Product(
            nom=data['nom'],
            reference=data['reference'],
            designation=data.get('designation', ''),
            stock_disponible=int(data['stock_disponible']),
            prix_unitaire=float(data['prix_unitaire']),
            stock_minimum=int(data.get('stock_minimum', 10)),
            category_id=int(data['category_id']) if data.get('category_id') else None
        )
        
        # 🔥 Gérer l'upload d'image avec conversion WebP (seulement si présent)
        if image_file and image_file.filename != '':
            try:
                # Convertir et sauvegarder en WebP
                image_path = save_product_image(
                    image_file, 
                    filename_prefix=secure_filename(data['reference'])
                )
                product.image_url = image_path
                print(f"✅ Image convertie en WebP: {image_path}")
            except Exception as e:
                print(f"⚠️ Erreur image: {e}")
        
        db.session.add(product)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Produit créé avec succès',
            'product': product.to_dict()
        }), 201
        
    except ValueError as e:
        return jsonify({
            'success': False,
            'message': 'Données numériques invalides'
        }), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la création du produit: {str(e)}'
        }), 500

@products_bp.route('/<int:product_id>', methods=['PUT'])
@token_required
@admin_required
def update_product(current_user, product_id):
    """Modifier un produit existant avec support JSON et FormData"""
    try:
        product = Product.query.get_or_404(product_id)
        
        # ✅ Détecter si c'est JSON ou FormData
        if request.is_json:
            # Cas 1: Requête JSON (sans fichier)
            data = request.get_json()
            image_file = None
        else:
            # Cas 2: Requête FormData (avec fichier possible)
            data = request.form
            image_file = request.files.get('image')
        
        # Vérification de l'unicité de la référence (si modifiée)
        if data.get('reference') and data['reference'] != product.reference:
            if Product.query.filter_by(reference=data['reference']).first():
                return jsonify({
                    'success': False,
                    'message': 'Cette référence existe déjà'
                }), 400
        
        # Mise à jour des champs
        if 'nom' in data:
            product.nom = data['nom']
        if 'reference' in data:
            product.reference = data['reference']
        if 'designation' in data:
            product.designation = data['designation']
        if 'stock_disponible' in data:
            product.stock_disponible = int(data['stock_disponible'])
        if 'stock_minimum' in data:
            product.stock_minimum = int(data['stock_minimum'])
        if 'prix_unitaire' in data:
            product.prix_unitaire = float(data['prix_unitaire'])
        if 'category_id' in data:
            product.category_id = int(data['category_id']) if data['category_id'] else None
        
        # 🔥 Gérer la nouvelle image (seulement si FormData)
        if image_file and image_file.filename != '':
            try:
                # Supprimer l'ancienne image si elle existe
                if product.image_url:
                    old_image_path = os.path.join('src/static', product.image_url.lstrip('/'))
                    if os.path.exists(old_image_path):
                        os.remove(old_image_path)
                        print(f"🗑️ Ancienne image supprimée: {old_image_path}")
                
                # Convertir et sauvegarder la nouvelle image
                image_path = save_product_image(
                    image_file,
                    filename_prefix=secure_filename(product.reference)
                )
                product.image_url = image_path
                print(f"✅ Nouvelle image WebP: {image_path}")
                
            except Exception as e:
                print(f"⚠️ Erreur mise à jour image: {e}")
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Produit modifié avec succès',
            'product': product.to_dict()
        }), 200
        
    except ValueError as e:
        return jsonify({
            'success': False,
            'message': 'Données numériques invalides'
        }), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la modification du produit: {str(e)}'
        }), 500

@products_bp.route('/<int:product_id>', methods=['DELETE'])
@token_required
@admin_required
def delete_product(current_user, product_id):
    """Supprimer un produit (Admin uniquement)"""
    try:
        product = Product.query.get_or_404(product_id)
        
        # Vérification qu'il n'y a pas de commandes liées
        if product.order_items:
            return jsonify({
                'success': False,
                'message': 'Impossible de supprimer ce produit car il est lié à des commandes'
            }), 400
        
        # Supprimer l'image associée
        if product.image_url:
            image_path = os.path.join('src/static', product.image_url.lstrip('/'))
            if os.path.exists(image_path):
                os.remove(image_path)
                print(f"🗑️ Image supprimée: {image_path}")
        
        db.session.delete(product)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Produit supprimé avec succès'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la suppression du produit: {str(e)}'
        }), 500

@products_bp.route('/low-stock', methods=['GET'])
@token_required
@admin_required
def get_low_stock_products(current_user):
    """Produits avec stock faible (Admin uniquement)"""
    try:
        threshold = request.args.get('threshold', 10, type=int)
        
        products = Product.query.filter(Product.stock_disponible <= threshold).all()
        
        return jsonify({
            'success': True,
            'products': [product.to_dict() for product in products],
            'count': len(products)
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des produits en stock faible: {str(e)}'
        }), 500


@products_bp.route('/stats', methods=['GET'])
@token_required
@admin_required
def get_products_stats(current_user):
    """Statistiques détaillées des produits (Admin uniquement)"""
    try:
        from src.models.category import Category
        from sqlalchemy import func
        
        # Statistiques générales
        total_products = Product.query.filter_by(actif=True).count()
        total_stock_value = db.session.query(
            func.sum(Product.stock_disponible * Product.prix_unitaire)
        ).filter_by(actif=True).scalar() or 0
        
        # Produits en rupture de stock
        out_of_stock = Product.query.filter(
            Product.stock_disponible <= 0,
            Product.actif == True
        ).count()
        
        # Produits en stock faible
        low_stock = Product.query.filter(
            Product.stock_disponible <= Product.stock_minimum,
            Product.stock_disponible > 0,
            Product.actif == True
        ).count()
        
        # Répartition par catégorie
        categories_stats = db.session.query(
            Category.nom,
            Category.couleur,
            Category.icone,
            func.count(Product.id).label('count'),
            func.sum(Product.stock_disponible).label('total_stock'),
            func.sum(Product.stock_disponible * Product.prix_unitaire).label('total_value')
        ).outerjoin(Product).group_by(Category.id).all()
        
        # Top 10 produits par valeur de stock
        top_products = db.session.query(
            Product,
            (Product.stock_disponible * Product.prix_unitaire).label('stock_value')
        ).filter_by(actif=True).order_by(
            (Product.stock_disponible * Product.prix_unitaire).desc()
        ).limit(10).all()
        
        return jsonify({
            'success': True,
            'stats': {
                'general': {
                    'total_products': total_products,
                    'total_stock_value': float(total_stock_value),
                    'out_of_stock': out_of_stock,
                    'low_stock': low_stock
                },
                'categories': [
                    {
                        'nom': stat.nom,
                        'couleur': stat.couleur,
                        'icone': stat.icone,
                        'count': stat.count or 0,
                        'total_stock': stat.total_stock or 0,
                        'total_value': float(stat.total_value or 0)
                    }
                    for stat in categories_stats
                ],
                'top_products': [
                    {
                        'product': product.to_dict(),
                        'stock_value': float(stock_value)
                    }
                    for product, stock_value in top_products
                ]
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des statistiques: {str(e)}'
        }), 500

@products_bp.route('/export', methods=['GET'])
@token_required
@admin_required
def export_products(current_user):
    """Exporter la liste des produits en CSV (Admin uniquement)"""
    try:
        import csv
        import io
        from flask import make_response
        
        products = Product.query.filter_by(actif=True).all()
        
        output = io.StringIO()
        writer = csv.writer(output)
        
        # En-têtes
        writer.writerow([
            'ID', 'Nom', 'Référence', 'Désignation', 'Stock Disponible', 
            'Stock Minimum', 'Prix Unitaire', 'Catégorie', 'Statut Stock'
        ])
        
        # Données
        for product in products:
            writer.writerow([
                product.id,
                product.nom,
                product.reference,
                product.designation or '',
                product.stock_disponible,
                product.stock_minimum,
                float(product.prix_unitaire),
                product.category.nom if product.category else '',
                product.get_stock_status()['label']
            ])
        
        output.seek(0)
        
        response = make_response(output.getvalue())
        response.headers['Content-Type'] = 'text/csv'
        response.headers['Content-Disposition'] = 'attachment; filename=produits.csv'
        
        return response
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de l\'export: {str(e)}'
        }), 500

@products_bp.route('/bulk-update', methods=['POST'])
@token_required
@admin_required
def bulk_update_products(current_user):
    """Mise à jour en lot des produits (Admin uniquement)"""
    try:
        data = request.get_json()
        updates = data.get('updates', [])
        
        if not updates:
            return jsonify({
                'success': False,
                'message': 'Aucune mise à jour fournie'
            }), 400
        
        updated_count = 0
        errors = []
        
        for update in updates:
            try:
                product_id = update.get('id')
                if not product_id:
                    continue
                
                product = Product.query.get(product_id)
                if not product:
                    errors.append(f'Produit {product_id} non trouvé')
                    continue
                
                # Mise à jour des champs
                if 'stock_disponible' in update:
                    product.stock_disponible = int(update['stock_disponible'])
                if 'stock_minimum' in update:
                    product.stock_minimum = int(update['stock_minimum'])
                if 'prix_unitaire' in update:
                    product.prix_unitaire = float(update['prix_unitaire'])
                if 'category_id' in update:
                    product.category_id = update['category_id']
                if 'actif' in update:
                    product.actif = bool(update['actif'])
                
                updated_count += 1
                
            except Exception as e:
                errors.append(f'Erreur produit {product_id}: {str(e)}')
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'{updated_count} produit(s) mis à jour',
            'updated_count': updated_count,
            'errors': errors
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la mise à jour en lot: {str(e)}'
        }), 500



@products_bp.route('/catalog', methods=['GET'])
@token_required
def get_products_catalog(current_user):
    """Catalogue produits pour les commerciaux (lecture seule)"""
    try:
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 20, type=int)
        search = request.args.get('search', '')
        category_id = request.args.get('category_id', type=int)
        
        query = Product.query.filter(Product.stock_disponible > 0)  # Seulement les produits en stock
        
        # Recherche par nom ou référence
        if search:
            query = query.filter(
                or_(
                    Product.nom.ilike(f'%{search}%'),
                    Product.reference.ilike(f'%{search}%')
                )
            )
        
        # Filtrage par catégorie
        if category_id:
            query = query.filter(Product.category_id == category_id)
        
        # Tri par nom
        query = query.order_by(Product.nom)
        
        # Pagination
        products = query.paginate(
            page=page, 
            per_page=limit, 
            error_out=False
        )
        
        return jsonify({
            'success': True,
            'products': [product.to_dict() for product in products.items],
            'pagination': {
                'page': page,
                'pages': products.pages,
                'per_page': limit,
                'total': products.total
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération du catalogue: {str(e)}'
        }), 500

@products_bp.route('/available', methods=['GET'])
@token_required
def get_available_products(current_user):
    """Produits disponibles pour passer commande (Commercial)"""
    try:
        # Seulement les produits avec stock > 0
        products = Product.query.filter(Product.stock_disponible > 0).order_by(Product.nom).all()
        
        return jsonify({
            'success': True,
            'products': [product.to_dict() for product in products]
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des produits disponibles: {str(e)}'
        }), 500