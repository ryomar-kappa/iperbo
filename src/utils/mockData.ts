import { RoomListItem, Room, Player } from '../store/websocketStore';

// モックルームデータ
export const mockRooms: RoomListItem[] = [
  {
    id: 'room_1',
    name: '初心者歓迎ルーム',
    playerCount: 1,
    maxPlayers: 2,
    createdAt: new Date(Date.now() - 300000).toISOString(), // 5分前
  },
  {
    id: 'room_2',
    name: '上級者バトル',
    playerCount: 2,
    maxPlayers: 2,
    createdAt: new Date(Date.now() - 180000).toISOString(), // 3分前
  },
  {
    id: 'room_3',
    name: 'カジュアル対戦',
    playerCount: 0,
    maxPlayers: 2,
    createdAt: new Date(Date.now() - 60000).toISOString(), // 1分前
  },
];

// モックルーム詳細データ
export const mockRoom: Room = {
  id: 'room_1',
  name: '初心者歓迎ルーム',
  host: 'player_host',
  players: ['player_host', 'player_guest'],
  maxPlayers: 2,
  status: 'waiting',
  createdAt: new Date(Date.now() - 300000).toISOString(),
};

// モックプレイヤーデータ
export const mockPlayer: Player = {
  id: 'player_host',
  name: 'テストプレイヤー',
  isHost: true,
  isReady: false,
};

// WebSocketサービスのモック実装
export class MockWebSocketService {
  private connected = false;
  private listeners: { [event: string]: Function[] } = {};

  async connect(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.connected = true;
        this.emit('connect');
        this.emit('connected', {
          message: 'Connected to Mock Server',
          socketId: 'mock_socket_id',
          timestamp: new Date().toISOString(),
        });
        resolve();
      }, 1000);
    });
  }

  disconnect(): void {
    this.connected = false;
    this.emit('disconnect');
  }

  isConnected(): boolean {
    return this.connected;
  }

  emit(event: string, data?: any): void {
    console.log('🔧 Mock Emit:', event, data);

    // モック応答をシミュレート
    switch (event) {
      case 'get-rooms':
        setTimeout(() => {
          this.trigger('room-list', mockRooms);
        }, 100);
        break;
      
      case 'create-room':
        setTimeout(() => {
          const newRoom: Room = {
            id: `room_${Date.now()}`,
            name: data.roomName || 'New Room',
            host: 'mock_player_id',
            players: ['mock_player_id'],
            maxPlayers: 2,
            status: 'waiting',
            createdAt: new Date().toISOString(),
          };
          this.trigger('room-created', newRoom);
          
          // ルーム一覧も更新
          const updatedRooms = [...mockRooms, {
            id: newRoom.id,
            name: newRoom.name,
            playerCount: 1,
            maxPlayers: 2,
            createdAt: newRoom.createdAt,
          }];
          this.trigger('room-list-updated', updatedRooms);
        }, 500);
        break;
      
      case 'join-room':
        setTimeout(() => {
          const joinedRoom: Room = {
            ...mockRoom,
            id: data.roomId,
            players: ['player_host', 'mock_player_id'],
          };
          this.trigger('room-joined', joinedRoom);
        }, 500);
        break;
      
      case 'leave-room':
        setTimeout(() => {
          this.trigger('player-left', { playerId: 'mock_player_id', room: mockRoom });
        }, 300);
        break;
    }
  }

  on(event: string, callback: (data: any) => void): void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback?: (data: any) => void): void {
    if (!this.listeners[event]) return;
    
    if (callback) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    } else {
      delete this.listeners[event];
    }
  }

  private trigger(event: string, data?: any): void {
    console.log('🔧 Mock Trigger:', event, data);
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }
}

// デバッグ用のモックデータ生成関数
export const generateMockRooms = (count: number): RoomListItem[] => {
  const rooms: RoomListItem[] = [];
  for (let i = 1; i <= count; i++) {
    rooms.push({
      id: `room_${i}`,
      name: `テストルーム ${i}`,
      playerCount: Math.floor(Math.random() * 3),
      maxPlayers: 2,
      createdAt: new Date(Date.now() - Math.random() * 600000).toISOString(),
    });
  }
  return rooms;
};