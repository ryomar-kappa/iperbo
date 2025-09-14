import { useEffect, useRef } from 'react';
import { websocketService } from '../services/websocket';
import { useWebSocketStore } from '../store/websocketStore';

export interface GameState {
  gameId: string;
  players: {
    player1: PlayerGameState;
    player2: PlayerGameState;
  };
  currentTurn: 'player1' | 'player2';
  phase: 'setup' | 'draw' | 'main' | 'attack' | 'end';
  turnNumber: number;
  winner: string | null;
  isGameActive: boolean;
}

export interface PlayerGameState {
  id: string;
  name: string;
  hp: number;
  deck: number; // デッキの残り枚数
  hand: number; // 手札の枚数
  bench: number; // ベンチポケモンの数
  activeCard: string | null; // アクティブなカードのID
  prizeCards: number; // サイドカード残り枚数
  isReady: boolean;
}

export interface GameAction {
  type: 'PLAY_CARD' | 'ATTACK' | 'END_TURN' | 'RETREAT' | 'USE_ITEM';
  playerId: string;
  data: any;
  timestamp: number;
}

interface UseGameSyncOptions {
  onGameStateUpdate?: (gameState: GameState) => void;
  onGameStart?: (gameState: GameState) => void;
  onGameEnd?: (winner: string) => void;
  onPlayerAction?: (action: GameAction) => void;
  onError?: (error: string) => void;
  onConnectionLost?: () => void;
  onConnectionRestored?: () => void;
}

export const useGameSync = (options: UseGameSyncOptions = {}) => {
  const { 
    isConnected, 
    currentRoom, 
    currentPlayer 
  } = useWebSocketStore();

  const optionsRef = useRef(options);
  const gameStateRef = useRef<GameState | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  // オプションを最新に保つ
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  // ゲーム状態の送信
  const sendGameAction = (action: Omit<GameAction, 'timestamp'>) => {
    if (!isConnected || !currentRoom || !currentPlayer) {
      optionsRef.current.onError?.('ゲームに参加していません');
      return false;
    }

    const gameAction: GameAction = {
      ...action,
      timestamp: Date.now(),
    };

    try {
      websocketService.emit('game_action', {
        roomId: currentRoom.id,
        action: gameAction,
      });
      return true;
    } catch (error) {
      optionsRef.current.onError?.('アクションの送信に失敗しました');
      return false;
    }
  };

  // ゲーム開始の要求
  const startGame = () => {
    if (!isConnected || !currentRoom || !currentPlayer) {
      optionsRef.current.onError?.('ゲームを開始できません');
      return false;
    }

    if (currentRoom.players.length !== 2) {
      optionsRef.current.onError?.('プレイヤーが2人必要です');
      return false;
    }

    try {
      websocketService.emit('start_game', {
        roomId: currentRoom.id,
      });
      return true;
    } catch (error) {
      optionsRef.current.onError?.('ゲーム開始の要求に失敗しました');
      return false;
    }
  };

  // ゲーム状態の取得
  const requestGameState = () => {
    if (!isConnected || !currentRoom) {
      return false;
    }

    try {
      websocketService.emit('get_game_state', {
        roomId: currentRoom.id,
      });
      return true;
    } catch (error) {
      optionsRef.current.onError?.('ゲーム状態の取得に失敗しました');
      return false;
    }
  };

  // 接続復旧時の処理
  const handleConnectionRestored = () => {
    console.log('🔄 接続が復旧しました - ゲーム状態を同期中...');
    optionsRef.current.onConnectionRestored?.();
    
    // ゲーム状態を再取得
    setTimeout(() => {
      requestGameState();
    }, 1000);
  };

  // WebSocketイベントリスナーの設定
  useEffect(() => {
    if (!isConnected) {
      return;
    }

    // ゲーム状態更新
    const handleGameStateUpdate = (gameState: GameState) => {
      console.log('🎮 ゲーム状態更新:', gameState);
      gameStateRef.current = gameState;
      optionsRef.current.onGameStateUpdate?.(gameState);
    };

    // ゲーム開始
    const handleGameStart = (gameState: GameState) => {
      console.log('🚀 ゲーム開始:', gameState);
      gameStateRef.current = gameState;
      optionsRef.current.onGameStart?.(gameState);
    };

    // ゲーム終了
    const handleGameEnd = (data: { winner: string; gameState: GameState }) => {
      console.log('🏁 ゲーム終了:', data);
      gameStateRef.current = data.gameState;
      optionsRef.current.onGameEnd?.(data.winner);
    };

    // プレイヤーアクション
    const handlePlayerAction = (action: GameAction) => {
      console.log('👤 プレイヤーアクション:', action);
      optionsRef.current.onPlayerAction?.(action);
    };

    // ゲームエラー
    const handleGameError = (error: string) => {
      console.error('🚨 ゲームエラー:', error);
      optionsRef.current.onError?.(error);
    };

    // 接続切断
    const handleDisconnect = () => {
      console.log('📡 接続が切断されました');
      optionsRef.current.onConnectionLost?.();
      
      // 再接続試行
      reconnectTimeoutRef.current = setTimeout(() => {
        if (!websocketService.isConnected()) {
          console.log('🔄 自動再接続を試行中...');
          websocketService.connect()
            .then(() => {
              handleConnectionRestored();
            })
            .catch((error) => {
              console.error('自動再接続に失敗:', error);
            });
        }
      }, 3000);
    };

    // 再接続成功
    const handleReconnect = () => {
      handleConnectionRestored();
    };

    // イベントリスナーを登録
    websocketService.on('game_state_updated', handleGameStateUpdate);
    websocketService.on('game_started', handleGameStart);
    websocketService.on('game_ended', handleGameEnd);
    websocketService.on('player_action', handlePlayerAction);
    websocketService.on('game_error', handleGameError);
    websocketService.on('disconnect', handleDisconnect);
    websocketService.on('reconnect', handleReconnect);

    // クリーンアップ関数
    return () => {
      websocketService.off('game_state_updated', handleGameStateUpdate);
      websocketService.off('game_started', handleGameStart);
      websocketService.off('game_ended', handleGameEnd);
      websocketService.off('player_action', handlePlayerAction);
      websocketService.off('game_error', handleGameError);
      websocketService.off('disconnect', handleDisconnect);
      websocketService.off('reconnect', handleReconnect);

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [isConnected]);

  // 現在のゲーム状態を取得
  const getCurrentGameState = () => gameStateRef.current;

  // プレイヤーが自分のターンかどうか
  const isMyTurn = () => {
    const gameState = gameStateRef.current;
    if (!gameState || !currentPlayer) {
      return false;
    }

    return gameState.currentTurn === (currentPlayer.id === gameState.players.player1.id ? 'player1' : 'player2');
  };

  // 自分のプレイヤー状態を取得
  const getMyPlayerState = () => {
    const gameState = gameStateRef.current;
    if (!gameState || !currentPlayer) {
      return null;
    }

    return currentPlayer.id === gameState.players.player1.id 
      ? gameState.players.player1 
      : gameState.players.player2;
  };

  // 相手のプレイヤー状態を取得
  const getOpponentState = () => {
    const gameState = gameStateRef.current;
    if (!gameState || !currentPlayer) {
      return null;
    }

    return currentPlayer.id === gameState.players.player1.id 
      ? gameState.players.player2 
      : gameState.players.player1;
  };

  return {
    // 状態
    gameState: gameStateRef.current,
    isConnected,
    isInRoom: !!currentRoom,
    isMyTurn: isMyTurn(),
    myPlayerState: getMyPlayerState(),
    opponentState: getOpponentState(),

    // アクション
    sendGameAction,
    startGame,
    requestGameState,
    getCurrentGameState,
  };
};