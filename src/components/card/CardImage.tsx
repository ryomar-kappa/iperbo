import React, { useState, useCallback } from 'react';
import { Card } from '../../types/game';
import { getCardImagePath } from '../../utils/cardUtils';
import './CardImage.css';

export interface CardImageProps {
  card: Card;
  size?: 'small' | 'medium' | 'large';
  showPlaceholder?: boolean;
  lazy?: boolean;
  onLoad?: (card: Card) => void;
  onError?: (card: Card, error: Event) => void;
  className?: string;
}

export const CardImage: React.FC<CardImageProps> = ({
  card,
  size = 'medium',
  showPlaceholder = true,
  lazy = true,
  onLoad,
  onError,
  className = ''
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>(getCardImagePath(card));

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    setHasError(false);
    onLoad?.(card);
  }, [card, onLoad]);

  const handleError = useCallback((event: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setIsLoading(false);
    setHasError(true);
    
    // フォールバック画像を試行
    const target = event.currentTarget;
    const fallbackImages = [
      '/images/card-placeholder.png',
      '/images/card-back.png',
      'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280"%3E%3Crect width="200" height="280" fill="%23f0f0f0"/%3E%3Ctext x="100" y="140" text-anchor="middle" fill="%23999" font-size="16"%3E画像なし%3C/text%3E%3C/svg%3E'
    ];
    
    // 現在のsrcと異なるフォールバック画像があれば試行
    const currentFallback = fallbackImages.find(url => url !== target.src);
    if (currentFallback) {
      setImageUrl(currentFallback);
    }
    
    onError?.(card, event.nativeEvent);
  }, [card, onError]);

  const imageClasses = [
    'card-image',
    `card-image-${size}`,
    isLoading ? 'card-image-loading' : '',
    hasError ? 'card-image-error' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={`card-image-container card-image-container-${size}`}>
      {/* ローディング中のプレースホルダー */}
      {isLoading && showPlaceholder && (
        <div className="card-image-placeholder">
          <div className="card-image-skeleton">
            <div className="skeleton-shimmer" />
          </div>
          <div className="loading-text">読み込み中...</div>
        </div>
      )}

      {/* メイン画像 */}
      <img
        src={imageUrl}
        alt={card.name}
        className={imageClasses}
        loading={lazy ? 'lazy' : 'eager'}
        onLoad={handleLoad}
        onError={handleError}
        style={{ display: isLoading ? 'none' : 'block' }}
      />

      {/* エラー時の表示 */}
      {hasError && (
        <div className="card-image-error-overlay">
          <div className="error-icon">⚠️</div>
          <div className="error-text">
            <div className="error-title">画像が読み込めません</div>
            <div className="error-subtitle">{card.name}</div>
          </div>
        </div>
      )}

      {/* カード名オーバーレイ（エラー時のフォールバック） */}
      {hasError && (
        <div className="card-name-overlay">
          <h3 className="card-name-text">{card.name}</h3>
        </div>
      )}
    </div>
  );
};

export default CardImage;