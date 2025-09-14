import { Card, Player, GameState, Position, CardType, PokemonCard, EnergyCard } from '../types/game';

/**
 * 配置検証の結果
 */
interface ValidationResult {
  isValid: boolean;
  error?: string;
  warnings?: string[];
}

/**
 * カード配置のルール検証を行うクラス
 */
export class PlacementValidator {
  
  /**
   * ポケモンカードの配置検証
   */
  static validatePokemonPlacement(
    gameState: GameState,
    playerId: string,
    card: PokemonCard,
    targetPosition: Position
  ): ValidationResult {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      return { isValid: false, error: 'プレイヤーが見つかりません' };
    }

    // アクティブポケモンの配置検証
    if (targetPosition.zone === 'active') {
      if (player.activeCard !== null) {
        return { isValid: false, error: 'アクティブポケモンは既に配置されています' };
      }
      
      // 基本ポケモンのみ最初に配置可能
      if (card.stage !== 'basic') {
        return { isValid: false, error: 'アクティブポケモンには基本ポケモンのみ配置できます' };
      }

      return { isValid: true };
    }

    // ベンチポケモンの配置検証
    if (targetPosition.zone === 'bench') {
      if (targetPosition.index === undefined || targetPosition.index < 0 || targetPosition.index >= 5) {
        return { isValid: false, error: 'ベンチの位置が無効です' };
      }

      if (player.benchCards[targetPosition.index] !== null) {
        return { isValid: false, error: 'その位置には既にポケモンが配置されています' };
      }

      // 基本ポケモンのみベンチに配置可能
      if (card.stage !== 'basic') {
        return { isValid: false, error: 'ベンチには基本ポケモンのみ配置できます' };
      }

      return { isValid: true };
    }

    return { isValid: false, error: '無効な配置位置です' };
  }

  /**
   * エネルギーカードの付与検証
   */
  static validateEnergyAttachment(
    gameState: GameState,
    playerId: string,
    energyCard: EnergyCard,
    targetPokemon: PokemonCard,
    targetPosition: Position
  ): ValidationResult {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      return { isValid: false, error: 'プレイヤーが見つかりません' };
    }

    // プレイヤーが現在のターンでない場合
    if (!player.isActivePlayer) {
      return { isValid: false, error: '自分のターンではありません' };
    }

    // ターンに1回のみエネルギー付与可能（簡易実装）
    // 実際のゲームでは毎ターン1エネルギーの制限があります

    // 対象ポケモンが存在するかチェック
    let targetExists = false;
    if (targetPosition.zone === 'active' && player.activeCard?.id === targetPokemon.id) {
      targetExists = true;
    } else if (targetPosition.zone === 'bench' && 
               targetPosition.index !== undefined &&
               player.benchCards[targetPosition.index]?.id === targetPokemon.id) {
      targetExists = true;
    }

    if (!targetExists) {
      return { isValid: false, error: '対象のポケモンが見つかりません' };
    }

    return { isValid: true };
  }

  /**
   * トレーナーカードの使用検証
   */
  static validateTrainerCardUse(
    gameState: GameState,
    playerId: string,
    card: Card
  ): ValidationResult {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      return { isValid: false, error: 'プレイヤーが見つかりません' };
    }

    // プレイヤーが現在のターンでない場合
    if (!player.isActivePlayer) {
      return { isValid: false, error: '自分のターンではありません' };
    }

    // メインフェーズでのみ使用可能
    if (gameState.phase !== 'main') {
      return { isValid: false, error: 'メインフェーズでのみトレーナーカードを使用できます' };
    }

    return { isValid: true };
  }

  /**
   * 場の状態制限チェック
   */
  static validateFieldConstraints(
    gameState: GameState,
    playerId: string
  ): ValidationResult {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      return { isValid: false, error: 'プレイヤーが見つかりません' };
    }

    const warnings: string[] = [];

    // アクティブポケモンの存在チェック
    if (!player.activeCard) {
      warnings.push('アクティブポケモンがいません');
    }

    // ベンチの数をチェック
    const benchCount = player.benchCards.filter(card => card !== null).length;
    if (benchCount === 0) {
      warnings.push('ベンチポケモンがいません');
    }

    // 手札の数をチェック
    if (player.hand.length === 0) {
      warnings.push('手札がありません');
    }

    // 山札の数をチェック
    if (player.deck.length === 0) {
      warnings.push('山札がありません');
    }

    // 山札が少ない場合の警告
    if (player.deck.length <= 3) {
      warnings.push('山札が残り少なくなっています');
    }

    return { 
      isValid: true, 
      warnings: warnings.length > 0 ? warnings : undefined 
    };
  }

  /**
   * ルール違反時のエラー処理
   */
  static handleRuleViolation(
    violation: string,
    gameState: GameState,
    playerId: string
  ): void {
    console.error(`ルール違反が発生しました: ${violation}`);
    console.error(`プレイヤー: ${playerId}`);
    console.error(`ゲーム状態:`, gameState);

    // 必要に応じて追加の処理
    // - ログの記録
    // - 管理者への通知
    // - ゲームの一時停止など
  }

  /**
   * 進化の検証（将来の拡張用）
   */
  static validateEvolution(
    gameState: GameState,
    playerId: string,
    evolutionCard: PokemonCard,
    targetPokemon: PokemonCard,
    targetPosition: Position
  ): ValidationResult {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      return { isValid: false, error: 'プレイヤーが見つかりません' };
    }

    // 基本的な進化ルール（簡易実装）
    if (evolutionCard.stage === 'basic') {
      return { isValid: false, error: '基本ポケモンは進化できません' };
    }

    // 同じターンに出したポケモンは進化できない（簡易実装）
    // 実際のゲームでは進化制限がより複雑です

    return { isValid: true };
  }

  /**
   * 攻撃の実行可能性検証
   */
  static validateAttack(
    gameState: GameState,
    playerId: string,
    attackerCard: PokemonCard,
    attackIndex: number,
    targetPosition?: Position
  ): ValidationResult {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      return { isValid: false, error: 'プレイヤーが見つかりません' };
    }

    // アクティブポケモンのみ攻撃可能
    if (player.activeCard?.id !== attackerCard.id) {
      return { isValid: false, error: 'アクティブポケモンのみ攻撃できます' };
    }

    // 攻撃が存在するかチェック
    if (!attackerCard.attacks || !attackerCard.attacks[attackIndex]) {
      return { isValid: false, error: '指定された攻撃が存在しません' };
    }

    const attack = attackerCard.attacks[attackIndex];

    // エネルギーコストの検証（簡易実装）
    // 実際のゲームではポケモンに付いているエネルギーをチェック
    if (attack.cost.length > 0) {
      // ここでエネルギーコストの検証を行う
      // 現在は簡易的に攻撃可能とする
    }

    return { isValid: true };
  }

  /**
   * 総合的なアクション検証
   */
  static validateAction(
    gameState: GameState,
    playerId: string,
    actionType: string,
    card: Card,
    targetPosition?: Position
  ): ValidationResult {
    // ゲームが終了している場合
    if (gameState.isGameOver) {
      return { isValid: false, error: 'ゲームは既に終了しています' };
    }

    // カードタイプ別の検証
    switch (card.type) {
      case CardType.POKEMON:
        if (actionType === 'PLAY' && targetPosition) {
          return this.validatePokemonPlacement(gameState, playerId, card as PokemonCard, targetPosition);
        }
        break;

      case CardType.ENERGY:
        if (actionType === 'ATTACH' && targetPosition) {
          // エネルギー付与の検証は別途実装
          return { isValid: true };
        }
        break;

      case CardType.TRAINER:
        if (actionType === 'USE') {
          return this.validateTrainerCardUse(gameState, playerId, card);
        }
        break;

      default:
        return { isValid: false, error: '不明なカードタイプです' };
    }

    return { isValid: true };
  }
}