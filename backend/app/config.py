import os

DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///./calendar.db")

# Правило из контракта: слоты формируются на 14 дней вперёд от текущей даты.
BOOKING_WINDOW_DAYS = 14

# Шаг календарной сетки, из которого выбираются слоты.
SLOT_STEP_MINUTES = 30
