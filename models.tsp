namespace CallCalendar;

using TypeSpec.Http;

/**
 * Тип события — шаблон встречи, который создаёт владелец календаря.
 * Гость выбирает тип события, чтобы увидеть его свободные слоты.
 */
model EventType {
  @visibility(Lifecycle.Read)
  id: string;

  @minLength(1)
  title: string;

  description: string;

  /** Длительность встречи в минутах. Определяет длину слота при бронировании. */
  @minValue(5)
  durationMinutes: int32;
}

/** Данные для создания типа события. */
model EventTypeCreate {
  @minLength(1)
  title: string;

  description: string;

  @minValue(5)
  durationMinutes: int32;
}

/**
 * Свободный интервал в календаре конкретного типа события.
 * Слоты формируются на 14 дней вперёд от текущей даты, отдаются только свободные.
 */
model Slot {
  start: utcDateTime;
  end: utcDateTime;
}

/**
 * Бронирование гостя на конкретный слот определённого типа события.
 * Два бронирования не могут пересекаться по времени, даже если у них разные типы событий.
 */
model Booking {
  @visibility(Lifecycle.Read)
  id: string;

  eventTypeId: string;

  start: utcDateTime;
  end: utcDateTime;

  /** Имя гостя, указывается при бронировании без регистрации и входа в систему. */
  @minLength(1)
  guestName: string;

  /** Контакт для связи с гостем. */
  guestEmail: string;

  @visibility(Lifecycle.Read)
  createdAt: utcDateTime;
}

/** Данные для создания бронирования гостем. */
model BookingCreate {
  eventTypeId: string;

  /** Начало выбранного слота, должно совпадать с одним из свободных слотов типа события. */
  start: utcDateTime;

  @minLength(1)
  guestName: string;

  guestEmail: string;
}

@error
model NotFoundError {
  @statusCode statusCode: 404;
  code: "not_found";
  message: string;
}

@error
model ValidationError {
  @statusCode statusCode: 400;
  code: "validation_error";
  message: string;
}

/** Слот уже занят другим бронированием — нарушено правило занятости. */
@error
model SlotConflictError {
  @statusCode statusCode: 409;
  code: "slot_unavailable";
  message: string;
}
