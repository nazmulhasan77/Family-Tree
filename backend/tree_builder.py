from sqlalchemy.orm import Session
from models import Person, Relationship
from typing import List, Dict, Optional


def build_tree_from_root(root_person_id: int, db: Session) -> Dict:
    """Build a hierarchical tree starting from a root person"""

    def get_node(person_id: int, visited: set = None) -> Optional[Dict]:
        if visited is None:
            visited = set()

        if person_id in visited:
            return None

        visited.add(person_id)

        person = db.query(Person).filter(Person.id == person_id).first()
        if not person:
            return None

        # Get all children (sons and daughters)
        children_rels = db.query(Relationship).filter(
            Relationship.primary_person_id == person_id,
            Relationship.relationship_type.in_(["son", "daughter"]),
        ).all()

        children = []
        for rel in children_rels:
            child_node = get_node(rel.related_person_id, visited.copy())
            if child_node:
                children.append(child_node)

        return {
            "id": person.id,
            "name": person.name,
            "gender": person.gender,
            "birthdate": person.birthdate.isoformat() if person.birthdate else None,
            "photo_path": person.photo_path,
            "children": children,
        }

    return get_node(root_person_id)


def get_all_family_people(family_id: int, db: Session) -> List[Dict]:
    """Get all people in a family as a flat list"""
    people = db.query(Person).filter(Person.family_id == family_id).all()

    result = []
    for person in people:
        result.append(
            {
                "id": person.id,
                "name": person.name,
                "gender": person.gender,
                "birthdate": person.birthdate.isoformat() if person.birthdate else None,
                "blood_group": person.blood_group,
                "photo_path": person.photo_path,
                "bio": person.bio,
            }
        )

    return result


def get_person_ancestors(person_id: int, db: Session) -> List[int]:
    """Get all ancestors of a person"""
    ancestors = []

    def traverse_parents(pid: int):
        parent_rels = db.query(Relationship).filter(
            Relationship.primary_person_id == pid,
            Relationship.relationship_type.in_(["father", "mother"]),
        ).all()

        for rel in parent_rels:
            ancestor_id = rel.related_person_id
            if ancestor_id not in ancestors:
                ancestors.append(ancestor_id)
                traverse_parents(ancestor_id)

    traverse_parents(person_id)
    return ancestors


def get_person_descendants(person_id: int, db: Session) -> List[int]:
    """Get all descendants of a person"""
    descendants = []

    def traverse_children(pid: int):
        child_rels = db.query(Relationship).filter(
            Relationship.primary_person_id == pid,
            Relationship.relationship_type.in_(["son", "daughter"]),
        ).all()

        for rel in child_rels:
            descendant_id = rel.related_person_id
            if descendant_id not in descendants:
                descendants.append(descendant_id)
                traverse_children(descendant_id)

    traverse_children(person_id)
    return descendants


def get_family_roots(family_id: int, db: Session) -> List[int]:
    """Get all root people (those with no parents)"""
    all_people = db.query(Person).filter(Person.family_id == family_id).all()

    roots = []
    for person in all_people:
        parents = db.query(Relationship).filter(
            Relationship.primary_person_id == person.id,
            Relationship.relationship_type.in_(["father", "mother"]),
        ).all()

        if not parents:
            roots.append(person.id)

    return roots
