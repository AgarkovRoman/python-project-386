import "@typespec/http";
import "@typespec/openapi3";
import "./models.tsp";
import "./event-types.tsp";
import "./slots.tsp";
import "./bookings.tsp";

/**
 * «Запись на звонок» — упрощённый сервис бронирования времени по мотивам Cal.com.
 *
 * Роли:
 * - Владелец календаря — единственный предустановленный профиль, авторизации нет.
 * - Гость — просматривает типы событий и бронирует слоты без регистрации и входа.
 */
@service(#{ title: "Календарь звонков" })
namespace CallCalendar;
