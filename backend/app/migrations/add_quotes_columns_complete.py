import os
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from sqlalchemy import create_engine, text
from app.core.config import settings

def migrate_database():
    \"\"\"Add ALL missing columns to quotes table: status + file_path (FINAL FIX).\"\"\"
    engine = create_engine(settings.DATABASE_URL)
    
    with engine.connect() as conn:
        try:
            print(\"🔧 Adding FINAL missing columns to quotes table...\")
            
            # Add status column
            conn.execute(text(\"\"\"
                ALTER TABLE quotes 
                ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'pending'
            \"\"\"))
            
            # Add file_path column  
            conn.execute(text(\"\"\"
                ALTER TABLE quotes 
                ADD COLUMN IF NOT EXISTS file_path VARCHAR(500)
            \"\"\"))
            
            conn.commit()
            print(\"✅ FINAL quotes table update COMPLETE!\")
            
            # Verify ALL required columns
            result = conn.execute(text(\"\"\"
                SELECT column_name, data_type, column_default 
                FROM information_schema.columns 
                WHERE table_name = 'quotes' 
                AND column_name IN ('manufacturer_id', 'buyer_id', 'unit_price', 'total_price', 'status', 'file_path')
                ORDER BY column_name
            \"\"\"))
            
            print(\"📊 ALL REQUIRED columns verified:\")
            columns_ok = 0
            for row in result:
                print(f\"  ✅ {row[0]}: {row[1]}{' (default: ' + str(row[2]) + ')' if row[2] else ''}\")
                columns_ok += 1
            
            if columns_ok == 6:
                print(\"🎉 QUOTES TABLE FULLY READY FOR PRODUCTION!\")
            else:
                print(f\"⚠️  Warning: Only {columns_ok}/6 columns verified\")
                
        except Exception as e:
            conn.rollback()
            print(f\"❌ FINAL Migration failed: {str(e)}\")
            raise

if __name__ == \"__main__\":
    migrate_database()
