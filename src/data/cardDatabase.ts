import { Card, PokemonCard, TrainerCard, EnergyCard, CardType, PokemonType } from '../types/game';

// サーナイトデッキのカードデータベース
export const cardDatabase: Card[] = [
  // ポケモンカード
  {
    id: 'gardevoir-ex',
    name: 'サーナイトex',
    type: CardType.POKEMON,
    pokemonType: [PokemonType.PSYCHIC],
    stage: 'ex',
    hp: 230,
    attacks: [
      {
        name: 'ミラクルフォース',
        cost: [PokemonType.PSYCHIC, PokemonType.PSYCHIC],
        damage: 120,
        description: 'このポケモンのHPを30回復する。'
      }
    ],
    weakness: PokemonType.DARK,
    retreatCost: 2,
    imageUrl: '/サーナイトデッキ/サーナイトex.jpg'
  } as PokemonCard,
  {
    id: 'kirlia',
    name: 'キルリア',
    type: CardType.POKEMON,
    pokemonType: [PokemonType.PSYCHIC],
    stage: 'stage1',
    hp: 80,
    attacks: [
      {
        name: 'サイコ',
        cost: [PokemonType.PSYCHIC],
        damage: 30
      }
    ],
    weakness: PokemonType.DARK,
    retreatCost: 1,
    imageUrl: '/サーナイトデッキ/キルリア.jpg'
  } as PokemonCard,
  {
    id: 'ralts',
    name: 'ラルトス',
    type: CardType.POKEMON,
    pokemonType: [PokemonType.PSYCHIC],
    stage: 'basic',
    hp: 60,
    attacks: [
      {
        name: 'なかまをよぶ',
        cost: [],
        damage: 0,
        description: '自分の山札からたねポケモンを1枚選び、ベンチに出す。'
      }
    ],
    weakness: PokemonType.DARK,
    retreatCost: 1,
    imageUrl: '/サーナイトデッキ/ラルトス.jpg'
  } as PokemonCard,
  {
    id: 'kichigisu-ex',
    name: 'キチキギスex',
    type: CardType.POKEMON,
    pokemonType: [PokemonType.DARK],
    stage: 'ex',
    hp: 210,
    attacks: [
      {
        name: 'ダークカッター',
        cost: [PokemonType.DARK, PokemonType.DARK],
        damage: 100
      }
    ],
    weakness: PokemonType.PSYCHIC,
    retreatCost: 1,
    imageUrl: '/サーナイトデッキ/キチキギスex.jpg'
  } as PokemonCard,
  {
    id: 'rierie-piippi-ex',
    name: 'リーリエのピッピex',
    type: CardType.POKEMON,
    pokemonType: [PokemonType.COLORLESS],
    stage: 'ex',
    hp: 190,
    attacks: [
      {
        name: 'ムーンフォース',
        cost: [PokemonType.PSYCHIC],
        damage: 90
      }
    ],
    retreatCost: 1,
    imageUrl: '/サーナイトデッキ/リーリエのピッピex.jpg'
  } as PokemonCard,

  // トレーナーカード
  {
    id: 'hakase-no-kenkyu',
    name: '博士の研究',
    type: CardType.TRAINER,
    trainerType: 'supporter',
    effect: '自分の手札をすべてトラッシュし、山札を7枚引く。',
    imageUrl: '/サーナイトデッキ/博士の研究.jpg'
  } as TrainerCard,
  {
    id: 'boss-no-shirei',
    name: 'ボスの指令',
    type: CardType.TRAINER,
    trainerType: 'supporter',
    effect: '相手のベンチポケモンを1匹選び、バトルポケモンと入れ替える。',
    imageUrl: '/サーナイトデッキ/ボスの指令.jpg'
  } as TrainerCard,
  {
    id: 'nanjamo',
    name: 'ナンジャモ',
    type: CardType.TRAINER,
    trainerType: 'supporter',
    effect: 'おたがいのプレイヤーは、それぞれ手札をすべて山札にもどして切り、サイドの残り枚数ぶん山札を引く。',
    imageUrl: '/サーナイトデッキ/ナンジャモ.jpg'
  } as TrainerCard,
  {
    id: 'pepper',
    name: 'ペパー',
    type: CardType.TRAINER,
    trainerType: 'supporter',
    effect: '自分の山札からグッズを1枚と基本エネルギーを1枚選び、相手に見せて、手札に加える。',
    imageUrl: '/サーナイトデッキ/ペパー.jpg'
  } as TrainerCard,
  {
    id: 'hyperball',
    name: 'ハイパーボール',
    type: CardType.TRAINER,
    trainerType: 'item',
    effect: '自分の手札を2枚トラッシュする。そうしたなら、自分の山札からポケモンを1匹選び、相手に見せて、手札に加える。',
    imageUrl: '/サーナイトデッキ/ハイパーボール.jpg'
  } as TrainerCard,
  {
    id: 'nestball',
    name: 'ネストボール',
    type: CardType.TRAINER,
    trainerType: 'item',
    effect: '自分の山札からたねポケモンを1匹選び、ベンチに出す。',
    imageUrl: '/サーナイトデッキ/ネストボール.jpg'
  } as TrainerCard,

  // エネルギーカード
  {
    id: 'basic-psychic-energy',
    name: '基本超エネルギー',
    type: CardType.ENERGY,
    energyType: PokemonType.PSYCHIC,
    amount: 1,
    imageUrl: '/サーナイトデッキ/基本超エネルギー.jpg'
  } as EnergyCard,
  {
    id: 'basic-dark-energy',
    name: '基本悪エネルギー',
    type: CardType.ENERGY,
    energyType: PokemonType.DARK,
    amount: 1,
    imageUrl: '/サーナイトデッキ/基本悪エネルギー.jpg'
  } as EnergyCard
];

// カード検索関数
export const findCardById = (id: string): Card | undefined => {
  return cardDatabase.find(card => card.id === id);
};

export const findCardsByType = (type: CardType): Card[] => {
  return cardDatabase.filter(card => card.type === type);
};

export const findCardsByName = (name: string): Card[] => {
  return cardDatabase.filter(card => 
    card.name.toLowerCase().includes(name.toLowerCase())
  );
};

export const findPokemonByType = (pokemonType: PokemonType): PokemonCard[] => {
  return cardDatabase.filter(card => 
    card.type === CardType.POKEMON && 
    (card as PokemonCard).pokemonType.includes(pokemonType)
  ) as PokemonCard[];
};

// カードデータのバリデーション
export const validateCardData = (card: Card): boolean => {
  if (!card.id || !card.name || !card.type || !card.imageUrl) {
    return false;
  }
  
  switch (card.type) {
    case CardType.POKEMON:
      const pokemonCard = card as PokemonCard;
      return pokemonCard.hp > 0 && 
             pokemonCard.pokemonType.length > 0 && 
             pokemonCard.retreatCost >= 0;
    case CardType.TRAINER:
      const trainerCard = card as TrainerCard;
      return trainerCard.effect.length > 0;
    case CardType.ENERGY:
      const energyCard = card as EnergyCard;
      return energyCard.amount > 0 && 
             Object.values(PokemonType).includes(energyCard.energyType);
    default:
      return false;
  }
};

export const getTotalCards = (): number => cardDatabase.length;

// カードのクローン関数（デッキ作成時に同じカードの複数インスタンスを作るため）
export const cloneCard = (card: Card): Card => {
  return {
    ...card,
    id: `${card.id}_clone_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  };
};