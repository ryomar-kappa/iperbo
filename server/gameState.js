class GameState {
  constructor(roomId, players) {
    this.roomId = roomId;
    this.players = players; // [socketId1, socketId2]
    this.currentTurn = 0; // 0 or 1
    this.gamePhase = 'setup'; // setup, playing, ended
    this.winner = null;
    this.startedAt = null;
    this.endedAt = null;

    // プレイヤー状態初期化
    this.playerStates = {};
    players.forEach((playerId, index) => {
      this.playerStates[playerId] = this.createInitialPlayerState(index);
    });
  }

  // 初期プレイヤー状態作成
  createInitialPlayerState(playerIndex) {
    return {
      playerId: this.players[playerIndex],
      playerIndex: playerIndex,
      hp: 100, // 仮の値
      hand: [], // 手札
      field: [], // 場のカード
      deck: [], // デッキ
      discardPile: [], // 捨て札
      prizes: [], // サイド
      energy: {}, // エネルギー管理
      isReady: false,
      lastAction: null,
      actionCount: 0
    };
  }

  // ゲーム開始
  startGame() {
    if (this.gamePhase !== 'setup') {
      throw new Error('Game is not in setup phase');
    }
    
    if (this.players.length !== 2) {
      throw new Error('Game requires exactly 2 players');
    }

    // 全プレイヤーの準備完了確認
    const allReady = this.players.every(playerId => 
      this.playerStates[playerId].isReady
    );
    
    if (!allReady) {
      throw new Error('Not all players are ready');
    }

    this.gamePhase = 'playing';
    this.startedAt = new Date().toISOString();
    this.currentTurn = Math.floor(Math.random() * 2); // ランダムに先攻決定

    console.log(`Game started in room ${this.roomId}, first player: ${this.players[this.currentTurn]}`);
    return this.getGameSnapshot();
  }

  // プレイヤー準備状態設定
  setPlayerReady(playerId, isReady = true) {
    if (!this.playerStates[playerId]) {
      throw new Error('Player not found in game');
    }

    this.playerStates[playerId].isReady = isReady;
    console.log(`Player ${playerId} ready status: ${isReady}`);
    
    return this.getGameSnapshot();
  }

  // ターン変更
  changeTurn() {
    if (this.gamePhase !== 'playing') {
      throw new Error('Game is not in playing phase');
    }

    this.currentTurn = this.currentTurn === 0 ? 1 : 0;
    
    // ターン開始時のアクション数リセット
    const currentPlayerId = this.players[this.currentTurn];
    this.playerStates[currentPlayerId].actionCount = 0;

    console.log(`Turn changed to player: ${currentPlayerId} (index: ${this.currentTurn})`);
    return this.getGameSnapshot();
  }

  // 現在のプレイヤー取得
  getCurrentPlayer() {
    return this.players[this.currentTurn];
  }

  // プレイヤー状態更新
  updatePlayerState(playerId, updates) {
    if (!this.playerStates[playerId]) {
      throw new Error('Player not found in game');
    }

    Object.assign(this.playerStates[playerId], updates);
    this.playerStates[playerId].lastAction = new Date().toISOString();
    this.playerStates[playerId].actionCount++;

    return this.getGameSnapshot();
  }

  // 勝利条件チェック
  checkWinCondition() {
    // 基本的な勝利条件（HP0以下）
    for (const playerId of this.players) {
      const playerState = this.playerStates[playerId];
      if (playerState.hp <= 0) {
        this.endGame(this.getOpponent(playerId));
        return true;
      }
    }

    // デッキ切れチェック
    for (const playerId of this.players) {
      const playerState = this.playerStates[playerId];
      if (playerState.deck.length === 0) {
        this.endGame(this.getOpponent(playerId));
        return true;
      }
    }

    return false;
  }

  // 対戦相手取得
  getOpponent(playerId) {
    return this.players.find(id => id !== playerId);
  }

  // ゲーム終了
  endGame(winnerId) {
    if (this.gamePhase !== 'playing') {
      return;
    }

    this.gamePhase = 'ended';
    this.winner = winnerId;
    this.endedAt = new Date().toISOString();

    console.log(`Game ended in room ${this.roomId}, winner: ${winnerId}`);
    return this.getGameSnapshot();
  }

  // ゲーム状態スナップショット取得（クライアント送信用）
  getGameSnapshot() {
    return {
      roomId: this.roomId,
      gamePhase: this.gamePhase,
      currentTurn: this.currentTurn,
      currentPlayer: this.getCurrentPlayer(),
      winner: this.winner,
      startedAt: this.startedAt,
      endedAt: this.endedAt,
      players: this.players,
      timestamp: new Date().toISOString()
    };
  }

  // プレイヤー専用ビュー取得（手札などプライベート情報を含む）
  getPlayerView(playerId) {
    if (!this.playerStates[playerId]) {
      throw new Error('Player not found in game');
    }

    const snapshot = this.getGameSnapshot();
    const playerState = this.playerStates[playerId];
    const opponentId = this.getOpponent(playerId);
    const opponentState = this.playerStates[opponentId];

    return {
      ...snapshot,
      player: {
        ...playerState,
        // プライベート情報を含む完全な状態
      },
      opponent: {
        playerId: opponentId,
        playerIndex: opponentState.playerIndex,
        hp: opponentState.hp,
        handCount: opponentState.hand.length,
        field: opponentState.field,
        deckCount: opponentState.deck.length,
        discardPile: opponentState.discardPile,
        isReady: opponentState.isReady,
        actionCount: opponentState.actionCount
        // 手札は除外
      }
    };
  }

  // デバッグ用：完全な状態取得
  getFullState() {
    return {
      roomId: this.roomId,
      players: this.players,
      currentTurn: this.currentTurn,
      gamePhase: this.gamePhase,
      winner: this.winner,
      startedAt: this.startedAt,
      endedAt: this.endedAt,
      playerStates: { ...this.playerStates }
    };
  }

  // 状態検証
  validateState() {
    // 基本検証
    if (!this.roomId || this.players.length !== 2) {
      return false;
    }

    // プレイヤー状態検証
    for (const playerId of this.players) {
      if (!this.playerStates[playerId]) {
        return false;
      }
    }

    return true;
  }
}

module.exports = GameState;