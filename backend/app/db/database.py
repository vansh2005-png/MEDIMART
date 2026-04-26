import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent.parent.parent / "medimart.db"


def get_connection():
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    return conn


def init_db():
    conn = get_connection()
    cur = conn.cursor()

    cur.executescript("""
        CREATE TABLE IF NOT EXISTS products (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            name        TEXT    NOT NULL,
            brand       TEXT    NOT NULL,
            category    TEXT    NOT NULL,
            price       REAL    NOT NULL,
            stock       INTEGER NOT NULL DEFAULT 100,
            description TEXT,
            requires_rx INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS orders (
            id             INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name  TEXT    NOT NULL,
            customer_email TEXT    NOT NULL,
            customer_phone TEXT    NOT NULL,
            address        TEXT    NOT NULL,
            items          TEXT    NOT NULL,
            subtotal       REAL    NOT NULL,
            delivery_fee   REAL    NOT NULL DEFAULT 40,
            total          REAL    NOT NULL,
            status         TEXT    NOT NULL DEFAULT 'confirmed',
            created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)

    cur.execute("SELECT COUNT(*) FROM products")
    if cur.fetchone()[0] == 0:
        _seed_products(cur)

    conn.commit()
    conn.close()


def _seed_products(cur):
    products = [
        ("Paracetamol 500mg",   "Crocin",      "Pain Relief", 45.00,  200, "Effective fever and pain relief. 10 tablets per strip.",                0),
        ("Ibuprofen 400mg",     "Brufen",       "Pain Relief", 80.00,  150, "Anti-inflammatory analgesic. 15 tablets per strip.",                    0),
        ("Cetirizine 10mg",     "Alerid",       "Allergy",     65.00,  100, "24-hour antihistamine for allergy relief. 10 tablets.",                 0),
        ("Loratadine 10mg",     "Claritin",     "Allergy",     75.00,   90, "Non-drowsy allergy relief. 10 tablets per strip.",                      0),
        ("Azithromycin 500mg",  "Azee",         "Antibiotics", 180.00,  80, "Broad-spectrum antibiotic. 3 tablets per strip.",                       1),
        ("Amoxicillin 250mg",   "Mox",          "Antibiotics", 120.00, 110, "Penicillin antibiotic for bacterial infections. 10 capsules.",          1),
        ("Omeprazole 20mg",     "Omez",         "Gastric",      95.00, 120, "Proton pump inhibitor. Reduces stomach acid. 10 capsules.",             0),
        ("Pantoprazole 40mg",   "Pan D",        "Gastric",     110.00,  85, "For acid reflux and ulcers. 15 tablets per strip.",                     0),
        ("Metformin 500mg",     "Glucophage",   "Diabetes",     55.00, 200, "First-line treatment for type 2 diabetes. 20 tablets.",                 1),
        ("Glimepiride 1mg",     "Amaryl",       "Diabetes",    140.00,  60, "Sulfonylurea for blood glucose control. 10 tablets.",                   1),
        ("Atorvastatin 10mg",   "Lipitor",      "Cardiac",     130.00,  90, "Statin for cholesterol management. 10 tablets per strip.",              1),
        ("Amlodipine 5mg",      "Amlokind",     "Cardiac",      85.00,  75, "Calcium channel blocker for blood pressure. 10 tablets.",               1),
        ("Vitamin D3 1000IU",   "Calcirol",     "Vitamins",    220.00,  60, "Essential for bone health and immunity. 30 tablets per bottle.",        0),
        ("Multivitamin",        "Supradyn",     "Vitamins",    310.00,  50, "Complete daily micronutrient formula. 30 tablets per bottle.",          0),
        ("Vitamin C 500mg",     "Limcee",       "Vitamins",     80.00, 180, "Immunity booster. Chewable tablets. Strip of 15.",                      0),
        ("ORS Powder",          "Electral",     "First Aid",    35.00, 300, "Oral rehydration salts. 4 sachets per pack.",                           0),
        ("Betadine Ointment",   "Betadine",     "First Aid",    95.00, 140, "Antiseptic wound care ointment. 20g tube.",                             0),
        ("Cough Syrup 100ml",   "Benadryl",     "Cold & Cough", 115.00, 120, "Antihistamine cough suppressant. 100ml bottle.",                      0),
    ]
    cur.executemany(
        "INSERT INTO products (name, brand, category, price, stock, description, requires_rx) VALUES (?,?,?,?,?,?,?)",
        products,
    )