class RoomManager {
  constructor() {
    this.rooms = new Map(); // roomId -> Room object
    this.playerRoomMap = new Map(); // socketId -> roomId
  }

  // ルーム作成
  createRoom(hostSocketId, roomName = null) {
    const roomId = this.generateRoomId();
    const room = {
      id: roomId,
      name: roomName || `Room ${roomId.slice(-4)}`,
      host: hostSocketId,
      players: [hostSocketId],
      status: 'waiting', // waiting, playing, finished
      createdAt: new Date().toISOString(),
      maxPlayers: 2
    };

    this.rooms.set(roomId, room);
    this.playerRoomMap.set(hostSocketId, roomId);

    console.log(`Room created: ${roomId} by ${hostSocketId}`);
    return room;
  }

  // ルーム参加
  joinRoom(roomId, playerSocketId) {
    const room = this.rooms.get(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    if (room.players.length >= room.maxPlayers) {
      throw new Error('Room is full');
    }

    if (room.status !== 'waiting') {
      throw new Error('Room is not accepting new players');
    }

    if (room.players.includes(playerSocketId)) {
      throw new Error('Player already in room');
    }

    room.players.push(playerSocketId);
    this.playerRoomMap.set(playerSocketId, roomId);

    console.log(`Player ${playerSocketId} joined room ${roomId}`);
    return room;
  }

  // ルーム退出
  leaveRoom(playerSocketId) {
    const roomId = this.playerRoomMap.get(playerSocketId);
    if (!roomId) {
      return null; // プレイヤーはルームに参加していない
    }

    const room = this.rooms.get(roomId);
    if (!room) {
      this.playerRoomMap.delete(playerSocketId);
      return null;
    }

    // プレイヤーをルームから削除
    room.players = room.players.filter(id => id !== playerSocketId);
    this.playerRoomMap.delete(playerSocketId);

    // ルームが空になった場合は削除
    if (room.players.length === 0) {
      this.rooms.delete(roomId);
      console.log(`Room ${roomId} deleted (no players)`);
      return { deleted: true, roomId };
    }

    // ホストが退出した場合、新しいホストを選出
    if (room.host === playerSocketId && room.players.length > 0) {
      room.host = room.players[0];
      console.log(`New host for room ${roomId}: ${room.host}`);
    }

    console.log(`Player ${playerSocketId} left room ${roomId}`);
    return room;
  }

  // プレイヤー切断処理
  handlePlayerDisconnect(playerSocketId) {
    const roomId = this.playerRoomMap.get(playerSocketId);
    if (!roomId) {
      return null;
    }

    console.log(`Handling disconnect for player ${playerSocketId} in room ${roomId}`);
    return this.leaveRoom(playerSocketId);
  }

  // ルーム一覧取得（待機中のルームのみ）
  getAvailableRooms() {
    const availableRooms = [];
    for (const room of this.rooms.values()) {
      if (room.status === 'waiting' && room.players.length < room.maxPlayers) {
        availableRooms.push({
          id: room.id,
          name: room.name,
          playerCount: room.players.length,
          maxPlayers: room.maxPlayers,
          createdAt: room.createdAt
        });
      }
    }
    return availableRooms.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }

  // ルーム情報取得
  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  // プレイヤーのルーム取得
  getPlayerRoom(playerSocketId) {
    const roomId = this.playerRoomMap.get(playerSocketId);
    return roomId ? this.rooms.get(roomId) : null;
  }

  // ルーム状態更新
  updateRoomStatus(roomId, status) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.status = status;
      console.log(`Room ${roomId} status updated to: ${status}`);
      return room;
    }
    return null;
  }

  // ルームID生成
  generateRoomId() {
    return 'room_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now().toString(36);
  }

  // デバッグ用：全ルーム情報
  getAllRooms() {
    const rooms = {};
    for (const [id, room] of this.rooms) {
      rooms[id] = { ...room };
    }
    return rooms;
  }

  // 統計情報
  getStats() {
    return {
      totalRooms: this.rooms.size,
      waitingRooms: [...this.rooms.values()].filter(r => r.status === 'waiting').length,
      playingRooms: [...this.rooms.values()].filter(r => r.status === 'playing').length,
      totalPlayers: this.playerRoomMap.size
    };
  }
}

module.exports = RoomManager;