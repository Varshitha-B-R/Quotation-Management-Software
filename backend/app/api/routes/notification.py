from fastapi import APIRouter, Depends, Form, File, UploadFile, HTTPException
from sqlalchemy.orm import Session
from pathlib import Path
import uuid
from datetime import datetime

from app.core.database import get_db
from app.models.database import SubmittedRFQ, Quote, Notification, User

router = APIRouter(tags=["Quotes + Notifications"])

# ===============================
# 📁 FILE STORAGE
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
    rfq = db.query(SubmittedRFQ).filter(SubmittedRFQ.id == rfq_id).first()
    if not rfq:
        raise HTTPException(status_code=404, detail="RFQ not found")

    filename = f"{uuid.uuid4()}_{file.filename}"
    file_path = UPLOAD_DIR / filename

    contents = await file.read()
    with open(file_path, "wb") as f:
        f.write(contents)

    quote = Quote(
        rfq_id=rfq_id,
        manufacturer_id=manufacturer_id,
        buyer_id=rfq.buyer_id,
        file_path=f"/uploads/{filename}",
        status="submitted",
        created_at=datetime.utcnow()
    )

    db.add(quote)
    db.commit()
    db.refresh(quote)

    manufacturer = db.query(User).filter(User.id == manufacturer_id).first()
    company_name = manufacturer.company if manufacturer else "Unknown"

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
    notifications = db.query(Notification)\
        .filter(Notification.user_id == user_id)\
        .order_by(Notification.created_at.desc())\
        .all()

    result = []

    for n in notifications:
        quote = None

        if n.quote:
            quote = {
                "id": n.quote.id,
                "file_path": n.quote.file_path,
                "manufacturer": n.quote.manufacturer.company if n.quote.manufacturer else None,
                "status": n.quote.status  # ✅ ADDED
            }

        result.append({
            "id": n.id,
            "title": "Quotation Update",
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
        "rfq_id": quote.rfq_id,
        "status": quote.status  # ✅ ADDED
    }


# ===============================
# ✅ MARK NOTIFICATION AS READ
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
# 📜 MANUFACTURER: SENT QUOTES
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
            "part_name": rfq.part_name if rfq else None,
            "company": rfq.buyer.company if rfq and rfq.buyer else None,
            "quantity": rfq.quantity if rfq else None,
            "material": rfq.material if rfq else None,
            "attachments": rfq.attachments if rfq else [],
            "extra_documents": rfq.extra_documents if rfq else [],
            "quotation_file": q.file_path,
            "status": q.status,  # ✅ shows submitted / accepted / rejected
            "created_at": q.created_at
        })

    return result


# ===============================
# 📥 BUYER: VIEW ALL QUOTES FOR RFQ
# ===============================
@router.get("/rfq/{rfq_id}/quotes")
def get_quotes_for_rfq(rfq_id: int, db: Session = Depends(get_db)):
    quotes = db.query(Quote).filter(Quote.rfq_id == rfq_id).all()

    result = []

    for q in quotes:
        result.append({
            "id": q.id,
            "manufacturer": q.manufacturer.company if q.manufacturer else None,
            "file_path": q.file_path,
            "status": q.status,
            "created_at": q.created_at
        })

    return result


# ===============================
# 🔥 ACCEPT / REJECT QUOTE
# ===============================
@router.put("/quote/{quote_id}/status")
def update_quote_status(
    quote_id: int,
    status: str = Form(...),
    db: Session = Depends(get_db)
):
    quote = db.query(Quote).filter(Quote.id == quote_id).first()

    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found")

    if status not in ["accepted", "rejected"]:
        raise HTTPException(status_code=400, detail="Invalid status")

    # ✅ Update status
    quote.status = status
    db.commit()

    # 🔔 Notify Manufacturer
    notification = Notification(
        user_id=quote.manufacturer_id,
        message=f"📢 Your quotation for RFQ #{quote.rfq_id} has been {status.upper()}",
        rfq_id=quote.rfq_id,
        quote_id=quote.id,
        is_read=False,
        created_at=datetime.utcnow()
    )

    db.add(notification)
    db.commit()

    return {"message": f"Quote {status} successfully"}