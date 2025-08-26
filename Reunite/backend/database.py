import sqlite3
import os
from datetime import datetime

DATABASE_PATH = 'reunite_u.db'

def get_db_connection():
    """Create and return a database connection."""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row  # Enable dict-like access to rows
    return conn

def init_database():
    """Initialize the database with the items table."""
    conn = get_db_connection()
    
    # Create items table according to the design schema
    conn.execute('''
        CREATE TABLE IF NOT EXISTS items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT NOT NULL CHECK (type IN ('lost', 'found')),
            name TEXT NOT NULL,
            contact TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            photo_filename TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()
    print(f"Database initialized successfully at {DATABASE_PATH}")

def test_database():
    """Test database connection and table creation."""
    try:
        conn = get_db_connection()
        
        # Test if items table exists and has correct structure
        cursor = conn.execute("PRAGMA table_info(items)")
        columns = cursor.fetchall()
        
        if not columns:
            print("ERROR: Items table not found!")
            return False
            
        print("Items table structure:")
        for column in columns:
            print(f"  {column['name']}: {column['type']}")
            
        conn.close()
        return True
        
    except Exception as e:
        print(f"Database test failed: {e}")
        return False

if __name__ == "__main__":
    # Initialize database when script is run directly
    init_database()
    test_database()