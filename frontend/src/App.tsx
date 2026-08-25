import { Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { EventTypesPage } from './pages/EventTypesPage';
import { EventTypeSlotsPage } from './pages/EventTypeSlotsPage';
import { BookingsPage } from './pages/BookingsPage';
import { NewEventTypePage } from './pages/NewEventTypePage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<EventTypesPage />} />
        <Route path="/event-types/new" element={<NewEventTypePage />} />
        <Route path="/event-types/:id" element={<EventTypeSlotsPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
      </Route>
    </Routes>
  );
}
