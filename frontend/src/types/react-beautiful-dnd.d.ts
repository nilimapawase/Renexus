declare module 'react-beautiful-dnd' {
  import { Component, ReactNode } from 'react';

  export interface DraggableLocation {
    droppableId: string;
    index: number;
  }

  export interface DraggableProvided {
    draggableProps: {
      style?: React.CSSProperties;
      [key: string]: any;
    };
    dragHandleProps: {
      [key: string]: any;
    } | null;
    innerRef: (element: HTMLElement | null) => void;
  }

  export interface DroppableProvided {
    innerRef: (element: HTMLElement | null) => void;
    placeholder?: ReactNode;
    droppableProps: {
      [key: string]: any;
    };
  }

  export interface DropResult {
    draggableId: string;
    type: string;
    source: DraggableLocation;
    destination: DraggableLocation | null;
    reason: 'DROP' | 'CANCEL';
  }

  export interface DraggableProps {
    draggableId: string;
    index: number;
    children: (provided: DraggableProvided) => ReactNode;
  }

  export interface DroppableProps {
    droppableId: string;
    children: (provided: DroppableProvided) => ReactNode;
  }

  export interface DragDropContextProps {
    onDragEnd: (result: DropResult) => void;
    children: ReactNode;
  }

  export class Draggable extends Component<DraggableProps> {}
  export class Droppable extends Component<DroppableProps> {}
  export class DragDropContext extends Component<DragDropContextProps> {}
} 