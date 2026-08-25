import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Group,
  Loader,
  Modal,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { useForm } from '@mantine/form';
import dayjs from 'dayjs';
import { api, ApiError } from '../api/client';
import type { EventType, Slot } from '../api/types';

const BOOKING_WINDOW_DAYS = 14;

export function EventTypeSlotsPage() {
  const { id } = useParams<{ id: string }>();
  const [eventType, setEventType] = useState<EventType | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(dayjs().format('YYYY-MM-DD'));
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

  const today = dayjs().startOf('day');
  const maxDate = today.add(BOOKING_WINDOW_DAYS - 1, 'day');

  useEffect(() => {
    if (!id) return;
    api
      .getEventType(id)
      .then(setEventType)
      .catch(() => setError('Тип события не найден'));
  }, [id]);

  useEffect(() => {
    if (!id || !selectedDate) return;
    setSlotsLoading(true);
    api
      .listSlots(id, selectedDate)
      .then(setSlots)
      .catch(() => setError('Не удалось загрузить свободные слоты'))
      .finally(() => setSlotsLoading(false));
  }, [id, selectedDate]);

  if (error) return <Alert color="red">{error}</Alert>;
  if (!eventType) return <Loader />;

  return (
    <Stack>
      <Stack gap={0}>
        <Title order={2}>{eventType.title}</Title>
        <Text c="dimmed">{eventType.description}</Text>
        <Text size="sm">Длительность: {eventType.durationMinutes} мин</Text>
      </Stack>

      <Group align="flex-start" wrap="wrap">
        <DatePicker
          value={selectedDate}
          onChange={setSelectedDate}
          minDate={today.toDate()}
          maxDate={maxDate.toDate()}
        />

        <Stack style={{ minWidth: 220 }}>
          <Text fw={500}>Свободное время {selectedDate}</Text>
          {slotsLoading && <Loader size="sm" />}
          {!slotsLoading && slots.length === 0 && (
            <Text c="dimmed">На эту дату свободных слотов нет</Text>
          )}
          <SimpleGrid cols={2}>
            {slots.map((slot) => (
              <Button key={slot.start} variant="light" onClick={() => setSelectedSlot(slot)}>
                {dayjs(slot.start).format('HH:mm')}
              </Button>
            ))}
          </SimpleGrid>
        </Stack>
      </Group>

      <BookingModal
        eventType={eventType}
        slot={selectedSlot}
        onClose={() => setSelectedSlot(null)}
        onBooked={(bookedSlot) => {
          setSlots((current) => current.filter((slot) => slot.start !== bookedSlot.start));
          setSelectedSlot(null);
        }}
      />
    </Stack>
  );
}

interface BookingModalProps {
  eventType: EventType;
  slot: Slot | null;
  onClose: () => void;
  onBooked: (slot: Slot) => void;
}

function BookingModal({ eventType, slot, onClose, onBooked }: BookingModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm({
    initialValues: { guestName: '', guestEmail: '' },
    validate: {
      guestName: (value) => (value.trim().length > 0 ? null : 'Укажите имя'),
      guestEmail: (value) => (/^\S+@\S+\.\S+$/.test(value) ? null : 'Укажите email'),
    },
  });

  if (!slot) return null;

  const handleSubmit = form.onSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    try {
      const booking = await api.createBooking({
        eventTypeId: eventType.id,
        start: slot.start,
        guestName: values.guestName,
        guestEmail: values.guestEmail,
      });
      onBooked({ start: booking.start, end: booking.end });
      form.reset();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError('Это время уже занято, выберите другой слот');
      } else {
        setError('Не удалось создать бронирование');
      }
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <Modal opened onClose={onClose} title={`Запись на ${dayjs(slot.start).format('DD.MM.YYYY HH:mm')}`}>
      <form onSubmit={handleSubmit}>
        <Stack>
          <Text size="sm">{eventType.title}</Text>
          <TextInput label="Имя" required {...form.getInputProps('guestName')} />
          <TextInput label="Email" required {...form.getInputProps('guestEmail')} />
          {error && <Alert color="red">{error}</Alert>}
          <Group justify="flex-end">
            <Button variant="default" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" loading={submitting}>
              Записаться
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
