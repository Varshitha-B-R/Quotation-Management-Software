from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session
from passlib.context import CryptContext

from app.core.database import get_db
from app.models.database import User
from app.schemas.project_schemas import UserCreate, UserLogin

router = APIRouter(prefix="/users", tags=["Authentication"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ================= PASSWORD FUNCTIONS =================

def verify_password(plain_password: str, hashed_password: str):
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str):
    return pwd_context.hash(password)


# ================= CREATE USER =================

def create_user(db: Session, email: str, password: str, role: str, company: str = ""):
    
    # 🔥 CHECK IF EMAIL ALREADY EXISTS
    existing_user = db.query(User).filter(User.email == email).first()
    if existing_user:
        return None

    hashed_password = get_password_hash(password)

    new_user = User(
        email=email,
        password=hashed_password,
        role=role,
        company=company
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


# ================= AUTHENTICATE USER =================

def authenticate_user(db: Session, email: str, password: str):
    
    db_user = db.query(User).filter(User.email == email).first()

    if not db_user:
        return None

    if not verify_password(password, db_user.password):
        return None

    return db_user


# ================= SIGNUP =================

@router.post("/signup/")
def signup(user: UserCreate, db: Session = Depends(get_db)):

    new_user = create_user(
        db=db,
        email=user.email,
        password=user.password,
        role=user.role,
        company=user.company or ""
    )

    if not new_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    return {
        "message": "User created successfully",
        "user_id": new_user.id,
        "email": new_user.email,
        "role": new_user.role,
        "company": new_user.company
    }


# ================= SIGNIN =================

@router.post("/signin/")
def signin(user: UserLogin, db: Session = Depends(get_db)):

    db_user = authenticate_user(db, user.email, user.password)

    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    return {
        "message": "Login successful",
        "user_id": db_user.id,
        "email": db_user.email,
        "role": db_user.role,
        "company": db_user.company
    }