import "@typespec/http";

namespace CallCalendar;

using Http;

/**
 * Типы событий.
 * Список — публичный сценарий гостя (страница видов брони: название, описание, длительность).
 * Создание — сценарий владельца календаря.
 */
@route("/event-types")
interface EventTypes {
  /** Список всех типов событий. */
  @get list(): EventType[];

  /** Получить один тип события по id. */
  @get read(@path id: string): EventType | NotFoundError;

  /** Создать новый тип события. */
  @post create(@body body: EventTypeCreate): {
    @statusCode statusCode: 201;
    @body body: EventType;
  } | ValidationError;
}
