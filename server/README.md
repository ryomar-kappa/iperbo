# Pokemon Card Game Server

Phase2で実装されたポケモンカードゲームの完全なサーバーシステム。

## 🚀 機能概要

### ✅ 実装済み機能

#### 1. 基本サーバー機能
- **Express + Socket.io サーバー**: ポート3001で動作
- **CORS設定**: フロントエンド接続対応
- **ヘルスチェック**: GET `/` エンドポイント
- **統計情報**: GET `/stats` エンドポイント

#### 2. ルーム管理システム (`roomManager.js`)
- ルーム作成・参加・退出機能
- 最大2人制限の実装
- ルーム状態管理（waiting, playing, finished）
- 自動ホスト移譲機能
- ルーム一覧取得

#### 3. ゲーム状態管理 (`gameState.js`)
- プレイヤー状態管理（HP、手札、場、デッキ）
- ターン制システム
- 勝利条件チェック
- プレイヤー専用ビュー（プライベート情報保護）
- ゲーム進行フェーズ管理

#### 4. ゲーム同期システム (`gameSync.js`)
- リアルタイム状態同期
- 差分更新システム
- イベントブロードキャスト
- 同期キューシステム
- 不整合検出・修復

#### 5. イベント処理システム (`eventHandlers.js`)
- ゲーム開始・終了処理
- プレイヤーアクション処理
- ターン変更処理
- バリデーションシステム
- 不正行為検出

#### 6. デッキ管理システム (`deckManager.js`)
- 2つのデフォルトデッキ（サーナイト・ドラパルト）
- デッキ初期化・配布
- カードシャッフル機能
- 初期手札・サイド配布
- デッキ状態管理

#### 7. 接続管理システム (`connectionManager.js`)
- 接続プール管理
- ハートビート・タイムアウト処理
- 再接続処理改善
- 接続品質監視
- 遅延測定・品質評価

#### 8. エラー処理システム (`errorHandler.js`)
- 包括的エラーハンドリング
- 自動復旧システム
- エラー分類・ログ記録
- クライアント通知
- 保護モード機能

## 🎯 WebSocket イベント一覧

### クライアント → サーバー
```javascript
// 基本接続
socket.emit('ping', data);
socket.emit('heartbeat-response', data);

// ルーム操作
socket.emit('create-room', { roomName });
socket.emit('join-room', { roomId });
socket.emit('leave-room');
socket.emit('get-rooms');

// ゲーム操作
socket.emit('player-ready');
socket.emit('get-game-state');
socket.emit('game-start', data);
socket.emit('game-end', data);
socket.emit('player-action', { actionType, actionData });
socket.emit('turn-change', data);
```

### サーバー → クライアント
```javascript
// 接続関連
socket.on('connected', data);
socket.on('connection-established', data);
socket.on('heartbeat', data);
socket.on('connection-warning', data);

// ルーム関連
socket.on('room-created', room);
socket.on('room-joined', room);
socket.on('player-joined', data);
socket.on('player-left', data);
socket.on('room-list', rooms);
socket.on('room-list-updated', rooms);

// ゲーム関連
socket.on('game-started', snapshot);
socket.on('game-ended', data);
socket.on('game-state-sync', playerView);
socket.on('game-event', eventData);
socket.on('player-ready-status', data);

// エラー関連
socket.on('error-notification', error);
socket.on('action-error', error);
socket.on('action-success', result);
```

## 🗄️ デッキ構成

### サーナイトデッキ
- **メインポケモン**: サーナイトex × 2
- **進化ライン**: ラルトス × 2, キルリア × 2
- **サポート**: フワンテ × 2
- **エネルギー**: 基本悪エネルギー × 7, 基本超エネルギー × 6
- **トレーナー**: 博士の研究、ボスの指令、各種ボール、道具

### ドラパルトデッキ
- **メインポケモン**: ドラパルトex × 2
- **進化ライン**: ドラメシヤ × 2, ドロンチ × 2
- **サポートポケモン**: ヨノワール系, ラティアスex等
- **エネルギー**: 基本炎エネルギー × 7, 基本超エネルギー × 5, 特殊エネルギー × 2
- **トレーナー**: 博士の研究、タケシのスカウト、各種サポート

## 🔧 セットアップ・起動

```bash
# サーバーディレクトリに移動
cd server

# 依存関係インストール
npm install

# サーバー起動
npm start
# または
node index.js
```

## 📊 監視・デバッグ

### 統計情報エンドポイント
```
GET http://localhost:3001/stats
```

レスポンス例:
```json
{
  "server": {
    "uptime": 123.45,
    "memory": { "rss": 50000000 },
    "timestamp": "2024-01-15T10:30:00.000Z"
  },
  "rooms": {
    "totalRooms": 5,
    "waitingRooms": 2,
    "playingRooms": 3
  },
  "connections": {
    "activeConnections": 8,
    "averageLatency": 45
  },
  "errors": {
    "total": 2,
    "recovered": 2,
    "critical": 0
  }
}
```

### ログ監視
```bash
# サーバーログ監視
tail -f server.log

# エラーログ確認
grep "ERROR" server.log
```

## 🏗️ アーキテクチャ構成

```
server/
├── index.js              # メインサーバー
├── roomManager.js         # ルーム管理
├── gameState.js          # ゲーム状態管理
├── gameSync.js           # 同期システム
├── eventHandlers.js      # イベント処理
├── deckManager.js        # デッキ管理
├── connectionManager.js  # 接続管理
├── errorHandler.js       # エラー処理
├── package.json          # 依存関係
└── README.md            # このファイル
```

## 🚦 システム状態確認

サーバー起動時のステータス表示:
```
=== System Status ===
✅ Room Management System
✅ Game State Management  
✅ WebSocket Connection Manager
✅ Event Handlers
✅ Deck Management System
✅ Game Synchronization
✅ Error Handling System
====================
```

## 🔗 Phase3への引き継ぎ

### 準備完了項目
- [x] WebSocket通信基盤構築
- [x] ルーム管理システム完成
- [x] 基本ゲーム状態管理
- [x] デッキシステム構築
- [x] エラーハンドリング体制
- [x] 接続安定化機能

### Phase3で実装予定
- カード操作UI統合
- ドラッグ&ドロップ機能
- 詳細ゲームルール実装
- エフェクト・アニメーション
- ゲーム進行管理

## 📝 開発者メモ

- **ポート**: 3001 (フロントエンドは5173)
- **デバッグ**: `/stats` エンドポイントで全システム状態確認可能
- **ログ**: コンソールに詳細ログ出力
- **エラー処理**: 自動復旧機能により高い可用性を実現
- **拡張性**: モジュール設計により機能追加が容易

開発者A担当のPhase2サーバー実装が完全に完了しました。🎉