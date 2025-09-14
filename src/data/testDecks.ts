import type { Card } from '../types/game';
import { cardDatabase, cloneCard } from './cardDatabase';
import { validateDeck } from '../utils/cardUtils';

// プレイヤー1用サーナイトデッキ（簡略版テスト用）
export const PLAYER1_TEST_DECK: Card[] = [
  // ポケモンカード (8枚)
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'サーナイトex')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'キルリア')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'ラルトス')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'キチキギスex')!)),
  
  // トレーナーカード (8枚)
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === '博士の研究')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'ボスの指令')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'ハイパーボール')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'ネストボール')!)),
  
  // エネルギーカード (4枚)
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === '基本超エネルギー')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === '基本悪エネルギー')!))
];

// プレイヤー2用対戦デッキ（同じ構成だが別インスタンス）
export const PLAYER2_TEST_DECK: Card[] = [
  // ポケモンカード (8枚)
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'サーナイトex')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'キルリア')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'ラルトス')!)),
  ...Array(1).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'キチキギスex')!)),
  ...Array(1).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'リーリエのピッピex')!)),
  
  // トレーナーカード (8枚)
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === '博士の研究')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'ナンジャモ')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'ペパー')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'ネストボール')!)),
  
  // エネルギーカード (4枚)
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === '基本超エネルギー')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === '基本悪エネルギー')!))
];

// シンプルなテストデッキ（開発・デバッグ用）
export const SIMPLE_TEST_DECK: Card[] = [
  // 最小構成でテスト (10枚)
  ...Array(3).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'サーナイトex')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'ラルトス')!)),
  ...Array(3).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === '博士の研究')!)),
  ...Array(2).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === '基本超エネルギー')!))
];

// 推奨スターターデッキ（初心者用）
export const STARTER_DECK: Card[] = [
  // よりシンプルな構成
  ...Array(3).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'キルリア')!)),
  ...Array(3).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === 'ラルトス')!)),
  ...Array(4).fill(null).map(() => cloneCard(cardDatabase.find(card => card.name === '基本超エネルギー')!))
];

// デッキバリデーション関数
export function validateTestDeck(deck: Card[]): boolean {
  const validation = validateDeck(deck);
  if (!validation.isValid) {
    console.error('デッキバリデーションエラー:', validation.errors);
    return false;
  }
  return true;
}

// デッキ統計情報取得
export function getDeckStats(deck: Card[]) {
  const cardCounts = new Map<string, number>();
  const typeCounts = new Map<string, number>();
  
  deck.forEach(card => {
    // カード名別集計
    const nameCount = cardCounts.get(card.name) || 0;
    cardCounts.set(card.name, nameCount + 1);
    
    // カードタイプ別集計
    const typeCount = typeCounts.get(card.type) || 0;
    typeCounts.set(card.type, typeCount + 1);
  });
  
  return {
    totalCards: deck.length,
    uniqueCards: cardCounts.size,
    cardCounts: Object.fromEntries(cardCounts),
    typeCounts: Object.fromEntries(typeCounts)
  };
}

// 全てのテストデッキをエクスポート
export const ALL_TEST_DECKS = {
  player1: PLAYER1_TEST_DECK,
  player2: PLAYER2_TEST_DECK,
  simple: SIMPLE_TEST_DECK,
  starter: STARTER_DECK
};

// デッキ選択用のメタデータ
export const DECK_METADATA = {
  player1: {
    name: 'サーナイトデッキ (プレイヤー1)',
    description: '基本的なサーナイトexを中心とした構築',
    difficulty: 'intermediate' as const
  },
  player2: {
    name: 'サーナイトデッキ (プレイヤー2)', 
    description: '基本的なサーナイトexを中心とした構築',
    difficulty: 'intermediate' as const
  },
  simple: {
    name: 'シンプルテストデッキ',
    description: 'デバッグ・テスト用の最小構成',
    difficulty: 'beginner' as const
  },
  starter: {
    name: 'スターターデッキ',
    description: '初心者向けシンプル構成',
    difficulty: 'beginner' as const
  }
};

// 初期化関数（アプリ起動時に実行）
export function initializeTestData(): void {
  console.log('テストデッキデータを初期化中...');
  
  // 各デッキの検証
  Object.entries(ALL_TEST_DECKS).forEach(([key, deck]) => {
    const stats = getDeckStats(deck);
    console.log(`${key}デッキ:`, stats);
  });
  
  console.log('テストデッキデータ初期化完了');
}