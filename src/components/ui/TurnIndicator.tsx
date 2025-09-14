import React from 'react';

export type TurnPhase = 'draw' | 'main' | 'end';

interface TurnIndicatorProps {
  currentPlayerId: string;
  currentPlayerName: string;
  isMyTurn: boolean;
  phase: TurnPhase;
  turnCount: number;
  timeRemaining?: number;
  className?: string;
}

export const TurnIndicator: React.FC<TurnIndicatorProps> = ({
  currentPlayerId,
  currentPlayerName,
  isMyTurn,
  phase,
  turnCount,
  timeRemaining,
  className = '',
}) => {
  const phaseNames: Record<TurnPhase, string> = {
    draw: 'ドローフェーズ',
    main: 'メインフェーズ',
    end: 'エンドフェーズ',
  };

  const phaseColors: Record<TurnPhase, string> = {
    draw: 'bg-blue-500',
    main: 'bg-green-500',
    end: 'bg-orange-500',
  };

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`turn-indicator ${className}`}>
      <div className={`
        relative p-4 rounded-lg shadow-lg transition-all duration-500
        ${isMyTurn ? 'bg-blue-600 text-white' : 'bg-gray-600 text-gray-200'}
      `}>
        {/* ターン交代アニメーション用の背景 */}
        <div className={`
          absolute inset-0 rounded-lg transition-all duration-1000
          ${isMyTurn ? 'bg-gradient-to-r from-blue-500 to-blue-700' : 'bg-gradient-to-r from-gray-500 to-gray-700'}
        `}></div>

        <div className="relative z-10">
          {/* メインターン情報 */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              {/* プレイヤーアバター */}
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg
                ${isMyTurn ? 'bg-white text-blue-600' : 'bg-gray-400 text-gray-700'}
                transition-all duration-300
              `}>
                {currentPlayerName.charAt(0).toUpperCase()}
              </div>

              {/* ターン情報 */}
              <div>
                <div className="font-bold text-lg">
                  {isMyTurn ? 'あなたのターン' : `${currentPlayerName}のターン`}
                </div>
                <div className="text-sm opacity-80">
                  ターン {turnCount}
                </div>
              </div>
            </div>

            {/* 時間表示 */}
            {timeRemaining !== undefined && (
              <div className={`
                text-right
                ${timeRemaining <= 30 ? 'text-red-200 animate-pulse' : ''}
              `}>
                <div className="text-sm opacity-80">残り時間</div>
                <div className="font-mono text-xl font-bold">
                  {formatTime(timeRemaining)}
                </div>
              </div>
            )}
          </div>

          {/* フェーズ表示 */}
          <div className="flex items-center space-x-2">
            <div className={`
              px-3 py-1 rounded-full text-sm font-medium text-white
              ${phaseColors[phase]}
              transition-all duration-300
            `}>
              {phaseNames[phase]}
            </div>

            {/* フェーズプログレス */}
            <div className="flex space-x-1">
              {(['draw', 'main', 'end'] as TurnPhase[]).map((p, index) => (
                <div
                  key={p}
                  className={`
                    w-3 h-3 rounded-full transition-all duration-300
                    ${p === phase ? phaseColors[p] : 'bg-gray-400'}
                    ${(['draw', 'main'].includes(p) && ['main', 'end'].includes(phase)) || 
                      (p === 'draw' && phase === 'end') ? 'bg-gray-300' : ''}
                  `}
                  title={phaseNames[p]}
                ></div>
              ))}
            </div>
          </div>

          {/* 行動促進メッセージ */}
          {isMyTurn && (
            <div className="mt-3 text-sm opacity-90">
              {phase === 'draw' && '📥 カードをドローしてください'}
              {phase === 'main' && '🎮 行動を選択してください'}
              {phase === 'end' && '⏹️ ターン終了の準備ができました'}
            </div>
          )}

          {/* 相手ターン時の待機メッセージ */}
          {!isMyTurn && (
            <div className="mt-3 text-sm opacity-80">
              ⏳ {currentPlayerName}の行動を待っています...
            </div>
          )}
        </div>

        {/* アニメーション効果 */}
        {isMyTurn && (
          <div className="absolute inset-0 rounded-lg">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20 -skew-x-12 animate-pulse"></div>
          </div>
        )}
      </div>

      {/* ターン交代通知 */}
      <div className={`
        mt-2 text-center text-sm transition-all duration-500
        ${isMyTurn ? 'text-blue-600' : 'text-gray-500'}
      `}>
        {phase === 'draw' && 'ドローフェーズが開始されました'}
        {phase === 'main' && 'メインフェーズです - アクションを実行できます'}
        {phase === 'end' && 'エンドフェーズです - ターン終了の準備をしてください'}
      </div>
    </div>
  );
};

export default TurnIndicator;