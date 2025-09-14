class ConnectionManager {
  constructor(io) {
    this.io = io;
    this.connections = new Map(); // socketId -> connection info
    this.heartbeats = new Map(); // socketId -> heartbeat interval
    this.reconnectionTokens = new Map(); // token -> socketId mapping
    this.connectionPool = {
      active: new Set(),
      reconnecting: new Set(),
      failed: new Set()
    };
    this.metrics = {
      totalConnections: 0,
      activeConnections: 0,
      reconnections: 0,
      heartbeatTimeouts: 0
    };
  }

  // 接続プール管理
  addConnection(socket) {
    const connectionInfo = {
      socketId: socket.id,
      connectedAt: new Date().toISOString(),
      lastHeartbeat: new Date().toISOString(),
      reconnectionCount: 0,
      quality: 'excellent', // excellent, good, poor
      latency: 0,
      userAgent: socket.handshake.headers['user-agent'] || 'unknown',
      ipAddress: socket.handshake.address,
      reconnectionToken: this.generateReconnectionToken()
    };

    this.connections.set(socket.id, connectionInfo);
    this.connectionPool.active.add(socket.id);
    this.metrics.totalConnections++;
    this.metrics.activeConnections++;

    // ハートビート開始
    this.startHeartbeat(socket);

    // 接続品質監視開始
    this.startQualityMonitoring(socket);

    console.log(`Connection added: ${socket.id}, total active: ${this.connectionPool.active.size}`);
    
    // クライアントに再接続トークンを送信
    socket.emit('connection-established', {
      reconnectionToken: connectionInfo.reconnectionToken,
      serverTime: new Date().toISOString()
    });

    return connectionInfo;
  }

  // 接続削除
  removeConnection(socketId, reason = 'unknown') {
    const connectionInfo = this.connections.get(socketId);
    if (!connectionInfo) {
      return;
    }

    // ハートビート停止
    this.stopHeartbeat(socketId);

    // プールから削除
    this.connectionPool.active.delete(socketId);
    this.connectionPool.reconnecting.delete(socketId);
    this.connectionPool.failed.add(socketId);

    // 接続情報更新
    connectionInfo.disconnectedAt = new Date().toISOString();
    connectionInfo.disconnectReason = reason;

    this.metrics.activeConnections--;

    console.log(`Connection removed: ${socketId}, reason: ${reason}, total active: ${this.connectionPool.active.size}`);

    // 接続情報は短期間保持（再接続用）
    setTimeout(() => {
      this.connections.delete(socketId);
      this.connectionPool.failed.delete(socketId);
    }, 300000); // 5分後に削除
  }

  // 再接続処理改善
  handleReconnection(socket, reconnectionToken) {
    try {
      // 既存の接続情報を検索
      let existingSocketId = null;
      for (const [socketId, info] of this.connections.entries()) {
        if (info.reconnectionToken === reconnectionToken) {
          existingSocketId = socketId;
          break;
        }
      }

      if (existingSocketId) {
        const existingInfo = this.connections.get(existingSocketId);
        
        // 古い接続をクリーンアップ
        this.removeConnection(existingSocketId, 'reconnection');

        // 新しい接続で情報を更新
        const newConnectionInfo = {
          ...existingInfo,
          socketId: socket.id,
          reconnectedAt: new Date().toISOString(),
          reconnectionCount: (existingInfo.reconnectionCount || 0) + 1,
          lastHeartbeat: new Date().toISOString()
        };

        this.connections.set(socket.id, newConnectionInfo);
        this.connectionPool.active.add(socket.id);
        this.connectionPool.reconnecting.delete(socket.id);
        
        this.metrics.reconnections++;
        this.metrics.activeConnections++;

        // ハートビート再開
        this.startHeartbeat(socket);
        this.startQualityMonitoring(socket);

        console.log(`Successful reconnection: ${socket.id}, reconnection count: ${newConnectionInfo.reconnectionCount}`);

        socket.emit('reconnection-successful', {
          reconnectionCount: newConnectionInfo.reconnectionCount,
          sessionRestored: true
        });

        return newConnectionInfo;
      } else {
        // トークンが見つからない場合は新規接続として扱う
        console.log(`Reconnection token not found, treating as new connection: ${socket.id}`);
        return this.addConnection(socket);
      }

    } catch (error) {
      console.error(`Reconnection failed for ${socket.id}:`, error);
      socket.emit('reconnection-failed', { error: error.message });
      return this.addConnection(socket);
    }
  }

  // タイムアウト・ハートビート
  startHeartbeat(socket) {
    const heartbeatInterval = setInterval(() => {
      const connectionInfo = this.connections.get(socket.id);
      if (!connectionInfo) {
        clearInterval(heartbeatInterval);
        return;
      }

      const now = new Date();
      const lastHeartbeat = new Date(connectionInfo.lastHeartbeat);
      const timeSinceLastHeartbeat = now - lastHeartbeat;

      // ハートビートタイムアウトチェック（60秒）
      if (timeSinceLastHeartbeat > 60000) {
        console.warn(`Heartbeat timeout for ${socket.id}`);
        this.metrics.heartbeatTimeouts++;
        this.handleHeartbeatTimeout(socket);
        return;
      }

      // ハートビート送信
      socket.emit('heartbeat', {
        timestamp: now.toISOString(),
        sequence: Math.floor(Math.random() * 1000000)
      });

    }, 30000); // 30秒間隔

    this.heartbeats.set(socket.id, heartbeatInterval);
  }

  stopHeartbeat(socketId) {
    const interval = this.heartbeats.get(socketId);
    if (interval) {
      clearInterval(interval);
      this.heartbeats.delete(socketId);
    }
  }

  // ハートビート応答処理
  handleHeartbeatResponse(socket, data) {
    const connectionInfo = this.connections.get(socket.id);
    if (!connectionInfo) {
      return;
    }

    const now = new Date();
    const requestTime = data.timestamp ? new Date(data.timestamp) : now;
    const latency = now - requestTime;

    // 接続情報更新
    connectionInfo.lastHeartbeat = now.toISOString();
    connectionInfo.latency = latency;
    
    // 接続品質評価
    this.updateConnectionQuality(connectionInfo, latency);

    // 遅延が高い場合の警告
    if (latency > 1000) {
      console.warn(`High latency detected for ${socket.id}: ${latency}ms`);
      socket.emit('connection-warning', {
        type: 'high-latency',
        latency,
        threshold: 1000
      });
    }
  }

  // ハートビートタイムアウト処理
  handleHeartbeatTimeout(socket) {
    this.connectionPool.active.delete(socket.id);
    this.connectionPool.reconnecting.add(socket.id);

    socket.emit('connection-timeout', {
      reason: 'heartbeat-timeout',
      timestamp: new Date().toISOString()
    });

    // 強制切断
    setTimeout(() => {
      if (this.connections.has(socket.id)) {
        socket.disconnect(true);
      }
    }, 5000);
  }

  // 接続品質監視
  startQualityMonitoring(socket) {
    const qualityCheck = setInterval(() => {
      const connectionInfo = this.connections.get(socket.id);
      if (!connectionInfo) {
        clearInterval(qualityCheck);
        return;
      }

      this.assessConnectionQuality(socket, connectionInfo);
    }, 60000); // 1分間隔

    // 接続終了時にクリーンアップ
    socket.on('disconnect', () => {
      clearInterval(qualityCheck);
    });
  }

  // 接続品質評価
  updateConnectionQuality(connectionInfo, latency) {
    let quality = 'excellent';
    
    if (latency > 1000) {
      quality = 'poor';
    } else if (latency > 500) {
      quality = 'good';
    }

    connectionInfo.quality = quality;
  }

  assessConnectionQuality(socket, connectionInfo) {
    const metrics = {
      latency: connectionInfo.latency,
      quality: connectionInfo.quality,
      reconnectionCount: connectionInfo.reconnectionCount || 0,
      uptime: new Date() - new Date(connectionInfo.connectedAt)
    };

    // 品質が悪い場合の対処
    if (metrics.quality === 'poor') {
      socket.emit('connection-quality-warning', {
        quality: metrics.quality,
        latency: metrics.latency,
        suggestions: [
          'Check your internet connection',
          'Try refreshing the page',
          'Consider switching to a more stable network'
        ]
      });
    }

    console.log(`Connection quality assessment for ${socket.id}:`, metrics);
  }

  // 再接続トークン生成
  generateReconnectionToken() {
    return 'token_' + Math.random().toString(36).substr(2, 20) + '_' + Date.now().toString(36);
  }

  // 接続統計取得
  getConnectionStats() {
    const stats = {
      ...this.metrics,
      activeConnections: this.connectionPool.active.size,
      reconnectingConnections: this.connectionPool.reconnecting.size,
      failedConnections: this.connectionPool.failed.size,
      totalPoolSize: this.connections.size,
      qualityDistribution: this.getQualityDistribution(),
      averageLatency: this.getAverageLatency(),
      timestamp: new Date().toISOString()
    };

    return stats;
  }

  // 接続品質分布
  getQualityDistribution() {
    const distribution = { excellent: 0, good: 0, poor: 0 };
    
    for (const connectionInfo of this.connections.values()) {
      if (this.connectionPool.active.has(connectionInfo.socketId)) {
        distribution[connectionInfo.quality]++;
      }
    }

    return distribution;
  }

  // 平均遅延計算
  getAverageLatency() {
    let totalLatency = 0;
    let count = 0;

    for (const connectionInfo of this.connections.values()) {
      if (this.connectionPool.active.has(connectionInfo.socketId) && connectionInfo.latency > 0) {
        totalLatency += connectionInfo.latency;
        count++;
      }
    }

    return count > 0 ? Math.round(totalLatency / count) : 0;
  }

  // 接続情報取得
  getConnectionInfo(socketId) {
    return this.connections.get(socketId);
  }

  // アクティブ接続一覧
  getActiveConnections() {
    const activeConnections = [];
    
    for (const socketId of this.connectionPool.active) {
      const info = this.connections.get(socketId);
      if (info) {
        activeConnections.push({
          socketId,
          connectedAt: info.connectedAt,
          quality: info.quality,
          latency: info.latency,
          reconnectionCount: info.reconnectionCount || 0
        });
      }
    }

    return activeConnections.sort((a, b) => new Date(a.connectedAt) - new Date(b.connectedAt));
  }

  // デバッグ情報
  getDebugInfo() {
    return {
      pools: {
        active: [...this.connectionPool.active],
        reconnecting: [...this.connectionPool.reconnecting],
        failed: [...this.connectionPool.failed]
      },
      heartbeats: this.heartbeats.size,
      connections: this.connections.size,
      metrics: this.metrics
    };
  }

  // 接続リセット（管理用）
  resetConnection(socketId, reason = 'admin-reset') {
    const socket = this.io.sockets.sockets.get(socketId);
    if (socket) {
      socket.emit('connection-reset', { reason });
      socket.disconnect(true);
    }
    
    this.removeConnection(socketId, reason);
  }

  // 全接続クリア（デバッグ用）
  clearAllConnections() {
    for (const socketId of this.connectionPool.active) {
      this.stopHeartbeat(socketId);
    }
    
    this.connections.clear();
    this.heartbeats.clear();
    this.reconnectionTokens.clear();
    this.connectionPool.active.clear();
    this.connectionPool.reconnecting.clear();
    this.connectionPool.failed.clear();

    console.log('All connections cleared');
  }
}

module.exports = ConnectionManager;