import sqlite3
import os

def init_clients_table():
    """Initialiser la table clients et ajouter des données de test"""
    
    # Chemin vers la base de données
    db_path = os.path.join(os.path.dirname(__file__), 'app.db')
    
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        print("🔧 Création de la table clients...")
        
        # Créer la table clients
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS clients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nom TEXT NOT NULL,
                prenom TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                telephone TEXT,
                adresse TEXT,
                ville TEXT,
                code_postal TEXT,
                pays TEXT DEFAULT 'Maroc',
                entreprise TEXT,
                note TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        print("✅ Table clients créée avec succès!")
        
        # Vérifier si des clients existent déjà
        cursor.execute('SELECT COUNT(*) FROM clients')
        count = cursor.fetchone()[0]
        
        if count == 0:
            print("📝 Insertion de clients de test...")
            
            clients_test = [
                ('Alami', 'Hassan', 'hassan.alami@email.com', '0612345678', 
                 '12 Rue Mohammed V', 'Casablanca', '20000', 'Maroc', 
                 'AlaMetal SARL', 'Client fidèle depuis 2020'),
                
                ('Bennani', 'Fatima', 'fatima.bennani@email.com', '0623456789',
                 '45 Avenue Hassan II', 'Rabat', '10000', 'Maroc',
                 'Bennani Construction', 'Gros volumes de commande'),
                
                ('El Idrissi', 'Ahmed', 'ahmed.idrissi@email.com', '0634567890',
                 '78 Boulevard Zerktouni', 'Marrakech', '40000', 'Maroc',
                 '', 'Nouveau client - 2024'),
                
                ('Tazi', 'Amina', 'amina.tazi@email.com', '0645678901',
                 '23 Rue de la Liberté', 'Fès', '30000', 'Maroc',
                 'Tazi Industries', 'Paiement à 30 jours'),
                
                ('Benjelloun', 'Karim', 'karim.benjelloun@email.com', '0656789012',
                 '56 Avenue des FAR', 'Tanger', '90000', 'Maroc',
                 'MedSteel Import', 'Contact export'),
                
                ('Chakir', 'Laila', 'laila.chakir@email.com', '0667890123',
                 '89 Rue Al Amal', 'Agadir', '80000', 'Maroc',
                 'Chakir Métallurgie', 'Livraison urgente prioritaire'),
                
                ('Fassi', 'Omar', 'omar.fassi@email.com', '0678901234',
                 '34 Avenue Moulay Youssef', 'Meknès', '50000', 'Maroc',
                 '', 'Client particulier VIP'),
                
                ('Sebti', 'Nadia', 'nadia.sebti@email.com', '0689012345',
                 '67 Boulevard Ibn Sina', 'Oujda', '60000', 'Maroc',
                 'Sebti Engineering', 'Projets industriels')
            ]
            
            cursor.executemany('''
                INSERT INTO clients (nom, prenom, email, telephone, adresse, 
                                   ville, code_postal, pays, entreprise, note)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', clients_test)
            
            print(f"✅ {len(clients_test)} clients de test insérés!")
        else:
            print(f"ℹ️  La table contient déjà {count} client(s)")
        
        conn.commit()
        print("\n🎉 Initialisation terminée avec succès!")
        print(f"📊 Total de clients dans la base : {cursor.execute('SELECT COUNT(*) FROM clients').fetchone()[0]}")
        
    except sqlite3.Error as e:
        print(f"❌ Erreur lors de l'initialisation : {e}")
        return False
    finally:
        if conn:
            conn.close()
    
    return True

if __name__ == '__main__':
    print("=" * 50)
    print("  INITIALISATION DE LA TABLE CLIENTS")
    print("=" * 50)
    init_clients_table()