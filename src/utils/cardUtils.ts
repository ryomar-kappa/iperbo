import type { Card } from '../types/game';
import { CardType, PokemonType } from '../types/game';

// カード用ユニークID生成
export function generateCardId(): string {
  return `card_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// デッキシャッフル関数
export function shuffleDeck<T extends Card>(deck: T[]): T[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// カード画像パス取得
export function getCardImagePath(card: Card): string {
  if (card.imageUrl) {
    return card.imageUrl;
  }
  // フォールバック: カード名から画像パスを生成
  const fileName = `${card.name}.jpg`;
  return `/サーナイトデッキ/${fileName}`;
}

// カードバリデーション
export function validateCard(card: Card): boolean {
  if (!card.id || !card.name || !card.type) {
    return false;
  }

  // ポケモンカードの場合はHP必須
  if (card.type === CardType.POKEMON && 'hp' in card && !card.hp) {
    return false;
  }

  return true;
}

// カードタイプによる色分け取得
export function getCardTypeColor(cardType: CardType): string {
  switch (cardType) {
    case CardType.POKEMON:
      return '#FFE066';
    case CardType.TRAINER:
      return '#66B2FF';
    case CardType.ENERGY:
      return '#66FF66';
    default:
      return '#CCCCCC';
  }
}

// ポケモンタイプの色取得
export function getPokemonTypeColor(pokemonType: PokemonType): string {
  switch (pokemonType) {
    case PokemonType.GRASS:
      return '#78C850';
    case PokemonType.FIRE:
      return '#F08030';
    case PokemonType.WATER:
      return '#6890F0';
    case PokemonType.ELECTRIC:
      return '#F8D030';
    case PokemonType.PSYCHIC:
      return '#F85888';
    case PokemonType.FIGHTING:
      return '#C03028';
    case PokemonType.DARK:
      return '#705848';
    case PokemonType.STEEL:
      return '#B8B8D0';
    case PokemonType.COLORLESS:
      return '#A8A878';
    default:
      return '#CCCCCC';
  }
}

// カードの検索・フィルタリング
export function filterCards<T extends Card>(
  cards: T[], 
  criteria: Partial<T>
): T[] {
  return cards.filter(card => {
    return Object.entries(criteria).every(([key, value]) => {
      const cardValue = card[key as keyof T];
      return cardValue === value;
    });
  });
}

// 手札のソート（タイプ別、名前順）
export function sortHandCards(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => {
    // カードタイプで分類
    if (a.type !== b.type) {
      const typeOrder = [CardType.POKEMON, CardType.TRAINER, CardType.ENERGY];
      return typeOrder.indexOf(a.type) - typeOrder.indexOf(b.type);
    }
    // 同じタイプなら名前順
    return a.name.localeCompare(b.name);
  });
}

// デッキの有効性チェック
export function validateDeck(deck: Card[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // デッキサイズチェック
  if (deck.length !== 60) {
    errors.push(`デッキは60枚である必要があります（現在${deck.length}枚）`);
  }

  // 同名カード枚数チェック
  const cardCounts = new Map<string, number>();
  deck.forEach(card => {
    const count = cardCounts.get(card.name) || 0;
    cardCounts.set(card.name, count + 1);
  });

  cardCounts.forEach((count, cardName) => {
    if (count > 4) {
      errors.push(`${cardName}は4枚までです（現在${count}枚）`);
    }
  });

  // ポケモンカード最低枚数チェック
  const pokemonCount = deck.filter(card => card.type === CardType.POKEMON).length;
  if (pokemonCount === 0) {
    errors.push('ポケモンカードが1枚もありません');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// 初期手札を引く（7枚）
export function drawInitialHand(deck: Card[]): { hand: Card[]; remainingDeck: Card[] } {
  const shuffled = shuffleDeck(deck);
  return {
    hand: shuffled.slice(0, 7),
    remainingDeck: shuffled.slice(7)
  };
}

// カード1枚を引く
export function drawCard(deck: Card[]): { card: Card | null; remainingDeck: Card[] } {
  if (deck.length === 0) {
    return { card: null, remainingDeck: [] };
  }
  return {
    card: deck[0],
    remainingDeck: deck.slice(1)
  };
}