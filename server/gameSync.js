class GameSync {
  constructor(io, roomManager, gameStates) {
    this.io = io;
    this.roomManager = roomManager;
    this.gameStates = gameStates;
    this.syncQueue = new Map(); // roomId -> queue of sync operations
    this.syncInProgress = new Set(); // roomIds currently being synced
  }

  // ゲーム状態の一元管理・同期
  syncGameState(roomId, sourceSocketId = null) {
    if (this.syncInProgress.has(roomId)) {
      // 同期中の場合はキューに追加
      this.queueSync(roomId, 'state-sync', { sourceSocketId });
      return;
    }

    const gameState = this.gameStates.get(roomId);
    const room = this.roomManager.getRoom(roomId);
    
    if (!gameState || !room) {
      console.warn(`Cannot sync - game state or room not found: ${roomId}`);
      return;
    }

    this.syncInProgress.add(roomId);

    try {
      // 各プレイヤーに専用ビューを送信
      room.players.forEach(playerId => {
        try {
          const playerView = gameState.getPlayerView(playerId);
          this.io.to(playerId).emit('game-state-sync', {
            ...playerView,
            syncTimestamp: new Date().toISOString(),
            sourcePlayer: sourceSocketId
          });
        } catch (error) {
          console.error(`Failed to sync state for player ${playerId}:`, error);
        }
      });

      // 観戦者用の公開ビューも送信（将来拡張用）
      const publicView = gameState.getGameSnapshot();
      this.io.to(roomId).emit('game-public-sync', {
        ...publicView,
        syncTimestamp: new Date().toISOString()
      });

      console.log(`Game state synced for room ${roomId}, source: ${sourceSocketId || 'system'}`);

    } finally {
      this.syncInProgress.delete(roomId);
      this.processQueue(roomId);
    }
  }

  // 差分更新システム
  syncStateDelta(roomId, deltaUpdate, sourceSocketId) {
    const gameState = this.gameStates.get(roomId);
    const room = this.roomManager.getRoom(roomId);
    
    if (!gameState || !room) {
      console.warn(`Cannot sync delta - game state or room not found: ${roomId}`);
      return;
    }

    try {
      // 差分更新を適用
      this.applyDeltaUpdate(gameState, deltaUpdate);

      // 勝利条件チェック
      if (gameState.checkWinCondition()) {
        this.handleGameEnd(roomId, gameState);
        return;
      }

      // 差分情報をブロードキャスト
      room.players.forEach(playerId => {
        if (playerId !== sourceSocketId) {
          this.io.to(playerId).emit('game-state-delta', {
            delta: deltaUpdate,
            timestamp: new Date().toISOString(),
            sourcePlayer: sourceSocketId
          });
        }
      });

      // 定期的な完全同期（10回に1回）
      if (Math.random() < 0.1) {
        this.syncGameState(roomId, sourceSocketId);
      }

    } catch (error) {
      console.error(`Failed to sync delta for room ${roomId}:`, error);
      // エラー時は完全同期にフォールバック
      this.syncGameState(roomId, sourceSocketId);
    }
  }

  // イベントブロードキャスト
  broadcastEvent(roomId, eventType, eventData, excludeSocketId = null) {
    const room = this.roomManager.getRoom(roomId);
    if (!room) {
      console.warn(`Cannot broadcast - room not found: ${roomId}`);
      return;
    }

    const broadcastData = {
      eventType,
      eventData,
      timestamp: new Date().toISOString(),
      roomId
    };

    // ルーム内の他のプレイヤーに送信
    if (excludeSocketId) {
      this.io.to(roomId).except(excludeSocketId).emit('game-event', broadcastData);
    } else {
      this.io.to(roomId).emit('game-event', broadcastData);
    }

    console.log(`Event broadcasted in room ${roomId}: ${eventType}`);
  }

  // 同期キューシステム
  queueSync(roomId, operation, data) {
    if (!this.syncQueue.has(roomId)) {
      this.syncQueue.set(roomId, []);
    }
    
    this.syncQueue.get(roomId).push({
      operation,
      data,
      timestamp: new Date().toISOString()
    });
  }

  processQueue(roomId) {
    const queue = this.syncQueue.get(roomId);
    if (!queue || queue.length === 0) {
      return;
    }

    // 最新の同期要求のみ処理（重複排除）
    const latestSync = queue.find(item => item.operation === 'state-sync');
    if (latestSync) {
      setTimeout(() => {
        this.syncGameState(roomId, latestSync.data.sourceSocketId);
      }, 100); // 少し遅延させて連続呼び出しを避ける
    }

    // キューをクリア
    this.syncQueue.delete(roomId);
  }

  // 差分更新適用
  applyDeltaUpdate(gameState, deltaUpdate) {
    const { playerId, updates } = deltaUpdate;
    
    if (!gameState.playerStates[playerId]) {
      throw new Error(`Player ${playerId} not found in game state`);
    }

    // 更新を適用
    Object.keys(updates).forEach(key => {
      if (key === 'hand' || key === 'field' || key === 'deck' || key === 'discardPile') {
        // 配列の場合は完全置換
        gameState.playerStates[playerId][key] = [...updates[key]];
      } else {
        // その他は直接更新
        gameState.playerStates[playerId][key] = updates[key];
      }
    });

    // タイムスタンプ更新
    gameState.playerStates[playerId].lastAction = new Date().toISOString();
    gameState.playerStates[playerId].actionCount++;
  }

  // ゲーム終了処理
  handleGameEnd(roomId, gameState) {
    try {
      const room = this.roomManager.updateRoomStatus(roomId, 'finished');
      
      this.broadcastEvent(roomId, 'GAME_END', {
        winner: gameState.winner,
        endReason: 'victory_condition',
        gameSnapshot: gameState.getGameSnapshot(),
        finalStates: room.players.reduce((acc, playerId) => {
          acc[playerId] = gameState.getPlayerView(playerId);
          return acc;
        }, {})
      });

      // 統計情報記録（将来拡張用）
      this.recordGameStats(roomId, gameState);

      console.log(`Game ended in room ${roomId}, winner: ${gameState.winner}`);

    } catch (error) {
      console.error(`Error handling game end for room ${roomId}:`, error);
    }
  }

  // 接続状態監視
  monitorConnection(roomId, playerId) {
    const heartbeatInterval = setInterval(() => {
      this.io.to(playerId).emit('heartbeat', {
        timestamp: new Date().toISOString(),
        roomId
      });
    }, 30000); // 30秒間隔

    // プレイヤー退出時にクリーンアップ
    return () => {
      clearInterval(heartbeatInterval);
    };
  }

  // 状態不整合検出・修復
  detectAndRepairInconsistency(roomId) {
    const gameState = this.gameStates.get(roomId);
    const room = this.roomManager.getRoom(roomId);
    
    if (!gameState || !room) {
      return false;
    }

    // 基本的な整合性チェック
    if (!gameState.validateState()) {
      console.warn(`State inconsistency detected in room ${roomId}, attempting repair`);
      
      // 修復試行
      try {
        this.repairGameState(gameState, room);
        this.syncGameState(roomId); // 修復後に完全同期
        return true;
      } catch (error) {
        console.error(`Failed to repair state for room ${roomId}:`, error);
        return false;
      }
    }

    return true;
  }

  // ゲーム状態修復
  repairGameState(gameState, room) {
    // プレイヤー数チェック
    if (gameState.players.length !== room.players.length) {
      gameState.players = [...room.players];
    }

    // プレイヤー状態の修復
    room.players.forEach(playerId => {
      if (!gameState.playerStates[playerId]) {
        const playerIndex = room.players.indexOf(playerId);
        gameState.playerStates[playerId] = gameState.createInitialPlayerState(playerIndex);
      }
    });

    // 現在のターンが有効か確認
    if (gameState.currentTurn >= gameState.players.length) {
      gameState.currentTurn = 0;
    }
  }

  // 統計情報記録（将来拡張用）
  recordGameStats(roomId, gameState) {
    const stats = {
      roomId,
      players: gameState.players,
      winner: gameState.winner,
      duration: gameState.startedAt && gameState.endedAt 
        ? new Date(gameState.endedAt) - new Date(gameState.startedAt) 
        : null,
      totalActions: Object.values(gameState.playerStates)
        .reduce((sum, state) => sum + state.actionCount, 0),
      endedAt: gameState.endedAt
    };

    // TODO: データベースに保存
    console.log('Game statistics:', stats);
  }

  // デバッグ用：同期状態取得
  getSyncStatus() {
    return {
      activeRooms: this.gameStates.size,
      syncInProgress: [...this.syncInProgress],
      queuedSyncs: Object.fromEntries(
        [...this.syncQueue.entries()].map(([roomId, queue]) => [roomId, queue.length])
      ),
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = GameSync;