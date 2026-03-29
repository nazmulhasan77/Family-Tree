from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from sqlalchemy.orm import Session
from models import Person, Family, FamilyMember
from schemas import PersonCreate, PersonUpdate, PersonResponse
from config import SessionLocal, UPLOAD_DIR
from auth_routes import get_current_user
import os
import uuid
from datetime import datetime

router = APIRouter(prefix="/person", tags=["person"])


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


@router.post("/{family_id}/add", response_model=PersonResponse)
def add_person(
    family_id: int,
    person_data: PersonCreate,
    token: str,
    db: Session = Depends(get_db),
):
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

    db_person = Person(
        family_id=family_id,
        name=person_data.name,
        birthdate=person_data.birthdate,
        gender=person_data.gender,
        blood_group=person_data.blood_group,
        bio=person_data.bio,
    )
    db.add(db_person)
    db.commit()
    db.refresh(db_person)
    return db_person


@router.post("/{family_id}/{person_id}/photo")
def upload_photo(
    family_id: int,
    person_id: int,
    file: UploadFile = File(...),
    token: str = None,
    db: Session = Depends(get_db),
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

    # Save file
    file_ext = file.filename.split(".")[-1]
    file_name = f"{uuid.uuid4()}.{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, file_name)

    with open(file_path, "wb") as f:
        f.write(file.file.read())

    # Delete old photo if exists
    if person.photo_path and os.path.exists(person.photo_path):
        os.remove(person.photo_path)

    person.photo_path = file_path
    db.commit()
    db.refresh(person)

    return {"message": "Photo uploaded", "photo_path": person.photo_path}


@router.get("/{family_id}/{person_id}", response_model=PersonResponse)
def get_person(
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

    return person


@router.get("/{family_id}/list")
def list_people(
    family_id: int, token: str, db: Session = Depends(get_db)
):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="No token provided"
        )

    user = get_current_user(token, db)
    check_family_access(user.id, family_id, db)

    people = db.query(Person).filter(Person.family_id == family_id).all()
    return people


@router.put("/{family_id}/{person_id}", response_model=PersonResponse)
def update_person(
    family_id: int,
    person_id: int,
    person_data: PersonUpdate,
    token: str,
    db: Session = Depends(get_db),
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

    update_data = person_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(person, field, value)

    db.commit()
    db.refresh(person)
    return person


@router.delete("/{family_id}/{person_id}")
def delete_person(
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

    if person.photo_path and os.path.exists(person.photo_path):
        os.remove(person.photo_path)

    db.delete(person)
    db.commit()

    return {"message": "Person deleted successfully"}


@router.get("/{family_id}")
def search_people(
    family_id: int,
    name: str = None,
    gender: str = None,
    blood_group: str = None,
    token: str = None,
    db: Session = Depends(get_db),
):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="No token provided"
        )

    user = get_current_user(token, db)
    check_family_access(user.id, family_id, db)

    query = db.query(Person).filter(Person.family_id == family_id)

    if name:
        query = query.filter(Person.name.ilike(f"%{name}%"))
    if gender:
        query = query.filter(Person.gender == gender)
    if blood_group:
        query = query.filter(Person.blood_group == blood_group)

    return query.all()
