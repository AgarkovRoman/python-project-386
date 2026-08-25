from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import models, schemas
from app.booking_service import get_event_type_or_404
from app.database import get_db

router = APIRouter(prefix="/event-types", tags=["event-types"])


@router.get("", response_model=list[schemas.EventType])
def list_event_types(db: Session = Depends(get_db)) -> list[models.EventType]:
    return db.query(models.EventType).all()


@router.get("/{event_type_id}", response_model=schemas.EventType)
def read_event_type(event_type_id: str, db: Session = Depends(get_db)) -> models.EventType:
    return get_event_type_or_404(db, event_type_id)


@router.post("", response_model=schemas.EventType, status_code=201)
def create_event_type(
    body: schemas.EventTypeCreate, db: Session = Depends(get_db)
) -> models.EventType:
    event_type = models.EventType(
        title=body.title,
        description=body.description,
        duration_minutes=body.duration_minutes,
    )
    db.add(event_type)
    db.commit()
    db.refresh(event_type)
    return event_type
