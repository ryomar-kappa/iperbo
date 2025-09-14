import { Card, Player, GameState, Position, CardMoveAction } from '../types/game';

/**
 * カード操作の結果を表す型
 */
interface CardActionResult {
  success: boolean;
  error?: string;
  updatedGameState?: GameState;
}

/**
 * 手札から場にカードを配置する
 */
export function playCardFromHand(
  gameState: GameState,
  playerId: string,
  cardId: string,
  targetPosition: Position
): CardActionResult {
  try {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      return { success: false, error: 'プレイヤーが見つかりません' };
    }

    // 手札からカードを検索
    const cardIndex = player.hand.findIndex(card => card.id === cardId);
    if (cardIndex === -1) {
      return { success: false, error: 'カードが手札にありません' };
    }

    const card = player.hand[cardIndex];
    
    // 配置先の検証は placementValidator で行う
    const updatedGameState = { ...gameState };
    const updatedPlayer = { ...player };
    
    // 手札からカードを削除
    updatedPlayer.hand = player.hand.filter((_, index) => index !== cardIndex);

    // カードを適切な場所に配置
    if (targetPosition.zone === 'active') {
      updatedPlayer.activeCard = card;
    } else if (targetPosition.zone === 'bench' && targetPosition.index !== undefined) {
      updatedPlayer.benchCards[targetPosition.index] = card;
    }

    // プレイヤー情報を更新
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    updatedGameState.players[playerIndex] = updatedPlayer;

    return { success: true, updatedGameState };
  } catch (error) {
    return { success: false, error: `カード配置エラー: ${error}` };
  }
}

/**
 * カードをトラッシュ（捨て札）に送る
 */
export function moveToTrash(
  gameState: GameState,
  playerId: string,
  cardId: string,
  fromPosition: Position
): CardActionResult {
  try {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      return { success: false, error: 'プレイヤーが見つかりません' };
    }

    const updatedGameState = { ...gameState };
    const updatedPlayer = { ...player };
    let cardToTrash: Card | null = null;

    // カードの位置から削除
    switch (fromPosition.zone) {
      case 'hand':
        const handIndex = updatedPlayer.hand.findIndex(card => card.id === cardId);
        if (handIndex === -1) {
          return { success: false, error: 'カードが手札にありません' };
        }
        cardToTrash = updatedPlayer.hand[handIndex];
        updatedPlayer.hand = updatedPlayer.hand.filter((_, index) => index !== handIndex);
        break;

      case 'active':
        if (!updatedPlayer.activeCard || updatedPlayer.activeCard.id !== cardId) {
          return { success: false, error: 'アクティブポケモンが一致しません' };
        }
        cardToTrash = updatedPlayer.activeCard;
        updatedPlayer.activeCard = null;
        break;

      case 'bench':
        if (fromPosition.index === undefined) {
          return { success: false, error: 'ベンチの位置が指定されていません' };
        }
        const benchCard = updatedPlayer.benchCards[fromPosition.index];
        if (!benchCard || benchCard.id !== cardId) {
          return { success: false, error: 'ベンチポケモンが一致しません' };
        }
        cardToTrash = benchCard;
        updatedPlayer.benchCards[fromPosition.index] = null;
        break;

      default:
        return { success: false, error: '無効な位置からの移動です' };
    }

    if (cardToTrash) {
      updatedPlayer.discardPile.push(cardToTrash);
    }

    // プレイヤー情報を更新
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    updatedGameState.players[playerIndex] = updatedPlayer;

    return { success: true, updatedGameState };
  } catch (error) {
    return { success: false, error: `トラッシュ移動エラー: ${error}` };
  }
}

/**
 * 山札からカードをドローする
 */
export function drawCard(
  gameState: GameState,
  playerId: string,
  count: number = 1
): CardActionResult {
  try {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      return { success: false, error: 'プレイヤーが見つかりません' };
    }

    if (player.deck.length < count) {
      return { success: false, error: '山札に十分なカードがありません' };
    }

    const updatedGameState = { ...gameState };
    const updatedPlayer = { ...player };

    // 山札の上からカードを手札に追加
    const drawnCards = updatedPlayer.deck.splice(0, count);
    updatedPlayer.hand.push(...drawnCards);

    // プレイヤー情報を更新
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    updatedGameState.players[playerIndex] = updatedPlayer;

    return { success: true, updatedGameState };
  } catch (error) {
    return { success: false, error: `ドローエラー: ${error}` };
  }
}

/**
 * 山札をシャッフルする
 */
export function shuffleDeck(
  gameState: GameState,
  playerId: string
): CardActionResult {
  try {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      return { success: false, error: 'プレイヤーが見つかりません' };
    }

    const updatedGameState = { ...gameState };
    const updatedPlayer = { ...player };

    // Fisher-Yatesアルゴリズムでシャッフル
    const deck = [...updatedPlayer.deck];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    
    updatedPlayer.deck = deck;

    // プレイヤー情報を更新
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    updatedGameState.players[playerIndex] = updatedPlayer;

    return { success: true, updatedGameState };
  } catch (error) {
    return { success: false, error: `シャッフルエラー: ${error}` };
  }
}

/**
 * カード移動アクションを作成する
 */
export function createCardMoveAction(
  card: Card,
  from: Position,
  to: Position,
  playerId: string
): CardMoveAction {
  return {
    card,
    from,
    to,
    playerId
  };
}

/**
 * 手札の上限チェック
 */
export function isHandFull(player: Player, maxHandSize: number = 7): boolean {
  return player.hand.length >= maxHandSize;
}

/**
 * 山札が空かどうかチェック
 */
export function isDeckEmpty(player: Player): boolean {
  return player.deck.length === 0;
}

/**
 * 指定された位置にカードが存在するかチェック
 */
export function hasCardAtPosition(player: Player, position: Position): boolean {
  switch (position.zone) {
    case 'active':
      return player.activeCard !== null;
    case 'bench':
      if (position.index === undefined) return false;
      return player.benchCards[position.index] !== null;
    case 'hand':
      return player.hand.length > 0;
    case 'deck':
      return player.deck.length > 0;
    case 'discard':
      return player.discardPile.length > 0;
    case 'prize':
      return player.prizCards.length > 0;
    default:
      return false;
  }
}