from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app import schemas
from app.booking_service import get_event_type_or_404, list_available_slots
from app.database import get_db

router = APIRouter(prefix="/event-types", tags=["slots"])


@router.get("/{event_type_id}/slots", response_model=list[schemas.Slot])
def list_slots(
    event_type_id: str,
    date: date | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[schemas.Slot]:
    event_type = get_event_type_or_404(db, event_type_id)
    return list_available_slots(db, event_type, date)
