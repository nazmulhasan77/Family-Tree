from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List
from enum import Enum


class GenderEnum(str, Enum):
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"


class BloodGroupEnum(str, Enum):
    O_POS = "O+"
    O_NEG = "O-"
    A_POS = "A+"
    A_NEG = "A-"
    B_POS = "B+"
    B_NEG = "B-"
    AB_POS = "AB+"
    AB_NEG = "AB-"


class RelationshipTypeEnum(str, Enum):
    FATHER = "father"
    MOTHER = "mother"
    SON = "son"
    DAUGHTER = "daughter"
    SPOUSE = "spouse"
    SIBLING = "sibling"


# Auth Schemas
class UserRegister(BaseModel):
    email: EmailStr
    username: str
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    created_at: datetime

    class Config:
        from_attributes = True


# Family Schemas
class FamilyCreate(BaseModel):
    name: str


class FamilyResponse(BaseModel):
    id: int
    name: str
    creator_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Person Schemas
class PersonCreate(BaseModel):
    name: str
    birthdate: datetime
    gender: GenderEnum
    blood_group: Optional[BloodGroupEnum] = None
    bio: Optional[str] = None


class PersonUpdate(BaseModel):
    name: Optional[str] = None
    birthdate: Optional[datetime] = None
    gender: Optional[GenderEnum] = None
    blood_group: Optional[BloodGroupEnum] = None
    bio: Optional[str] = None


class PersonResponse(BaseModel):
    id: int
    family_id: int
    name: str
    birthdate: datetime
    gender: str
    blood_group: Optional[str]
    photo_path: Optional[str]
    bio: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class PersonDetailResponse(PersonResponse):
    relationships_as_primary: List[dict] = []
    relationships_as_related: List[dict] = []


# Relationship Schemas
class RelationshipCreate(BaseModel):
    related_person_id: int
    relationship_type: RelationshipTypeEnum


class RelationshipResponse(BaseModel):
    id: int
    primary_person_id: int
    related_person_id: int
    relationship_type: str
    created_at: datetime

    class Config:
        from_attributes = True


# Tree Schemas
class TreeNode(BaseModel):
    id: int
    name: str
    gender: str
    children: List["TreeNode"] = []


TreeNode.model_rebuild()


class TreeResponse(BaseModel):
    root: TreeNode
    all_people: List[PersonResponse]
