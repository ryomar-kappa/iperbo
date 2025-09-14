import React, { ReactNode } from 'react';
import { useDrop } from 'react-dnd';
import { Card } from '../../types/game';
import { DragItem, DropResult, useDragContext } from './DragProvider';

interface DropZoneProps {
  accepts: string[];
  zoneId: string;
  playerId: string;
  onDrop: (item: DragItem) => boolean;
  isValidDrop?: (item: DragItem) => boolean;
  className?: string;
  children: ReactNode;
  disabled?: boolean;
}

export const DropZone: React.FC<DropZoneProps> = ({
  accepts,
  zoneId,
  playerId,
  onDrop,
  isValidDrop = () => true,
  className = '',
  children,
  disabled = false,
}) => {
  const { isDragging, dragItem } = useDragContext();

  const [{ isOver, canDrop }, drop] = useDrop({
    accept: 'CARD',
    drop: (item: DragItem): DropResult => {
      if (disabled) {
        return { targetZone: zoneId, targetPlayerId: playerId, success: false };
      }

      const success = onDrop(item);
      return { targetZone: zoneId, targetPlayerId: playerId, success };
    },
    canDrop: (item: DragItem) => {
      if (disabled) return false;
      return accepts.includes(item.cardType) && isValidDrop(item);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  });

  const isActive = canDrop && isOver;
  const showHover = isDragging && canDrop && dragItem;
  const showInvalid = isDragging && !canDrop && dragItem;

  const dropZoneStyle = {
    borderColor: isActive
      ? '#10b981' // green-500
      : showHover
      ? '#3b82f6' // blue-500
      : showInvalid
      ? '#ef4444' // red-500
      : 'transparent',
    borderWidth: isDragging ? '2px' : '0px',
    backgroundColor: isActive
      ? 'rgba(16, 185, 129, 0.1)' // green with opacity
      : showHover
      ? 'rgba(59, 130, 246, 0.1)' // blue with opacity
      : 'transparent',
  };

  return (
    <div
      ref={drop}
      className={`
        ${className}
        transition-all duration-200 ease-in-out
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${isDragging ? 'border-dashed' : ''}
      `}
      style={dropZoneStyle}
    >
      {children}
      {isActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-green-500 bg-opacity-20 text-green-700 font-semibold text-sm rounded pointer-events-none">
          ここにドロップ
        </div>
      )}
      {showInvalid && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-500 bg-opacity-20 text-red-700 font-semibold text-sm rounded pointer-events-none">
          配置不可
        </div>
      )}
    </div>
  );
};

export default DropZone;