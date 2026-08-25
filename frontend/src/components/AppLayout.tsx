import { AppShell, Group, Title } from '@mantine/core';
import { NavLink as RouterNavLink, Outlet } from 'react-router-dom';

export function AppLayout() {
  return (
    <AppShell header={{ height: 60 }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Title order={3}>Календарь звонков</Title>
          <Group gap="lg">
            <RouterNavLink to="/" end>
              {({ isActive }) => <span style={{ fontWeight: isActive ? 700 : 400 }}>Виды брони</span>}
            </RouterNavLink>
            <RouterNavLink to="/bookings">
              {({ isActive }) => (
                <span style={{ fontWeight: isActive ? 700 : 400 }}>Предстоящие встречи</span>
              )}
            </RouterNavLink>
            <RouterNavLink to="/event-types/new">
              {({ isActive }) => (
                <span style={{ fontWeight: isActive ? 700 : 400 }}>Новый тип события</span>
              )}
            </RouterNavLink>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
