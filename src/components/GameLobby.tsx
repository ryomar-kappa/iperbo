import React, { useState, useEffect } from 'react';
import { useWebSocketStore } from '../store/websocketStore';
import './GameLobby.css';

const GameLobby: React.FC = () => {
  const {
    isConnected,
    isConnecting,
    connectionError,
    rooms,
    currentRoom,
    currentPlayer,
    roomError,
    connect,
    disconnect,
    createRoom,
    joinRoom,
    leaveRoom,
    clearErrors,
  } = useWebSocketStore();

  const [playerName, setPlayerName] = useState('');
  const [roomName, setRoomName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    // コンポーネントマウント時に自動接続を試行
    if (!isConnected && !isConnecting) {
      connect().catch((error) => {
        console.error('初期接続に失敗:', error);
      });
    }

    // クリーンアップ時に接続を切断
    return () => {
      if (isConnected) {
        disconnect();
      }
    };
  }, []);

  const handleConnect = async () => {
    try {
      await connect();
    } catch (error) {
      console.error('手動接続に失敗:', error);
    }
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim() || !playerName.trim()) {
      return;
    }
    
    createRoom(roomName, playerName);
    setShowCreateForm(false);
    setRoomName('');
  };

  const handleJoinRoom = (roomId: string) => {
    if (!playerName.trim()) {
      alert('プレイヤー名を入力してください');
      return;
    }
    
    joinRoom(roomId, playerName);
  };

  const handleLeaveRoom = () => {
    leaveRoom();
  };

  // 接続されていない場合の表示
  if (!isConnected) {
    return (
      <div className="lobby-container">
        <div className="connection-panel">
          <h2>ポケモンカード対戦ロビー</h2>
          
          {connectionError && (
            <div className="error-message">
              <p>❌ {connectionError}</p>
              <button onClick={clearErrors}>エラーをクリア</button>
            </div>
          )}

          <div className="connection-status">
            {isConnecting ? (
              <div className="connecting">
                <p>🔄 サーバーに接続中...</p>
                <div className="loading-spinner"></div>
              </div>
            ) : (
              <div className="disconnected">
                <p>📡 サーバーに接続していません</p>
                <button onClick={handleConnect} className="connect-button">
                  サーバーに接続
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ルームに参加している場合の表示
  if (currentRoom) {
    return (
      <div className="lobby-container">
        <div className="room-panel">
          <h2>ルーム: {currentRoom.name}</h2>
          <div className="room-info">
            <p>状態: {currentRoom.status === 'waiting' ? '待機中' : 'ゲーム中'}</p>
            <p>プレイヤー数: {currentRoom.players.length}/{currentRoom.maxPlayers}</p>
            <p>ホスト: {currentRoom.host}</p>
          </div>

          <div className="players-list">
            <h3>プレイヤー一覧</h3>
            {currentRoom.players.map((playerId, index) => (
              <div key={playerId} className={`player-item ${playerId === currentRoom.host ? 'host-player' : ''}`}>
                <span className="player-name">
                  プレイヤー {index + 1}
                  {playerId === currentRoom.host && <span className="host-badge">👑 ホスト</span>}
                </span>
                <span className="ready-status ready">
                  ✅ 接続中
                </span>
              </div>
            ))}
          </div>

          <div className="room-actions">
            {currentRoom.status === 'waiting' && currentRoom.players.length === 2 && (
              <button className="start-game-button">
                ゲーム開始
              </button>
            )}
            <button onClick={handleLeaveRoom} className="leave-room-button">
              ルームから退出
            </button>
          </div>

          {roomError && (
            <div className="error-message">
              <p>❌ {roomError}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ロビー一覧画面
  return (
    <div className="lobby-container">
      <div className="lobby-panel">
        <h2>ポケモンカード対戦ロビー</h2>
        
        <div className="connection-status connected">
          <p>✅ サーバーに接続済み</p>
          <button onClick={disconnect} className="disconnect-button">
            切断
          </button>
        </div>

        <div className="player-input">
          <label htmlFor="playerName">プレイヤー名:</label>
          <input
            type="text"
            id="playerName"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="あなたの名前を入力"
            maxLength={20}
          />
        </div>

        <div className="room-actions">
          <button 
            onClick={() => setShowCreateForm(true)}
            className="create-room-button"
            disabled={!playerName.trim()}
          >
            ルームを作成
          </button>
        </div>

        {showCreateForm && (
          <div className="create-room-form">
            <form onSubmit={handleCreateRoom}>
              <h3>ルーム作成</h3>
              <div className="form-group">
                <label htmlFor="roomName">ルーム名:</label>
                <input
                  type="text"
                  id="roomName"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="ルーム名を入力"
                  maxLength={30}
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" disabled={!roomName.trim()}>
                  作成
                </button>
                <button type="button" onClick={() => setShowCreateForm(false)}>
                  キャンセル
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="rooms-list">
          <h3>利用可能なルーム ({rooms.length})</h3>
          {rooms.length === 0 ? (
            <p className="no-rooms">現在利用可能なルームはありません</p>
          ) : (
            <div className="rooms-grid">
              {rooms.map((room) => (
                <div key={room.id} className="room-card">
                  <div className="room-header">
                    <h4>{room.name}</h4>
                    <span className="room-status waiting">
                      待機中
                    </span>
                  </div>
                  <div className="room-details">
                    <p>プレイヤー: {room.playerCount}/{room.maxPlayers}</p>
                    <p>作成日時: {new Date(room.createdAt).toLocaleTimeString()}</p>
                  </div>
                  <div className="room-players">
                    <span className="player-tag">
                      {room.playerCount > 0 ? `${room.playerCount}人が参加中` : '空室'}
                    </span>
                  </div>
                  <button 
                    onClick={() => handleJoinRoom(room.id)}
                    disabled={
                      !playerName.trim() || 
                      room.playerCount >= room.maxPlayers
                    }
                    className="join-room-button"
                  >
                    参加
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {roomError && (
          <div className="error-message">
            <p>❌ {roomError}</p>
            <button onClick={clearErrors}>エラーをクリア</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameLobby;