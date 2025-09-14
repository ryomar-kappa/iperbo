import { io, Socket } from 'socket.io-client';
import { MockWebSocketService } from '../utils/mockData';

export interface WebSocketService {
  connect(): Promise<void>;
  disconnect(): void;
  isConnected(): boolean;
  emit(event: string, data?: any): void;
  on(event: string, callback: (data: any) => void): void;
  off(event: string, callback?: (data: any) => void): void;
}

class SocketService implements WebSocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 1000;

  async connect(): Promise<void> {
    if (this.socket?.connected) {
      return;
    }

    return new Promise((resolve, reject) => {
      this.socket = io('http://localhost:3001', {
        autoConnect: false,
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectInterval,
        transports: ['websocket'],
        timeout: 20000,
      });

      this.socket.on('connect', () => {
        console.log('✅ WebSocket接続が確立されました');
        this.reconnectAttempts = 0;
        resolve();
      });

      this.socket.on('disconnect', (reason) => {
        console.log('❌ WebSocket接続が切断されました:', reason);
        
        // 意図的な切断でない場合は再接続を試行
        if (reason === 'io server disconnect') {
          this.socket?.connect();
        }
      });

      this.socket.on('connect_error', (error) => {
        console.error('🚨 WebSocket接続エラー:', error);
        this.reconnectAttempts++;
        
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          reject(new Error(`接続に失敗しました。最大試行回数(${this.maxReconnectAttempts})に達しました。`));
        }
      });

      this.socket.on('reconnect', (attemptNumber) => {
        console.log(`🔄 WebSocket再接続成功 (試行回数: ${attemptNumber})`);
        this.reconnectAttempts = 0;
      });

      this.socket.on('reconnect_error', (error) => {
        console.error('🚨 WebSocket再接続エラー:', error);
      });

      this.socket.on('reconnect_failed', () => {
        console.error('❌ WebSocket再接続に失敗しました');
        reject(new Error('再接続に失敗しました'));
      });

      // 接続開始
      this.socket.connect();
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      console.log('📡 WebSocket接続を切断しました');
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  emit(event: string, data?: any): void {
    if (!this.socket?.connected) {
      console.warn('⚠️ WebSocket未接続のため、イベントを送信できません:', event);
      return;
    }
    
    this.socket.emit(event, data);
    console.log('📤 イベント送信:', event, data);
  }

  on(event: string, callback: (data: any) => void): void {
    if (!this.socket) {
      console.warn('⚠️ WebSocketが初期化されていません');
      return;
    }
    
    this.socket.on(event, callback);
    console.log('👂 イベントリスナー登録:', event);
  }

  off(event: string, callback?: (data: any) => void): void {
    if (!this.socket) {
      return;
    }
    
    if (callback) {
      this.socket.off(event, callback);
    } else {
      this.socket.off(event);
    }
    console.log('🔇 イベントリスナー削除:', event);
  }
}

// デバッグモード用の環境変数チェック
const isDebugMode = import.meta.env.VITE_DEBUG_MODE === 'true' || import.meta.env.DEV;

// シングルトンインスタンス
export const websocketService = isDebugMode && !import.meta.env.VITE_FORCE_WEBSOCKET
  ? new MockWebSocketService() as unknown as WebSocketService
  : new SocketService();