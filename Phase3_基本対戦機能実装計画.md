# Phase3 詳細実装計画 & 2人作業分担

## 概要

- **期間**: 1週間
- **目標**: 基本的なカード操作と対戦機能実装
- **チーム**: 開発者A（ゲームロジック担当）+ 開発者B（UI・操作系担当）
- **前提**: Phase2のWebSocket基盤が完了していること
- **方針**: デフォルトデッキでの基本対戦を実現

## 開発者A: ゲームロジック担当

### A1. カード操作システム
- `src/logic/cardActions.ts` - カードアクション管理
- `src/logic/gameStateManager.ts` - ゲーム状態更新システム  
- `src/logic/placementValidator.ts` - カード配置ルール検証

### A2. ターン管理システム
- `src/logic/turnController.ts` - ターン制御ロジック
- `src/logic/actionPermissions.ts` - アクション権限管理
- `src/logic/playerStateManager.ts` - プレイヤー状態管理

### A3. バトルシステム
- `src/logic/battleEngine.ts` - バトル処理エンジン
- `src/logic/damageCalculator.ts` - ダメージ計算システム
- `src/logic/gameRulesEngine.ts` - 勝敗判定・ルール管理

## 開発者B: UI・操作系担当

### B1. ドラッグ&ドロップシステム
- `src/components/drag/DragProvider.tsx` - ドラッグ&ドロップコンテキスト
- `src/components/drag/DraggableCard.tsx` - ドラッグ可能カード
- `src/components/drag/DropZone.tsx` - ドロップエリア

### B2. ゲーム画面レイアウト
- `src/components/areas/HandArea.tsx` - 手札エリア
- `src/components/areas/FieldArea.tsx` - 場エリア
- `src/components/areas/DeckArea.tsx` - 山札・トラッシュエリア

### B3. ゲーム制御UI
- `src/components/ui/TurnIndicator.tsx` - ターン表示
- `src/components/ui/ActionPanel.tsx` - 操作パネル
- `src/components/ui/PlayerStatus.tsx` - プレイヤー状態表示

### B4. バトル表示システム
- `src/components/battle/PokemonDisplay.tsx` - ポケモン表示
- `src/components/battle/BattleInterface.tsx` - バトルUI
- `src/components/battle/GameResultModal.tsx` - 結果表示

## 作業分担の詳細

### 開発者A（ゲームロジック担当）
**責任範囲**: カード操作、ターン管理、バトルシステム、同期処理
**成果物**:
- A1. カード操作システム（3ファイル）
- A2. ターン管理システム（3ファイル）
- A3. バトルシステム（3ファイル）

### 開発者B（UI・操作系担当）
**責任範囲**: ドラッグ&ドロップ、UI表示、ユーザーインターフェース、アニメーション
**成果物**:
- B1. ドラッグ&ドロップシステム（3ファイル）
- B2. ゲーム画面レイアウト（3ファイル）
- B3. ゲーム制御UI（3ファイル）
- B4. バトル表示システム（3ファイル）

## 完了条件

- [ ] デフォルトデッキでの完全な対戦が可能
- [ ] カードのドラッグ&ドロップが動作
- [ ] ターン制が正しく機能
- [ ] ポケモンバトルが実行できる
- [ ] 勝敗判定が適切に動作