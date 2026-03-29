from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from models import Family, FamilyMember, User
from schemas import FamilyCreate, FamilyResponse
from config import SessionLocal
from auth_routes import get_current_user

router = APIRouter(prefix="/family", tags=["family"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/create", response_model=FamilyResponse)
def create_family(
    family_data: FamilyCreate, token: str, db: Session = Depends(get_db)
):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="No token provided"
        )

    user = get_current_user(token, db)

    db_family = Family(name=family_data.name, creator_id=user.id)
    db.add(db_family)
    db.commit()
    db.refresh(db_family)

    # Add creator as admin member
    member = FamilyMember(family_id=db_family.id, user_id=user.id, role="admin")
    db.add(member)
    db.commit()

    return db_family


@router.get("/list")
def list_families(token: str, db: Session = Depends(get_db)):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="No token provided"
        )

    user = get_current_user(token, db)

    families = db.query(Family).filter(Family.creator_id == user.id).all()
    return families


@router.get("/{family_id}", response_model=FamilyResponse)
def get_family(family_id: int, token: str, db: Session = Depends(get_db)):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="No token provided"
        )

    user = get_current_user(token, db)
    family = db.query(Family).filter(Family.id == family_id).first()

    if not family:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Family not found"
        )

    # Check if user is member of this family
    is_member = db.query(FamilyMember).filter(
        FamilyMember.family_id == family_id, FamilyMember.user_id == user.id
    ).first()

    if not is_member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Not a member of this family"
        )

    return family


@router.delete("/{family_id}")
def delete_family(family_id: int, token: str, db: Session = Depends(get_db)):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="No token provided"
        )

    user = get_current_user(token, db)
    family = db.query(Family).filter(Family.id == family_id).first()

    if not family:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Family not found"
        )

    if family.creator_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Only creator can delete"
        )

    db.delete(family)
    db.commit()

    return {"message": "Family deleted successfully"}
