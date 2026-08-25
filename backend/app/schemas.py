from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class EventTypeCreate(BaseModel):
    title: str = Field(min_length=1)
    description: str = ""
    duration_minutes: int = Field(ge=5, alias="durationMinutes")

    model_config = ConfigDict(populate_by_name=True)


class EventType(BaseModel):
    id: str
    title: str
    description: str
    duration_minutes: int = Field(alias="durationMinutes")

    model_config = ConfigDict(populate_by_name=True, from_attributes=True)


class Slot(BaseModel):
    start: datetime
    end: datetime


class BookingCreate(BaseModel):
    event_type_id: str = Field(alias="eventTypeId")
    start: datetime
    guest_name: str = Field(min_length=1, alias="guestName")
    guest_email: str = Field(alias="guestEmail")

    model_config = ConfigDict(populate_by_name=True)


class Booking(BaseModel):
    id: str
    event_type_id: str = Field(alias="eventTypeId")
    start: datetime
    end: datetime
    guest_name: str = Field(alias="guestName")
    guest_email: str = Field(alias="guestEmail")
    created_at: datetime = Field(alias="createdAt")

    model_config = ConfigDict(populate_by_name=True, from_attributes=True)


class ApiErrorBody(BaseModel):
    code: str
    message: str
