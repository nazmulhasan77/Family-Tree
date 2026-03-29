from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from models import Family, FamilyMember
from config import SessionLocal
from auth_routes import get_current_user
from tree_builder import (
    build_tree_from_root,
    get_all_family_people,
    get_family_roots,
)

router = APIRouter(prefix="/tree", tags=["tree"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_family_access(user_id: int, family_id: int, db: Session):
    member = db.query(FamilyMember).filter(
        FamilyMember.family_id == family_id, FamilyMember.user_id == user_id
    ).first()
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Not a member of this family"
        )


@router.get("/{family_id}")
def get_family_tree(family_id: int, token: str, db: Session = Depends(get_db)):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="No token provided"
        )

    user = get_current_user(token, db)
    check_family_access(user.id, family_id, db)

    family = db.query(Family).filter(Family.id == family_id).first()
    if not family:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Family not found"
        )

    # Get root people (those without parents)
    roots = get_family_roots(family_id, db)

    trees = []
    for root_id in roots:
        tree = build_tree_from_root(root_id, db)
        if tree:
            trees.append(tree)

    # Get all people for reference
    all_people = get_all_family_people(family_id, db)

    return {
        "family_id": family_id,
        "family_name": family.name,
        "roots": trees,
        "all_people": all_people,
    }


@router.get("/{family_id}/{person_id}")
def get_person_tree(
    family_id: int, person_id: int, token: str, db: Session = Depends(get_db)
):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="No token provided"
        )

    user = get_current_user(token, db)
    check_family_access(user.id, family_id, db)

    tree = build_tree_from_root(person_id, db)
    if not tree:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Person not found"
        )

    all_people = get_all_family_people(family_id, db)

    return {
        "root": tree,
        "all_people": all_people,
    }
