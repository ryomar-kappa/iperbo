import React from 'react';
import { Card } from '../../types/game';
import { DropZone } from '../drag/DropZone';
import { DraggableCard } from '../drag/DraggableCard';
import { DragItem } from '../drag/DragProvider';
import CardImage from '../card/CardImage';

interface FieldSlot {
  id: string;
  pokemon?: Card;
  energyCards: Card[];
  isActive?: boolean;
}

interface FieldAreaProps {
  playerId: string;
  isOwner: boolean;
  slots: FieldSlot[];
  canDrag: boolean;
  onCardPlay?: (cardId: string, slotId: string) => void;
  onPokemonSelect?: (slotId: string) => void;
  onAttackTarget?: (attackingSlotId: string, targetSlotId: string) => void;
  selectedSlot?: string | null;
  attackMode?: boolean;
  className?: string;
}

export const FieldArea: React.FC<FieldAreaProps> = ({
  playerId,
  isOwner,
  slots,
  canDrag,
  onCardPlay,
  onPokemonSelect,
  onAttackTarget,
  selectedSlot,
  attackMode = false,
  className = '',
}) => {
  const handleDrop = (item: DragItem, slotId: string): boolean => {
    if (!onCardPlay) return false;
    
    if (item.cardType === 'pokemon' || item.cardType === 'energy') {
      onCardPlay(item.id, slotId);
      return true;
    }
    return false;
  };

  const handleSlotClick = (slotId: string) => {
    if (attackMode && !isOwner && onAttackTarget && selectedSlot) {
      onAttackTarget(selectedSlot, slotId);
    } else if (isOwner && onPokemonSelect) {
      onPokemonSelect(slotId);
    }
  };

  const isValidDrop = (item: DragItem, slotId: string): boolean => {
    const slot = slots.find(s => s.id === slotId);
    if (!slot) return false;

    if (item.cardType === 'pokemon') {
      return !slot.pokemon;
    }
    
    if (item.cardType === 'energy') {
      return !!slot.pokemon;
    }
    
    return false;
  };

  return (
    <div className={`field-area ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-gray-700">
          {isOwner ? '自分の場' : '相手の場'}
        </h3>
        {attackMode && !isOwner && (
          <span className="text-xs text-red-600 px-2 py-1 bg-red-100 rounded">
            攻撃対象を選択
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 bg-green-50 rounded-lg min-h-[140px]">
        {slots.map((slot) => (
          <DropZone
            key={slot.id}
            accepts={['pokemon', 'energy']}
            zoneId={slot.id}
            playerId={playerId}
            onDrop={(item) => handleDrop(item, slot.id)}
            isValidDrop={(item) => isValidDrop(item, slot.id)}
            className="relative"
          >
            <div
              className={`
                slot border-2 border-dashed border-gray-300 rounded-lg p-2 min-h-[100px]
                flex flex-col items-center justify-center
                transition-all duration-200
                ${slot.pokemon ? 'border-solid border-green-500 bg-white' : 'bg-gray-50'}
                ${selectedSlot === slot.id ? 'ring-2 ring-blue-500' : ''}
                ${attackMode && !isOwner ? 'hover:bg-red-50 cursor-crosshair' : 'cursor-pointer'}
                ${slot.isActive ? 'ring-2 ring-yellow-500' : ''}
              `}
              onClick={() => handleSlotClick(slot.id)}
            >
              {slot.pokemon ? (
                <div className="w-full">
                  <DraggableCard
                    card={slot.pokemon}
                    canDrag={canDrag && isOwner}
                    sourceZone="field"
                    playerId={playerId}
                    className="mb-2"
                  >
                    <div className="relative">
                      <CardImage
                        card={slot.pokemon}
                        size="medium"
                        className="w-20 h-24 object-cover rounded shadow"
                      />
                      
                      {/* HP表示 */}
                      <div className="absolute top-0 right-0 bg-red-600 text-white text-xs px-1 py-0.5 rounded-bl">
                        {slot.pokemon.currentHP || slot.pokemon.hp}/{slot.pokemon.hp}
                      </div>

                      {/* アクティブマーカー */}
                      {slot.isActive && (
                        <div className="absolute -top-1 -left-1 w-3 h-3 bg-yellow-500 rounded-full border-2 border-white"></div>
                      )}

                      {/* 攻撃対象マーカー */}
                      {attackMode && !isOwner && (
                        <div className="absolute inset-0 bg-red-500 bg-opacity-20 flex items-center justify-center rounded">
                          <div className="text-red-700 text-xs font-bold">Target</div>
                        </div>
                      )}
                    </div>
                  </DraggableCard>

                  {/* エネルギーカード表示 */}
                  {slot.energyCards.length > 0 && (
                    <div className="flex flex-wrap gap-1 justify-center">
                      {slot.energyCards.map((energy, idx) => (
                        <DraggableCard
                          key={energy.id}
                          card={energy}
                          canDrag={canDrag && isOwner}
                          sourceZone="field"
                          playerId={playerId}
                        >
                          <div 
                            className="w-4 h-6 bg-gradient-to-b from-yellow-400 to-orange-500 rounded-sm shadow-sm"
                            title={`${energy.name} エネルギー`}
                          ></div>
                        </DraggableCard>
                      ))}
                      <div className="text-xs text-gray-600 ml-1">
                        ×{slot.energyCards.length}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-gray-400 text-xs">
                  <div className="mb-1">スロット {slots.indexOf(slot) + 1}</div>
                  <div>ポケモンを配置</div>
                </div>
              )}
            </div>
          </DropZone>
        ))}
      </div>

      {/* スロット説明 */}
      <div className="text-xs text-gray-500 mt-2 text-center">
        {isOwner 
          ? 'ポケモンをドラッグしてスロットに配置し、エネルギーを付与してください' 
          : attackMode 
          ? '攻撃対象のポケモンをクリックしてください'
          : '相手のポケモンが表示されます'
        }
      </div>
    </div>
  );
};

export default FieldArea;