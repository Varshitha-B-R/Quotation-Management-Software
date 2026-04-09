from fastapi import APIRouter, Depends, Form, File, UploadFile, HTTPException
from sqlalchemy.orm import Session
from pathlib import Path
import uuid
from datetime import datetime

from app.core.database import get_db
from app.models.database import SubmittedRFQ, Quote, Notification, User

router = APIRouter(tags=["Quotes + Notifications"])

# ===============================
# 📁 FIXED FILE STORAGE (ABSOLUTE PATH)
# ===============================
BASE_DIR = Path(__file__).resolve().parent.parent.parent.parent
UPLOAD_DIR = BASE_DIR / "uploads"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


# ===============================
# ✅ SEND QUOTATION
# ===============================
@router.post("/send-quotation")
async def send_quotation(
    rfq_id: int = Form(...),
    manufacturer_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # 🔹 Validate RFQ
    rfq = db.query(SubmittedRFQ).filter(SubmittedRFQ.id == rfq_id).first()
    if not rfq:
        raise HTTPException(status_code=404, detail="RFQ not found")

    # 🔹 Save file (FIXED)
    filename = f"{uuid.uuid4()}_{file.filename}"
    file_path = UPLOAD_DIR / filename

    contents = await file.read()
    with open(file_path, "wb") as f:
        f.write(contents)

    print("FILE SAVED AT:", file_path)  # 🔥 DEBUG

    # 🔹 Create Quote
    quote = Quote(
        rfq_id=rfq_id,
        manufacturer_id=manufacturer_id,
        buyer_id=rfq.buyer_id,
        file_path=f"/uploads/{filename}",  # URL PATH
        status="submitted",
        created_at=datetime.utcnow()
    )

    db.add(quote)
    db.commit()
    db.refresh(quote)

    # 🔹 Get manufacturer company
    manufacturer = db.query(User).filter(User.id == manufacturer_id).first()
    company_name = manufacturer.company if manufacturer else "Unknown"

    # 🔹 Create Notification
    notification = Notification(
        user_id=rfq.buyer_id,
        message=f"📩 New quotation from {company_name} for RFQ #{rfq.id}",
        rfq_id=rfq_id,
        quote_id=quote.id,
        is_read=False,
        created_at=datetime.utcnow()
    )

    db.add(notification)
    db.commit()

    return {
        "message": "Quotation sent successfully",
        "quote_id": quote.id
    }


# ===============================
# 🔔 GET NOTIFICATIONS
# ===============================
@router.get("/notifications/{user_id}")
def get_notifications(user_id: int, db: Session = Depends(get_db)):
    notifications = db.query(Notification).filter(
        Notification.user_id == user_id
    ).order_by(Notification.created_at.desc()).all()

    result = []

    for n in notifications:
        quote = None

        if n.quote:
            quote = {
                "id": n.quote.id,
                "file_path": n.quote.file_path,  # ✅ CORRECT KEY
                "manufacturer": n.quote.manufacturer.company if n.quote.manufacturer else None
            }

        result.append({
            "id": n.id,
            "title": "New Quotation Received",
            "message": n.message,
            "rfq_id": n.rfq_id,
            "quote_id": n.quote_id,
            "is_read": n.is_read,
            "created_at": n.created_at,
            "quote": quote
        })

    return result


# ===============================
# 📄 GET QUOTE DETAILS
# ===============================
@router.get("/quote/{quote_id}")
def get_quote(quote_id: int, db: Session = Depends(get_db)):
    quote = db.query(Quote).filter(Quote.id == quote_id).first()

    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found")

    return {
        "id": quote.id,
        "file_path": quote.file_path,
        "manufacturer": quote.manufacturer.company if quote.manufacturer else None,
        "rfq_id": quote.rfq_id
    }


# ===============================
# ✅ MARK AS READ
# ===============================
@router.put("/notifications/{notif_id}/read")
def mark_as_read(notif_id: int, db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == notif_id).first()

    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")

    notif.is_read = True
    db.commit()

    return {"message": "Marked as read"}

# ===============================
# 📜 GET FULL QUOTATION HISTORY (WITH FILES)
# ===============================
@router.get("/send-quotation/{user_id}")
def get_sent_quotations(user_id: int, db: Session = Depends(get_db)):

    quotes = db.query(Quote)\
        .filter(Quote.manufacturer_id == user_id)\
        .order_by(Quote.created_at.desc())\
        .all()

    result = []

    for q in quotes:
        rfq = db.query(SubmittedRFQ).filter(SubmittedRFQ.id == q.rfq_id).first()

        result.append({
            "id": q.id,
            "rfq_id": q.rfq_id,

            # 🔹 RFQ DATA
            "part_name": rfq.part_name if rfq else None,
            "company": rfq.buyer.company if rfq and rfq.buyer else None,
            "quantity": rfq.quantity if rfq else None,
            "material": rfq.material if rfq else None,

            # 🔹 FILES (IMPORTANT)
            "attachments": rfq.attachments if rfq else [],   # 2D/3D files
            "extra_documents": rfq.extra_documents if rfq else [],

            # 🔹 QUOTATION FILE
            "quotation_file": q.file_path,

            "status": q.status,
            "created_at": q.created_at
        })

    return result