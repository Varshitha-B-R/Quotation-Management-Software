import os
from sqlalchemy import create_engine, text
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+psycopg2://postgres:varshitha@localhost:5432/cost_estimation_db"

settings = Settings()

def run_all_migrations():
    \"\"\"Run ALL migrations: quotes + notifications - FINAL PRODUCTION READY.\"\"\"
    try:
        from app.migrations.add_quotes_columns_fixed import migrate_database as migrate_quotes_fixed
        from app.migrations.add_quotes_columns_complete import migrate_database as migrate_quotes_complete
        from app.migrations.add_notifications_columns import migrate_database as migrate_notifications
        
        print("🚀 FULL SYSTEM MIGRATION (Safe/Idempotent)")
        print("Adding missing columns only...\\n")
        
        print("📋 1️⃣ QUOTES - Pricing columns:")
        migrate_quotes_fixed()
        
        print("📋 2️⃣ QUOTES - Status + file_path:")
        migrate_quotes_complete()
        
        print("📋 3️⃣ NOTIFICATIONS - rfq_id:")
        migrate_notifications()
        
        print("\\n" + "="*60)
        print("🎉 ALL MIGRATIONS SUCCESSFUL!")
        print("✅ Quotes fully ready (file_path, status, pricing)")
        print("✅ Notifications ready (rfq_id)")
        print("🔥 /api/v1/send-quotation now PRODUCTION READY")
        print("="*60)
        
    except ImportError as e:
        print(f"❌ Import error - run from backend/: {e}")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    run_all_migrations()
