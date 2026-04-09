import os
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from sqlalchemy import create_engine, text
from app.core.config import settings

def migrate_database():
    \"\"\"Add missing columns to notifications table: rfq_id (and verify others).\"\"\"
    engine = create_engine(settings.DATABASE_URL)
    
    with engine.connect() as conn:
        try:
            print(\"🔔 Adding notifications table columns...\")
            
            # Add rfq_id column (main fix)
            conn.execute(text(\"\"\"
                ALTER TABLE notifications 
                ADD COLUMN IF NOT EXISTS rfq_id INTEGER
            \"\"\"))
            
            conn.commit()
            print(\"✅ notifications table updated!\")
            
            # Verify required columns
            result = conn.execute(text(\"\"\"
                SELECT column_name, data_type, column_default 
                FROM information_schema.columns 
                WHERE table_name = 'notifications' 
                AND column_name IN ('user_id', 'quote_id', 'rfq_id', 'message', 'is_read', 'created_at')
                ORDER BY column_name
            \"\"\"))
            
            print(\"📊 Notifications columns status:\")
            columns_ok = 0
            for row in result:
                print(f\"  ✅ {row[0]}: {row[1]}{' (default: ' + str(row[2]) + ')' if row[2] else ''}\")
                columns_ok += 1
            
            if columns_ok >= 3:  # rfq_id critical
                print(\"🎉 NOTIFICATIONS READY!\")
            else:
                print(f\"⚠️  {columns_ok}/6 columns found\")
                
        except Exception as e:
            conn.rollback()
            print(f\"❌ Notifications migration failed: {str(e)}\")
            raise

if __name__ == \"__main__\":
    migrate_database()
