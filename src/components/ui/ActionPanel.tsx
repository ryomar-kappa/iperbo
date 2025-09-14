import React, { useState } from 'react';
import { TurnPhase } from './TurnIndicator';

export interface GameAction {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
  category: 'card' | 'battle' | 'turn';
}

interface ActionPanelProps {
  actions: GameAction[];
  phase: TurnPhase;
  isMyTurn: boolean;
  onActionClick: (actionId: string) => void;
  onEndTurn: () => void;
  canEndTurn: boolean;
  showHelp?: boolean;
  className?: string;
}

export const ActionPanel: React.FC<ActionPanelProps> = ({
  actions,
  phase,
  isMyTurn,
  onActionClick,
  onEndTurn,
  canEndTurn,
  showHelp = true,
  className = '',
}) => {
  const [expandedAction, setExpandedAction] = useState<string | null>(null);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const handleActionClick = (action: GameAction) => {
    if (!action.enabled || !isMyTurn) return;
    
    if (expandedAction === action.id) {
      setExpandedAction(null);
      onActionClick(action.id);
    } else {
      setExpandedAction(action.id);
    }
  };

  const getPhaseActions = (): GameAction[] => {
    switch (phase) {
      case 'draw':
        return actions.filter(a => a.category === 'card' && a.id === 'draw');
      case 'main':
        return actions;
      case 'end':
        return actions.filter(a => a.category === 'turn');
      default:
        return [];
    }
  };

  const availableActions = getPhaseActions();

  const helpContent = {
    draw: {
      title: 'ドローフェーズ',
      description: 'カードを1枚ドローしてください。ドローが完了すると自動的にメインフェーズに移行します。',
      tips: ['必須のドローを忘れないでください', 'ドロー後は自動的にメインフェーズになります']
    },
    main: {
      title: 'メインフェーズ',
      description: 'ポケモンの配置、エネルギーの付与、攻撃などの行動を実行できます。',
      tips: [
        'ポケモンを場にドラッグ&ドロップで配置',
        'エネルギーをポケモンにドラッグして付与',
        '攻撃ボタンでバトル開始',
        '準備ができたらターン終了'
      ]
    },
    end: {
      title: 'エンドフェーズ',
      description: 'ターンの終了処理を行います。ターン終了ボタンでターンを相手に渡します。',
      tips: ['すべての行動が完了したか確認', 'ターン終了で相手のターンになります']
    }
  };

  return (
    <div className={`action-panel ${className}`}>
      <div className="bg-white border border-gray-300 rounded-lg shadow-lg p-4">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            アクション
          </h3>
          
          <div className="flex items-center space-x-2">
            {/* ヘルプボタン */}
            {showHelp && (
              <button
                onClick={() => setShowHelpModal(true)}
                className="text-gray-500 hover:text-gray-700 transition-colors"
                title="ヘルプを表示"
              >
                <span className="text-lg">❓</span>
              </button>
            )}

            {/* フェーズ表示 */}
            <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
              {phase === 'draw' && 'ドロー'}
              {phase === 'main' && 'メイン'}
              {phase === 'end' && 'エンド'}
            </span>
          </div>
        </div>

        {/* アクションボタン群 */}
        {isMyTurn ? (
          <div className="space-y-3">
            {availableActions.length > 0 ? (
              <div className="grid gap-2">
                {availableActions.map((action) => (
                  <div key={action.id} className="relative">
                    <button
                      onClick={() => handleActionClick(action)}
                      disabled={!action.enabled}
                      className={`
                        w-full p-3 text-left rounded-lg border-2 transition-all duration-200
                        ${action.enabled
                          ? 'border-blue-300 hover:border-blue-500 hover:bg-blue-50 cursor-pointer'
                          : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                        }
                        ${expandedAction === action.id ? 'border-blue-500 bg-blue-50' : ''}
                      `}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{action.icon}</span>
                        <div className="flex-1">
                          <div className="font-medium text-gray-800">
                            {action.name}
                          </div>
                          <div className="text-sm text-gray-600">
                            {action.description}
                          </div>
                        </div>
                        {!action.enabled && (
                          <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
                            使用不可
                          </span>
                        )}
                      </div>
                    </button>

                    {/* 展開時の詳細情報 */}
                    {expandedAction === action.id && (
                      <div className="absolute top-full left-0 right-0 mt-1 p-3 bg-white border border-gray-300 rounded-lg shadow-lg z-10">
                        <div className="text-sm text-gray-700">
                          <div className="font-medium mb-1">使用方法:</div>
                          <div>このアクションを実行するには、ボタンをもう一度クリックしてください。</div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-4">
                このフェーズでは実行できるアクションがありません
              </div>
            )}

            {/* ターン終了ボタン */}
            <div className="border-t border-gray-200 pt-3 mt-4">
              <button
                onClick={onEndTurn}
                disabled={!canEndTurn}
                className={`
                  w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200
                  ${canEndTurn
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }
                `}
              >
                {phase === 'end' ? 'ターン終了' : 'ターンを終了する'}
              </button>
              
              {!canEndTurn && (
                <div className="text-xs text-gray-500 text-center mt-1">
                  必要な行動を完了してからターンを終了してください
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-8">
            <div className="text-lg mb-2">⏳</div>
            <div>相手のターンです</div>
            <div className="text-sm mt-1">相手の行動を待っています...</div>
          </div>
        )}
      </div>

      {/* ヘルプモーダル */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">
                {helpContent[phase].title}
              </h3>
              <button
                onClick={() => setShowHelpModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <div className="mb-4">
              <p className="text-gray-700 mb-3">
                {helpContent[phase].description}
              </p>
              
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="font-medium text-blue-800 mb-2">💡 ヒント:</div>
                <ul className="text-sm text-blue-700 space-y-1">
                  {helpContent[phase].tips.map((tip, index) => (
                    <li key={index} className="flex items-start">
                      <span className="mr-2">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            
            <button
              onClick={() => setShowHelpModal(false)}
              className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              理解しました
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionPanel;