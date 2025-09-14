class ErrorHandler {
  constructor(io) {
    this.io = io;
    this.errorLog = [];
    this.errorStats = {
      total: 0,
      byType: {},
      byUser: {},
      recovered: 0,
      critical: 0
    };
    this.errorThresholds = {
      maxErrorsPerUser: 10, // 1分間あたり
      maxErrorsGlobal: 50,  // 1分間あたり
      criticalErrorTypes: ['game_state_corruption', 'room_corruption', 'connection_flood']
    };
    this.recoveryStrategies = new Map();
    this.setupRecoveryStrategies();
  }

  // 復旧戦略設定
  setupRecoveryStrategies() {
    this.recoveryStrategies.set('game_state_error', this.recoverGameState.bind(this));
    this.recoveryStrategies.set('room_error', this.recoverRoom.bind(this));
    this.recoveryStrategies.set('connection_error', this.recoverConnection.bind(this));
    this.recoveryStrategies.set('sync_error', this.recoverSync.bind(this));
    this.recoveryStrategies.set('deck_error', this.recoverDeck.bind(this));
  }

  // 包括的エラーハンドリング
  handleError(error, context = {}) {
    const errorInfo = this.categorizeError(error, context);
    this.logError(errorInfo);
    this.updateStats(errorInfo);

    // エラー通知
    this.notifyClients(errorInfo);

    // 自動復旧試行
    const recovered = this.attemptRecovery(errorInfo);
    if (recovered) {
      this.errorStats.recovered++;
      console.log(`Error recovered automatically: ${errorInfo.type}`);
    }

    // 重要なエラーの場合はアラート
    if (this.isCriticalError(errorInfo)) {
      this.handleCriticalError(errorInfo);
    }

    return {
      handled: true,
      recovered,
      errorId: errorInfo.id,
      severity: errorInfo.severity
    };
  }

  // エラー分類
  categorizeError(error, context) {
    const errorInfo = {
      id: this.generateErrorId(),
      timestamp: new Date().toISOString(),
      message: error.message || 'Unknown error',
      stack: error.stack,
      type: 'unknown',
      severity: 'medium',
      context,
      userId: context.userId || null,
      roomId: context.roomId || null,
      socketId: context.socketId || null
    };

    // エラータイプの判定
    if (error.message.includes('room') || error.message.includes('Room')) {
      errorInfo.type = 'room_error';
    } else if (error.message.includes('game') || error.message.includes('Game')) {
      errorInfo.type = 'game_state_error';
    } else if (error.message.includes('connection') || error.message.includes('socket')) {
      errorInfo.type = 'connection_error';
    } else if (error.message.includes('sync') || error.message.includes('Sync')) {
      errorInfo.type = 'sync_error';
    } else if (error.message.includes('deck') || error.message.includes('Deck')) {
      errorInfo.type = 'deck_error';
    } else if (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT') {
      errorInfo.type = 'network_error';
    } else if (error instanceof TypeError) {
      errorInfo.type = 'type_error';
    } else if (error instanceof ReferenceError) {
      errorInfo.type = 'reference_error';
    }

    // 深刻度の判定
    if (this.errorThresholds.criticalErrorTypes.includes(errorInfo.type)) {
      errorInfo.severity = 'critical';
    } else if (error.stack && error.stack.includes('node_modules')) {
      errorInfo.severity = 'low';
    } else if (errorInfo.type === 'network_error') {
      errorInfo.severity = 'low';
    } else {
      errorInfo.severity = 'medium';
    }

    return errorInfo;
  }

  // エラーログ記録
  logError(errorInfo) {
    this.errorLog.push(errorInfo);

    // ログサイズ制限（最新1000件まで）
    if (this.errorLog.length > 1000) {
      this.errorLog = this.errorLog.slice(-1000);
    }

    // コンソール出力
    const logLevel = errorInfo.severity === 'critical' ? 'error' : 
                     errorInfo.severity === 'medium' ? 'warn' : 'log';
    
    console[logLevel](`[${errorInfo.severity.toUpperCase()}] ${errorInfo.type}: ${errorInfo.message}`);
    
    if (errorInfo.context && Object.keys(errorInfo.context).length > 0) {
      console[logLevel]('Context:', errorInfo.context);
    }

    // 重要なエラーはスタックトレースも出力
    if (errorInfo.severity !== 'low' && errorInfo.stack) {
      console[logLevel]('Stack:', errorInfo.stack);
    }
  }

  // 統計更新
  updateStats(errorInfo) {
    this.errorStats.total++;
    
    if (!this.errorStats.byType[errorInfo.type]) {
      this.errorStats.byType[errorInfo.type] = 0;
    }
    this.errorStats.byType[errorInfo.type]++;

    if (errorInfo.userId) {
      if (!this.errorStats.byUser[errorInfo.userId]) {
        this.errorStats.byUser[errorInfo.userId] = 0;
      }
      this.errorStats.byUser[errorInfo.userId]++;
    }

    if (errorInfo.severity === 'critical') {
      this.errorStats.critical++;
    }
  }

  // クライアントエラー通知
  notifyClients(errorInfo) {
    const notification = {
      errorId: errorInfo.id,
      type: errorInfo.type,
      message: this.getUserFriendlyMessage(errorInfo),
      severity: errorInfo.severity,
      timestamp: errorInfo.timestamp,
      recovery: this.getRecoveryInstructions(errorInfo)
    };

    // 関連するクライアントに通知
    if (errorInfo.socketId) {
      this.io.to(errorInfo.socketId).emit('error-notification', notification);
    } else if (errorInfo.roomId) {
      this.io.to(errorInfo.roomId).emit('error-notification', notification);
    } else if (errorInfo.severity === 'critical') {
      this.io.emit('system-error', notification);
    }
  }

  // 自動復旧処理
  attemptRecovery(errorInfo) {
    const strategy = this.recoveryStrategies.get(errorInfo.type);
    if (!strategy) {
      console.log(`No recovery strategy for error type: ${errorInfo.type}`);
      return false;
    }

    try {
      const result = strategy(errorInfo);
      if (result) {
        console.log(`Recovery successful for ${errorInfo.type}: ${errorInfo.id}`);
        
        // 復旧成功をクライアントに通知
        this.notifyRecovery(errorInfo, result);
        return true;
      }
    } catch (recoveryError) {
      console.error(`Recovery failed for ${errorInfo.type}:`, recoveryError);
      this.handleError(recoveryError, { 
        ...errorInfo.context, 
        originalError: errorInfo.id,
        recoveryAttempt: true
      });
    }

    return false;
  }

  // 個別復旧戦略
  recoverGameState(errorInfo) {
    const { roomId, gameStates, roomManager } = errorInfo.context;
    if (!roomId || !gameStates || !roomManager) {
      return false;
    }

    try {
      const room = roomManager.getRoom(roomId);
      if (!room) {
        return false;
      }

      // ゲーム状態をリセットして再作成
      gameStates.delete(roomId);
      const GameState = require('./gameState');
      const newGameState = new GameState(roomId, room.players);
      gameStates.set(roomId, newGameState);

      console.log(`Game state recovered for room ${roomId}`);
      return { action: 'game_state_reset', roomId };

    } catch (error) {
      console.error('Game state recovery failed:', error);
      return false;
    }
  }

  recoverRoom(errorInfo) {
    const { roomId, roomManager } = errorInfo.context;
    if (!roomId || !roomManager) {
      return false;
    }

    try {
      // ルーム状態をリセット
      const room = roomManager.getRoom(roomId);
      if (room) {
        roomManager.updateRoomStatus(roomId, 'waiting');
        console.log(`Room recovered: ${roomId}`);
        return { action: 'room_reset', roomId };
      }
    } catch (error) {
      console.error('Room recovery failed:', error);
    }

    return false;
  }

  recoverConnection(errorInfo) {
    const { socketId, connectionManager } = errorInfo.context;
    if (!socketId || !connectionManager) {
      return false;
    }

    try {
      // 接続情報をリフレッシュ
      const socket = this.io.sockets.sockets.get(socketId);
      if (socket) {
        socket.emit('connection-refresh', {
          reason: 'error-recovery',
          timestamp: new Date().toISOString()
        });
        
        console.log(`Connection recovered: ${socketId}`);
        return { action: 'connection_refresh', socketId };
      }
    } catch (error) {
      console.error('Connection recovery failed:', error);
    }

    return false;
  }

  recoverSync(errorInfo) {
    const { roomId, gameSync } = errorInfo.context;
    if (!roomId || !gameSync) {
      return false;
    }

    try {
      // 強制的に完全同期実行
      gameSync.syncGameState(roomId);
      console.log(`Sync recovered for room ${roomId}`);
      return { action: 'force_sync', roomId };
    } catch (error) {
      console.error('Sync recovery failed:', error);
    }

    return false;
  }

  recoverDeck(errorInfo) {
    const { userId, deckManager } = errorInfo.context;
    if (!userId || !deckManager) {
      return false;
    }

    try {
      // デッキをリセット
      deckManager.resetDeck(userId);
      console.log(`Deck recovered for user ${userId}`);
      return { action: 'deck_reset', userId };
    } catch (error) {
      console.error('Deck recovery failed:', error);
    }

    return false;
  }

  // 重要なエラー処理
  handleCriticalError(errorInfo) {
    this.errorStats.critical++;
    
    console.error(`CRITICAL ERROR DETECTED: ${errorInfo.type}`);
    console.error('Error details:', errorInfo);

    // 管理者通知（将来実装）
    this.notifyAdministrators(errorInfo);

    // システム保護措置
    this.activateProtectiveMode(errorInfo);
  }

  // 重要エラー判定
  isCriticalError(errorInfo) {
    return errorInfo.severity === 'critical' ||
           this.errorThresholds.criticalErrorTypes.includes(errorInfo.type) ||
           this.isErrorRateExceeded();
  }

  // エラー率チェック
  isErrorRateExceeded() {
    const oneMinuteAgo = new Date(Date.now() - 60000);
    const recentErrors = this.errorLog.filter(
      error => new Date(error.timestamp) > oneMinuteAgo
    );

    return recentErrors.length > this.errorThresholds.maxErrorsGlobal;
  }

  // 保護モード有効化
  activateProtectiveMode(errorInfo) {
    console.warn('Activating protective mode due to critical error');
    
    // 新規接続の一時制限
    this.io.engine.generateId = () => {
      throw new Error('Server in protective mode - new connections temporarily disabled');
    };

    // 5分後に保護モード解除
    setTimeout(() => {
      delete this.io.engine.generateId;
      console.log('Protective mode deactivated');
    }, 300000);
  }

  // 復旧通知
  notifyRecovery(errorInfo, recoveryResult) {
    const notification = {
      errorId: errorInfo.id,
      recovery: recoveryResult,
      message: 'The error has been automatically resolved',
      timestamp: new Date().toISOString()
    };

    if (errorInfo.socketId) {
      this.io.to(errorInfo.socketId).emit('error-recovered', notification);
    } else if (errorInfo.roomId) {
      this.io.to(errorInfo.roomId).emit('error-recovered', notification);
    }
  }

  // ユーザーフレンドリーメッセージ
  getUserFriendlyMessage(errorInfo) {
    const messages = {
      'connection_error': 'Connection issue detected. Please check your internet connection.',
      'game_state_error': 'Game state issue detected. The game will be refreshed.',
      'room_error': 'Room issue detected. Please try rejoining the room.',
      'sync_error': 'Synchronization issue detected. Game state will be updated.',
      'deck_error': 'Deck issue detected. Your deck will be refreshed.',
      'network_error': 'Network connectivity issue. Please check your connection.',
      'unknown': 'An unexpected error occurred. Please try again.'
    };

    return messages[errorInfo.type] || messages.unknown;
  }

  // 復旧手順
  getRecoveryInstructions(errorInfo) {
    const instructions = {
      'connection_error': ['Refresh the page', 'Check internet connection', 'Try again in a moment'],
      'game_state_error': ['Game will be automatically refreshed', 'No action required'],
      'room_error': ['Leave and rejoin the room', 'Create a new room if issues persist'],
      'sync_error': ['Game will be automatically synchronized', 'No action required'],
      'deck_error': ['Deck will be automatically refreshed', 'No action required'],
      'network_error': ['Check internet connection', 'Try switching networks', 'Refresh the page']
    };

    return instructions[errorInfo.type] || ['Refresh the page', 'Contact support if issue persists'];
  }

  // 管理者通知（将来実装）
  notifyAdministrators(errorInfo) {
    // TODO: 管理者通知システム実装
    console.log('Administrator notification would be sent for:', errorInfo.id);
  }

  // エラーID生成
  generateErrorId() {
    return 'err_' + Math.random().toString(36).substr(2, 12) + '_' + Date.now().toString(36);
  }

  // 統計取得
  getErrorStats() {
    return {
      ...this.errorStats,
      recentErrors: this.errorLog.slice(-10),
      errorRate: this.calculateErrorRate(),
      timestamp: new Date().toISOString()
    };
  }

  // エラー率計算
  calculateErrorRate() {
    const oneMinuteAgo = new Date(Date.now() - 60000);
    const recentErrors = this.errorLog.filter(
      error => new Date(error.timestamp) > oneMinuteAgo
    );

    return {
      perMinute: recentErrors.length,
      threshold: this.errorThresholds.maxErrorsGlobal,
      exceeded: recentErrors.length > this.errorThresholds.maxErrorsGlobal
    };
  }

  // エラーログクリア
  clearErrorLog() {
    const clearedCount = this.errorLog.length;
    this.errorLog = [];
    this.errorStats = {
      total: 0,
      byType: {},
      byUser: {},
      recovered: 0,
      critical: 0
    };

    console.log(`Error log cleared: ${clearedCount} entries removed`);
    return clearedCount;
  }
}

module.exports = ErrorHandler;