import React from 'react';
import { useDrag } from 'react-dnd';
import { Card } from '../../types/game';
import { useDragContext, DragItem, DropResult } from './DragProvider';

interface DraggableCardProps {
  card: Card;
  canDrag: boolean;
  sourceZone: string;
  playerId: string;
  onDragStart?: () => void;
  onDragEnd?: (result: DropResult) => void;
  className?: string;
  children: React.ReactNode;
}

export const DraggableCard: React.FC<DraggableCardProps> = ({
  card,
  canDrag,
  sourceZone,
  playerId,
  onDragStart,
  onDragEnd,
  className = '',
  children,
}) => {
  const { setIsDragging, setDragItem } = useDragContext();

  const [{ isDragging }, drag] = useDrag({
    type: 'CARD',
    item: (): DragItem => {
      const dragItem: DragItem = {
        id: card.id,
        type: 'CARD',
        cardType: card.type,
        sourceZone,
        playerId,
      };
      setDragItem(dragItem);
      setIsDragging(true);
      onDragStart?.();
      return dragItem;
    },
    end: (item, monitor) => {
      const dropResult = monitor.getDropResult() as DropResult;
      setIsDragging(false);
      setDragItem(null);
      
      if (dropResult && onDragEnd) {
        onDragEnd(dropResult);
      }
    },
    canDrag,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const dragStyle = isDragging
    ? { opacity: 0.5, transform: 'scale(1.05)' }
    : { opacity: 1, transform: 'scale(1)' };

  return (
    <div
      ref={drag}
      className={`
        ${className}
        ${canDrag ? 'cursor-grab active:cursor-grabbing' : 'cursor-not-allowed'}
        ${isDragging ? 'z-50' : 'z-auto'}
        transition-all duration-200 ease-in-out
      `}
      style={dragStyle}
    >
      {children}
      {!canDrag && (
        <div className="absolute inset-0 bg-gray-500 bg-opacity-30 flex items-center justify-center text-white text-sm font-semibold rounded">
          操作不可
        </div>
      )}
    </div>
  );
};

export default DraggableCard;