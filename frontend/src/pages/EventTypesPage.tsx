import { useEffect, useState } from 'react';
import { Card, Group, Loader, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { EventType } from '../api/types';

export function EventTypesPage() {
  const [eventTypes, setEventTypes] = useState<EventType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listEventTypes()
      .then(setEventTypes)
      .catch(() => setError('Не удалось загрузить виды брони'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (error) return <Text c="red">{error}</Text>;

  return (
    <Stack>
      <Title order={2}>Виды брони</Title>
      {eventTypes.length === 0 && <Text c="dimmed">Пока нет ни одного типа события</Text>}
      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>
        {eventTypes.map((eventType) => (
          <Card key={eventType.id} withBorder component={Link} to={`/event-types/${eventType.id}`}>
            <Stack gap="xs">
              <Title order={4}>{eventType.title}</Title>
              <Text c="dimmed">{eventType.description}</Text>
              <Group gap="xs">
                <Text size="sm" fw={500}>
                  {eventType.durationMinutes} мин
                </Text>
              </Group>
            </Stack>
          </Card>
        ))}
      </SimpleGrid>
    </Stack>
  );
}
