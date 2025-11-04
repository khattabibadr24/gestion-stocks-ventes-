import os
import sys
from dotenv import load_dotenv  # ✅ AJOUTÉ

# Charger les variables d'environnement
load_dotenv()  # ✅ AJOUTÉ

# DON'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory
from flask_cors import CORS
from datetime import datetime, timedelta, timezone
from src.models.user import db
from src.models.product import Product
from src.models.order import Order, OrderItem
from src.models.category import Category
from src.models.client import Client
from src.models.invoice import Invoice  # ← NOUVEAU : Import du modèle Invoice
from src.models.notification import Notification  # ✅ Import du modèle
# Import des blueprints
from src.routes.auth import auth_bp
from src.routes.products import products_bp
from src.routes.orders import orders_bp
from src.routes.categories import categories_bp
from src.routes.users import users_bp
from src.routes.clients import clients_bp
from src.routes.invoices import invoices_bp  # ← NOUVEAU : Import des routes invoices
from src.routes.notifications import notifications_bp  # ✅ Import des routes

app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), 'static'))
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'asdf#FGSgvasgf$5$WGT')  # ✅ MODIFIÉ

# Configuration CORS pour permettre les requêtes cross-origin
CORS(app, origins="*")

# Enregistrement des blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(products_bp, url_prefix='/api/products')
app.register_blueprint(orders_bp, url_prefix='/api/orders')
app.register_blueprint(categories_bp, url_prefix='/api/categories')
app.register_blueprint(users_bp, url_prefix='/api/users')
app.register_blueprint(clients_bp, url_prefix='/api/clients')
app.register_blueprint(invoices_bp)  # ← NOUVEAU : Enregistrement du blueprint invoices (déjà avec /api/invoices)
app.register_blueprint(notifications_bp, url_prefix='/api/notifications')  # ✅ Enregistrement

# Configuration de la base de données
# ✅ MODIFIÉ : PostgreSQL depuis .env, sinon SQLite par défaut
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv(
    'DATABASE_URL', 
    f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"
)
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db.init_app(app)

# Création des tables et données de test
with app.app_context():
    db.create_all()
    
    # Création des catégories de test s'elles n'existent pas
    if not Category.query.filter_by(nom='Vêtements').first():
        vetements = Category(
            nom='Vêtements',
            description='Articles vestimentaires',
            couleur="#EC0909",
            icone='Shirt'
        )
        db.session.add(vetements)
    
    if not Category.query.filter_by(nom='Accessoires').first():
        accessoires = Category(
            nom='Accessoires',
            description='Accessoires de mode',
            couleur="#000000",
            icone='Crown'
        )
        db.session.add(accessoires)
    
    # Création des utilisateurs de test s'ils n'existent pas
    from src.models.user import User
    if not User.query.filter_by(email='admin@entreprise.com').first():
        admin = User(
            email='admin@entreprise.com',
            role='admin',
            nom='Admin',
            prenom='Système',
            telephone='+212 6 12 34 56 78',
            adresse='123 Rue de l\'Administration, Casablanca'
        )
        admin.set_password('admin123')
        db.session.add(admin)
    
    if not User.query.filter_by(email='yassine@entreprise.com').first():
        commercial = User(
            email='yassine@entreprise.com',
            role='commercial',
            nom='Yassine',
            prenom='Commercial',
            telephone='+212 6 98 76 54 32',
            adresse='456 Avenue du Commerce, Rabat'
        )
        commercial.set_password('yassine123')
        db.session.add(commercial)
    
    # Ajout d'utilisateurs supplémentaires pour les tests
    if not User.query.filter_by(email='sarah@entreprise.com').first():
        sarah = User(
            email='sarah@entreprise.com',
            role='commercial',
            nom='Benali',
            prenom='Sarah',
            telephone='+212 6 11 22 33 44',
            adresse='789 Boulevard des Ventes, Marrakech'
        )
        sarah.set_password('sarah123')
        db.session.add(sarah)
    
    if not User.query.filter_by(email='ahmed@entreprise.com').first():
        ahmed = User(
            email='ahmed@entreprise.com',
            role='commercial',
            nom='Alami',
            prenom='Ahmed',
            telephone='+212 6 55 66 77 88',
            adresse='321 Rue du Business, Fès',
            actif=False  # Utilisateur inactif pour test
        )
        ahmed.set_password('ahmed123')
        db.session.add(ahmed)
    
    # ========== CRÉATION DES CLIENTS DE TEST ==========
    if not Client.query.filter_by(email='hassan.alami@email.com').first():
        client1 = Client(
            nom='Alami',
            prenom='Hassan',
            email='hassan.alami@email.com',
            telephone='0612345678',
            adresse='12 Rue Mohammed V',
            ville='Casablanca',
            code_postal='20000',
            pays='Maroc',
            entreprise='AlaMetal SARL',
            note='Client fidèle depuis 2020'
        )
        db.session.add(client1)
    
    if not Client.query.filter_by(email='fatima.bennani@email.com').first():
        client2 = Client(
            nom='Bennani',
            prenom='Fatima',
            email='fatima.bennani@email.com',
            telephone='0623456789',
            adresse='45 Avenue Hassan II',
            ville='Rabat',
            code_postal='10000',
            pays='Maroc',
            entreprise='Bennani Construction',
            note='Gros volumes de commande'
        )
        db.session.add(client2)
    
    if not Client.query.filter_by(email='ahmed.idrissi@email.com').first():
        client3 = Client(
            nom='El Idrissi',
            prenom='Ahmed',
            email='ahmed.idrissi@email.com',
            telephone='0634567890',
            adresse='78 Boulevard Zerktouni',
            ville='Marrakech',
            code_postal='40000',
            pays='Maroc',
            note='Nouveau client - 2024'
        )
        db.session.add(client3)
    
    if not Client.query.filter_by(email='amina.tazi@email.com').first():
        client4 = Client(
            nom='Tazi',
            prenom='Amina',
            email='amina.tazi@email.com',
            telephone='0645678901',
            adresse='23 Rue de la Liberté',
            ville='Fès',
            code_postal='30000',
            pays='Maroc',
            entreprise='Tazi Industries',
            note='Paiement à 30 jours'
        )
        db.session.add(client4)
    
    if not Client.query.filter_by(email='karim.benjelloun@email.com').first():
        client5 = Client(
            nom='Benjelloun',
            prenom='Karim',
            email='karim.benjelloun@email.com',
            telephone='0656789012',
            adresse='56 Avenue des FAR',
            ville='Tanger',
            code_postal='90000',
            pays='Maroc',
            entreprise='MedSteel Import',
            note='Contact export'
        )
        db.session.add(client5)
    
    if not Client.query.filter_by(email='laila.chakir@email.com').first():
        client6 = Client(
            nom='Chakir',
            prenom='Laila',
            email='laila.chakir@email.com',
            telephone='0667890123',
            adresse='89 Rue Al Amal',
            ville='Agadir',
            code_postal='80000',
            pays='Maroc',
            entreprise='Chakir Métallurgie',
            note='Livraison urgente prioritaire'
        )
        db.session.add(client6)
    
    if not Client.query.filter_by(email='omar.fassi@email.com').first():
        client7 = Client(
            nom='Fassi',
            prenom='Omar',
            email='omar.fassi@email.com',
            telephone='0678901234',
            adresse='34 Avenue Moulay Youssef',
            ville='Meknès',
            code_postal='50000',
            pays='Maroc',
            note='Client particulier VIP'
        )
        db.session.add(client7)
    
    if not Client.query.filter_by(email='nadia.sebti@email.com').first():
        client8 = Client(
            nom='Sebti',
            prenom='Nadia',
            email='nadia.sebti@email.com',
            telephone='0689012345',
            adresse='67 Boulevard Ibn Sina',
            ville='Oujda',
            code_postal='60000',
            pays='Maroc',
            entreprise='Sebti Engineering',
            note='Projets industriels'
        )
        db.session.add(client8)
    
    # Commit des catégories, utilisateurs et clients
    db.session.commit()
    
    # Récupération des catégories pour les associer aux produits
    vetements_cat = Category.query.filter_by(nom='Vêtements').first()
    accessoires_cat = Category.query.filter_by(nom='Accessoires').first()
    
    # Création des produits de test s'ils n'existent pas
    if not Product.query.filter_by(reference='TS001').first():
        tshirt = Product(
            nom='T-shirt blanc',
            reference='TS001',
            designation='T-shirt blanc taille L',
            stock_disponible=56,
            stock_minimum=10,
            prix_unitaire=150.00,
            category_id=vetements_cat.id if vetements_cat else None
        )
        db.session.add(tshirt)
    
    if not Product.query.filter_by(reference='CAP01').first():
        casquette = Product(
            nom='Casquette bleue',
            reference='CAP01',
            designation='Casquette bleue',
            stock_disponible=34,
            stock_minimum=5,
            prix_unitaire=100.00,
            category_id=accessoires_cat.id if accessoires_cat else None
        )
        db.session.add(casquette)
    
    if not Product.query.filter_by(reference='TS002').first():
        tshirt_noir = Product(
            nom='T-shirt noir',
            reference='TS002',
            designation='T-shirt noir taille M',
            stock_disponible=2,
            stock_minimum=10,
            prix_unitaire=160.00,
            category_id=vetements_cat.id if vetements_cat else None
        )
        db.session.add(tshirt_noir)
    
    if not Product.query.filter_by(reference='CAP02').first():
        casquette_rouge = Product(
            nom='Casquette rouge',
            reference='CAP02',
            designation='Casquette rouge sport',
            stock_disponible=0,
            stock_minimum=5,
            prix_unitaire=120.00,
            category_id=accessoires_cat.id if accessoires_cat else None
        )
        db.session.add(casquette_rouge)
    
    db.session.commit()
    
    # ========== NOUVEAU : CRÉATION DES FACTURES DE TEST ==========
    # Créer des factures de test si elles n'existent pas
    if Invoice.query.count() == 0:
        orders = Order.query.limit(5).all()
        clients = Client.query.all()
        
        if orders and clients:
            today = datetime.now()
            payment_types = ['Espèces', 'Carte bancaire', 'Virement', 'Chèque', 'Crédit']
            statuses = ['En attente', 'Payée', 'En attente', 'Payée', 'En retard']
            
            for idx, order in enumerate(orders):
                invoice_number = f"INV-{today.year}{today.month:02d}-{idx+1:04d}"
                payment_type = payment_types[idx % len(payment_types)]
                status = statuses[idx % len(statuses)]
                paid_amount = float(order.montant_total) if status == 'Payée' else 0.0
                due_date = today + timedelta(days=30)
                
                # Utiliser un client aléatoire
                client = clients[idx % len(clients)]
                
                invoice = Invoice(
                    invoice_number=invoice_number,
                    order_id=order.id,
                    client_id=client.id,
                    payment_type=payment_type,
                    total_amount=float(order.montant_total),
                    paid_amount=paid_amount,
                    invoice_date=today,
                    due_date=due_date,
                    payment_date=today if status == 'Payée' else None,
                    status=status,
                    notes=f'Facture générée automatiquement pour la commande #{order.id} (Commercial: {order.commercial.prenom} {order.commercial.nom})'
                )
                db.session.add(invoice)
            
            db.session.commit()
            print(f"✅ {len(orders)} factures de test créées!")
        else:
            print("ℹ️  Pas de commandes ou clients disponibles pour créer des factures de test")
    else:
        print(f"ℹ️  {Invoice.query.count()} facture(s) déjà existante(s)")
    # ========== FIN DE LA SECTION FACTURES DE TEST ==========

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    static_folder_path = app.static_folder
    if static_folder_path is None:
            return "Static folder not configured", 404

    if path != "" and os.path.exists(os.path.join(static_folder_path, path)):
        return send_from_directory(static_folder_path, path)
    else:
        index_path = os.path.join(static_folder_path, 'index.html')
        if os.path.exists(index_path):
            return send_from_directory(static_folder_path, 'index.html')
        else:
            return "index.html not found", 404


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)