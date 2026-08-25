import { useState } from 'react';
import { Alert, Button, NumberInput, Stack, Textarea, TextInput, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

export function NewEventTypePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm({
    initialValues: { title: '', description: '', durationMinutes: 30 },
    validate: {
      title: (value) => (value.trim().length > 0 ? null : 'Укажите название'),
      durationMinutes: (value) => (value >= 5 ? null : 'Минимум 5 минут'),
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    try {
      const eventType = await api.createEventType(values);
      notifications.show({ message: `Тип события «${eventType.title}» создан`, color: 'green' });
      navigate(`/event-types/${eventType.id}`);
    } catch {
      setError('Не удалось создать тип события');
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <Stack maw={480}>
      <Title order={2}>Новый тип события</Title>
      <form onSubmit={handleSubmit}>
        <Stack>
          <TextInput label="Название" required {...form.getInputProps('title')} />
          <Textarea label="Описание" {...form.getInputProps('description')} />
          <NumberInput
            label="Длительность, мин"
            required
            min={5}
            {...form.getInputProps('durationMinutes')}
          />
          {error && <Alert color="red">{error}</Alert>}
          <Button type="submit" loading={submitting}>
            Создать
          </Button>
        </Stack>
      </form>
    </Stack>
  );
}
