from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from models import Relationship, Person, Family, FamilyMember
from schemas import RelationshipCreate, RelationshipResponse
from config import SessionLocal
from auth_routes import get_current_user

router = APIRouter(prefix="/relation", tags=["relations"])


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


def get_reverse_relation(relation_type: str) -> str:
    """Get the reverse relationship type"""
    reverse_map = {
        "father": "son",
        "mother": "daughter",
        "son": "father",
        "daughter": "mother",
        "spouse": "spouse",
        "sibling": "sibling",
    }
    return reverse_map.get(relation_type, relation_type)


def prevent_invalid_relations(primary_id: int, related_id: int, rel_type: str, db: Session):
    """Validate relationships to prevent invalid chains"""
    if primary_id == related_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot create self-relationship",
        )

    # Check for parent-child circular relationships
    if rel_type in ["father", "mother"]:
        # Check if related_id is already an ancestor
        existing = db.query(Relationship).filter(
            Relationship.related_person_id == primary_id,
            Relationship.relationship_type.in_(["father", "mother"]),
        ).first()
        if existing and existing.primary_person_id == related_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot create circular parent-child relationship",
            )


@router.post("/{family_id}/add", response_model=RelationshipResponse)
def add_relationship(
    family_id: int,
    primary_person_id: int,
    relation_data: RelationshipCreate,
    token: str,
    db: Session = Depends(get_db),
):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="No token provided"
        )

    user = get_current_user(token, db)
    check_family_access(user.id, family_id, db)

    # Validate both people exist in family
    primary_person = db.query(Person).filter(
        Person.id == primary_person_id, Person.family_id == family_id
    ).first()
    related_person = db.query(Person).filter(
        Person.id == relation_data.related_person_id, Person.family_id == family_id
    ).first()

    if not primary_person or not related_person:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Person not found"
        )

    prevent_invalid_relations(
        primary_person_id, relation_data.related_person_id, relation_data.relationship_type, db
    )

    # Check if relationship already exists
    existing = db.query(Relationship).filter(
        Relationship.primary_person_id == primary_person_id,
        Relationship.related_person_id == relation_data.related_person_id,
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Relationship already exists",
        )

    # Create primary relationship
    db_relationship = Relationship(
        primary_person_id=primary_person_id,
        related_person_id=relation_data.related_person_id,
        relationship_type=relation_data.relationship_type,
    )
    db.add(db_relationship)

    # Create reverse relationship
    reverse_type = get_reverse_relation(relation_data.relationship_type)
    reverse_relationship = Relationship(
        primary_person_id=relation_data.related_person_id,
        related_person_id=primary_person_id,
        relationship_type=reverse_type,
    )
    db.add(reverse_relationship)

    db.commit()
    db.refresh(db_relationship)
    return db_relationship


@router.get("/{family_id}/{person_id}")
def get_person_relations(
    family_id: int, person_id: int, token: str, db: Session = Depends(get_db)
):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="No token provided"
        )

    user = get_current_user(token, db)
    check_family_access(user.id, family_id, db)

    person = db.query(Person).filter(
        Person.id == person_id, Person.family_id == family_id
    ).first()
    if not person:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Person not found"
        )

    relationships = db.query(Relationship).filter(
        Relationship.primary_person_id == person_id
    ).all()

    result = []
    for rel in relationships:
        related = db.query(Person).filter(Person.id == rel.related_person_id).first()
        result.append(
            {
                "id": rel.id,
                "type": rel.relationship_type,
                "person": {
                    "id": related.id,
                    "name": related.name,
                    "gender": related.gender,
                },
            }
        )

    return result


@router.delete("/{family_id}/{relationship_id}")
def delete_relationship(
    family_id: int, relationship_id: int, token: str, db: Session = Depends(get_db)
):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="No token provided"
        )

    user = get_current_user(token, db)
    check_family_access(user.id, family_id, db)

    relationship = db.query(Relationship).filter(
        Relationship.id == relationship_id
    ).first()
    if not relationship:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Relationship not found"
        )

    # Verify relationship belongs to this family
    primary_person = db.query(Person).filter(
        Person.id == relationship.primary_person_id
    ).first()
    if primary_person.family_id != family_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Relationship not in this family"
        )

    # Delete both directions
    reverse_relationship = db.query(Relationship).filter(
        Relationship.primary_person_id == relationship.related_person_id,
        Relationship.related_person_id == relationship.primary_person_id,
    ).first()

    db.delete(relationship)
    if reverse_relationship:
        db.delete(reverse_relationship)
    db.commit()

    return {"message": "Relationship deleted successfully"}
