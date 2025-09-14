import { create } from 'zustand';
import { websocketService } from '../services/websocket';

export interface Room {
  id: string;
  name: string;
  host: string;
  players: string[]; // socketId array
  maxPlayers: number;
  status: 'waiting' | 'playing' | 'finished';
  createdAt: string;
}

export interface RoomListItem {
  id: string;
  name: string;
  playerCount: number;
  maxPlayers: number;
  createdAt: string;
}

export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
}

export interface ConnectionState {
  isConnected: boolean;
  isConnecting: boolean;
  connectionError: string | null;
  reconnectAttempts: number;
}

export interface RoomState {
  rooms: RoomListItem[];
  currentRoom: Room | null;
  currentPlayer: Player | null;
  roomError: string | null;
}

export interface WebSocketState extends ConnectionState, RoomState {
  // 接続関連のアクション
  connect: () => Promise<void>;
  disconnect: () => void;
  
  // ルーム関連のアクション
  createRoom: (roomName: string, playerName: string) => void;
  joinRoom: (roomId: string, playerName: string) => void;
  leaveRoom: () => void;
  updateRooms: (rooms: RoomListItem[]) => void;
  setCurrentRoom: (room: Room | null) => void;
  setCurrentPlayer: (player: Player | null) => void;
  
  // エラー処理
  setConnectionError: (error: string | null) => void;
  setRoomError: (error: string | null) => void;
  clearErrors: () => void;
}

export const useWebSocketStore = create<WebSocketState>((set, get) => ({
  // 初期状態
  isConnected: false,
  isConnecting: false,
  connectionError: null,
  reconnectAttempts: 0,
  rooms: [],
  currentRoom: null,
  currentPlayer: null,
  roomError: null,

  // 接続関連のアクション
  connect: async () => {
    const state = get();
    if (state.isConnected || state.isConnecting) {
      return;
    }

    set({ isConnecting: true, connectionError: null });

    try {
      await websocketService.connect();
      
      // WebSocketイベントリスナーを設定
      websocketService.on('connect', () => {
        set({ 
          isConnected: true, 
          isConnecting: false, 
          connectionError: null,
          reconnectAttempts: 0
        });
      });

      websocketService.on('disconnect', () => {
        set({ 
          isConnected: false,
          currentRoom: null,
          currentPlayer: null
        });
      });

      websocketService.on('connect_error', () => {
        set(state => ({ 
          reconnectAttempts: state.reconnectAttempts + 1 
        }));
      });

      // ルーム関連のイベントリスナー
      // ルーム関連のイベントリスナー
      websocketService.on('room-list-updated', (rooms: RoomListItem[]) => {
        get().updateRooms(rooms);
      });

      websocketService.on('room-list', (rooms: RoomListItem[]) => {
        get().updateRooms(rooms);
      });

      websocketService.on('room-created', (room: Room) => {
        set({ 
          currentRoom: room,
          roomError: null
        });
      });

      websocketService.on('room-joined', (room: Room) => {
        set({ 
          currentRoom: room,
          roomError: null
        });
      });

      websocketService.on('player-joined', (data: { playerId: string; room: Room }) => {
        set({ currentRoom: data.room });
      });

      websocketService.on('player-left', (data: { playerId: string; room: Room }) => {
        set({ currentRoom: data.room });
      });

      websocketService.on('error', (error: { message: string }) => {
        get().setRoomError(error.message);
      });

      websocketService.on('connected', (data: any) => {
        console.log('サーバーに接続されました:', data);
        // 接続後にルーム一覧を取得
        websocketService.emit('get-rooms');
      });

      set({ isConnected: true, isConnecting: false });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '接続に失敗しました';
      set({ 
        isConnecting: false, 
        connectionError: errorMessage,
        isConnected: false
      });
      throw error;
    }
  },

  disconnect: () => {
    websocketService.disconnect();
    set({
      isConnected: false,
      isConnecting: false,
      currentRoom: null,
      currentPlayer: null,
      rooms: []
    });
  },

  // ルーム関連のアクション
  createRoom: (roomName: string, playerName: string) => {
    if (!websocketService.isConnected()) {
      set({ roomError: 'WebSocket接続が確立されていません' });
      return;
    }

    websocketService.emit('create-room', { roomName, playerName });
    set({ roomError: null });
  },

  joinRoom: (roomId: string, playerName: string) => {
    if (!websocketService.isConnected()) {
      set({ roomError: 'WebSocket接続が確立されていません' });
      return;
    }

    websocketService.emit('join-room', { roomId, playerName });
    set({ roomError: null });
  },

  leaveRoom: () => {
    if (!websocketService.isConnected()) {
      return;
    }

    websocketService.emit('leave-room');
  },

  updateRooms: (rooms: RoomListItem[]) => {
    set({ rooms });
  },

  setCurrentRoom: (room: Room | null) => {
    set({ currentRoom: room });
  },

  setCurrentPlayer: (player: Player | null) => {
    set({ currentPlayer: player });
  },

  // エラー処理
  setConnectionError: (error: string | null) => {
    set({ connectionError: error });
  },

  setRoomError: (error: string | null) => {
    set({ roomError: error });
  },

  clearErrors: () => {
    set({ connectionError: null, roomError: null });
  },
}));