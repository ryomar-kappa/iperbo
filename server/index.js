const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const RoomManager = require('./roomManager');
const GameState = require('./gameState');
const GameSync = require('./gameSync');
const EventHandlers = require('./eventHandlers');
const DeckManager = require('./deckManager');
const ConnectionManager = require('./connectionManager');
const ErrorHandler = require('./errorHandler');

const app = express();
const httpServer = createServer(app);

// CORS設定
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:3000"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Express CORS設定
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000"],
  credentials: true
}));

app.use(express.json());

// ゲーム管理インスタンス
const roomManager = new RoomManager();
const gameStates = new Map(); // roomId -> GameState
const deckManager = new DeckManager();
const connectionManager = new ConnectionManager(io);
const errorHandler = new ErrorHandler(io);
const gameSync = new GameSync(io, roomManager, gameStates);
const eventHandlers = new EventHandlers(io, roomManager, gameStates, gameSync);

// 基本的なヘルスチェック
app.get('/', (req, res) => {
  res.json({ status: 'Pokemon Card Game Server is running', timestamp: new Date() });
});

// Socket.io接続管理
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id} at ${new Date().toISOString()}`);
  
  try {
    // 接続管理に追加
    const reconnectionToken = socket.handshake.query.reconnectionToken;
    if (reconnectionToken) {
      connectionManager.handleReconnection(socket, reconnectionToken);
    } else {
      connectionManager.addConnection(socket);
    }
    
    // 接続確認イベント
    socket.emit('connected', { 
      message: 'Connected to Pokemon Card Game Server',
      socketId: socket.id,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    errorHandler.handleError(error, { 
      socketId: socket.id, 
      action: 'connection_setup' 
    });
  }
  
  // ハートビート応答処理
  socket.on('heartbeat-response', (data) => {
    connectionManager.handleHeartbeatResponse(socket, data);
  });

  // 基本的な接続テスト
  socket.on('ping', (data) => {
    console.log(`Ping received from ${socket.id}:`, data);
    socket.emit('pong', { 
      message: 'pong',
      timestamp: new Date().toISOString(),
      originalData: data
    });
  });

  // ルーム作成
  socket.on('create-room', (data) => {
    try {
      const room = roomManager.createRoom(socket.id, data?.roomName);
      socket.join(room.id);
      
      socket.emit('room-created', room);
      io.emit('room-list-updated', roomManager.getAvailableRooms());
      
      console.log(`Room created: ${room.id} by ${socket.id}`);
    } catch (error) {
      errorHandler.handleError(error, {
        socketId: socket.id,
        action: 'create_room',
        data
      });
    }
  });

  // ルーム参加
  socket.on('join-room', (data) => {
    try {
      const { roomId } = data;
      const room = roomManager.joinRoom(roomId, socket.id);
      socket.join(roomId);
      
      socket.emit('room-joined', room);
      socket.to(roomId).emit('player-joined', { 
        playerId: socket.id, 
        room: room 
      });
      
      io.emit('room-list-updated', roomManager.getAvailableRooms());
      
      console.log(`Player ${socket.id} joined room ${roomId}`);
    } catch (error) {
      errorHandler.handleError(error, {
        socketId: socket.id,
        roomId: data?.roomId,
        action: 'join_room',
        data
      });
    }
  });

  // ルーム退出
  socket.on('leave-room', () => {
    handlePlayerLeave(socket.id);
  });

  // ルーム一覧取得
  socket.on('get-rooms', () => {
    socket.emit('room-list', roomManager.getAvailableRooms());
  });

  // ゲーム準備完了
  socket.on('player-ready', () => {
    try {
      const room = roomManager.getPlayerRoom(socket.id);
      if (!room) {
        throw new Error('Player is not in a room');
      }

      let gameState = gameStates.get(room.id);
      if (!gameState) {
        gameState = new GameState(room.id, room.players);
        gameStates.set(room.id, gameState);

        // デッキ初期化
        const deckAssignments = deckManager.initializeDecks(room.players);
        room.players.forEach(playerId => {
          const assignment = deckAssignments[playerId];
          const { hand, remainingDeck } = deckManager.dealInitialHand(playerId);
          const { prizes } = deckManager.dealPrizeCards(playerId);

          gameState.playerStates[playerId].hand = hand;
          gameState.playerStates[playerId].deck = remainingDeck;
          gameState.playerStates[playerId].prizes = prizes;
        });
      }

      gameState.setPlayerReady(socket.id, true);
      
      io.to(room.id).emit('player-ready-status', {
        playerId: socket.id,
        gameSnapshot: gameState.getGameSnapshot()
      });

      // 全員準備完了でゲーム開始
      const allReady = room.players.every(playerId => 
        gameState.playerStates[playerId].isReady
      );
      
      if (allReady) {
        roomManager.updateRoomStatus(room.id, 'playing');
        const snapshot = gameState.startGame();
        
        gameSync.broadcastEvent(room.id, 'GAME_START', {
          gameSnapshot: snapshot,
          deckAssignments: Object.keys(deckManager.shuffledDecks)
        });
        
        io.emit('room-list-updated', roomManager.getAvailableRooms());
        console.log(`Game started in room ${room.id}`);
      }

    } catch (error) {
      errorHandler.handleError(error, {
        socketId: socket.id,
        action: 'player_ready',
        roomManager,
        gameStates
      });
    }
  });

  // ゲーム状態取得
  socket.on('get-game-state', () => {
    try {
      const room = roomManager.getPlayerRoom(socket.id);
      if (!room) {
        throw new Error('Player is not in a room');
      }

      const gameState = gameStates.get(room.id);
      if (!gameState) {
        throw new Error('Game state not found');
      }

      const playerView = gameState.getPlayerView(socket.id);
      socket.emit('game-state', playerView);
      
    } catch (error) {
      errorHandler.handleError(error, {
        socketId: socket.id,
        action: 'get_game_state',
        roomManager,
        gameStates
      });
    }
  });

  // イベントハンドラー統合
  socket.on('game-start', (data) => eventHandlers.handleGameStart(socket, data));
  socket.on('game-end', (data) => eventHandlers.handleGameEnd(socket, data));
  socket.on('player-action', (data) => eventHandlers.handlePlayerAction(socket, data));
  socket.on('turn-change', (data) => eventHandlers.handleTurnChange(socket, data));
  
  // 切断処理
  socket.on('disconnect', (reason) => {
    console.log(`Client disconnected: ${socket.id}, reason: ${reason} at ${new Date().toISOString()}`);
    
    try {
      // 接続管理から削除
      connectionManager.removeConnection(socket.id, reason);
      
      // ルームから退出処理
      handlePlayerLeave(socket.id);
    } catch (error) {
      errorHandler.handleError(error, {
        socketId: socket.id,
        action: 'disconnect',
        reason
      });
    }
  });
  
  // エラーハンドリング
  socket.on('error', (error) => {
    errorHandler.handleError(error, {
      socketId: socket.id,
      action: 'socket_error'
    });
  });
});

// プレイヤー退出処理（切断時・退出時共通）
function handlePlayerLeave(socketId) {
  const result = roomManager.handlePlayerDisconnect(socketId);
  if (result) {
    if (result.deleted) {
      // ルームが削除された場合
      gameStates.delete(result.roomId);
      console.log(`Game state deleted for room ${result.roomId}`);
    } else {
      // プレイヤーが退出したことを他のプレイヤーに通知
      io.to(result.id).emit('player-left', { 
        playerId: socketId, 
        room: result 
      });
      
      // ゲームが進行中の場合、ゲームを終了
      const gameState = gameStates.get(result.id);
      if (gameState && gameState.gamePhase === 'playing') {
        const remainingPlayer = result.players[0];
        gameState.endGame(remainingPlayer);
        
        io.to(result.id).emit('game-ended', {
          reason: 'player-disconnected',
          winner: remainingPlayer,
          gameSnapshot: gameState.getGameSnapshot()
        });
        
        roomManager.updateRoomStatus(result.id, 'waiting');
      }
    }
    
    io.emit('room-list-updated', roomManager.getAvailableRooms());
  }
}

// サーバーエラーハンドリング
httpServer.on('error', (error) => {
  errorHandler.handleError(error, { action: 'server_error' });
});

process.on('uncaughtException', (error) => {
  errorHandler.handleError(error, { action: 'uncaught_exception' });
  // 重要なエラーの場合は優雅にシャットダウン
  if (error.severity === 'critical') {
    console.error('Critical error detected, shutting down...');
    process.exit(1);
  }
});

process.on('unhandledRejection', (reason, promise) => {
  errorHandler.handleError(new Error(`Unhandled Rejection: ${reason}`), { 
    action: 'unhandled_rejection',
    promise: promise.toString()
  });
});

// 統計情報エンドポイント
app.get('/stats', (req, res) => {
  res.json({
    server: {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date().toISOString()
    },
    rooms: roomManager.getStats(),
    connections: connectionManager.getConnectionStats(),
    errors: errorHandler.getErrorStats(),
    decks: deckManager.getStats(),
    games: {
      active: gameStates.size,
      total: Array.from(gameStates.values()).length
    }
  });
});

// サーバー起動
const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Pokemon Card Game Server is running on port ${PORT}`);
  console.log(`WebSocket server ready for connections`);
  console.log(`HTTP endpoint: http://localhost:${PORT}`);
  console.log(`Stats endpoint: http://localhost:${PORT}/stats`);
  console.log(`Started at: ${new Date().toISOString()}`);
  
  console.log('\n=== System Status ===');
  console.log('✅ Room Management System');
  console.log('✅ Game State Management');
  console.log('✅ WebSocket Connection Manager');
  console.log('✅ Event Handlers');
  console.log('✅ Deck Management System');
  console.log('✅ Game Synchronization');
  console.log('✅ Error Handling System');
  console.log('====================\n');
});

module.exports = { app, httpServer, io };