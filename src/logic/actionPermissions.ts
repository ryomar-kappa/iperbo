import { GameState, GamePhase, Player, CardType } from '../types/game';

/**
 * アクション実行権限の結果
 */
interface PermissionResult {
  allowed: boolean;
  reason?: string;
  requirements?: string[];
}

/**
 * ゲーム中のアクション実行権限を管理するクラス
 */
export class ActionPermissions {
  
  /**
   * プレイヤーがアクションを実行できるかチェック
   */
  static canExecuteAction(
    gameState: GameState,
    playerId: string,
    actionType: string,
    additionalData?: any
  ): PermissionResult {
    // 基本的な前提条件チェック
    const basicCheck = this.checkBasicPermissions(gameState, playerId);
    if (!basicCheck.allowed) {
      return basicCheck;
    }

    // アクションタイプ別の権限チェック
    switch (actionType) {
      case 'DRAW_CARD':
        return this.checkDrawPermission(gameState, playerId);
      
      case 'PLAY_POKEMON':
        return this.checkPlayPokemonPermission(gameState, playerId, additionalData);
      
      case 'PLAY_TRAINER':
        return this.checkPlayTrainerPermission(gameState, playerId);
      
      case 'ATTACH_ENERGY':
        return this.checkAttachEnergyPermission(gameState, playerId, additionalData);
      
      case 'ATTACK':
        return this.checkAttackPermission(gameState, playerId, additionalData);
      
      case 'END_TURN':
        return this.checkEndTurnPermission(gameState, playerId);
      
      case 'RETREAT':
        return this.checkRetreatPermission(gameState, playerId, additionalData);
      
      case 'USE_ABILITY':
        return this.checkAbilityPermission(gameState, playerId, additionalData);

      default:
        return { 
          allowed: false, 
          reason: `未知のアクションタイプ: ${actionType}` 
        };
    }
  }

  /**
   * 基本的な実行権限をチェック
   */
  private static checkBasicPermissions(gameState: GameState, playerId: string): PermissionResult {
    // ゲーム終了チェック
    if (gameState.isGameOver) {
      return { 
        allowed: false, 
        reason: 'ゲームは既に終了しています' 
      };
    }

    // プレイヤー存在チェック
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      return { 
        allowed: false, 
        reason: 'プレイヤーが見つかりません' 
      };
    }

    // アクティブプレイヤーチェック
    if (!player.isActivePlayer) {
      return { 
        allowed: false, 
        reason: '現在はあなたのターンではありません' 
      };
    }

    return { allowed: true };
  }

  /**
   * ドロー権限をチェック
   */
  private static checkDrawPermission(gameState: GameState, playerId: string): PermissionResult {
    const player = gameState.players.find(p => p.id === playerId)!;

    // フェーズチェック
    if (gameState.phase !== GamePhase.DRAW) {
      return { 
        allowed: false, 
        reason: 'ドローフェーズではありません' 
      };
    }

    // 山札存在チェック
    if (player.deck.length === 0) {
      return { 
        allowed: false, 
        reason: '山札にカードがありません' 
      };
    }

    // 手札上限チェック（基本は7枚だが、一時的に超過することは可能）
    if (player.hand.length >= 10) {
      return { 
        allowed: false, 
        reason: '手札の上限に達しています' 
      };
    }

    return { allowed: true };
  }

  /**
   * ポケモンカード配置権限をチェック
   */
  private static checkPlayPokemonPermission(
    gameState: GameState, 
    playerId: string, 
    data?: any
  ): PermissionResult {
    const player = gameState.players.find(p => p.id === playerId)!;

    // フェーズチェック
    if (gameState.phase !== GamePhase.MAIN) {
      return { 
        allowed: false, 
        reason: 'メインフェーズでのみポケモンを出すことができます' 
      };
    }

    // 手札にポケモンカードがあるかチェック
    const pokemonInHand = player.hand.filter(card => card.type === CardType.POKEMON);
    if (pokemonInHand.length === 0) {
      return { 
        allowed: false, 
        reason: '手札にポケモンカードがありません' 
      };
    }

    // 配置先の妥当性チェック
    if (data?.targetPosition) {
      if (data.targetPosition.zone === 'active' && player.activeCard !== null) {
        return { 
          allowed: false, 
          reason: 'アクティブポケモンは既に配置されています' 
        };
      }
      
      if (data.targetPosition.zone === 'bench') {
        const benchCount = player.benchCards.filter(card => card !== null).length;
        if (benchCount >= 5) {
          return { 
            allowed: false, 
            reason: 'ベンチは満員です（最大5匹）' 
          };
        }
      }
    }

    return { allowed: true };
  }

  /**
   * トレーナーカード使用権限をチェック
   */
  private static checkPlayTrainerPermission(gameState: GameState, playerId: string): PermissionResult {
    const player = gameState.players.find(p => p.id === playerId)!;

    // フェーズチェック
    if (gameState.phase !== GamePhase.MAIN) {
      return { 
        allowed: false, 
        reason: 'メインフェーズでのみトレーナーカードを使用できます' 
      };
    }

    // 手札にトレーナーカードがあるかチェック
    const trainerInHand = player.hand.filter(card => card.type === CardType.TRAINER);
    if (trainerInHand.length === 0) {
      return { 
        allowed: false, 
        reason: '手札にトレーナーカードがありません' 
      };
    }

    return { allowed: true };
  }

  /**
   * エネルギー付与権限をチェック
   */
  private static checkAttachEnergyPermission(
    gameState: GameState, 
    playerId: string, 
    data?: any
  ): PermissionResult {
    const player = gameState.players.find(p => p.id === playerId)!;

    // フェーズチェック
    if (gameState.phase !== GamePhase.MAIN) {
      return { 
        allowed: false, 
        reason: 'メインフェーズでのみエネルギーを付けることができます' 
      };
    }

    // 手札にエネルギーカードがあるかチェック
    const energyInHand = player.hand.filter(card => card.type === CardType.ENERGY);
    if (energyInHand.length === 0) {
      return { 
        allowed: false, 
        reason: '手札にエネルギーカードがありません' 
      };
    }

    // エネルギー付与対象のポケモンがいるかチェック
    const hasTargetPokemon = player.activeCard || player.benchCards.some(card => card !== null);
    if (!hasTargetPokemon) {
      return { 
        allowed: false, 
        reason: 'エネルギーを付ける対象のポケモンがいません' 
      };
    }

    // 1ターンに1枚の制限（簡易実装）
    // 実際のゲームでは、この制限をより厳密に管理する必要があります
    
    return { allowed: true };
  }

  /**
   * 攻撃権限をチェック
   */
  private static checkAttackPermission(
    gameState: GameState, 
    playerId: string, 
    data?: any
  ): PermissionResult {
    const player = gameState.players.find(p => p.id === playerId)!;

    // フェーズチェック
    if (gameState.phase !== GamePhase.ATTACK && gameState.phase !== GamePhase.MAIN) {
      return { 
        allowed: false, 
        reason: '攻撃フェーズまたはメインフェーズでのみ攻撃できます' 
      };
    }

    // アクティブポケモンの存在チェック
    if (!player.activeCard) {
      return { 
        allowed: false, 
        reason: 'アクティブポケモンがいません' 
      };
    }

    // 攻撃ワザの存在チェック
    if (!player.activeCard.attacks || player.activeCard.attacks.length === 0) {
      return { 
        allowed: false, 
        reason: 'アクティブポケモンに使用できるワザがありません' 
      };
    }

    // 相手のアクティブポケモンが存在するかチェック
    const opponent = gameState.players.find(p => p.id !== playerId)!;
    if (!opponent.activeCard) {
      return { 
        allowed: false, 
        reason: '攻撃する対象がいません' 
      };
    }

    // エネルギー要求の確認（簡易実装）
    if (data?.attackIndex !== undefined) {
      const attack = player.activeCard.attacks[data.attackIndex];
      if (attack && attack.cost && attack.cost.length > 0) {
        // ここで実際のエネルギー確認を行う
        // 現在は簡易的に攻撃可能とする
      }
    }

    return { allowed: true };
  }

  /**
   * ターン終了権限をチェック
   */
  private static checkEndTurnPermission(gameState: GameState, playerId: string): PermissionResult {
    const player = gameState.players.find(p => p.id === playerId)!;

    // セットアップフェーズからは終了できない
    if (gameState.phase === GamePhase.SETUP) {
      return { 
        allowed: false, 
        reason: 'セットアップ中はターンを終了できません' 
      };
    }

    // 必須アクションが完了していない場合
    if (gameState.phase === GamePhase.DRAW) {
      return { 
        allowed: false, 
        reason: 'ドローフェーズを完了してください',
        requirements: ['カードを1枚ドローしてください']
      };
    }

    return { allowed: true };
  }

  /**
   * にげる権限をチェック
   */
  private static checkRetreatPermission(
    gameState: GameState, 
    playerId: string, 
    data?: any
  ): PermissionResult {
    const player = gameState.players.find(p => p.id === playerId)!;

    // フェーズチェック
    if (gameState.phase !== GamePhase.MAIN) {
      return { 
        allowed: false, 
        reason: 'メインフェーズでのみにげることができます' 
      };
    }

    // アクティブポケモンの存在チェック
    if (!player.activeCard) {
      return { 
        allowed: false, 
        reason: 'アクティブポケモンがいません' 
      };
    }

    // ベンチポケモンの存在チェック
    const benchCount = player.benchCards.filter(card => card !== null).length;
    if (benchCount === 0) {
      return { 
        allowed: false, 
        reason: 'ベンチにポケモンがいないため、にげることができません' 
      };
    }

    // にげるコストの確認（簡易実装）
    const retreatCost = player.activeCard.retreatCost || 0;
    if (retreatCost > 0) {
      // エネルギー確認（実際の実装では付いているエネルギーを確認）
      // 現在は簡易的に可能とする
    }

    return { allowed: true };
  }

  /**
   * 特性使用権限をチェック
   */
  private static checkAbilityPermission(
    gameState: GameState, 
    playerId: string, 
    data?: any
  ): PermissionResult {
    const player = gameState.players.find(p => p.id === playerId)!;

    // フェーズチェック（特性によって使用可能フェーズが異なる）
    if (gameState.phase !== GamePhase.MAIN && gameState.phase !== GamePhase.SETUP) {
      return { 
        allowed: false, 
        reason: 'この特性は現在のフェーズでは使用できません' 
      };
    }

    // 特性を持つポケモンが場にいるかチェック
    const pokemonWithAbilities = [player.activeCard, ...player.benchCards.filter(card => card !== null)];
    
    if (pokemonWithAbilities.length === 0) {
      return { 
        allowed: false, 
        reason: '特性を使用できるポケモンがいません' 
      };
    }

    // 特定の特性の使用制限チェック（簡易実装）
    // 実際のゲームでは、各特性ごとの詳細な制限を確認する

    return { allowed: true };
  }

  /**
   * 相手ターン中の行動制限をチェック
   */
  static checkOpponentTurnActions(
    gameState: GameState, 
    playerId: string, 
    actionType: string
  ): PermissionResult {
    const player = gameState.players.find(p => p.id === playerId);
    
    if (!player || player.isActivePlayer) {
      return { allowed: false, reason: '相手ターンの制限チェックが不要です' };
    }

    // 相手ターン中に可能なアクション
    const allowedActions = ['OBSERVE', 'CHAT', 'SURRENDER'];
    
    if (allowedActions.includes(actionType)) {
      return { allowed: true };
    }

    return { 
      allowed: false, 
      reason: '相手のターン中はこのアクションを実行できません' 
    };
  }

  /**
   * 緊急時の権限オーバーライド
   */
  static overridePermissions(
    gameState: GameState, 
    playerId: string, 
    reason: string
  ): PermissionResult {
    // 管理者権限やシステムエラー回復などでの使用
    console.warn(`権限オーバーライド: プレイヤー ${playerId}, 理由: ${reason}`);
    
    return { 
      allowed: true, 
      reason: `権限オーバーライド: ${reason}` 
    };
  }
}