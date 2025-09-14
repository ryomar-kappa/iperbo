import { GameState, Player, Card, GamePhase } from '../types/game';

/**
 * ゲーム状態の更新結果
 */
interface StateUpdateResult {
  success: boolean;
  error?: string;
  updatedState?: GameState;
}

/**
 * ゲーム状態を管理するクラス
 */
export class GameStateManager {
  private gameState: GameState;
  private actionHistory: any[] = [];

  constructor(initialState: GameState) {
    this.gameState = { ...initialState };
  }

  /**
   * 現在のゲーム状態を取得
   */
  getCurrentState(): GameState {
    return { ...this.gameState };
  }

  /**
   * プレイヤー状態を更新
   */
  updatePlayer(playerId: string, updatedPlayer: Player): StateUpdateResult {
    try {
      const playerIndex = this.gameState.players.findIndex(p => p.id === playerId);
      if (playerIndex === -1) {
        return { success: false, error: 'プレイヤーが見つかりません' };
      }

      // 状態を更新
      this.gameState.players[playerIndex] = { ...updatedPlayer };

      return { success: true, updatedState: this.getCurrentState() };
    } catch (error) {
      return { success: false, error: `プレイヤー状態更新エラー: ${error}` };
    }
  }

  /**
   * ゲームフェーズを変更
   */
  setGamePhase(phase: GamePhase): StateUpdateResult {
    try {
      this.gameState.phase = phase;
      return { success: true, updatedState: this.getCurrentState() };
    } catch (error) {
      return { success: false, error: `フェーズ変更エラー: ${error}` };
    }
  }

  /**
   * 現在のプレイヤーを変更
   */
  switchCurrentPlayer(): StateUpdateResult {
    try {
      this.gameState.currentPlayerIndex = this.gameState.currentPlayerIndex === 0 ? 1 : 0;
      
      // プレイヤーのアクティブ状態を更新
      this.gameState.players[0].isActivePlayer = this.gameState.currentPlayerIndex === 0;
      this.gameState.players[1].isActivePlayer = this.gameState.currentPlayerIndex === 1;

      return { success: true, updatedState: this.getCurrentState() };
    } catch (error) {
      return { success: false, error: `プレイヤー切り替えエラー: ${error}` };
    }
  }

  /**
   * ターン数を増加
   */
  incrementTurn(): StateUpdateResult {
    try {
      this.gameState.turn += 1;
      return { success: true, updatedState: this.getCurrentState() };
    } catch (error) {
      return { success: false, error: `ターン増加エラー: ${error}` };
    }
  }

  /**
   * ゲーム終了を設定
   */
  setGameOver(winnerId: string): StateUpdateResult {
    try {
      this.gameState.isGameOver = true;
      this.gameState.winner = winnerId;
      return { success: true, updatedState: this.getCurrentState() };
    } catch (error) {
      return { success: false, error: `ゲーム終了設定エラー: ${error}` };
    }
  }

  /**
   * アクションを履歴に記録
   */
  recordAction(action: any): void {
    this.actionHistory.push({
      ...action,
      timestamp: Date.now(),
      gameState: { ...this.gameState }
    });

    // 履歴の上限を設定（メモリ使用量制御）
    if (this.actionHistory.length > 100) {
      this.actionHistory = this.actionHistory.slice(-50);
    }
  }

  /**
   * アクション履歴を取得
   */
  getActionHistory(): any[] {
    return [...this.actionHistory];
  }

  /**
   * 指定されたプレイヤーを取得
   */
  getPlayer(playerId: string): Player | null {
    return this.gameState.players.find(p => p.id === playerId) || null;
  }

  /**
   * 現在のプレイヤーを取得
   */
  getCurrentPlayer(): Player {
    return this.gameState.players[this.gameState.currentPlayerIndex];
  }

  /**
   * 相手プレイヤーを取得
   */
  getOpponentPlayer(playerId: string): Player | null {
    return this.gameState.players.find(p => p.id !== playerId) || null;
  }

  /**
   * 不正操作の検証
   */
  validateAction(playerId: string, action: string): boolean {
    const player = this.getPlayer(playerId);
    if (!player) return false;

    // 基本的な検証
    if (!player.isActivePlayer && action !== 'OBSERVE') {
      return false; // アクティブプレイヤーでない場合は観戦のみ
    }

    // ゲームが終了している場合は操作不可
    if (this.gameState.isGameOver) {
      return false;
    }

    return true;
  }

  /**
   * カード位置の管理と同期
   */
  syncCardPositions(): StateUpdateResult {
    try {
      // 各プレイヤーのカード位置の整合性をチェック
      for (const player of this.gameState.players) {
        // ベンチの空きスロットを正規化（nullで埋める）
        while (player.benchCards.length < 5) {
          player.benchCards.push(null);
        }

        // 手札の上限チェック（基本的には7枚）
        if (player.hand.length > 10) {
          // 緊急時の上限処理（通常は事前にチェック）
          console.warn(`プレイヤー ${player.id} の手札が上限を超えています`);
        }
      }

      return { success: true, updatedState: this.getCurrentState() };
    } catch (error) {
      return { success: false, error: `カード位置同期エラー: ${error}` };
    }
  }

  /**
   * ゲーム状態のバリデーション
   */
  validateGameState(): boolean {
    try {
      // 基本的な整合性チェック
      if (this.gameState.players.length !== 2) {
        console.error('プレイヤー数が2人ではありません');
        return false;
      }

      if (this.gameState.currentPlayerIndex < 0 || this.gameState.currentPlayerIndex > 1) {
        console.error('現在のプレイヤーインデックスが無効です');
        return false;
      }

      // 各プレイヤーの状態チェック
      for (const player of this.gameState.players) {
        if (player.benchCards.length > 5) {
          console.error(`プレイヤー ${player.id} のベンチが5枚を超えています`);
          return false;
        }

        if (player.prizCards.length > 6) {
          console.error(`プレイヤー ${player.id} のプライズが6枚を超えています`);
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('ゲーム状態バリデーションエラー:', error);
      return false;
    }
  }

  /**
   * ゲーム状態をリセット（新しいゲーム用）
   */
  resetGameState(newState: GameState): void {
    this.gameState = { ...newState };
    this.actionHistory = [];
  }

  /**
   * ゲーム状態のスナップショットを作成
   */
  createSnapshot(): GameState {
    return JSON.parse(JSON.stringify(this.gameState));
  }

  /**
   * スナップショットからゲーム状態を復元
   */
  restoreFromSnapshot(snapshot: GameState): StateUpdateResult {
    try {
      this.gameState = JSON.parse(JSON.stringify(snapshot));
      return { success: true, updatedState: this.getCurrentState() };
    } catch (error) {
      return { success: false, error: `スナップショット復元エラー: ${error}` };
    }
  }
}

/**
 * グローバルなゲーム状態管理インスタンス（シングルトン）
 */
let gameStateManagerInstance: GameStateManager | null = null;

export function getGameStateManager(): GameStateManager | null {
  return gameStateManagerInstance;
}

export function initializeGameStateManager(initialState: GameState): GameStateManager {
  gameStateManagerInstance = new GameStateManager(initialState);
  return gameStateManagerInstance;
}

export function resetGameStateManager(): void {
  gameStateManagerInstance = null;
}