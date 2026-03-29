from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Enum as SQLEnum
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    username = Column(String, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    families = relationship("Family", back_populates="creator")


class Family(Base):
    __tablename__ = "families"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    creator_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)

    creator = relationship("User", back_populates="families")
    members = relationship("FamilyMember", back_populates="family")
    people = relationship("Person", back_populates="family")


class FamilyMember(Base):
    __tablename__ = "family_members"

    id = Column(Integer, primary_key=True, index=True)
    family_id = Column(Integer, ForeignKey("families.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    role = Column(String, default="member")  # admin or member
    joined_at = Column(DateTime, default=datetime.utcnow)

    family = relationship("Family", back_populates="members")


class GenderEnum(str, enum.Enum):
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"


class BloodGroupEnum(str, enum.Enum):
    O_POS = "O+"
    O_NEG = "O-"
    A_POS = "A+"
    A_NEG = "A-"
    B_POS = "B+"
    B_NEG = "B-"
    AB_POS = "AB+"
    AB_NEG = "AB-"


class Person(Base):
    __tablename__ = "people"

    id = Column(Integer, primary_key=True, index=True)
    family_id = Column(Integer, ForeignKey("families.id"))
    name = Column(String, index=True)
    birthdate = Column(DateTime)
    gender = Column(SQLEnum(GenderEnum))
    blood_group = Column(SQLEnum(BloodGroupEnum), nullable=True)
    photo_path = Column(String, nullable=True)
    bio = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    family = relationship("Family", back_populates="people")
    relationships_as_primary = relationship(
        "Relationship",
        foreign_keys="Relationship.primary_person_id",
        back_populates="primary_person",
        cascade="all, delete-orphan",
    )
    relationships_as_related = relationship(
        "Relationship",
        foreign_keys="Relationship.related_person_id",
        back_populates="related_person",
        cascade="all, delete-orphan",
    )


class RelationshipTypeEnum(str, enum.Enum):
    FATHER = "father"
    MOTHER = "mother"
    SON = "son"
    DAUGHTER = "daughter"
    SPOUSE = "spouse"
    SIBLING = "sibling"


class Relationship(Base):
    __tablename__ = "relationships"

    id = Column(Integer, primary_key=True, index=True)
    primary_person_id = Column(Integer, ForeignKey("people.id"))
    related_person_id = Column(Integer, ForeignKey("people.id"))
    relationship_type = Column(SQLEnum(RelationshipTypeEnum))
    created_at = Column(DateTime, default=datetime.utcnow)

    primary_person = relationship(
        "Person",
        foreign_keys=[primary_person_id],
        back_populates="relationships_as_primary",
    )
    related_person = relationship(
        "Person",
        foreign_keys=[related_person_id],
        back_populates="relationships_as_related",
    )
