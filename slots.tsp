import "@typespec/http";

namespace CallCalendar;

using Http;

/**
 * Свободные слоты конкретного типа события в окне 14 дней от текущей даты.
 * Сценарий гостя: выбрать тип события, открыть календарь и увидеть свободное время.
 */
@route("/event-types/{eventTypeId}/slots")
interface Slots {
  /**
   * Список свободных слотов на 14 дней вперёд.
   * Параметр date — необязательный фильтр на конкретный день внутри этого окна.
   */
  @get
  list(@path eventTypeId: string, @query date?: plainDate): Slot[] | NotFoundError;
}
