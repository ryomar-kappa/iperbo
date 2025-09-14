import React from 'react';

interface PlayerStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
}

interface PlayerStatusProps {
  playerId: string;
  playerName: string;
  avatar?: string;
  isActive: boolean;
  isConnected: boolean;
  deckCount: number;
  handCount: number;
  prizeCount: number;
  stats?: PlayerStats;
  status?: 'ready' | 'thinking' | 'disconnected';
  className?: string;
}

export const PlayerStatus: React.FC<PlayerStatusProps> = ({
  playerId,
  playerName,
  avatar,
  isActive,
  isConnected,
  deckCount,
  handCount,
  prizeCount,
  stats,
  status = 'ready',
  className = '',
}) => {
  const getStatusColor = () => {
    if (!isConnected) return 'bg-red-500';
    if (status === 'thinking') return 'bg-yellow-500';
    if (isActive) return 'bg-green-500';
    return 'bg-gray-400';
  };

  const getStatusText = () => {
    if (!isConnected) return '切断中';
    if (status === 'thinking') return '思考中...';
    if (isActive) return 'アクティブ';
    return '待機中';
  };

  const renderAvatar = () => {
    if (avatar) {
      return (
        <img
          src={avatar}
          alt={`${playerName}のアバター`}
          className="w-12 h-12 rounded-full object-cover"
        />
      );
    }
    
    return (
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-xl">
        {playerName.charAt(0).toUpperCase()}
      </div>
    );
  };

  return (
    <div className={`player-status ${className}`}>
      <div className={`
        relative p-4 rounded-lg border-2 transition-all duration-300
        ${isActive 
          ? 'border-blue-500 bg-blue-50' 
          : 'border-gray-300 bg-white'
        }
        ${!isConnected ? 'opacity-60' : ''}
      `}>
        {/* アクティブ状態のインジケーター */}
        {isActive && (
          <div className="absolute -top-1 -left-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
        )}

        <div className="flex items-center space-x-3">
          {/* アバター */}
          <div className="relative">
            {renderAvatar()}
            
            {/* 接続状態インジケーター */}
            <div className={`
              absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white
              ${getStatusColor()}
            `}></div>
          </div>

          {/* プレイヤー情報 */}
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-800 truncate">
                {playerName}
              </h3>
              {isActive && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                  YOUR TURN
                </span>
              )}
            </div>
            
            <div className="text-sm text-gray-600">
              {getStatusText()}
            </div>
          </div>
        </div>

        {/* カード情報 */}
        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
          <div className="bg-blue-100 rounded-lg p-2">
            <div className="text-xs text-blue-600 font-medium">山札</div>
            <div className="text-lg font-bold text-blue-800">{deckCount}</div>
          </div>
          
          <div className="bg-green-100 rounded-lg p-2">
            <div className="text-xs text-green-600 font-medium">手札</div>
            <div className="text-lg font-bold text-green-800">{handCount}</div>
          </div>
          
          <div className="bg-yellow-100 rounded-lg p-2">
            <div className="text-xs text-yellow-600 font-medium">サイド</div>
            <div className="text-lg font-bold text-yellow-800">{prizeCount}</div>
          </div>
        </div>

        {/* 勝率統計 */}
        {stats && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="text-xs text-gray-600 mb-1">対戦成績</div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">
                {stats.wins}勝 {stats.losses}敗
              </span>
              <span className={`
                font-medium px-2 py-1 rounded
                ${stats.winRate >= 70 
                  ? 'bg-green-100 text-green-700'
                  : stats.winRate >= 50
                  ? 'bg-yellow-100 text-yellow-700' 
                  : 'bg-red-100 text-red-700'
                }
              `}>
                勝率 {stats.winRate}%
              </span>
            </div>
          </div>
        )}

        {/* 接続状態の警告 */}
        {!isConnected && (
          <div className="mt-3 p-2 bg-red-100 border border-red-300 rounded text-center">
            <div className="text-sm text-red-700 font-medium">
              ⚠️ 接続が不安定です
            </div>
            <div className="text-xs text-red-600 mt-1">
              再接続を試みています...
            </div>
          </div>
        )}

        {/* 思考中アニメーション */}
        {status === 'thinking' && isConnected && (
          <div className="mt-3 flex items-center justify-center space-x-1">
            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <span className="text-xs text-yellow-600 ml-2">考え中...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayerStatus;