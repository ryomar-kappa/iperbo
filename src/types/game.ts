// ポケモンカードゲーム用TypeScript型定義

/**
 * カードの種類を定義
 */
export enum CardType {
  POKEMON = 'pokemon',
  ENERGY = 'energy',
  TRAINER = 'trainer'
}

/**
 * ポケモンの属性（タイプ）を定義
 */
export enum PokemonType {
  NORMAL = 'normal',
  FIRE = 'fire',
  WATER = 'water',
  ELECTRIC = 'electric',
  GRASS = 'grass',
  ICE = 'ice',
  FIGHTING = 'fighting',
  POISON = 'poison',
  GROUND = 'ground',
  FLYING = 'flying',
  PSYCHIC = 'psychic',
  BUG = 'bug',
  ROCK = 'rock',
  GHOST = 'ghost',
  DRAGON = 'dragon',
  DARK = 'dark',
  STEEL = 'steel',
  FAIRY = 'fairy',
  COLORLESS = 'colorless'
}

/**
 * カードの基本情報インターフェース
 */
export interface BaseCard {
  id: string;
  name: string;
  type: CardType;
  imageUrl: string;
  description?: string;
}

/**
 * ポケモンカード特有の情報
 */
export interface PokemonCard extends BaseCard {
  type: CardType.POKEMON;
  pokemonType: PokemonType[];
  hp: number;
  stage: 'basic' | 'stage1' | 'stage2' | 'ex' | 'gx';
  attacks?: Attack[];
  weakness?: PokemonType;
  resistance?: PokemonType;
  retreatCost: number;
}

/**
 * エネルギーカード情報
 */
export interface EnergyCard extends BaseCard {
  type: CardType.ENERGY;
  energyType: PokemonType;
  amount: number; // 通常は1、特殊エネルギーは複数の場合も
}

/**
 * トレーナーカード情報
 */
export interface TrainerCard extends BaseCard {
  type: CardType.TRAINER;
  trainerType: 'item' | 'supporter' | 'stadium';
  effect: string;
}

/**
 * 統合カード型
 */
export type Card = PokemonCard | EnergyCard | TrainerCard;

/**
 * 攻撃情報
 */
export interface Attack {
  name: string;
  damage: number;
  cost: PokemonType[];
  description?: string;
}

/**
 * カードの位置を表す
 */
export interface Position {
  zone: 'deck' | 'hand' | 'active' | 'bench' | 'discard' | 'prize';
  index?: number; // ベンチやプライズでの位置
}

/**
 * プレイヤー情報
 */
export interface Player {
  id: string;
  name: string;
  deck: Card[];
  hand: Card[];
  activeCard: Card | null;
  benchCards: (Card | null)[]; // 最大5枚
  discardPile: Card[];
  prizCards: Card[];
  isActivePlayer: boolean;
}

/**
 * ゲーム状態
 */
export interface GameState {
  id: string;
  players: [Player, Player]; // 2プレイヤー固定
  currentPlayerIndex: 0 | 1;
  turn: number;
  phase: GamePhase;
  winner: string | null;
  isGameOver: boolean;
}

/**
 * ゲームフェーズ
 */
export enum GamePhase {
  SETUP = 'setup',           // ゲーム開始準備
  DRAW = 'draw',             // ドローフェーズ
  MAIN = 'main',             // メインフェーズ
  ATTACK = 'attack',         // 攻撃フェーズ
  END = 'end'                // ターン終了フェーズ
}

/**
 * カード選択状態
 */
export interface CardSelection {
  selectedCards: Card[];
  maxSelection: number;
  minSelection: number;
  validZones: Position['zone'][];
}

/**
 * カード移動アクション
 */
export interface CardMoveAction {
  card: Card;
  from: Position;
  to: Position;
  playerId: string;
}

/**
 * ゲームアクション（将来の拡張用）
 */
export type GameAction = CardMoveAction | {
  type: 'END_TURN';
  playerId: string;
} | {
  type: 'ATTACK';
  attackerId: string;
  targetId: string;
  attackIndex: number;
}