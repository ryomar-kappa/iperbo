import React, { createContext, useContext, useState, ReactNode } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

export type DragItemType = 'CARD';

export interface DragItem {
  id: string;
  type: DragItemType;
  cardType: string;
  sourceZone: string;
  playerId: string;
}

export interface DropResult {
  targetZone: string;
  targetPlayerId: string;
  success: boolean;
}

interface DragContextType {
  isDragging: boolean;
  dragItem: DragItem | null;
  setIsDragging: (dragging: boolean) => void;
  setDragItem: (item: DragItem | null) => void;
}

const DragContext = createContext<DragContextType | null>(null);

export const useDragContext = () => {
  const context = useContext(DragContext);
  if (!context) {
    throw new Error('useDragContext must be used within DragProvider');
  }
  return context;
};

interface DragProviderProps {
  children: ReactNode;
}

export const DragProvider: React.FC<DragProviderProps> = ({ children }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragItem, setDragItem] = useState<DragItem | null>(null);

  return (
    <DndProvider backend={HTML5Backend}>
      <DragContext.Provider
        value={{
          isDragging,
          dragItem,
          setIsDragging,
          setDragItem,
        }}
      >
        {children}
      </DragContext.Provider>
    </DndProvider>
  );
};

export default DragProvider;