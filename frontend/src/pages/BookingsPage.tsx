import { useEffect, useState } from 'react';
import { Alert, Loader, Stack, Table, Text, Title } from '@mantine/core';
import dayjs from 'dayjs';
import { api } from '../api/client';
import type { Booking, EventType } from '../api/types';

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [eventTypes, setEventTypes] = useState<Record<string, EventType>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.listBookings(), api.listEventTypes()])
      .then(([bookingList, eventTypeList]) => {
        setBookings(
          [...bookingList].sort((a, b) => dayjs(a.start).valueOf() - dayjs(b.start).valueOf()),
        );
        setEventTypes(Object.fromEntries(eventTypeList.map((et) => [et.id, et])));
      })
      .catch(() => setError('Не удалось загрузить список встреч'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (error) return <Alert color="red">{error}</Alert>;

  return (
    <Stack>
      <Title order={2}>Предстоящие встречи</Title>
      {bookings.length === 0 ? (
        <Text c="dimmed">Пока нет ни одной записи</Text>
      ) : (
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Дата и время</Table.Th>
              <Table.Th>Тип события</Table.Th>
              <Table.Th>Гость</Table.Th>
              <Table.Th>Email</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {bookings.map((booking) => (
              <Table.Tr key={booking.id}>
                <Table.Td>{dayjs(booking.start).format('DD.MM.YYYY HH:mm')}</Table.Td>
                <Table.Td>{eventTypes[booking.eventTypeId]?.title ?? booking.eventTypeId}</Table.Td>
                <Table.Td>{booking.guestName}</Table.Td>
                <Table.Td>{booking.guestEmail}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}
    </Stack>
  );
}
