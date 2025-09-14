class DeckManager {
  constructor() {
    this.defaultDecks = this.createDefaultDecks();
    this.shuffledDecks = new Map(); // playerId -> shuffled deck
  }

  // 2つのデフォルトデッキ定義
  createDefaultDecks() {
    return {
      // サーナイトデッキ
      sernight: {
        name: "サーナイトデッキ",
        id: "deck_sernight",
        cards: [
          // ポケモンカード
          { id: "sernight_ex_1", name: "サーナイトex", type: "pokemon", category: "basic", hp: 230, rarity: "RR" },
          { id: "sernight_ex_2", name: "サーナイトex", type: "pokemon", category: "basic", hp: 230, rarity: "RR" },
          { id: "kirlia_1", name: "キルリア", type: "pokemon", category: "evolution", hp: 80, rarity: "C" },
          { id: "kirlia_2", name: "キルリア", type: "pokemon", category: "evolution", hp: 80, rarity: "C" },
          { id: "ralts_1", name: "ラルトス", type: "pokemon", category: "basic", hp: 60, rarity: "C" },
          { id: "ralts_2", name: "ラルトス", type: "pokemon", category: "basic", hp: 60, rarity: "C" },
          { id: "fuwante_1", name: "フワンテ", type: "pokemon", category: "basic", hp: 60, rarity: "C" },
          { id: "fuwante_2", name: "フワンテ", type: "pokemon", category: "basic", hp: 60, rarity: "C" },
          { id: "wazamachine_evo_1", name: "ワザマシン エヴォリューション", type: "pokemon", category: "item", rarity: "U" },
          { id: "wazamachine_evo_2", name: "ワザマシン エヴォリューション", type: "pokemon", category: "item", rarity: "U" },
          
          // トレーナーカード
          { id: "dr_research_1", name: "博士の研究", type: "trainer", category: "supporter", rarity: "C" },
          { id: "dr_research_2", name: "博士の研究", type: "trainer", category: "supporter", rarity: "C" },
          { id: "dr_research_3", name: "博士の研究", type: "trainer", category: "supporter", rarity: "C" },
          { id: "dr_research_4", name: "博士の研究", type: "trainer", category: "supporter", rarity: "C" },
          { id: "boss_order_1", name: "ボスの指令", type: "trainer", category: "supporter", rarity: "U" },
          { id: "boss_order_2", name: "ボスの指令", type: "trainer", category: "supporter", rarity: "U" },
          { id: "nest_ball_1", name: "ネストボール", type: "trainer", category: "item", rarity: "C" },
          { id: "nest_ball_2", name: "ネストボール", type: "trainer", category: "item", rarity: "C" },
          { id: "nest_ball_3", name: "ネストボール", type: "trainer", category: "item", rarity: "C" },
          { id: "hyper_ball_1", name: "ハイパーボール", type: "trainer", category: "item", rarity: "U" },
          { id: "hyper_ball_2", name: "ハイパーボール", type: "trainer", category: "item", rarity: "U" },
          { id: "hyper_ball_3", name: "ハイパーボール", type: "trainer", category: "item", rarity: "U" },
          { id: "counter_catcher_1", name: "カウンターキャッチャー", type: "trainer", category: "item", rarity: "U" },
          { id: "counter_catcher_2", name: "カウンターキャッチャー", type: "trainer", category: "item", rarity: "U" },
          { id: "energy_changer_1", name: "エネルギーつけかえ", type: "trainer", category: "item", rarity: "U" },
          { id: "energy_changer_2", name: "エネルギーつけかえ", type: "trainer", category: "item", rarity: "U" },
          { id: "night_tank_1", name: "夜のタンカ", type: "trainer", category: "item", rarity: "U" },
          { id: "night_tank_2", name: "夜のタンカ", type: "trainer", category: "item", rarity: "U" },
          { id: "secret_box_ace_1", name: "シークレットボックス(ACE_SPEC)", type: "trainer", category: "ace_spec", rarity: "RR" },
          { id: "lilies_pippin_1", name: "リーリエのピッピ人形ex", type: "trainer", category: "pokemon_tool", rarity: "RR" },
          { id: "nakayoshi_poffin_1", name: "なかよしポフィン", type: "trainer", category: "item", rarity: "U" },
          { id: "nakayoshi_poffin_2", name: "なかよしポフィン", type: "trainer", category: "item", rarity: "U" },
          { id: "sugoi_fishing_rod_1", name: "すごいつりざお", type: "trainer", category: "item", rarity: "U" },
          { id: "sugoi_fishing_rod_2", name: "すごいつりざお", type: "trainer", category: "item", rarity: "U" },
          { id: "courage_charm_1", name: "勇気のおまもり", type: "trainer", category: "pokemon_tool", rarity: "U" },
          { id: "courage_charm_2", name: "勇気のおまもり", type: "trainer", category: "pokemon_tool", rarity: "U" },
          { id: "earth_vessel_1", name: "大地の器", type: "trainer", category: "item", rarity: "U" },
          { id: "earth_vessel_2", name: "大地の器", type: "trainer", category: "item", rarity: "U" },
          { id: "mysterious_rain_1", name: "ふしぎなアメ", type: "trainer", category: "item", rarity: "U" },
          { id: "mysterious_rain_2", name: "ふしぎなアメ", type: "trainer", category: "item", rarity: "U" },
          
          // エネルギーカード
          { id: "psychic_energy_1", name: "基本悪エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "psychic_energy_2", name: "基本悪エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "psychic_energy_3", name: "基本悪エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "psychic_energy_4", name: "基本悪エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "psychic_energy_5", name: "基本悪エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "psychic_energy_6", name: "基本悪エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "psychic_energy_7", name: "基本悪エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "super_energy_1", name: "基本超エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "super_energy_2", name: "基本超エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "super_energy_3", name: "基本超エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "super_energy_4", name: "基本超エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "super_energy_5", name: "基本超エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "super_energy_6", name: "基本超エネルギー", type: "energy", category: "basic", rarity: "C" }
        ]
      },

      // ドラパルトデッキ
      dragapult: {
        name: "ドラパルトデッキ", 
        id: "deck_dragapult",
        cards: [
          // ポケモンカード
          { id: "dragapult_ex_1", name: "ドラパルトex", type: "pokemon", category: "evolution", hp: 280, rarity: "RR" },
          { id: "dragapult_ex_2", name: "ドラパルトex", type: "pokemon", category: "evolution", hp: 280, rarity: "RR" },
          { id: "drakloak_1", name: "ドロンチ", type: "pokemon", category: "evolution", hp: 80, rarity: "C" },
          { id: "drakloak_2", name: "ドロンチ", type: "pokemon", category: "evolution", hp: 80, rarity: "C" },
          { id: "dreepy_1", name: "ドラメシヤ", type: "pokemon", category: "basic", hp: 60, rarity: "C" },
          { id: "dreepy_2", name: "ドラメシヤ", type: "pokemon", category: "basic", hp: 60, rarity: "C" },
          { id: "yonowarl_1", name: "ヨノワール", type: "pokemon", category: "evolution", hp: 150, rarity: "U" },
          { id: "samayoul_1", name: "サマヨール", type: "pokemon", category: "evolution", hp: 90, rarity: "C" },
          { id: "yomawaru_1", name: "ヨマワル", type: "pokemon", category: "basic", hp: 60, rarity: "C" },
          { id: "latias_ex_1", name: "ラティアスex", type: "pokemon", category: "basic", hp: 190, rarity: "RR" },
          { id: "gachiaguma_akatuki_1", name: "ガチグマ アカツキex", type: "pokemon", category: "evolution", hp: 260, rarity: "RR" },
          { id: "touko_1", name: "トウコ", type: "pokemon", category: "basic", hp: 70, rarity: "C" },
          { id: "marakachi_1", name: "マラカッチ", type: "pokemon", category: "basic", hp: 110, rarity: "C" },

          // トレーナーカード
          { id: "dr_research_drag_1", name: "博士の研究", type: "trainer", category: "supporter", rarity: "C" },
          { id: "dr_research_drag_2", name: "博士の研究", type: "trainer", category: "supporter", rarity: "C" },
          { id: "dr_research_drag_3", name: "博士の研究", type: "trainer", category: "supporter", rarity: "C" },
          { id: "dr_research_drag_4", name: "博士の研究", type: "trainer", category: "supporter", rarity: "C" },
          { id: "takeshi_scout_1", name: "タケシのスカウト", type: "trainer", category: "supporter", rarity: "U" },
          { id: "takeshi_scout_2", name: "タケシのスカウト", type: "trainer", category: "supporter", rarity: "U" },
          { id: "lilies_decision_1", name: "リーリエの決心", type: "trainer", category: "supporter", rarity: "U" },
          { id: "lilies_decision_2", name: "リーリエの決心", type: "trainer", category: "supporter", rarity: "U" },
          { id: "boss_order_drag_1", name: "ボスの指令", type: "trainer", category: "supporter", rarity: "U" },
          { id: "boss_order_drag_2", name: "ボスの指令", type: "trainer", category: "supporter", rarity: "U" },
          { id: "hyper_ball_drag_1", name: "ハイパーボール", type: "trainer", category: "item", rarity: "U" },
          { id: "hyper_ball_drag_2", name: "ハイパーボール", type: "trainer", category: "item", rarity: "U" },
          { id: "hyper_ball_drag_3", name: "ハイパーボール", type: "trainer", category: "item", rarity: "U" },
          { id: "counter_catcher_drag_1", name: "カウンターキャッチャー", type: "trainer", category: "item", rarity: "U" },
          { id: "counter_catcher_drag_2", name: "カウンターキャッチャー", type: "trainer", category: "item", rarity: "U" },
          { id: "jamming_tower_1", name: "ジャミングタワー", type: "trainer", category: "stadium", rarity: "U" },
          { id: "jamming_tower_2", name: "ジャミングタワー", type: "trainer", category: "stadium", rarity: "U" },
          { id: "night_tank_drag_1", name: "夜のタンカ", type: "trainer", category: "item", rarity: "U" },
          { id: "night_tank_drag_2", name: "夜のタンカ", type: "trainer", category: "item", rarity: "U" },
          { id: "nakayoshi_poffin_drag_1", name: "なかよしポフィン", type: "trainer", category: "item", rarity: "U" },
          { id: "nakayoshi_poffin_drag_2", name: "なかよしポフィン", type: "trainer", category: "item", rarity: "U" },
          { id: "lucha_bell_1", name: "ルチャベル", type: "trainer", category: "pokemon_tool", rarity: "U" },
          { id: "mysterious_rain_drag_1", name: "ふしぎなアメ", type: "trainer", category: "item", rarity: "U" },
          { id: "mysterious_rain_drag_2", name: "ふしぎなアメ", type: "trainer", category: "item", rarity: "U" },

          // エネルギーカード
          { id: "fire_energy_1", name: "基本炎エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "fire_energy_2", name: "基本炎エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "fire_energy_3", name: "基本炎エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "fire_energy_4", name: "基本炎エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "fire_energy_5", name: "基本炎エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "fire_energy_6", name: "基本炎エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "fire_energy_7", name: "基本炎エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "super_energy_drag_1", name: "基本超エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "super_energy_drag_2", name: "基本超エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "super_energy_drag_3", name: "基本超エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "super_energy_drag_4", name: "基本超エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "super_energy_drag_5", name: "基本超エネルギー", type: "energy", category: "basic", rarity: "C" },
          { id: "neo_upper_energy_1", name: "ネオアッパーエネルギー", type: "energy", category: "special", rarity: "U" },
          { id: "luminas_energy_1", name: "ルミナスエネルギー", type: "energy", category: "special", rarity: "U" }
        ]
      }
    };
  }

  // デッキ初期化・配布
  initializeDecks(players) {
    const assignments = {};
    const deckTypes = Object.keys(this.defaultDecks);
    
    players.forEach((playerId, index) => {
      // プレイヤーにデッキタイプを割り当て（交互に）
      const deckType = deckTypes[index % deckTypes.length];
      const deck = this.createDeckCopy(this.defaultDecks[deckType]);
      
      assignments[playerId] = {
        deckType,
        deckName: deck.name,
        cards: this.shuffleDeck(deck.cards)
      };
      
      // シャッフル済みデッキを保存
      this.shuffledDecks.set(playerId, assignments[playerId].cards);
      
      console.log(`Player ${playerId} assigned ${deckType} deck`);
    });
    
    return assignments;
  }

  // デッキコピー作成
  createDeckCopy(originalDeck) {
    return {
      ...originalDeck,
      cards: originalDeck.cards.map(card => ({
        ...card,
        id: card.id + '_' + Math.random().toString(36).substr(2, 9) // ユニークID生成
      }))
    };
  }

  // カードシャッフル機能
  shuffleDeck(cards) {
    const shuffled = [...cards];
    
    // Fisher-Yatesアルゴリズム
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    console.log(`Deck shuffled: ${shuffled.length} cards`);
    return shuffled;
  }

  // 初期手札配布
  dealInitialHand(playerId, handSize = 7) {
    const deck = this.shuffledDecks.get(playerId);
    if (!deck || deck.length < handSize) {
      throw new Error(`Insufficient cards in deck for player ${playerId}`);
    }
    
    const hand = deck.splice(0, handSize);
    
    console.log(`Initial hand dealt to ${playerId}: ${handSize} cards`);
    return {
      hand,
      remainingDeck: deck
    };
  }

  // サイド取得（ポケモンカードゲーム特有）
  dealPrizeCards(playerId, prizeCount = 6) {
    const deck = this.shuffledDecks.get(playerId);
    if (!deck || deck.length < prizeCount) {
      throw new Error(`Insufficient cards in deck for prizes for player ${playerId}`);
    }
    
    const prizes = deck.splice(0, prizeCount);
    
    console.log(`Prize cards dealt to ${playerId}: ${prizeCount} cards`);
    return {
      prizes,
      remainingDeck: deck
    };
  }

  // デッキ状態管理
  getDeckInfo(playerId) {
    const deck = this.shuffledDecks.get(playerId);
    if (!deck) {
      return null;
    }
    
    return {
      totalCards: deck.length,
      topCard: deck[0] || null, // デバッグ用（本番では削除）
      cardTypes: this.analyzeDeckComposition(deck)
    };
  }

  // デッキ構成分析
  analyzeDeckComposition(cards) {
    const composition = {
      pokemon: 0,
      trainer: 0,
      energy: 0,
      categories: {}
    };
    
    cards.forEach(card => {
      composition[card.type]++;
      
      if (!composition.categories[card.category]) {
        composition.categories[card.category] = 0;
      }
      composition.categories[card.category]++;
    });
    
    return composition;
  }

  // カード検索・取得
  findCardInDeck(playerId, cardId) {
    const deck = this.shuffledDecks.get(playerId);
    if (!deck) {
      return null;
    }
    
    const cardIndex = deck.findIndex(card => card.id === cardId);
    return cardIndex !== -1 ? { card: deck[cardIndex], index: cardIndex } : null;
  }

  // デッキからカード削除
  removeCardFromDeck(playerId, cardId) {
    const deck = this.shuffledDecks.get(playerId);
    if (!deck) {
      throw new Error(`Deck not found for player ${playerId}`);
    }
    
    const cardIndex = deck.findIndex(card => card.id === cardId);
    if (cardIndex === -1) {
      throw new Error(`Card ${cardId} not found in deck`);
    }
    
    const removedCard = deck.splice(cardIndex, 1)[0];
    console.log(`Card removed from ${playerId}'s deck: ${removedCard.name}`);
    return removedCard;
  }

  // デッキにカード追加（捨て札からの復帰等）
  addCardToDeck(playerId, card, position = 'bottom') {
    const deck = this.shuffledDecks.get(playerId);
    if (!deck) {
      throw new Error(`Deck not found for player ${playerId}`);
    }
    
    if (position === 'top') {
      deck.unshift(card);
    } else {
      deck.push(card);
    }
    
    console.log(`Card added to ${playerId}'s deck (${position}): ${card.name}`);
  }

  // デッキ状態リセット
  resetDeck(playerId) {
    this.shuffledDecks.delete(playerId);
    console.log(`Deck reset for player ${playerId}`);
  }

  // 全デッキクリア
  clearAllDecks() {
    this.shuffledDecks.clear();
    console.log('All decks cleared');
  }

  // デバッグ用：デッキ情報取得
  getDebugInfo() {
    const info = {
      defaultDecks: Object.keys(this.defaultDecks),
      activePlayers: [...this.shuffledDecks.keys()],
      deckSizes: {}
    };
    
    this.shuffledDecks.forEach((deck, playerId) => {
      info.deckSizes[playerId] = deck.length;
    });
    
    return info;
  }

  // 統計情報
  getStats() {
    return {
      availableDecks: Object.keys(this.defaultDecks).length,
      activeDecks: this.shuffledDecks.size,
      totalCards: [...this.shuffledDecks.values()]
        .reduce((total, deck) => total + deck.length, 0)
    };
  }
}

module.exports = DeckManager;