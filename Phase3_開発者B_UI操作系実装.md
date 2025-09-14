# Phase3 開発者B: UI・操作系実装

## 概要

- **期間**: 1週間
- **担当**: 開発者B（UI・操作系担当）
- **目標**: ドラッグ&ドロップ、ゲーム画面、バトルUIの実装
- **前提**: Phase2のWebSocket基盤が完了していること
- **方針**: デフォルトデッキでの直感的なゲームUIを実現

## 実装ファイル一覧

### B1. ドラッグ&ドロップシステム

**`src/components/drag/DragProvider.tsx`**
- React DnD Context Provider
- ドラッグ&ドロップの全体管理
- ドラッグ状態の共有
- ドロップエリア間の連携

**`src/components/drag/DraggableCard.tsx`**
- ドラッグ可能なカードコンポーネント
- ドラッグ開始・中・終了の視覚効果
- ドラッグ制限の実装
- カード情報の表示

**`src/components/drag/DropZone.tsx`**
- ドロップエリアコンポーネント
- ホバー時の視覚フィードバック
- ドロップ受け入れ可否の判定
- アニメーション効果

### B2. ゲーム画面レイアウト

**`src/components/areas/HandArea.tsx`**
- 手札エリアの表示・管理
- カード選択機能
- 手札の展開・収縮
- ドロップ対応

**`src/components/areas/FieldArea.tsx`**
- 場エリアの表示・管理
- ポケモン配置スロット
- エネルギー付与表示
- 攻撃対象選択

**`src/components/areas/DeckArea.tsx`**
- 山札・トラッシュエリア
- 残り枚数表示
- ドロー機能UI
- カード履歴表示

### B3. ゲーム制御UI

**`src/components/ui/TurnIndicator.tsx`**
- 現在のターンプレイヤー表示
- ターンフェーズ表示
- ターン交代アニメーション
- プレイヤー状態表示

**`src/components/ui/ActionPanel.tsx`**
- 実行可能アクションボタン群
- ターン終了ボタン
- アクション制限の表示
- 操作ヘルプ・ガイド

**`src/components/ui/PlayerStatus.tsx`**
- プレイヤー名・アバター表示
- アクティブ状態の視覚表示
- 残り山札・手札数表示
- プレイヤー統計情報

### B4. バトル表示システム

**`src/components/battle/PokemonDisplay.tsx`**
- ポケモンカードの詳細表示
- HP・状態の視覚表示
- 攻撃モーション・エフェクト
- エネルギー付与状態表示

**`src/components/battle/BattleInterface.tsx`**
- 攻撃選択UI
- ダメージ表示アニメーション
- バトル結果表示
- 攻撃対象選択機能

**`src/components/battle/GameResultModal.tsx`**
- 勝敗結果の表示
- 対戦統計の表示
- 再戦・退出ボタン
- 結果共有機能（将来対応）

## 技術要件

### 使用技術
- **フレームワーク**: React + TypeScript
- **ドラッグ&ドロップ**: react-dnd
- **スタイリング**: Tailwind CSS
- **アニメーション**: framer-motion
- **状態管理**: Zustand（開発者Aと共通）

### デザイン指針
- **レスポンシブデザイン**: モバイル・デスクトップ対応
- **アクセシビリティ**: ARIA属性、キーボード操作
- **直感的操作**: ドラッグ&ドロップの分かりやすい実装
- **視覚的フィードバック**: 操作結果の明確な表示

## 実装詳細

### ドラッグ&ドロップの流れ
1. `DragProvider.tsx`でDnDコンテキスト提供
2. `DraggableCard.tsx`でカードをドラッグ可能に
3. `DropZone.tsx`でドロップエリアを定義
4. ドロップ時に開発者Aのロジック関数を呼び出し
5. 状態更新後にUI再レンダリング

### ゲーム画面の構成
```
GameBoard
├── PlayerStatus (相手)
├── FieldArea (相手の場)
├── FieldArea (自分の場)  
├── HandArea (自分の手札)
├── DeckArea (山札・トラッシュ)
├── ActionPanel (操作ボタン)
└── TurnIndicator (ターン表示)
```

### バトル表示の流れ
1. `PokemonDisplay.tsx`でポケモンの状態表示
2. 攻撃選択時に`BattleInterface.tsx`を表示
3. ダメージ処理後にアニメーション実行
4. 結果に応じて`GameResultModal.tsx`を表示

## コンポーネント設計例

```tsx
// DraggableCard.tsx
interface DraggableCardProps {
  card: Card;
  canDrag: boolean;
  onDragStart?: () => void;
  onDragEnd?: (result: DropResult) => void;
}

// HandArea.tsx
interface HandAreaProps {
  cards: Card[];
  playerId: string;
  isActive: boolean;
  onCardPlay: (cardId: string, targetZone: string) => void;
}

// BattleInterface.tsx
interface BattleInterfaceProps {
  attackingPokemon: Card;
  defendingPokemon: Card;
  availableAttacks: Attack[];
  onAttackSelect: (attackId: string) => void;
}
```

## スタイリング方針

### カードデザイン
- 実際のポケモンカードに近いデザイン
- ホバー・選択時の視覚効果
- ドラッグ中の半透明効果
- HP残量のプログレスバー

### レイアウト
- 画面サイズに応じた適応的レイアウト
- カードの見やすいサイズ調整
- 重要な情報の優先表示
- 色覚支援対応

### アニメーション
- カード移動の滑らかなトランジション
- ターン交代の分かりやすい表示
- ダメージエフェクト
- 勝利・敗北の演出

## 完了条件

- [ ] 全12ファイルが実装済み
- [ ] ドラッグ&ドロップが直感的に動作
- [ ] ゲーム画面が見やすくレイアウトされている
- [ ] ターン制の表示が分かりやすい
- [ ] バトルUIが楽しく体験できる
- [ ] レスポンシブデザイン対応
- [ ] 基本的なアクセシビリティ対応

## 開発者Aとの連携ポイント

### ロジック関数の呼び出し
```tsx
// 例: カード配置時
const handleCardDrop = (cardId: string, targetZone: string) => {
  const result = playCardFromHand(cardId, targetZone); // 開発者Aの関数
  if (result.success) {
    // UI更新処理
  } else {
    // エラー表示
  }
};
```

### 状態の監視
```tsx
// Zustandストアの購読
const gameState = useGameStore(state => state.gameState);
const currentPlayer = useGameStore(state => state.currentPlayer);
```

### イベントハンドリング
- ドラッグ&ドロップイベント → ロジック関数呼び出し
- ボタンクリック → ターン管理関数呼び出し
- 攻撃選択 → バトル関数呼び出し

## テスト方針

### コンポーネントテスト
- React Testing Libraryでの単体テスト
- ドラッグ&ドロップの動作テスト
- プロップス変更時のレンダリングテスト

### E2Eテスト
- 完全なゲームフローのテスト
- 異なる画面サイズでのテスト
- アクセシビリティテスト

この実装により、Phase3のUI・操作系部分が完成し、開発者Aが実装するゲームロジックと連携して直感的なオンライン対戦UIが提供されます。