export interface EventType {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
}

export interface EventTypeCreate {
  title: string;
  description: string;
  durationMinutes: number;
}

export interface Slot {
  start: string;
  end: string;
}

export interface Booking {
  id: string;
  eventTypeId: string;
  start: string;
  end: string;
  guestName: string;
  guestEmail: string;
  createdAt: string;
}

export interface BookingCreate {
  eventTypeId: string;
  start: string;
  guestName: string;
  guestEmail: string;
}

export interface ApiErrorBody {
  code: string;
  message: string;
}
