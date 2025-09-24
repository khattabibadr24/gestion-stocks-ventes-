import os
import sys
# DON'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory
from flask_cors import CORS
from src.models.user import db
from src.models.product import Product
from src.models.order import Order, OrderItem
from src.models.category import Category

# Import des blueprints
from src.routes.auth import auth_bp
from src.routes.products import products_bp
from src.routes.orders import orders_bp
from src.routes.categories import categories_bp
from src.routes.users import users_bp

app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), 'static'))
app.config['SECRET_KEY'] = 'asdf#FGSgvasgf$5$WGT'

# Configuration CORS pour permettre les requêtes cross-origin
CORS(app, origins="*")

# Enregistrement des blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(products_bp, url_prefix='/api/products')
app.register_blueprint(orders_bp, url_prefix='/api/orders')
app.register_blueprint(categories_bp, url_prefix='/api/categories')
app.register_blueprint(users_bp, url_prefix='/api/users')

# Configuration de la base de données
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"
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
    
    # Commit des catégories et utilisateurs avant de créer les produits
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
    
    # Ajout de quelques produits supplémentaires pour les tests
    if not Product.query.filter_by(reference='TS002').first():
        tshirt_noir = Product(
            nom='T-shirt noir',
            reference='TS002',
            designation='T-shirt noir taille M',
            stock_disponible=2,  # Stock faible pour test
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
            stock_disponible=0,  # Rupture de stock pour test
            stock_minimum=5,
            prix_unitaire=120.00,
            category_id=accessoires_cat.id if accessoires_cat else None
        )
        db.session.add(casquette_rouge)
    
    db.session.commit()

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
