import React, { useState } from 'react';
import { Card } from '../../types/game';
import { DropZone } from '../drag/DropZone';
import { DragItem } from '../drag/DragProvider';
import CardImage from '../card/CardImage';

interface DeckAreaProps {
  playerId: string;
  isOwner: boolean;
  deckCount: number;
  trashCards: Card[];
  prizeCards: Card[];
  onDraw?: () => void;
  onShuffleDeck?: () => void;
  onViewTrash?: () => void;
  canDraw?: boolean;
  className?: string;
}

export const DeckArea: React.FC<DeckAreaProps> = ({
  playerId,
  isOwner,
  deckCount,
  trashCards,
  prizeCards,
  onDraw,
  onShuffleDeck,
  onViewTrash,
  canDraw = false,
  className = '',
}) => {
  const [showTrashDetail, setShowTrashDetail] = useState(false);
  const [showPrizeDetail, setShowPrizeDetail] = useState(false);

  const handleTrashDrop = (item: DragItem): boolean => {
    // トラッシュへの直接ドロップは基本的には無効
    // ゲームルールに従って特定の場合のみ許可する可能性がある
    return false;
  };

  const toggleTrashDetail = () => {
    if (onViewTrash) {
      onViewTrash();
    } else {
      setShowTrashDetail(!showTrashDetail);
    }
  };

  return (
    <div className={`deck-area ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-gray-700">
          {isOwner ? 'デッキエリア' : '相手のデッキ'}
        </h3>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {/* 山札 */}
        <div className="deck-pile">
          <div className="text-xs text-gray-600 mb-1 text-center">山札</div>
          <div
            className={`
              relative w-16 h-20 bg-blue-800 rounded border-2 border-blue-900
              flex items-center justify-center cursor-pointer transition-all duration-200
              ${canDraw && isOwner ? 'hover:bg-blue-700 hover:scale-105' : ''}
              ${deckCount === 0 ? 'opacity-50 bg-gray-400' : ''}
            `}
            onClick={canDraw && isOwner ? onDraw : undefined}
            title={canDraw && isOwner ? 'クリックでドロー' : undefined}
          >
            {/* カードの厚み効果 */}
            {deckCount > 0 && (
              <>
                <div className="absolute -top-0.5 -right-0.5 w-full h-full bg-blue-900 rounded border border-blue-950 -z-10"></div>
                <div className="absolute -top-1 -right-1 w-full h-full bg-blue-950 rounded -z-20"></div>
              </>
            )}
            
            <div className="text-white text-center">
              <div className="text-lg font-bold">{deckCount}</div>
              <div className="text-xs">枚</div>
            </div>

            {/* ドロー可能時のアイコン */}
            {canDraw && isOwner && deckCount > 0 && (
              <div className="absolute top-1 right-1 w-3 h-3 bg-yellow-400 rounded-full">
                <div className="w-full h-full flex items-center justify-center text-black text-xs font-bold">
                  ↑
                </div>
              </div>
            )}
          </div>

          {/* シャッフルボタン */}
          {isOwner && onShuffleDeck && (
            <button
              onClick={onShuffleDeck}
              className="mt-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
              title="デッキをシャッフル"
            >
              シャッフル
            </button>
          )}
        </div>

        {/* トラッシュ */}
        <DropZone
          accepts={['pokemon', 'trainer', 'energy']}
          zoneId="trash"
          playerId={playerId}
          onDrop={handleTrashDrop}
          className="trash-pile relative"
        >
          <div className="text-xs text-gray-600 mb-1 text-center">トラッシュ</div>
          <div
            className={`
              relative w-16 h-20 bg-gray-600 rounded border-2 border-gray-700
              flex items-center justify-center cursor-pointer transition-all duration-200
              hover:bg-gray-500
              ${trashCards.length === 0 ? 'opacity-50' : ''}
            `}
            onClick={toggleTrashDetail}
            title="クリックで内容を確認"
          >
            {trashCards.length > 0 ? (
              <>
                {/* 一番上のカードを表示 */}
                <div className="absolute inset-1">
                  <CardImage
                    card={trashCards[trashCards.length - 1]}
                    size="small"
                    className="w-full h-full object-cover rounded opacity-80"
                  />
                </div>
                <div className="absolute bottom-1 right-1 bg-gray-800 text-white text-xs px-1 rounded">
                  {trashCards.length}
                </div>
              </>
            ) : (
              <div className="text-white text-center">
                <div className="text-lg">🗑️</div>
                <div className="text-xs">0枚</div>
              </div>
            )}
          </div>
        </DropZone>

        {/* サイドプライズ */}
        <div className="prize-pile">
          <div className="text-xs text-gray-600 mb-1 text-center">サイド</div>
          <div
            className={`
              relative w-16 h-20 bg-yellow-600 rounded border-2 border-yellow-700
              flex items-center justify-center cursor-pointer transition-all duration-200
              hover:bg-yellow-500
              ${prizeCards.length === 0 ? 'opacity-50' : ''}
            `}
            onClick={() => setShowPrizeDetail(!showPrizeDetail)}
            title="プライズカード"
          >
            {prizeCards.length > 0 && (
              <>
                <div className="absolute -top-0.5 -right-0.5 w-full h-full bg-yellow-700 rounded border border-yellow-800 -z-10"></div>
                {prizeCards.length > 2 && (
                  <div className="absolute -top-1 -right-1 w-full h-full bg-yellow-800 rounded -z-20"></div>
                )}
              </>
            )}
            
            <div className="text-white text-center">
              <div className="text-lg font-bold">{prizeCards.length}</div>
              <div className="text-xs">枚</div>
            </div>
          </div>
        </div>
      </div>

      {/* トラッシュ詳細モーダル */}
      {showTrashDetail && trashCards.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-sm">トラッシュの内容</h4>
            <button
              onClick={() => setShowTrashDetail(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {trashCards.map((card, index) => (
              <div key={`${card.id}-${index}`} className="text-center">
                <CardImage
                  card={card}
                  size="small"
                  className="w-12 h-16 object-cover rounded shadow-sm"
                />
                <div className="text-xs text-gray-600 mt-1 truncate">
                  {card.name}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* プライズ詳細（取得したプライズのみ表示） */}
      {showPrizeDetail && (
        <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-white border border-gray-300 rounded-lg shadow-lg z-50">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-sm">プライズカード</h4>
            <button
              onClick={() => setShowPrizeDetail(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
          <div className="text-sm text-gray-600">
            残り {prizeCards.length} 枚
            {!isOwner && (
              <div className="text-xs text-gray-500 mt-1">
                相手のプライズカードは確認できません
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DeckArea;