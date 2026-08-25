from datetime import UTC, date, datetime, time, timedelta

from sqlalchemy.orm import Session

from app.config import BOOKING_WINDOW_DAYS, SLOT_STEP_MINUTES
from app.errors import NotFoundError, SlotConflictError, ValidationError
from app.models import Booking, EventType
from app.schemas import BookingCreate, Slot


def to_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def get_event_type_or_404(db: Session, event_type_id: str) -> EventType:
    event_type = db.get(EventType, event_type_id)
    if event_type is None:
        raise NotFoundError("Тип события не найден")
    return event_type


def _booking_window(now: datetime) -> tuple[date, datetime]:
    today = now.date()
    window_end = datetime.combine(today + timedelta(days=BOOKING_WINDOW_DAYS), time.min, tzinfo=UTC)
    return today, window_end


def list_available_slots(db: Session, event_type: EventType, on_date: date | None) -> list[Slot]:
    now = datetime.now(UTC)
    today, window_end = _booking_window(now)

    if on_date is not None:
        if on_date < today or on_date >= window_end.date():
            return []
        days = [on_date]
    else:
        days = [today + timedelta(days=offset) for offset in range(BOOKING_WINDOW_DAYS)]

    duration = timedelta(minutes=event_type.duration_minutes)
    step = timedelta(minutes=SLOT_STEP_MINUTES)

    # Слоты 30-минутной сетки на весь день; сверка на занятость идёт по всем
    # бронированиям, а не только по этому типу события (правило занятости).
    existing_bookings = db.query(Booking).all()

    slots: list[Slot] = []
    for day in days:
        slot_start = datetime.combine(day, time.min, tzinfo=UTC)
        while slot_start.date() == day:
            slot_end = slot_start + duration
            if (
                slot_end.date() == day
                and slot_start >= now
                and not _overlaps(existing_bookings, slot_start, slot_end)
            ):
                slots.append(Slot(start=slot_start, end=slot_end))
            slot_start += step

    return slots


def _overlaps(bookings: list[Booking], start: datetime, end: datetime) -> bool:
    return any(booking.start < end and booking.end > start for booking in bookings)


def has_overlap(db: Session, start: datetime, end: datetime) -> bool:
    return (
        db.query(Booking)
        .filter(Booking.start < end, Booking.end > start)
        .first()
        is not None
    )


def create_booking(db: Session, event_type: EventType, data: BookingCreate) -> Booking:
    now = datetime.now(UTC)
    _, window_end = _booking_window(now)

    start = to_utc(data.start)
    end = start + timedelta(minutes=event_type.duration_minutes)

    if start < now:
        raise ValidationError("Нельзя забронировать время в прошлом")
    if end > window_end:
        raise ValidationError("Слот выходит за пределы окна записи в 14 дней")
    if start.minute % SLOT_STEP_MINUTES != 0 or start.second != 0 or start.microsecond != 0:
        raise ValidationError("Время начала должно быть кратно 30 минутам")

    # Повторная проверка занятости непосредственно перед вставкой — минимизирует
    # окно гонки между показом свободных слотов и созданием бронирования.
    if has_overlap(db, start, end):
        raise SlotConflictError("Это время уже занято")

    booking = Booking(
        event_type_id=event_type.id,
        start=start,
        end=end,
        guest_name=data.guest_name,
        guest_email=data.guest_email,
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking
