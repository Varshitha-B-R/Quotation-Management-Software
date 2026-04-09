from fastapi import APIRouter, Depends, Form, File, UploadFile, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import Optional, List
from pathlib import Path
import os
import uuid

from app.core.database import get_db
from app.models.database import Quote, SubmittedRFQ, Notification
from app import schemas

router = APIRouter()

UPLOAD_DIR = "uploads"
Path(UPLOAD_DIR).mkdir(parents=True, exist_ok=True)


# ===============================
# SUBMIT RFQ (CREATE)
# ===============================
@router.post("/submitted-rfqs", response_model=schemas.SubmittedRFQResponse)
async def create_rfq(
    title: str = Form(...),
    part_name: str = Form(...),
    quantity: str = Form(...),
    material: Optional[str] = Form(None),
    deadline: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    specifications: Optional[str] = Form(None),
    buyer_id: str = Form(...),

    attachments: List[UploadFile] = File(None),
    extra_documents: List[UploadFile] = File(None),
    manufacturer: Optional[str] = Form(None),

    db: Session = Depends(get_db)
):
    saved_attachments = []
    saved_extra_documents = []

    # ===== SAVE ATTACHMENTS =====
    if attachments:
        for file in attachments:
            unique_name = f"{uuid.uuid4()}_{file.filename}"
            file_path = os.path.join(UPLOAD_DIR, unique_name)

            with open(file_path, "wb") as buffer:
                buffer.write(await file.read())

            saved_attachments.append(f"/uploads/{unique_name}")

    # ===== SAVE EXTRA DOCUMENTS =====
    if extra_documents:
        for file in extra_documents:
            unique_name = f"{uuid.uuid4()}_{file.filename}"
            file_path = os.path.join(UPLOAD_DIR, unique_name)

            with open(file_path, "wb") as buffer:
                buffer.write(await file.read())

            saved_extra_documents.append(f"/uploads/{unique_name}")

    # ===== CREATE RFQ =====
    new_rfq = SubmittedRFQ(
        title=title,
        part_name=part_name,
        quantity=int(quantity) if quantity else 0,
        material=material,
        deadline=deadline,
        description=description,
        specifications=specifications,
        attachments=saved_attachments,
        extra_documents=saved_extra_documents,
        status="Open",
        buyer_id=int(buyer_id),
        manufacturer=manufacturer
    )

    db.add(new_rfq)
    db.commit()
    db.refresh(new_rfq)

    # ===============================
    # 🔔 NOTIFICATION: RFQ CREATED
    # ===============================
    notification = Notification(
        user_id=new_rfq.buyer_id,
        message=f"Your RFQ '{new_rfq.title}' has been created successfully.",
        is_read=False
    )
    db.add(notification)
    db.commit()

    return {
        "id": new_rfq.id,
        "title": new_rfq.title,
        "part_name": new_rfq.part_name,
        "quantity": new_rfq.quantity,
        "material": new_rfq.material,
        "deadline": new_rfq.deadline,
        "description": new_rfq.description,
        "specifications": new_rfq.specifications,
        "attachments": new_rfq.attachments,
        "extra_documents": new_rfq.extra_documents,
        "status": new_rfq.status,
        "created_at": new_rfq.created_at,
        "buyer_id": new_rfq.buyer_id,
        "company": new_rfq.buyer.company if new_rfq.buyer else None,
        "manufacturer": new_rfq.manufacturer
    }


# ===============================
# GET RFQs (FILTER BY USER)
# ===============================
@router.get("/submitted-rfqs", response_model=List[schemas.SubmittedRFQResponse])
def get_rfqs(user_id: Optional[int] = None, db: Session = Depends(get_db)):

    query = db.query(SubmittedRFQ)

    if user_id:
        query = query.filter(SubmittedRFQ.buyer_id == user_id)

    rfqs = query.all()

    return [
        {
            "id": rfq.id,
            "title": rfq.title,
            "part_name": rfq.part_name,
            "quantity": rfq.quantity,
            "material": rfq.material,
            "deadline": rfq.deadline,
            "description": rfq.description,
            "specifications": rfq.specifications,
            "attachments": rfq.attachments,
            "extra_documents": rfq.extra_documents,
            "status": rfq.status,
            "created_at": rfq.created_at,
            "buyer_id": rfq.buyer_id,
            "company": rfq.buyer.company if rfq.buyer else None,
            "manufacturer": rfq.manufacturer
        }
        for rfq in rfqs
    ]


# ===============================
# GET SINGLE RFQ
# ===============================
@router.get("/submitted-rfqs/{rfq_id}", response_model=schemas.SubmittedRFQResponse)
def get_single_rfq(rfq_id: int, db: Session = Depends(get_db)):

    rfq = db.query(SubmittedRFQ).filter(SubmittedRFQ.id == rfq_id).first()

    if not rfq:
        raise HTTPException(status_code=404, detail="RFQ not found")

    return {
        "id": rfq.id,
        "title": rfq.title,
        "part_name": rfq.part_name,
        "quantity": rfq.quantity,
        "material": rfq.material,
        "deadline": rfq.deadline,
        "description": rfq.description,
        "specifications": rfq.specifications,
        "attachments": rfq.attachments,
        "extra_documents": rfq.extra_documents,
        "status": rfq.status,
        "created_at": rfq.created_at,
        "buyer_id": rfq.buyer_id,
        "company": rfq.buyer.company if rfq.buyer else None,
        "manufacturer": rfq.manufacturer
    }


# ===============================
# DOWNLOAD FILE
# ===============================
@router.get("/download")
def download_file(file_path: str):
    full_path = file_path.lstrip("/")

    if not os.path.exists(full_path):
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(full_path, filename=os.path.basename(full_path))


# ===============================
# 🔔 GET NOTIFICATIONS (USER SPECIFIC)
# ===============================
@router.get("/notifications")
def get_notifications(user_id: int, db: Session = Depends(get_db)):
    return db.query(Notification).filter(
        Notification.user_id == user_id
    ).order_by(Notification.id.desc()).all()


# ===============================
# 🔔 MARK NOTIFICATIONS AS READ
# ===============================
@router.put("/notifications/read/{notification_id}")
def mark_as_read(notification_id: int, db: Session = Depends(get_db)):
    notification = db.query(Notification).filter(
        Notification.id == notification_id
    ).first()

    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")

    notification.is_read = True
    db.commit()

    return {"message": "Notification marked as read"}