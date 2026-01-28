declare module 'react-big-calendar' {
  import { Component } from 'react';

  export interface Event {
    id?: string | number;
    title: string;
    start: Date;
    end: Date;
    allDay?: boolean;
    resource?: any;
  }

  export interface CalendarProps<TEvent extends Event = Event, TResource extends object = object> {
    localizer: {
      format: (date: Date, format: string, culture?: string) => string;
      parse: (date: string, format: string, culture?: string) => Date;
      startOfWeek: (date: Date, culture?: string) => Date;
      getDay: (date: Date) => number;
    };
    events: TEvent[];
    startAccessor: string | ((event: TEvent) => Date);
    endAccessor: string | ((event: TEvent) => Date);
    view?: 'month' | 'week' | 'day' | 'agenda';
    onView?: (view: string) => void;
    date?: Date;
    onNavigate?: (date: Date) => void;
    onEventDrop?: (args: { event: TEvent; start: Date; end: Date }) => void;
    onSelectEvent?: (event: TEvent) => void;
    draggableAccessor?: (event: TEvent) => boolean;
    selectable?: boolean;
    popup?: boolean;
    components?: {
      event?: React.ComponentType<{ event: TEvent }>;
    };
  }

  export class Calendar<TEvent extends Event = Event, TResource extends object = object> extends Component<
    CalendarProps<TEvent, TResource>
  > {}

  export function dateFnsLocalizer(config: {
    format: (date: Date, format: string) => string;
    parse: (date: string, format: string) => Date;
    startOfWeek: (date: Date) => Date;
    getDay: (date: Date) => number;
    locales: Record<string, any>;
  }): {
    format: (date: Date, format: string, culture?: string) => string;
    parse: (date: string, format: string, culture?: string) => Date;
    startOfWeek: (date: Date, culture?: string) => Date;
    getDay: (date: Date) => number;
  };
} 