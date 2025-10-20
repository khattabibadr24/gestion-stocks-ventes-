import sqlite3
import os
from datetime import datetime, timedelta

def init_invoices_table():
    """Initialiser la table invoices (factures)"""
    
    # Chemin vers la base de données
    db_path = os.path.join(os.path.dirname(__file__), 'app.db')
    
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        print("🔧 Création de la table invoices...")
        
        # Créer la table invoices
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS invoices (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                invoice_number TEXT UNIQUE NOT NULL,
                order_id INTEGER NOT NULL,
                client_id INTEGER NOT NULL,
                payment_type TEXT NOT NULL DEFAULT 'Espèces',
                total_amount REAL NOT NULL,
                paid_amount REAL DEFAULT 0.0,
                invoice_date TEXT DEFAULT CURRENT_TIMESTAMP,
                due_date TEXT NOT NULL,
                payment_date TEXT,
                status TEXT DEFAULT 'En attente',
                notes TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (order_id) REFERENCES orders(id),
                FOREIGN KEY (client_id) REFERENCES clients(id)
            )
        ''')
        
        print("✅ Table invoices créée avec succès!")
        
        # Vérifier si des factures existent déjà
        cursor.execute('SELECT COUNT(*) FROM invoices')
        count = cursor.fetchone()[0]
        
        if count == 0:
            print("📝 Insertion de factures de test...")
            
            # Vérifier si on a des commandes et des clients
            cursor.execute('SELECT COUNT(*) FROM orders')
            orders_count = cursor.fetchone()[0]
            
            cursor.execute('SELECT COUNT(*) FROM clients')
            clients_count = cursor.fetchone()[0]
            
            if orders_count > 0 and clients_count > 0:
                # Récupérer quelques commandes pour créer des factures
                cursor.execute('SELECT id, client_id, total_price FROM orders LIMIT 5')
                orders = cursor.fetchall()
                
                invoices_test = []
                today = datetime.now()
                
                for idx, (order_id, client_id, total_price) in enumerate(orders, 1):
                    invoice_number = f"INV-{today.year}{today.month:02d}-{idx:04d}"
                    due_date = (today + timedelta(days=30)).strftime('%Y-%m-%d')
                    payment_types = ['Espèces', 'Carte bancaire', 'Virement', 'Chèque', 'Crédit']
                    statuses = ['En attente', 'Payée', 'En attente', 'Payée', 'En retard']
                    
                    payment_type = payment_types[idx % len(payment_types)]
                    status = statuses[idx % len(statuses)]
                    paid_amount = total_price if status == 'Payée' else 0.0
                    
                    invoices_test.append((
                        invoice_number,
                        order_id,
                        client_id,
                        payment_type,
                        total_price,
                        paid_amount,
                        today.strftime('%Y-%m-%d %H:%M:%S'),
                        due_date,
                        today.strftime('%Y-%m-%d %H:%M:%S') if status == 'Payée' else None,
                        status,
                        f'Facture générée automatiquement pour la commande #{order_id}'
                    ))
                
                cursor.executemany('''
                    INSERT INTO invoices (
                        invoice_number, order_id, client_id, payment_type,
                        total_amount, paid_amount, invoice_date, due_date,
                        payment_date, status, notes
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', invoices_test)
                
                print(f"✅ {len(invoices_test)} factures de test insérées!")
            else:
                print("⚠️  Pas de commandes ou clients disponibles pour créer des factures de test")
        else:
            print(f"ℹ️  La table contient déjà {count} facture(s)")
        
        conn.commit()
        print("\n🎉 Initialisation terminée avec succès!")
        print(f"📊 Total de factures dans la base : {cursor.execute('SELECT COUNT(*) FROM invoices').fetchone()[0]}")
        
    except sqlite3.Error as e:
        print(f"❌ Erreur lors de l'initialisation : {e}")
        return False
    finally:
        if conn:
            conn.close()
    
    return True

if __name__ == '__main__':
    print("=" * 50)
    print("  INITIALISATION DE LA TABLE INVOICES")
    print("=" * 50)
    init_invoices_table()