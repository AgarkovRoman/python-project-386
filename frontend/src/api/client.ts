import type {
  ApiErrorBody,
  Booking,
  BookingCreate,
  EventType,
  EventTypeCreate,
  Slot,
} from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4010';

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.code = body.code;
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(
      response.status,
      body ?? { code: 'unknown_error', message: 'Не удалось выполнить запрос' },
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  listEventTypes: () => request<EventType[]>('/api/event-types'),

  getEventType: (id: string) => request<EventType>(`/api/event-types/${id}`),

  createEventType: (body: EventTypeCreate) =>
    request<EventType>('/api/event-types', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  listSlots: (eventTypeId: string, date?: string) =>
    request<Slot[]>(
      `/api/event-types/${eventTypeId}/slots${date ? `?date=${date}` : ''}`,
    ),

  listBookings: () => request<Booking[]>('/api/bookings'),

  createBooking: (body: BookingCreate) =>
    request<Booking>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
};
