class EventHandlers {
  constructor(io, roomManager, gameStates, gameSync) {
    this.io = io;
    this.roomManager = roomManager;
    this.gameStates = gameStates;
    this.gameSync = gameSync;
    this.actionValidators = new Map();
    this.setupValidators();
  }

  // バリデーター設定
  setupValidators() {
    this.actionValidators.set('GAME_START', this.validateGameStart.bind(this));
    this.actionValidators.set('GAME_END', this.validateGameEnd.bind(this));
    this.actionValidators.set('PLAYER_ACTION', this.validatePlayerAction.bind(this));
    this.actionValidators.set('TURN_CHANGE', this.validateTurnChange.bind(this));
    this.actionValidators.set('CARD_PLAY', this.validateCardPlay.bind(this));
    this.actionValidators.set('CARD_MOVE', this.validateCardMove.bind(this));
  }

  // GAME_START イベント処理
  handleGameStart(socket, data) {
    try {
      const room = this.roomManager.getPlayerRoom(socket.id);
      if (!room) {
        throw new Error('Player is not in a room');
      }

      const validation = this.actionValidators.get('GAME_START');
      if (!validation(socket.id, data, room)) {
        throw new Error('Invalid game start request');
      }

      let gameState = this.gameStates.get(room.id);
      if (!gameState) {
        const GameState = require('./gameState');
        gameState = new GameState(room.id, room.players);
        this.gameStates.set(room.id, gameState);
      }

      // ゲーム開始
      const snapshot = gameState.startGame();
      this.roomManager.updateRoomStatus(room.id, 'playing');

      // 全プレイヤーに通知
      this.gameSync.broadcastEvent(room.id, 'GAME_START', {
        gameSnapshot: snapshot,
        startedBy: socket.id,
        players: room.players
      });

      // 同期
      this.gameSync.syncGameState(room.id, socket.id);

      console.log(`Game started in room ${room.id} by ${socket.id}`);

    } catch (error) {
      console.error(`Game start error for ${socket.id}:`, error);
      socket.emit('action-error', { 
        action: 'GAME_START', 
        message: error.message 
      });
    }
  }

  // GAME_END イベント処理
  handleGameEnd(socket, data) {
    try {
      const room = this.roomManager.getPlayerRoom(socket.id);
      if (!room) {
        throw new Error('Player is not in a room');
      }

      const gameState = this.gameStates.get(room.id);
      if (!gameState) {
        throw new Error('Game state not found');
      }

      const validation = this.actionValidators.get('GAME_END');
      if (!validation(socket.id, data, room, gameState)) {
        throw new Error('Invalid game end request');
      }

      // ゲーム終了処理
      const { winner, reason } = data;
      gameState.endGame(winner);
      this.roomManager.updateRoomStatus(room.id, 'finished');

      // 全プレイヤーに通知
      this.gameSync.broadcastEvent(room.id, 'GAME_END', {
        winner,
        reason,
        endedBy: socket.id,
        gameSnapshot: gameState.getGameSnapshot(),
        finalStats: this.generateFinalStats(gameState)
      });

      console.log(`Game ended in room ${room.id}, winner: ${winner}, reason: ${reason}`);

    } catch (error) {
      console.error(`Game end error for ${socket.id}:`, error);
      socket.emit('action-error', { 
        action: 'GAME_END', 
        message: error.message 
      });
    }
  }

  // PLAYER_ACTION イベント処理
  handlePlayerAction(socket, data) {
    try {
      const room = this.roomManager.getPlayerRoom(socket.id);
      if (!room) {
        throw new Error('Player is not in a room');
      }

      const gameState = this.gameStates.get(room.id);
      if (!gameState) {
        throw new Error('Game state not found');
      }

      const validation = this.actionValidators.get('PLAYER_ACTION');
      if (!validation(socket.id, data, room, gameState)) {
        throw new Error('Invalid player action');
      }

      const { actionType, actionData } = data;

      // アクションタイプに応じて処理
      let result;
      switch (actionType) {
        case 'DRAW_CARD':
          result = this.handleDrawCard(socket.id, actionData, gameState);
          break;
        case 'PLAY_CARD':
          result = this.handlePlayCard(socket.id, actionData, gameState);
          break;
        case 'ATTACK':
          result = this.handleAttack(socket.id, actionData, gameState);
          break;
        case 'USE_ABILITY':
          result = this.handleUseAbility(socket.id, actionData, gameState);
          break;
        case 'END_TURN':
          result = this.handleEndTurn(socket.id, actionData, gameState);
          break;
        default:
          throw new Error(`Unknown action type: ${actionType}`);
      }

      // 結果をブロードキャスト
      this.gameSync.broadcastEvent(room.id, 'PLAYER_ACTION', {
        playerId: socket.id,
        actionType,
        actionData,
        result,
        timestamp: new Date().toISOString()
      }, socket.id);

      // 状態同期（差分更新）
      if (result.stateChanges) {
        this.gameSync.syncStateDelta(room.id, {
          playerId: socket.id,
          updates: result.stateChanges
        }, socket.id);
      }

      // 成功をクライアントに通知
      socket.emit('action-success', {
        action: 'PLAYER_ACTION',
        actionType,
        result
      });

      console.log(`Player action processed: ${socket.id} - ${actionType}`);

    } catch (error) {
      console.error(`Player action error for ${socket.id}:`, error);
      socket.emit('action-error', { 
        action: 'PLAYER_ACTION', 
        message: error.message 
      });
    }
  }

  // TURN_CHANGE イベント処理
  handleTurnChange(socket, data) {
    try {
      const room = this.roomManager.getPlayerRoom(socket.id);
      if (!room) {
        throw new Error('Player is not in a room');
      }

      const gameState = this.gameStates.get(room.id);
      if (!gameState) {
        throw new Error('Game state not found');
      }

      const validation = this.actionValidators.get('TURN_CHANGE');
      if (!validation(socket.id, data, room, gameState)) {
        throw new Error('Invalid turn change request');
      }

      // ターン変更
      const previousPlayer = gameState.getCurrentPlayer();
      gameState.changeTurn();
      const newPlayer = gameState.getCurrentPlayer();

      // 全プレイヤーに通知
      this.gameSync.broadcastEvent(room.id, 'TURN_CHANGE', {
        previousPlayer,
        newPlayer,
        turnNumber: gameState.currentTurn,
        gameSnapshot: gameState.getGameSnapshot()
      });

      // 状態同期
      this.gameSync.syncGameState(room.id, socket.id);

      console.log(`Turn changed in room ${room.id}: ${previousPlayer} -> ${newPlayer}`);

    } catch (error) {
      console.error(`Turn change error for ${socket.id}:`, error);
      socket.emit('action-error', { 
        action: 'TURN_CHANGE', 
        message: error.message 
      });
    }
  }

  // 個別アクション処理メソッド
  handleDrawCard(playerId, actionData, gameState) {
    const playerState = gameState.playerStates[playerId];
    if (playerState.deck.length === 0) {
      throw new Error('Deck is empty');
    }

    const drawnCard = playerState.deck.pop();
    playerState.hand.push(drawnCard);

    return {
      success: true,
      drawnCard: drawnCard.id, // カードIDのみ返す（セキュリティ）
      stateChanges: {
        hand: playerState.hand,
        deck: playerState.deck
      }
    };
  }

  handlePlayCard(playerId, actionData, gameState) {
    const { cardId, targetPosition } = actionData;
    const playerState = gameState.playerStates[playerId];
    
    const cardIndex = playerState.hand.findIndex(card => card.id === cardId);
    if (cardIndex === -1) {
      throw new Error('Card not found in hand');
    }

    const card = playerState.hand[cardIndex];
    
    // TODO: カード固有の効果処理
    // TODO: コスト支払い処理
    
    // カードを場に出す
    playerState.hand.splice(cardIndex, 1);
    playerState.field.push({
      ...card,
      position: targetPosition,
      playedAt: new Date().toISOString()
    });

    return {
      success: true,
      playedCard: card.id,
      stateChanges: {
        hand: playerState.hand,
        field: playerState.field
      }
    };
  }

  handleAttack(playerId, actionData, gameState) {
    const { attackerCardId, targetType, targetId } = actionData;
    const playerState = gameState.playerStates[playerId];
    
    const attacker = playerState.field.find(card => card.id === attackerCardId);
    if (!attacker) {
      throw new Error('Attacker card not found on field');
    }

    // TODO: 攻撃力計算
    // TODO: ダメージ適用
    // TODO: 効果処理

    return {
      success: true,
      damage: 30, // 仮の値
      stateChanges: {}
    };
  }

  handleUseAbility(playerId, actionData, gameState) {
    const { cardId, abilityId, targets } = actionData;
    
    // TODO: 特技・特性処理
    
    return {
      success: true,
      stateChanges: {}
    };
  }

  handleEndTurn(playerId, actionData, gameState) {
    if (gameState.getCurrentPlayer() !== playerId) {
      throw new Error('Not your turn');
    }

    // ターン終了処理
    gameState.changeTurn();

    return {
      success: true,
      newCurrentPlayer: gameState.getCurrentPlayer(),
      stateChanges: {}
    };
  }

  // バリデーション関数群
  validateGameStart(playerId, data, room) {
    if (room.status !== 'waiting') {
      return false;
    }
    if (room.players.length !== 2) {
      return false;
    }
    return true;
  }

  validateGameEnd(playerId, data, room, gameState) {
    if (gameState.gamePhase !== 'playing') {
      return false;
    }
    // TODO: 勝利条件の詳細検証
    return true;
  }

  validatePlayerAction(playerId, data, room, gameState) {
    if (gameState.gamePhase !== 'playing') {
      return false;
    }
    if (gameState.getCurrentPlayer() !== playerId) {
      return false; // 自分のターンではない
    }
    return true;
  }

  validateTurnChange(playerId, data, room, gameState) {
    if (gameState.gamePhase !== 'playing') {
      return false;
    }
    if (gameState.getCurrentPlayer() !== playerId) {
      return false; // 自分のターンではない
    }
    return true;
  }

  validateCardPlay(playerId, data, room, gameState) {
    // TODO: カード固有の条件確認
    return true;
  }

  validateCardMove(playerId, data, room, gameState) {
    // TODO: 移動可能性確認
    return true;
  }

  // 不正操作検出
  detectCheating(playerId, actionType, actionData, gameState) {
    const detections = [];

    // 基本的な不正検出
    switch (actionType) {
      case 'PLAY_CARD':
        if (!this.hasCardInHand(playerId, actionData.cardId, gameState)) {
          detections.push('card_not_in_hand');
        }
        break;
      case 'ATTACK':
        if (!this.canAttack(playerId, actionData.attackerCardId, gameState)) {
          detections.push('invalid_attack');
        }
        break;
    }

    if (detections.length > 0) {
      console.warn(`Cheating detected for player ${playerId}:`, detections);
      this.handleCheatingDetection(playerId, detections);
    }

    return detections.length === 0;
  }

  hasCardInHand(playerId, cardId, gameState) {
    const playerState = gameState.playerStates[playerId];
    return playerState.hand.some(card => card.id === cardId);
  }

  canAttack(playerId, cardId, gameState) {
    const playerState = gameState.playerStates[playerId];
    const card = playerState.field.find(c => c.id === cardId);
    return card && !card.summoned_this_turn; // 召喚酔い等の確認
  }

  handleCheatingDetection(playerId, detections) {
    // TODO: 不正行為への対処
    this.io.to(playerId).emit('warning', {
      type: 'cheating_detected',
      detections,
      timestamp: new Date().toISOString()
    });
  }

  // 最終統計生成
  generateFinalStats(gameState) {
    const stats = {};
    
    gameState.players.forEach(playerId => {
      const playerState = gameState.playerStates[playerId];
      stats[playerId] = {
        finalHp: playerState.hp,
        cardsPlayed: playerState.actionCount,
        cardsInHand: playerState.hand.length,
        cardsOnField: playerState.field.length
      };
    });

    return stats;
  }
}

module.exports = EventHandlers;