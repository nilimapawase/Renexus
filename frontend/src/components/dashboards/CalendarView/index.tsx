import React, { useState } from 'react';
import { Calendar, dateFnsLocalizer, Event } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { useTasks } from '../../../hooks/useTasks';
import { Task } from '../../../types';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = {
  'en-US': require('date-fns/locale/en-US'),
};

// Create a wrapper for parse that matches the expected signature
const parseDate = (str: string, formatStr: string) => {
  return parse(str, formatStr, new Date());
};

const localizer = dateFnsLocalizer({
  format,
  parse: parseDate,
  startOfWeek,
  getDay,
  locales,
});

interface CalendarViewProps {
  onEventDrop?: (event: Task, newDate: Date) => void;
  onEventClick?: (event: Task) => void;
}

interface CalendarEvent extends Event {
  resource: Task;
}

type CalendarViewType = 'month' | 'week' | 'day' | 'agenda';

const CalendarView: React.FC<CalendarViewProps> = ({
  onEventDrop,
  onEventClick,
}) => {
  const { tasks, loading, error } = useTasks();
  const [view, setView] = useState<CalendarViewType>('week');
  const [date, setDate] = useState(new Date());

  const events: CalendarEvent[] = tasks.map((task) => ({
    id: task.id,
    title: task.title,
    start: new Date(task.startDate),
    end: new Date(task.dueDate),
    resource: task,
  }));

  const handleEventDrop = ({ event, start, end }: { event: CalendarEvent; start: Date; end: Date }) => {
    if (onEventDrop) {
      onEventDrop(event.resource, start);
    }
  };

  const handleViewChange = (newView: string) => {
    setView(newView as CalendarViewType);
  };

  if (loading) return <div>Loading calendar...</div>;
  if (error) return <div>Error loading calendar</div>;

  return (
    <div className="h-[600px] bg-white rounded-lg shadow">
      <Calendar<CalendarEvent>
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        view={view}
        onView={handleViewChange}
        date={date}
        onNavigate={setDate}
        onEventDrop={handleEventDrop}
        onSelectEvent={(event: CalendarEvent) => onEventClick?.(event.resource)}
        draggableAccessor={() => true}
        selectable
        popup
        components={{
          event: CustomEvent,
        }}
      />
    </div>
  );
};

interface CustomEventProps {
  event: CalendarEvent;
}

const CustomEvent: React.FC<CustomEventProps> = ({ event }) => {
  return (
    <div className="p-1 text-sm">
      <div className="font-semibold">{event.title}</div>
      <div className="text-xs text-gray-600">
        {format(event.start, 'h:mm a')} - {format(event.end, 'h:mm a')}
      </div>
    </div>
  );
};

export default CalendarView; 