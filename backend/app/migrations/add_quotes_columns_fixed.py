import os
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import create_engine, text
from app.core.config import settings

def migrate_database():
    """Add missing columns to quotes table for RFQ functionality."""
    engine = create_engine(settings.DATABASE_URL)
    
    with engine.connect() as conn:
        try:
            print("Adding columns to quotes table...")
            
            # Add manufacturer_id
            conn.execute(text("""
                ALTER TABLE quotes 
                ADD COLUMN IF NOT EXISTS manufacturer_id INTEGER REFERENCES users(id)
            """))
            
            # Add buyer_id
            conn.execute(text("""
                ALTER TABLE quotes 
                ADD COLUMN IF NOT EXISTS buyer_id INTEGER REFERENCES users(id)
            """))
            
            # Add unit_price (nullable)
            conn.execute(text("""
                ALTER TABLE quotes 
                ADD COLUMN IF NOT EXISTS unit_price FLOAT
            """))
            
            # Add total_price (nullable)
            conn.execute(text("""
                ALTER TABLE quotes 
                ADD COLUMN IF NOT EXISTS total_price FLOAT
            """))
            
            conn.commit()
            print("✅ quotes table updated successfully!")
            
            # Verify
            result = conn.execute(text("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'quotes' AND column_name IN ('manufacturer_id', 'buyer_id', 'unit_price', 'total_price')"))
            print("Updated columns:")
            for row in result:
                print(f"  - {row[0]}: {row[1]}")
                
        except Exception as e:
            conn.rollback()
            print(f"❌ Migration failed: {str(e)}")
            raise

if __name__ == "__main__":
    migrate_database()
