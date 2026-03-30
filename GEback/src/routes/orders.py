from flask import Blueprint, request, jsonify, send_file
from src.models.user import db
from src.models.product import Product
from src.models.order import Order, OrderItem
from src.routes.auth import token_required, admin_required
from datetime import datetime
import os
from src.routes.notifications import create_notification
from src.models.user import User
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import inch

orders_bp = Blueprint('orders', __name__)

def generate_order_pdf(order):
    """Génère un PDF pour une commande"""
    try:
        # Création du dossier pdfs s'il n'existe pas
        pdf_dir = os.path.join(os.path.dirname(__file__), '..', 'static', 'pdfs')
        os.makedirs(pdf_dir, exist_ok=True)
        
        # Nom du fichier PDF
        filename = f"commande_{order.id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        filepath = os.path.join(pdf_dir, filename)
        
        # Création du document PDF
        doc = SimpleDocTemplate(filepath, pagesize=A4)
        story = []
        
        # Styles
        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=18,
            spaceAfter=30,
            alignment=1  # Centré
        )
        
        # Titre
        story.append(Paragraph("Bon De Commande", title_style))
        story.append(Spacer(1, 20))
        
        # Informations de la commande
        info_data = [
            ['Numéro de commande:', f"CMD-{order.id:06d}"],
            ['Date:', order.date_commande.strftime('%d/%m/%Y %H:%M')],
            ['Commercial:', f"{order.commercial.prenom} {order.commercial.nom}"],
            ['Montant total:', f"{order.montant_total:.2f} MAD"],
        ]
        
        info_table = Table(info_data, colWidths=[2*inch, 3*inch])
        info_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        
        story.append(info_table)
        story.append(Spacer(1, 30))
        
        # Tableau des articles
        story.append(Paragraph("Détail des articles commandés", styles['Heading2']))
        story.append(Spacer(1, 10))
        
        # En-têtes du tableau
        table_data = [['Référence', 'Nom', 'Quantité', 'Prix unitaire', 'Total']]
        
        # Lignes des articles
        for item in order.items:
            table_data.append([
                item.product.reference,
                item.product.nom,
                str(item.quantite),
                f"{item.prix_unitaire:.2f} MAD",
                f"{item.total_ligne:.2f} MAD"
            ])
        
        # Ligne de total
        table_data.append(['', '', '', 'TOTAL:', f"{order.montant_total:.2f} MAD"])
        
        # Création du tableau
        table = Table(table_data, colWidths=[1.2*inch, 2.5*inch, 1*inch, 1.3*inch, 1.3*inch])
        table.setStyle(TableStyle([
            # En-tête
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            
            # Corps du tableau
            ('FONTNAME', (0, 1), (-1, -2), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -2), 9),
            ('GRID', (0, 0), (-1, -2), 1, colors.black),
            
            # Ligne de total
            ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, -1), (-1, -1), 11),
            ('BACKGROUND', (0, -1), (-1, -1), colors.lightgrey),
            ('GRID', (0, -1), (-1, -1), 1, colors.black),
        ]))
        
        story.append(table)
        story.append(Spacer(1, 30))
        
        # Pied de page
        story.append(Paragraph("Signature", styles['Normal']))
        
        # Construction du PDF
        doc.build(story)
        
        # Retour du chemin relatif pour la base de données
        return f"/static/pdfs/{filename}"
        
    except Exception as e:
        print(f"Erreur lors de la génération du PDF: {str(e)}")
        return None

@orders_bp.route('', methods=['GET'])
@token_required
def get_orders(current_user):
    """Liste des commandes"""
    try:
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 10, type=int)
        status = request.args.get('status', '')
        date_from = request.args.get('date_from', '')
        date_to = request.args.get('date_to', '')
        
        query = Order.query
        
        # Filtrage par utilisateur (commercial ne voit que ses commandes)
        if current_user.role == 'commercial':
            query = query.filter(Order.commercial_id == current_user.id)
        
        # Filtrage par statut
        if status:
            query = query.filter(Order.statut == status)
        
        # Filtrage par date
        if date_from:
            try:
                date_from_obj = datetime.strptime(date_from, '%Y-%m-%d')
                query = query.filter(Order.date_commande >= date_from_obj)
            except ValueError:
                pass
        
        if date_to:
            try:
                date_to_obj = datetime.strptime(date_to, '%Y-%m-%d')
                query = query.filter(Order.date_commande <= date_to_obj)
            except ValueError:
                pass
        
        # Tri par date décroissante
        query = query.order_by(Order.date_commande.desc())
        
        # Pagination
        orders = query.paginate(
            page=page,
            per_page=limit,
            error_out=False
        )
        
        return jsonify({
            'success': True,
            'orders': [order.to_dict() for order in orders.items],
            'pagination': {
                'page': page,
                'pages': orders.pages,
                'per_page': limit,
                'total': orders.total
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des commandes: {str(e)}'
        }), 500

@orders_bp.route('/<int:order_id>', methods=['GET'])
@token_required
def get_order(current_user, order_id):
    """Détails d'une commande"""
    try:
        order = Order.query.get_or_404(order_id)
        
        # Vérification des droits d'accès
        if current_user.role == 'commercial' and order.commercial_id != current_user.id:
            return jsonify({
                'success': False,
                'message': 'Accès refusé à cette commande'
            }), 403
        
        return jsonify({
            'success': True,
            'order': order.to_dict(include_items=True)
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération de la commande: {str(e)}'
        }), 500

@orders_bp.route('', methods=['POST'])
@token_required
def create_order(current_user):
    """Créer une nouvelle commande (Commercial uniquement)"""
    try:
        if current_user.role != 'commercial':
            return jsonify({
                'success': False,
                'message': 'Seuls les commerciaux peuvent passer des commandes'
            }), 403
        
        data = request.get_json()
        
        if not data.get('items') or not isinstance(data['items'], list):
            return jsonify({
                'success': False,
                'message': 'Liste des articles requise'
            }), 400
        
        # Création de la commande
        order = Order(
            commercial_id=current_user.id,
            montant_total=0  # Sera calculé après ajout des articles
        )
        
        db.session.add(order)
        db.session.flush()  # Pour obtenir l'ID de la commande
        
        total_commande = 0
        
        # Ajout des articles à la commande
        for item_data in data['items']:
            if not item_data.get('product_id') or not item_data.get('quantite'):
                return jsonify({
                    'success': False,
                    'message': 'product_id et quantite requis pour chaque article'
                }), 400
            
            product = Product.query.get(item_data['product_id'])
            if not product:
                return jsonify({
                    'success': False,
                    'message': f'Produit {item_data["product_id"]} non trouvé'
                }), 404
            
            quantite = int(item_data['quantite'])
            if quantite <= 0:
                return jsonify({
                    'success': False,
                    'message': 'La quantité doit être positive'
                }), 400
            
            if product.stock_disponible < quantite:
                return jsonify({
                    'success': False,
                    'message': f'Stock insuffisant pour {product.nom} (disponible: {product.stock_disponible})'
                }), 400
            
            # Création de l'article de commande
            order_item = OrderItem(
                order_id=order.id,
                product_id=product.id,
                quantite=quantite,
                prix_unitaire=product.prix_unitaire
            )
            order_item.calculate_total()
            
            db.session.add(order_item)
            total_commande += order_item.total_ligne
            
            # Mise à jour du stock
            product.update_stock(-quantite)
        
        # Mise à jour du total de la commande
        order.montant_total = total_commande
        
        # Génération du PDF
        pdf_path = generate_order_pdf(order)
        if pdf_path:
            order.pdf_path = pdf_path
        
        db.session.commit()
        
        # 🔔 NOTIFICATIONS : Admins + Commercial
        print("=" * 60)
        print(f"✅ Commande #{order.id} créée avec succès")
        print(f"💰 Montant : {order.montant_total:.2f} MAD")
        print(f"👤 Commercial : {current_user.email} ({current_user.prenom} {current_user.nom})")
        print("-" * 60)
        
        try:
            # 1️⃣ Notifier tous les admins
            admins = User.query.filter_by(role='admin').all()
            print(f"📧 Recherche d'admins...")
            print(f"   → {len(admins)} admin(s) trouvé(s)")
            
            if len(admins) == 0:
                print("⚠️  ATTENTION : Aucun admin trouvé dans la base !")
            
            for admin in admins:
                print(f"   → Notification pour admin : {admin.email} (ID: {admin.id})")
                
                try:
                    notification = create_notification(
                        user_id=admin.id,
                        titre='Nouvelle commande reçue',
                        message=f'{current_user.prenom} {current_user.nom} a passé une commande de {order.montant_total:.2f} MAD (Commande #{order.id})',
                        type='info',
                        order_id=order.id
                    )
                    
                    if notification:
                        print(f"      ✅ Notification #{notification.id} créée avec succès")
                    else:
                        print(f"      ❌ create_notification a retourné None")
                        
                except Exception as notif_error:
                    print(f"      ❌ Erreur lors de la création : {notif_error}")
                    import traceback
                    traceback.print_exc()
            
            # 2️⃣ Notifier le commercial (confirmation de sa commande)
            print(f"\n📧 Notification pour le commercial...")
            print(f"   → Commercial : {current_user.email} (ID: {current_user.id})")
            
            try:
                commercial_notification = create_notification(
                    user_id=current_user.id,
                    titre='Commande confirmée',
                    message=f'Votre commande #{order.id} de {order.montant_total:.2f} MAD a été enregistrée avec succès et est en attente de validation.',
                    type='success',
                    order_id=order.id
                )
                
                if commercial_notification:
                    print(f"      ✅ Notification #{commercial_notification.id} créée pour le commercial")
                else:
                    print(f"      ❌ Échec de création pour le commercial")
                    
            except Exception as commercial_notif_error:
                print(f"      ❌ Erreur notification commercial : {commercial_notif_error}")
                import traceback
                traceback.print_exc()
            
        except Exception as e:
            print(f"❌ ERREUR GLOBALE notifications : {e}")
            import traceback
            traceback.print_exc()
        
        print("=" * 60)
        
        return jsonify({
            'success': True,
            'message': 'Commande créée avec succès',
            'order': order.to_dict(include_items=True)
        }), 201
        
    except ValueError as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': 'Données numériques invalides'
        }), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la création de la commande: {str(e)}'
        }), 500

@orders_bp.route('/<int:order_id>/status', methods=['PUT'])
@token_required
@admin_required
def update_order_status(current_user, order_id):
    """Modifier le statut d'une commande (Admin uniquement)"""
    try:
        order = Order.query.get_or_404(order_id)
        data = request.get_json()
        
        if not data.get('statut'):
            return jsonify({
                'success': False,
                'message': 'Statut requis'
            }), 400
        
        valid_statuses = ['en_attente', 'validee', 'rejetee']
        if data['statut'] not in valid_statuses:
            return jsonify({
                'success': False,
                'message': f'Statut invalide. Valeurs autorisées: {", ".join(valid_statuses)}'
            }), 400
        
        old_status = order.statut
        order.statut = data['statut']
        
        # 🔔 Notifier le commercial du changement de statut
        try:
            if data['statut'] == 'validee':
                message = f'Votre commande #{order.id} a été validée ✅'
                titre = 'Commande validée'
                notif_type = 'success'
            elif data['statut'] == 'rejetee':
                message = f'Votre commande #{order.id} a été rejetée ❌'
                titre = 'Commande rejetée'
                notif_type = 'error'
            else:
                message = f'Le statut de votre commande #{order.id} a été mis à jour'
                titre = 'Commande mise à jour'
                notif_type = 'info'
            
            create_notification(
                user_id=order.commercial_id,
                titre=titre,
                message=message,
                type=notif_type,
                order_id=order.id
            )
            
            print(f"✅ Notification envoyée au commercial pour changement de statut")
            
        except Exception as notif_error:
            print(f"⚠️ Erreur notification changement statut : {notif_error}")
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Statut de la commande mis à jour',
            'order': order.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la mise à jour du statut: {str(e)}'
        }), 500

@orders_bp.route('/<int:order_id>/pdf', methods=['GET'])
@token_required
def download_order_pdf(current_user, order_id):
    """Télécharger le PDF d'une commande"""
    try:
        order = Order.query.get_or_404(order_id)
        
        # Vérification des droits d'accès
        if current_user.role == 'commercial' and order.commercial_id != current_user.id:
            return jsonify({
                'success': False,
                'message': 'Accès refusé à cette commande'
            }), 403
        
        if not order.pdf_path:
            # Génération du PDF s'il n'existe pas
            pdf_path = generate_order_pdf(order)
            if pdf_path:
                order.pdf_path = pdf_path
                db.session.commit()
            else:
                return jsonify({
                    'success': False,
                    'message': 'Erreur lors de la génération du PDF'
                }), 500
        
        # Chemin complet du fichier
        full_path = os.path.join(
            os.path.dirname(__file__), 
            '..', 
            'static', 
            'pdfs', 
            os.path.basename(order.pdf_path)
        )
        
        if not os.path.exists(full_path):
            return jsonify({
                'success': False,
                'message': 'Fichier PDF non trouvé'
            }), 404
        
        return send_file(
            full_path,
            as_attachment=True,
            download_name=f"commande_{order.id}.pdf",
            mimetype='application/pdf'
        )
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors du téléchargement du PDF: {str(e)}'
        }), 500

@orders_bp.route('/stats', methods=['GET'])
@token_required
def get_order_stats(current_user):
    """Statistiques des commandes"""
    try:
        if current_user.role == 'admin':
            # Stats globales pour admin
            total_orders = Order.query.count()
            pending_orders = Order.query.filter_by(statut='en_attente').count()
            validated_orders = Order.query.filter_by(statut='validee').count()
            rejected_orders = Order.query.filter_by(statut='rejetee').count()
            
            # Chiffre d'affaires total
            total_revenue = db.session.query(db.func.sum(Order.montant_total)).filter_by(statut='validee').scalar() or 0
            
        else:
            # Stats personnelles pour commercial
            total_orders = Order.query.filter_by(commercial_id=current_user.id).count()
            pending_orders = Order.query.filter_by(commercial_id=current_user.id, statut='en_attente').count()
            validated_orders = Order.query.filter_by(commercial_id=current_user.id, statut='validee').count()
            rejected_orders = Order.query.filter_by(commercial_id=current_user.id, statut='rejetee').count()
            
            # Chiffre d'affaires personnel
            total_revenue = db.session.query(db.func.sum(Order.montant_total)).filter_by(
                commercial_id=current_user.id, 
                statut='validee'
            ).scalar() or 0
        
        return jsonify({
            'success': True,
            'stats': {
                'total_orders': total_orders,
                'pending_orders': pending_orders,
                'validated_orders': validated_orders,
                'rejected_orders': rejected_orders,
                'total_revenue': float(total_revenue)
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des statistiques: {str(e)}'
        }), 500

@orders_bp.route('/my', methods=['GET'])
@token_required
def get_my_orders(current_user):
    """Liste les commandes du commercial connecté"""
    try:
        if current_user.role != 'commercial':
            return jsonify({
                'success': False,
                'message': 'Cette route est réservée aux commerciaux'
            }), 403
        
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 10, type=int)
        status = request.args.get('status', '')
        date_from = request.args.get('date_from', '')
        date_to = request.args.get('date_to', '')
        
        query = Order.query.filter(Order.commercial_id == current_user.id)
        
        # Filtrage par statut
        if status:
            query = query.filter(Order.statut == status)
        
        # Filtrage par date
        if date_from:
            try:
                date_from_obj = datetime.strptime(date_from, '%Y-%m-%d')
                query = query.filter(Order.date_commande >= date_from_obj)
            except ValueError:
                pass
        
        if date_to:
            try:
                date_to_obj = datetime.strptime(date_to, '%Y-%m-%d')
                query = query.filter(Order.date_commande <= date_to_obj)
            except ValueError:
                pass
        
        # Tri par date décroissante
        query = query.order_by(Order.date_commande.desc())
        
        # Pagination
        orders = query.paginate(
            page=page,
            per_page=limit,
            error_out=False
        )
        
        return jsonify({
            'success': True,
            'orders': [order.to_dict(include_items=True) for order in orders.items],
            'pagination': {
                'page': page,
                'pages': orders.pages,
                'per_page': limit,
                'total': orders.total
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des commandes: {str(e)}'
        }), 500

@orders_bp.route('/place', methods=['POST'])
@token_required
def place_order(current_user):
    """Permet au commercial de passer une nouvelle commande avec prix personnalisables"""
    try:
        if current_user.role != 'commercial':
            return jsonify({
                'success': False,
                'message': 'Seuls les commerciaux peuvent passer des commandes'
            }), 403
        
        data = request.get_json()
        
        if not data.get('items') or not isinstance(data['items'], list):
            return jsonify({
                'success': False,
                'message': 'Liste des articles requise'
            }), 400
        
        if len(data['items']) == 0:
            return jsonify({
                'success': False,
                'message': 'Au moins un article est requis'
            }), 400
        
        # Validation des articles avant création de la commande
        validated_items = []
        total_commande = 0
        
        for item_data in data['items']:
            if not item_data.get('product_id') or not item_data.get('quantite'):
                return jsonify({
                    'success': False,
                    'message': 'product_id et quantite requis pour chaque article'
                }), 400
            
            product = Product.query.get(item_data['product_id'])
            if not product:
                return jsonify({
                    'success': False,
                    'message': f'Produit {item_data["product_id"]} non trouvé'
                }), 404
            
            try:
                quantite = int(item_data['quantite'])
            except (ValueError, TypeError):
                return jsonify({
                    'success': False,
                    'message': 'La quantité doit être un nombre entier'
                }), 400
            
            if quantite <= 0:
                return jsonify({
                    'success': False,
                    'message': 'La quantité doit être positive'
                }), 400
            
            if product.stock_disponible < quantite:
                return jsonify({
                    'success': False,
                    'message': f'Stock insuffisant pour {product.nom} (disponible: {product.stock_disponible}, demandé: {quantite})'
                }), 400
            
            # ✅ SUPPORT DES PRIX PERSONNALISÉS
            # Si un prix personnalisé est fourni, on l'utilise, sinon on prend le prix du catalogue
            prix_unitaire = float(item_data.get('prix_unitaire', product.prix_unitaire))
            
            # Validation du prix
            if prix_unitaire <= 0:
                return jsonify({
                    'success': False,
                    'message': f'Prix unitaire invalide pour {product.nom}'
                }), 400
            
            validated_items.append({
                'product': product,
                'quantite': quantite,
                'prix_unitaire': prix_unitaire,  # Prix personnalisé ou prix catalogue
                'total_ligne': quantite * prix_unitaire
            })
            
            total_commande += quantite * prix_unitaire
        
        # Création de la commande
        order = Order(
            commercial_id=current_user.id,
            montant_total=total_commande,
            statut='en_attente'
        )
        
        db.session.add(order)
        db.session.flush()  # Pour obtenir l'ID de la commande
        
        # Ajout des articles à la commande et mise à jour des stocks
        for item_data in validated_items:
            order_item = OrderItem(
                order_id=order.id,
                product_id=item_data['product'].id,
                quantite=item_data['quantite'],
                prix_unitaire=item_data['prix_unitaire']  # ✅ Utilise le prix personnalisé
            )
            order_item.calculate_total()
            
            db.session.add(order_item)
            
            # Mise à jour du stock
            item_data['product'].update_stock(-item_data['quantite'])
        
        # Génération du PDF
        pdf_path = generate_order_pdf(order)
        if pdf_path:
            order.pdf_path = pdf_path
        
        db.session.commit()
        
        # 🔔 Notifications
        print("=" * 60)
        print(f"✅ Commande #{order.id} créée via /place")
        print(f"💰 Montant : {order.montant_total:.2f} MAD")
        print(f"👤 Commercial : {current_user.email}")
        print("-" * 60)
        
        try:
            # Notifier les admins
            admins = User.query.filter_by(role='admin').all()
            print(f"📧 Notification de {len(admins)} admin(s)...")
            
            for admin in admins:
                create_notification(
                    user_id=admin.id,
                    titre='Nouvelle commande reçue',
                    message=f'{current_user.prenom} {current_user.nom} a passé une commande de {order.montant_total:.2f} MAD',
                    type='info',
                    order_id=order.id
                )
            
            # Notifier le commercial
            create_notification(
                user_id=current_user.id,
                titre='Commande confirmée',
                message=f'Votre commande #{order.id} de {order.montant_total:.2f} MAD a été enregistrée avec succès.',
                type='success',
                order_id=order.id
            )
            
            print("✅ Notifications envoyées")
            
        except Exception as notif_error:
            print(f"⚠️ Erreur notifications : {notif_error}")
        
        print("=" * 60)
        
        return jsonify({
            'success': True,
            'message': 'Commande passée avec succès',
            'order': order.to_dict(include_items=True)
        }), 201
        
    except ValueError as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': 'Données numériques invalides'
        }), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la création de la commande: {str(e)}'
        }), 500

@orders_bp.route('/my-stats', methods=['GET'])
@token_required
def get_my_order_stats(current_user):
    """Statistiques des commandes du commercial connecté"""
    try:
        if current_user.role != 'commercial':
            return jsonify({
                'success': False,
                'message': 'Cette route est réservée aux commerciaux'
            }), 403
        
        # Stats personnelles pour commercial
        total_orders = Order.query.filter_by(commercial_id=current_user.id).count()
        pending_orders = Order.query.filter_by(commercial_id=current_user.id, statut='en_attente').count()
        validated_orders = Order.query.filter_by(commercial_id=current_user.id, statut='validee').count()
        rejected_orders = Order.query.filter_by(commercial_id=current_user.id, statut='rejetee').count()
        
        # Chiffre d'affaires personnel
        total_revenue = db.session.query(db.func.sum(Order.montant_total)).filter_by(
            commercial_id=current_user.id, 
            statut='validee'
        ).scalar() or 0
        
        # Commande la plus récente
        latest_order = Order.query.filter_by(commercial_id=current_user.id).order_by(Order.date_commande.desc()).first()
        
        return jsonify({
            'success': True,
            'stats': {
                'total_orders': total_orders,
                'pending_orders': pending_orders,
                'validated_orders': validated_orders,
                'rejected_orders': rejected_orders,
                'total_revenue': float(total_revenue),
                'latest_order': latest_order.to_dict() if latest_order else None
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des statistiques: {str(e)}'
        }), 500

@orders_bp.route('/all', methods=['GET'])
@token_required
@admin_required
def get_all_orders(current_user):
    """Liste toutes les commandes du système (Admin uniquement)"""
    try:
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 10, type=int)
        status = request.args.get('status', '')
        commercial_id = request.args.get('commercial_id', type=int)
        date_from = request.args.get('date_from', '')
        date_to = request.args.get('date_to', '')
        
        query = Order.query
        
        # Filtrage par statut
        if status:
            query = query.filter(Order.statut == status)
        
        # Filtrage par commercial
        if commercial_id:
            query = query.filter(Order.commercial_id == commercial_id)
        
        # Filtrage par date
        if date_from:
            try:
                date_from_obj = datetime.strptime(date_from, '%Y-%m-%d')
                query = query.filter(Order.date_commande >= date_from_obj)
            except ValueError:
                pass
        
        if date_to:
            try:
                date_to_obj = datetime.strptime(date_to, '%Y-%m-%d')
                query = query.filter(Order.date_commande <= date_to_obj)
            except ValueError:
                pass
        
        # Tri par date décroissante
        query = query.order_by(Order.date_commande.desc())
        
        # Pagination
        orders = query.paginate(
            page=page,
            per_page=limit,
            error_out=False
        )
        
        return jsonify({
            'success': True,
            'orders': [order.to_dict(include_items=True) for order in orders.items],
            'pagination': {
                'page': page,
                'pages': orders.pages,
                'per_page': limit,
                'total': orders.total
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des commandes: {str(e)}'
        }), 500

@orders_bp.route('/admin-stats', methods=['GET'])
@token_required
@admin_required
def get_admin_order_stats(current_user):
    """Statistiques complètes des commandes pour l'admin"""
    try:
        # Stats globales
        total_orders = Order.query.count()
        pending_orders = Order.query.filter_by(statut='en_attente').count()
        validated_orders = Order.query.filter_by(statut='validee').count()
        rejected_orders = Order.query.filter_by(statut='rejetee').count()
        
        # Chiffre d'affaires total
        total_revenue = db.session.query(db.func.sum(Order.montant_total)).filter_by(statut='validee').scalar() or 0
        
        # Chiffre d'affaires en attente
        pending_revenue = db.session.query(db.func.sum(Order.montant_total)).filter_by(statut='en_attente').scalar() or 0
        
        # Commandes par commercial (top 5)
        top_commercials = db.session.query(
            User.nom,
            User.prenom,
            db.func.count(Order.id).label('order_count'),
            db.func.sum(Order.montant_total).label('total_revenue')
        ).join(Order, User.id == Order.commercial_id)\
         .filter(Order.statut == 'validee')\
         .group_by(User.id, User.nom, User.prenom)\
         .order_by(db.func.sum(Order.montant_total).desc())\
         .limit(5).all()
        
        # Évolution des commandes sur les 7 derniers jours
        from datetime import timedelta
        today = datetime.now().date()
        week_ago = today - timedelta(days=6)
        
        daily_orders = []
        for i in range(7):
            current_date = week_ago + timedelta(days=i)
            next_date = current_date + timedelta(days=1)
            
            count = Order.query.filter(
                Order.date_commande >= current_date,
                Order.date_commande < next_date
            ).count()
            
            daily_orders.append({
                'date': current_date.strftime('%Y-%m-%d'),
                'count': count
            })
        
        # Commandes récentes (5 dernières)
        recent_orders = Order.query.order_by(Order.date_commande.desc()).limit(5).all()
        
        return jsonify({
            'success': True,
            'stats': {
                'total_orders': total_orders,
                'pending_orders': pending_orders,
                'validated_orders': validated_orders,
                'rejected_orders': rejected_orders,
                'total_revenue': float(total_revenue),
                'pending_revenue': float(pending_revenue),
                'top_commercials': [
                    {
                        'name': f"{commercial.prenom} {commercial.nom}",
                        'order_count': commercial.order_count,
                        'total_revenue': float(commercial.total_revenue or 0)
                    }
                    for commercial in top_commercials
                ],
                'daily_orders': daily_orders,
                'recent_orders': [order.to_dict() for order in recent_orders]
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la récupération des statistiques: {str(e)}'
        }), 500

@orders_bp.route('/<int:order_id>/status', methods=['PUT'])
@token_required
@admin_required
def update_order_status_admin(current_user, order_id):
    """Modifier le statut d'une commande avec plus d'options (Admin uniquement)"""
    try:
        order = Order.query.get_or_404(order_id)
        data = request.get_json()
        
        if not data.get('statut'):
            return jsonify({
                'success': False,
                'message': 'Statut requis'
            }), 400
        
        valid_statuses = ['en_attente', 'validee', 'rejetee', 'en_preparation', 'expediee', 'livree']
        if data['statut'] not in valid_statuses:
            return jsonify({
                'success': False,
                'message': f'Statut invalide. Valeurs autorisées: {", ".join(valid_statuses)}'
            }), 400
        
        old_status = order.statut
        order.statut = data['statut']
        
        # Si la commande est rejetée, remettre les produits en stock
        if data['statut'] == 'rejetee' and old_status != 'rejetee':
            for item in order.items:
                item.product.update_stock(item.quantite)
        
        # Si la commande était rejetée et devient validée, retirer du stock
        elif data['statut'] == 'validee' and old_status == 'rejetee':
            for item in order.items:
                if item.product.stock_disponible < item.quantite:
                    return jsonify({
                        'success': False,
                        'message': f'Stock insuffisant pour {item.product.nom} (disponible: {item.product.stock_disponible}, requis: {item.quantite})'
                    }), 400
                item.product.update_stock(-item.quantite)
        
        # Ajouter un commentaire admin si fourni
        if data.get('commentaire'):
            order.commentaire_admin = data['commentaire']
        
        # 🔔 Notifier le commercial du changement
        try:
            if data['statut'] == 'validee':
                message = f'Votre commande #{order.id} a été validée ✅'
                titre = 'Commande validée'
                notif_type = 'success'
            elif data['statut'] == 'rejetee':
                message = f'Votre commande #{order.id} a été rejetée ❌'
                titre = 'Commande rejetée'
                notif_type = 'error'
            else:
                message = f'Le statut de votre commande #{order.id} a été mis à jour : {data["statut"]}'
                titre = 'Commande mise à jour'
                notif_type = 'info'
            
            create_notification(
                user_id=order.commercial_id,
                titre=titre,
                message=message,
                type=notif_type,
                order_id=order.id
            )
        except Exception as notif_error:
            print(f"⚠️ Erreur notification : {notif_error}")
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Statut de la commande mis à jour',
            'order': order.to_dict(include_items=True)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la mise à jour du statut: {str(e)}'
        }), 500

@orders_bp.route('/bulk-status', methods=['PUT'])
@token_required
@admin_required
def bulk_update_order_status(current_user):
    """Modifier le statut de plusieurs commandes en une fois (Admin uniquement)"""
    try:
        data = request.get_json()
        
        if not data.get('order_ids') or not data.get('statut'):
            return jsonify({
                'success': False,
                'message': 'order_ids et statut requis'
            }), 400
        
        valid_statuses = ['en_attente', 'validee', 'rejetee', 'en_preparation', 'expediee', 'livree']
        if data['statut'] not in valid_statuses:
            return jsonify({
                'success': False,
                'message': f'Statut invalide. Valeurs autorisées: {", ".join(valid_statuses)}'
            }), 400
        
        order_ids = data['order_ids']
        new_status = data['statut']
        updated_count = 0
        errors = []
        
        for order_id in order_ids:
            try:
                order = Order.query.get(order_id)
                if not order:
                    errors.append(f'Commande {order_id} non trouvée')
                    continue
                
                old_status = order.statut
                order.statut = new_status
                
                # Gestion des stocks selon le changement de statut
                if new_status == 'rejetee' and old_status != 'rejetee':
                    for item in order.items:
                        item.product.update_stock(item.quantite)
                elif new_status == 'validee' and old_status == 'rejetee':
                    for item in order.items:
                        if item.product.stock_disponible < item.quantite:
                            errors.append(f'Stock insuffisant pour la commande {order_id}')
                            continue
                        item.product.update_stock(-item.quantite)
                
                # Notifier le commercial
                try:
                    create_notification(
                        user_id=order.commercial_id,
                        titre=f'Commande {new_status}',
                        message=f'Votre commande #{order.id} : {new_status}',
                        type='info',
                        order_id=order.id
                    )
                except:
                    pass
                
                updated_count += 1
                
            except Exception as e:
                errors.append(f'Erreur pour la commande {order_id}: {str(e)}')
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'{updated_count} commande(s) mise(s) à jour',
            'updated_count': updated_count,
            'errors': errors
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la mise à jour en lot: {str(e)}'
        }), 500

@orders_bp.route('/export', methods=['GET'])
@token_required
@admin_required
def export_orders(current_user):
    """Exporter les commandes en CSV (Admin uniquement)"""
    try:
        import csv
        import io
        from flask import make_response
        
        # Paramètres de filtrage
        status = request.args.get('status', '')
        commercial_id = request.args.get('commercial_id', type=int)
        date_from = request.args.get('date_from', '')
        date_to = request.args.get('date_to', '')
        
        query = Order.query
        
        # Application des filtres
        if status:
            query = query.filter(Order.statut == status)
        if commercial_id:
            query = query.filter(Order.commercial_id == commercial_id)
        if date_from:
            try:
                date_from_obj = datetime.strptime(date_from, '%Y-%m-%d')
                query = query.filter(Order.date_commande >= date_from_obj)
            except ValueError:
                pass
        if date_to:
            try:
                date_to_obj = datetime.strptime(date_to, '%Y-%m-%d')
                query = query.filter(Order.date_commande <= date_to_obj)
            except ValueError:
                pass
        
        orders = query.order_by(Order.date_commande.desc()).all()
        
        # Création du CSV
        output = io.StringIO()
        writer = csv.writer(output)
        
        # En-têtes
        writer.writerow([
            'ID Commande',
            'Date',
            'Commercial',
            'Email Commercial',
            'Nombre Articles',
            'Montant Total (MAD)',
            'Statut'
        ])
        
        # Données
        for order in orders:
            writer.writerow([
                f'CMD-{order.id:06d}',
                order.date_commande.strftime('%d/%m/%Y %H:%M'),
                f'{order.commercial.prenom} {order.commercial.nom}',
                order.commercial.email,
                len(order.items),
                f'{order.montant_total:.2f}',
                order.statut.replace('_', ' ').title()
            ])
        
        # Préparation de la réponse
        output.seek(0)
        response = make_response(output.getvalue())
        response.headers['Content-Type'] = 'text/csv'
        response.headers['Content-Disposition'] = f'attachment; filename=commandes_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
        
        return response
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Erreur lors de l\'export: {str(e)}'
        }), 500

@orders_bp.route('/<int:order_id>', methods=['DELETE'])
@token_required
@admin_required
def delete_order(current_user, order_id):
    """Supprimer une commande (Admin uniquement)"""
    try:
        order = Order.query.get_or_404(order_id)
        
        # Vérification du statut - on peut empêcher la suppression de certaines commandes
        if order.statut in ['expediee', 'livree']:
            return jsonify({
                'success': False,
                'message': 'Impossible de supprimer une commande expédiée ou livrée'
            }), 400
        
        # Remettre les articles en stock si la commande était validée
        if order.statut == 'validee':
            for item in order.items:
                item.product.update_stock(item.quantite)
        
        # Supprimer le fichier PDF associé s'il existe
        if order.pdf_path:
            try:
                pdf_full_path = os.path.join(
                    os.path.dirname(__file__), 
                    '..', 
                    'static', 
                    'pdfs', 
                    os.path.basename(order.pdf_path)
                )
                if os.path.exists(pdf_full_path):
                    os.remove(pdf_full_path)
            except Exception as pdf_error:
                # Ne pas faire échouer la suppression si le PDF ne peut pas être supprimé
                print(f"Erreur lors de la suppression du PDF: {pdf_error}")
        
        # Sauvegarder les informations de la commande pour le log
        order_info = {
            'id': order.id,
            'commercial_name': f"{order.commercial.prenom} {order.commercial.nom}",
            'montant_total': float(order.montant_total),
            'statut': order.statut,
            'date_commande': order.date_commande.strftime('%d/%m/%Y %H:%M')
        }
        
        # Suppression en cascade (SQLAlchemy supprimera automatiquement les OrderItem)
        db.session.delete(order)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Commande CMD-{order_info["id"]:06d} supprimée avec succès',
            'deleted_order': order_info
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la suppression de la commande: {str(e)}'
        }), 500

@orders_bp.route('/bulk-delete', methods=['DELETE'])
@token_required
@admin_required
def bulk_delete_orders(current_user):
    """Supprimer plusieurs commandes en une fois (Admin uniquement)"""
    try:
        data = request.get_json()
        
        if not data.get('order_ids'):
            return jsonify({
                'success': False,
                'message': 'order_ids requis'
            }), 400
        
        order_ids = data['order_ids']
        deleted_count = 0
        errors = []
        deleted_orders = []
        
        for order_id in order_ids:
            try:
                order = Order.query.get(order_id)
                if not order:
                    errors.append(f'Commande {order_id} non trouvée')
                    continue
                
                # Vérification du statut
                if order.statut in ['expediee', 'livree']:
                    errors.append(f'Commande {order_id}: impossible de supprimer une commande expédiée ou livrée')
                    continue
                
                # Remettre en stock si nécessaire
                if order.statut == 'validee':
                    for item in order.items:
                        item.product.update_stock(item.quantite)
                
                # Supprimer le PDF
                if order.pdf_path:
                    try:
                        pdf_full_path = os.path.join(
                            os.path.dirname(__file__), 
                            '..', 
                            'static', 
                            'pdfs', 
                            os.path.basename(order.pdf_path)
                        )
                        if os.path.exists(pdf_full_path):
                            os.remove(pdf_full_path)
                    except Exception:
                        pass  # Ignorer les erreurs de suppression de PDF
                
                # Sauvegarder les infos avant suppression
                order_info = {
                    'id': order.id,
                    'commercial_name': f"{order.commercial.prenom} {order.commercial.nom}",
                    'montant_total': float(order.montant_total)
                }
                deleted_orders.append(order_info)
                
                db.session.delete(order)
                deleted_count += 1
                
            except Exception as e:
                errors.append(f'Erreur pour la commande {order_id}: {str(e)}')
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'{deleted_count} commande(s) supprimée(s) avec succès',
            'deleted_count': deleted_count,
            'deleted_orders': deleted_orders,
            'errors': errors
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Erreur lors de la suppression en lot: {str(e)}'
        }), 500

# ============================================================================
# ✅ ROUTES RESTREINTES : Admin uniquement pour modification/réouverture
# ============================================================================

@orders_bp.route('/<int:order_id>/reopen', methods=['PUT'])
@token_required
@admin_required  # ✅ Seul l'admin peut rouvrir une commande
def reopen_order(current_user, order_id):
    """Rouvrir une commande pour modification (ADMIN UNIQUEMENT)"""
    try:
        order = Order.query.get(order_id)
        
        if not order:
            return jsonify({
                'success': False,
                'error': 'Commande non trouvée'
            }), 404
        
        # Rouvrir la commande en la remettant en attente
        order.statut = 'en_attente'
        db.session.commit()
        
        print(f"✅ Commande #{order_id} rouverte par admin {current_user.email}")
        
        return jsonify({
            'success': True,
            'message': 'Commande rouverte pour modification',
            'order': order.to_dict(include_items=True)
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@orders_bp.route('/<int:order_id>/complete', methods=['PUT'])
@token_required
@admin_required  # ✅ Seul l'admin peut modifier une commande existante
def update_complete_order(current_user, order_id):
    """Modifier complètement une commande (ADMIN UNIQUEMENT)"""
    try:
        data = request.get_json()
        order = Order.query.get(order_id)
        
        if not order:
            return jsonify({
                'success': False,
                'error': 'Commande non trouvée'
            }), 404
        
        new_items = data.get('items', [])
        new_status = data.get('statut', 'en_attente')
        
        if not new_items:
            return jsonify({
                'success': False,
                'error': 'Aucun produit fourni'
            }), 400
        
        # Si la commande était validée, restaurer le stock des anciens produits
        old_status = order.statut
        if old_status == 'validee':
            for item in order.items:
                product = Product.query.get(item.product_id)
                if product:
                    product.stock_disponible += item.quantite
        
        # Supprimer les anciens items
        OrderItem.query.filter_by(order_id=order_id).delete()
        
        # Calculer le nouveau montant et créer les nouveaux items
        new_total = 0
        
        for item_data in new_items:
            product = Product.query.get(item_data['product_id'])
            
            if not product:
                db.session.rollback()
                return jsonify({
                    'success': False,
                    'error': f'Produit {item_data["product_id"]} non trouvé'
                }), 404
            
            quantite = int(item_data['quantite'])
            
            # Utiliser le prix personnalisé s'il est fourni
            prix_unitaire = float(item_data.get('prix_unitaire', product.prix_unitaire))
            
            # Vérifier que le prix est valide
            if prix_unitaire <= 0:
                db.session.rollback()
                return jsonify({
                    'success': False,
                    'error': f'Prix unitaire invalide pour {product.nom}'
                }), 400
            
            # Vérifier le stock disponible si la nouvelle commande sera validée
            if new_status == 'validee':
                if product.stock_disponible < quantite:
                    db.session.rollback()
                    return jsonify({
                        'success': False,
                        'error': f'Stock insuffisant pour {product.nom} (disponible: {product.stock_disponible}, requis: {quantite})'
                    }), 400
            
            # Créer le nouvel item avec le prix personnalisé
            order_item = OrderItem(
                order_id=order_id,
                product_id=product.id,
                quantite=quantite,
                prix_unitaire=prix_unitaire
            )
            order_item.calculate_total()
            db.session.add(order_item)
            
            # Déduire du stock si la nouvelle commande est validée
            if new_status == 'validee':
                product.stock_disponible -= quantite
            
            new_total += quantite * prix_unitaire
        
        # Mettre à jour le montant total et le statut
        order.montant_total = new_total
        order.statut = new_status
        
        # Régénérer le PDF
        pdf_path = generate_order_pdf(order)
        if pdf_path:
            order.pdf_path = pdf_path
        
        db.session.commit()
        
        print(f"✅ Commande #{order_id} modifiée par admin {current_user.email}")
        
        return jsonify({
            'success': True,
            'message': 'Commande mise à jour avec succès',
            'order': order.to_dict(include_items=True)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500