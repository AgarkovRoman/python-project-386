import "@typespec/http";

namespace CallCalendar;

using Http;

/**
 * Бронирования.
 * Список — страница предстоящих встреч владельца календаря по всем типам событий.
 * Создание — публичный сценарий гостя.
 */
@route("/bookings")
interface Bookings {
  /** Предстоящие бронирования по всем типам событий, отсортированные по времени начала. */
  @get list(): Booking[];

  /**
   * Создать бронирование на свободный слот.
   * Слот должен входить в окно 14 дней и не пересекаться по времени с уже существующими
   * бронированиями — даже если у них другой тип события.
   */
  @post create(@body body: BookingCreate): {
    @statusCode statusCode: 201;
    @body body: Booking;
  } | NotFoundError | ValidationError | SlotConflictError;
}
