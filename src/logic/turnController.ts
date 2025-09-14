import { GameState, GamePhase, Player } from '../types/game';
import { GameStateManager } from './gameStateManager';

/**
 * ターン制御の結果
 */
interface TurnControlResult {
  success: boolean;
  error?: string;
  updatedGameState?: GameState;
  phase?: GamePhase;
}

/**
 * ターンフェーズの制御を行うクラス
 */
export class TurnController {
  private gameStateManager: GameStateManager;
  private turnActionCount: number = 0;
  private hasDrawnThisTurn: boolean = false;
  private hasAttackedThisTurn: boolean = false;

  constructor(gameStateManager: GameStateManager) {
    this.gameStateManager = gameStateManager;
  }

  /**
   * 新しいターンを開始
   */
  startTurn(playerId: string): TurnControlResult {
    try {
      const gameState = this.gameStateManager.getCurrentState();
      const currentPlayer = this.gameStateManager.getCurrentPlayer();

      if (currentPlayer.id !== playerId) {
        return { success: false, error: 'ターン開始権限がありません' };
      }

      if (gameState.isGameOver) {
        return { success: false, error: 'ゲームは既に終了しています' };
      }

      // ターン開始処理
      this.resetTurnFlags();
      
      // ドローフェーズに移行
      const phaseResult = this.gameStateManager.setGamePhase(GamePhase.DRAW);
      if (!phaseResult.success) {
        return { success: false, error: phaseResult.error };
      }

      // ターン数を増加
      const turnResult = this.gameStateManager.incrementTurn();
      if (!turnResult.success) {
        return { success: false, error: turnResult.error };
      }

      // アクションを記録
      this.gameStateManager.recordAction({
        type: 'START_TURN',
        playerId,
        turn: gameState.turn + 1,
        phase: GamePhase.DRAW
      });

      return { 
        success: true, 
        updatedGameState: this.gameStateManager.getCurrentState(),
        phase: GamePhase.DRAW
      };
    } catch (error) {
      return { success: false, error: `ターン開始エラー: ${error}` };
    }
  }

  /**
   * ドローフェーズの処理
   */
  executeDrawPhase(playerId: string): TurnControlResult {
    try {
      const gameState = this.gameStateManager.getCurrentState();
      const currentPlayer = this.gameStateManager.getCurrentPlayer();

      if (currentPlayer.id !== playerId || gameState.phase !== GamePhase.DRAW) {
        return { success: false, error: '不正なフェーズ処理です' };
      }

      if (this.hasDrawnThisTurn) {
        return { success: false, error: 'このターンは既にドローしています' };
      }

      // ドロー処理（通常は1枚）
      if (currentPlayer.deck.length === 0) {
        return { success: false, error: '山札がありません' };
      }

      const drawnCard = currentPlayer.deck[0];
      currentPlayer.deck = currentPlayer.deck.slice(1);
      currentPlayer.hand.push(drawnCard);

      // プレイヤー状態を更新
      const updateResult = this.gameStateManager.updatePlayer(playerId, currentPlayer);
      if (!updateResult.success) {
        return { success: false, error: updateResult.error };
      }

      this.hasDrawnThisTurn = true;

      // メインフェーズに自動移行
      const phaseResult = this.gameStateManager.setGamePhase(GamePhase.MAIN);
      if (!phaseResult.success) {
        return { success: false, error: phaseResult.error };
      }

      // アクションを記録
      this.gameStateManager.recordAction({
        type: 'DRAW_PHASE',
        playerId,
        drawnCard: drawnCard.id,
        phase: GamePhase.MAIN
      });

      return { 
        success: true, 
        updatedGameState: this.gameStateManager.getCurrentState(),
        phase: GamePhase.MAIN
      };
    } catch (error) {
      return { success: false, error: `ドローフェーズエラー: ${error}` };
    }
  }

  /**
   * メインフェーズの管理
   */
  executeMainPhase(playerId: string, action: string): TurnControlResult {
    try {
      const gameState = this.gameStateManager.getCurrentState();
      const currentPlayer = this.gameStateManager.getCurrentPlayer();

      if (currentPlayer.id !== playerId || gameState.phase !== GamePhase.MAIN) {
        return { success: false, error: 'メインフェーズではありません' };
      }

      // アクション実行可能性をチェック
      if (!this.canExecuteAction(action)) {
        return { success: false, error: `アクション「${action}」は実行できません` };
      }

      // アクションカウントを増加
      this.turnActionCount++;

      // アクションを記録
      this.gameStateManager.recordAction({
        type: 'MAIN_PHASE_ACTION',
        playerId,
        action,
        actionCount: this.turnActionCount
      });

      return { 
        success: true, 
        updatedGameState: this.gameStateManager.getCurrentState(),
        phase: GamePhase.MAIN
      };
    } catch (error) {
      return { success: false, error: `メインフェーズエラー: ${error}` };
    }
  }

  /**
   * 攻撃フェーズに移行
   */
  moveToAttackPhase(playerId: string): TurnControlResult {
    try {
      const gameState = this.gameStateManager.getCurrentState();
      const currentPlayer = this.gameStateManager.getCurrentPlayer();

      if (currentPlayer.id !== playerId || gameState.phase !== GamePhase.MAIN) {
        return { success: false, error: 'メインフェーズからのみ攻撃フェーズに移行できます' };
      }

      // 攻撃可能なポケモンがいるかチェック
      if (!currentPlayer.activeCard) {
        return { success: false, error: 'アクティブポケモンがいません' };
      }

      // 攻撃フェーズに移行
      const phaseResult = this.gameStateManager.setGamePhase(GamePhase.ATTACK);
      if (!phaseResult.success) {
        return { success: false, error: phaseResult.error };
      }

      // アクションを記録
      this.gameStateManager.recordAction({
        type: 'ATTACK_PHASE_START',
        playerId,
        phase: GamePhase.ATTACK
      });

      return { 
        success: true, 
        updatedGameState: this.gameStateManager.getCurrentState(),
        phase: GamePhase.ATTACK
      };
    } catch (error) {
      return { success: false, error: `攻撃フェーズ移行エラー: ${error}` };
    }
  }

  /**
   * ターンを終了
   */
  endTurn(playerId: string): TurnControlResult {
    try {
      const gameState = this.gameStateManager.getCurrentState();
      const currentPlayer = this.gameStateManager.getCurrentPlayer();

      if (currentPlayer.id !== playerId) {
        return { success: false, error: 'ターン終了権限がありません' };
      }

      if (gameState.phase === GamePhase.SETUP) {
        return { success: false, error: 'セットアップフェーズからはターンを終了できません' };
      }

      // エンドフェーズに移行
      const phaseResult = this.gameStateManager.setGamePhase(GamePhase.END);
      if (!phaseResult.success) {
        return { success: false, error: phaseResult.error };
      }

      // プレイヤーを交代
      const switchResult = this.gameStateManager.switchCurrentPlayer();
      if (!switchResult.success) {
        return { success: false, error: switchResult.error };
      }

      // ターン終了後の処理
      this.resetTurnFlags();

      // アクションを記録
      this.gameStateManager.recordAction({
        type: 'END_TURN',
        playerId,
        nextPlayerId: this.gameStateManager.getCurrentPlayer().id,
        phase: GamePhase.END
      });

      return { 
        success: true, 
        updatedGameState: this.gameStateManager.getCurrentState(),
        phase: GamePhase.END
      };
    } catch (error) {
      return { success: false, error: `ターン終了エラー: ${error}` };
    }
  }

  /**
   * ターンをスキップ（パス）
   */
  skipTurn(playerId: string): TurnControlResult {
    try {
      const gameState = this.gameStateManager.getCurrentState();
      const currentPlayer = this.gameStateManager.getCurrentPlayer();

      if (currentPlayer.id !== playerId) {
        return { success: false, error: 'ターンスキップ権限がありません' };
      }

      // アクションを記録
      this.gameStateManager.recordAction({
        type: 'SKIP_TURN',
        playerId,
        reason: 'player_choice'
      });

      // ターン終了処理を実行
      return this.endTurn(playerId);
    } catch (error) {
      return { success: false, error: `ターンスキップエラー: ${error}` };
    }
  }

  /**
   * 強制ターン終了（時間切れなど）
   */
  forceEndTurn(playerId: string, reason: string): TurnControlResult {
    try {
      // アクションを記録
      this.gameStateManager.recordAction({
        type: 'FORCE_END_TURN',
        playerId,
        reason
      });

      // ターン終了処理を実行
      return this.endTurn(playerId);
    } catch (error) {
      return { success: false, error: `強制ターン終了エラー: ${error}` };
    }
  }

  /**
   * 現在のフェーズを取得
   */
  getCurrentPhase(): GamePhase {
    return this.gameStateManager.getCurrentState().phase;
  }

  /**
   * ターン終了条件をチェック
   */
  checkTurnEndConditions(playerId: string): boolean {
    const gameState = this.gameStateManager.getCurrentState();
    const currentPlayer = this.gameStateManager.getCurrentPlayer();

    // 基本的な終了条件
    if (currentPlayer.id !== playerId) return false;
    if (gameState.isGameOver) return true;

    // 攻撃後は自動的にターン終了（簡易実装）
    if (this.hasAttackedThisTurn) return true;

    // その他の終了条件
    // - 手札が空で何もできない
    // - すべてのポケモンがきぜつ
    // など

    return false;
  }

  /**
   * アクション実行可能性をチェック
   */
  private canExecuteAction(action: string): boolean {
    const gameState = this.gameStateManager.getCurrentState();

    switch (action) {
      case 'PLAY_POKEMON':
      case 'PLAY_TRAINER':
      case 'ATTACH_ENERGY':
        return gameState.phase === GamePhase.MAIN;
      
      case 'ATTACK':
        return gameState.phase === GamePhase.ATTACK && !this.hasAttackedThisTurn;

      case 'DRAW':
        return gameState.phase === GamePhase.DRAW && !this.hasDrawnThisTurn;

      default:
        return false;
    }
  }

  /**
   * ターン制御フラグをリセット
   */
  private resetTurnFlags(): void {
    this.turnActionCount = 0;
    this.hasDrawnThisTurn = false;
    this.hasAttackedThisTurn = false;
  }

  /**
   * ターン統計を取得
   */
  getTurnStats(): {
    actionCount: number;
    hasDrawn: boolean;
    hasAttacked: boolean;
    currentPhase: GamePhase;
  } {
    return {
      actionCount: this.turnActionCount,
      hasDrawn: this.hasDrawnThisTurn,
      hasAttacked: this.hasAttackedThisTurn,
      currentPhase: this.getCurrentPhase()
    };
  }

  /**
   * 攻撃実行フラグを設定
   */
  setAttackedThisTurn(): void {
    this.hasAttackedThisTurn = true;
  }
}