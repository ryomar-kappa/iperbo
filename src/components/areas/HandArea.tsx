import React, { useState } from 'react';
import { Card } from '../../types/game';
import { DropZone } from '../drag/DropZone';
import { DraggableCard } from '../drag/DraggableCard';
import { DragItem } from '../drag/DragProvider';
import CardImage from '../card/CardImage';

interface HandAreaProps {
  cards: Card[];
  playerId: string;
  isActive: boolean;
  onCardPlay?: (cardId: string, targetZone: string) => void;
  onCardSelect?: (cardId: string) => void;
  className?: string;
}

export const HandArea: React.FC<HandAreaProps> = ({
  cards,
  playerId,
  isActive,
  onCardPlay,
  onCardSelect,
  className = '',
}) => {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  const handleCardClick = (cardId: string) => {
    if (selectedCard === cardId) {
      setSelectedCard(null);
      setExpandedCard(null);
    } else {
      setSelectedCard(cardId);
      setExpandedCard(cardId);
      onCardSelect?.(cardId);
    }
  };

  const handleDragStart = () => {
    setExpandedCard(null);
  };

  const handleDragEnd = (result: any) => {
    if (result.success && onCardPlay) {
      onCardPlay(result.cardId, result.targetZone);
    }
  };

  const maxCardsToShow = 7;
  const shouldStack = cards.length > maxCardsToShow;
  
  return (
    <div className={`hand-area ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-gray-700">
          手札 ({cards.length}枚)
        </h3>
        {!isActive && (
          <span className="text-xs text-gray-500 px-2 py-1 bg-gray-200 rounded">
            相手のターン
          </span>
        )}
      </div>

      <div className="relative">
        <div
          className={`
            flex justify-center items-end
            ${shouldStack ? 'space-x-1' : 'space-x-2'}
            p-3 bg-gradient-to-t from-blue-100 to-transparent rounded-lg
            min-h-[120px] overflow-visible
          `}
        >
          {cards.map((card, index) => {
            const isSelected = selectedCard === card.id;
            const isExpanded = expandedCard === card.id;
            const zIndex = isExpanded ? 50 : cards.length - index;
            
            const cardStyle = shouldStack
              ? {
                  marginLeft: index === 0 ? '0' : '-20px',
                  zIndex,
                  transform: isExpanded 
                    ? 'translateY(-30px) scale(1.1)' 
                    : isSelected 
                    ? 'translateY(-10px)' 
                    : 'translateY(0)',
                }
              : {
                  zIndex,
                  transform: isExpanded 
                    ? 'translateY(-30px) scale(1.1)' 
                    : isSelected 
                    ? 'translateY(-10px)' 
                    : 'translateY(0)',
                };

            return (
              <DraggableCard
                key={card.id}
                card={card}
                canDrag={isActive}
                sourceZone="hand"
                playerId={playerId}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                className="relative transition-all duration-300 ease-out"
                style={cardStyle}
              >
                <div
                  className={`
                    w-16 h-20 cursor-pointer transition-all duration-200
                    ${isSelected ? 'ring-2 ring-blue-500' : ''}
                    ${!isActive ? 'opacity-60' : 'hover:scale-105'}
                  `}
                  onClick={() => handleCardClick(card.id)}
                >
                  <CardImage 
                    card={card} 
                    size="small"
                    className="w-full h-full object-cover rounded shadow-md"
                  />
                  
                  {/* カード情報のオーバーレイ */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent text-white text-xs p-1 rounded-b">
                    <div className="font-semibold truncate">{card.name}</div>
                    {card.type === 'pokemon' && card.hp && (
                      <div className="text-yellow-300">HP: {card.currentHP || card.hp}</div>
                    )}
                  </div>

                  {/* エネルギーコストの表示 */}
                  {card.energyCost && card.energyCost.length > 0 && (
                    <div className="absolute top-0 right-0 bg-purple-600 text-white text-xs px-1 py-0.5 rounded-bl">
                      {card.energyCost.length}
                    </div>
                  )}
                </div>
              </DraggableCard>
            );
          })}
        </div>

        {/* 手札が空の場合の表示 */}
        {cards.length === 0 && (
          <div className="flex items-center justify-center h-24 text-gray-500 text-sm border-2 border-dashed border-gray-300 rounded-lg">
            手札がありません
          </div>
        )}

        {/* 展開されたカードの詳細情報 */}
        {expandedCard && (
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 p-3 bg-white border border-gray-300 rounded-lg shadow-lg z-50 w-64">
            {(() => {
              const card = cards.find(c => c.id === expandedCard);
              if (!card) return null;

              return (
                <div className="text-sm">
                  <div className="font-bold mb-1">{card.name}</div>
                  <div className="text-gray-600 mb-2">タイプ: {card.type}</div>
                  
                  {card.type === 'pokemon' && (
                    <>
                      <div className="mb-2">
                        HP: {card.currentHP || card.hp} / {card.hp}
                      </div>
                      {card.attacks && card.attacks.length > 0 && (
                        <div>
                          <div className="font-semibold mb-1">わざ:</div>
                          {card.attacks.map((attack, idx) => (
                            <div key={idx} className="text-xs mb-1">
                              <span className="font-medium">{attack.name}</span>
                              <span className="text-gray-500 ml-2">
                                ダメージ: {attack.damage}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}

                  {card.energyCost && card.energyCost.length > 0 && (
                    <div className="mt-2">
                      <span className="font-semibold">必要エネルギー: </span>
                      {card.energyCost.join(', ')}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};

export default HandArea;