from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import models, schemas
from app.booking_service import create_booking, get_event_type_or_404
from app.database import get_db

router = APIRouter(prefix="/bookings", tags=["bookings"])


@router.get("", response_model=list[schemas.Booking])
def list_bookings(db: Session = Depends(get_db)) -> list[models.Booking]:
    return db.query(models.Booking).order_by(models.Booking.start).all()


@router.post("", response_model=schemas.Booking, status_code=201)
def create_booking_endpoint(
    body: schemas.BookingCreate, db: Session = Depends(get_db)
) -> models.Booking:
    event_type = get_event_type_or_404(db, body.event_type_id)
    return create_booking(db, event_type, body)
