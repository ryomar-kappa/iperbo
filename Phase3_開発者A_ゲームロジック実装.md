# Phase3 開発者A: ゲームロジック実装

## 概要

- **期間**: 1週間
- **担当**: 開発者A（ゲームロジック担当）
- **目標**: カード操作、ターン管理、バトルシステムの実装
- **前提**: Phase2のWebSocket基盤が完了していること
- **方針**: デフォルトデッキでの基本対戦ロジックを実現

## 実装ファイル一覧

### A1. カード操作システム

**`src/logic/cardActions.ts`**
- playCardFromHand() - 手札から場にカード配置
- moveToTrash() - カードをトラッシュに送る  
- drawCard() - 山札からドロー
- shuffleDeck() - 山札シャッフル
- WebSocketでのアクション同期

**`src/logic/gameStateManager.ts`**
- プレイヤー状態の更新・同期
- カード位置管理（手札、場、トラッシュ、山札）
- 操作履歴の記録
- 不正操作の検証

**`src/logic/placementValidator.ts`**
- ポケモンカード配置ルール
- エネルギーカード付与ルール
- 場の状態制限チェック
- ルール違反時のエラー処理

### A2. ターン管理システム

**`src/logic/turnController.ts`**
- ターン開始・終了処理
- プレイヤー交代制御
- ターンフェーズ管理（ドロー・メイン・エンド）
- WebSocketでのターン同期

**`src/logic/actionPermissions.ts`**
- ターン中実行可能アクションの管理
- アクション実行権限チェック
- ターン終了条件の判定
- 相手ターン時の操作制限

**`src/logic/playerStateManager.ts`**
- アクティブプレイヤーの管理
- プレイヤー別権限制御
- プレイヤー情報の同期
- 勝敗状態の管理

### A3. バトルシステム

**`src/logic/battleEngine.ts`**
- ポケモンのHP管理
- ダメージ計算システム
- 状態異常管理（簡易版）
- きぜつ判定・処理

**`src/logic/damageCalculator.ts`**
- 攻撃の実行・処理
- エネルギー消費チェック
- ダメージ量決定
- 攻撃結果の同期

**`src/logic/gameRulesEngine.ts`**
- 勝利条件の判定
- ゲーム終了処理
- 結果データの生成
- 次戦準備機能

## 技術要件

### 使用技術
- **言語**: TypeScript
- **状態管理**: Zustand
- **通信**: WebSocket (socket.io-client)
- **バリデーション**: Zod（推奨）

### 設計指針
- **純粋関数**: 副作用のない関数設計
- **型安全性**: 厳密な型定義
- **テスタビリティ**: 単体テスト可能な設計
- **同期処理**: WebSocketでのリアルタイム同期

## 実装詳細

### カード操作の流れ
1. プレイヤーがカードアクションを実行
2. `placementValidator.ts`でルール検証
3. `cardActions.ts`でアクション処理
4. `gameStateManager.ts`で状態更新
5. WebSocketで相手プレイヤーに同期

### ターン管理の流れ
1. `turnController.ts`でターン開始
2. `actionPermissions.ts`で操作権限制御
3. プレイヤーがアクション実行
4. ターン終了条件チェック
5. `playerStateManager.ts`でプレイヤー交代

### バトルの流れ
1. プレイヤーが攻撃を選択
2. `damageCalculator.ts`でダメージ計算
3. `battleEngine.ts`でHP更新・状態処理
4. `gameRulesEngine.ts`で勝敗判定
5. 結果を相手プレイヤーに同期

## データ構造例

```typescript
// ゲーム状態
interface GameState {
  players: Player[];
  currentTurn: string;
  phase: 'draw' | 'main' | 'end';
  turnCount: number;
}

// プレイヤー状態
interface Player {
  id: string;
  name: string;
  hand: Card[];
  field: Card[];
  deck: Card[];
  trash: Card[];
  prizes: Card[];
}

// カード情報
interface Card {
  id: string;
  name: string;
  type: 'pokemon' | 'trainer' | 'energy';
  hp?: number;
  currentHP?: number;
  attacks?: Attack[];
  energyCost?: EnergyType[];
}
```

## テスト方針

### 単体テスト
- 各ファイルの関数レベルでのテスト
- モックを使用したWebSocket通信テスト
- エラーケースのテスト

### 統合テスト
- カード操作→状態更新→同期の一連の流れ
- ターン管理の正常な動作確認
- バトルシステムの完全なフロー

## 完了条件

- [ ] 全9ファイルが実装済み
- [ ] カードの基本操作が動作（配置、移動、ドロー）
- [ ] ターン制が正しく機能
- [ ] ポケモンバトルが実行可能
- [ ] 勝敗判定が適切に動作
- [ ] WebSocketでリアルタイム同期
- [ ] 単体テストがパス

## 開発者Bとの連携ポイント

### インターフェース定義
- ロジック関数の型定義を先行して作成
- UI側で使用するデータ構造を明確化

### 状態管理の連携
- Zustandストアの構造を合意
- UIから呼び出すロジック関数のAPI設計

### テストデータ
- 開発用のモックデータを共有
- UIテスト用のゲーム状態データを提供

この実装により、Phase3のゲームロジック部分が完成し、開発者Bが実装するUIと連携してオンライン対戦が可能になります。