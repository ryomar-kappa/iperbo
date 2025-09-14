# ポケモンカード画像一括ダウンローダー

サイトのURLと保存ディレクトリのパスから、ポケモンカード画像を自動取得するスクリプト群です。

## 📁 ファイル構成

```
iperbo/
├── pokemon_card_downloader.py           # 基本版ダウンローダー
├── pokemon_card_playwright_downloader.py # Playwright MCP対応版
├── ポケモンカード画像保存手引き.md         # 手引きドキュメント
└── README_pokemon_card_downloader.md    # このファイル
```

## 🚀 クイックスタート

### 1. 基本版の使用

```bash
python pokemon_card_downloader.py "https://www.pokemon-card.com/deck/confirm.html/deckID/DcYJcK-ZEI9Zx-8Kx4ca" -d ./cards
```

### 2. Playwright MCP版の使用（推奨）

```bash
python pokemon_card_playwright_downloader.py "https://www.pokemon-card.com/deck/confirm.html/deckID/DcYJcK-ZEI9Zx-8Kx4ca" -d ./cards -c 3
```

## 📋 必要な環境

### 基本要件
- Python 3.8以上
- aiohttp (`pip install aiohttp`)
- 安定したインターネット接続

### Playwright MCP版の追加要件
- Playwright MCPサーバーが利用可能
- ブラウザ自動化が許可された環境

## 🎯 使用方法詳細

### 基本的なコマンド構文

```bash
python [script_name] [URL] -d [保存ディレクトリ] [オプション]
```

### パラメータ説明

| パラメータ | 必須 | 説明 |
|-----------|------|------|
| `URL` | ✓ | デッキページのURL |
| `-d, --directory` | ✓ | 保存先ディレクトリパス |
| `-c, --concurrent` |  | 最大同時接続数（デフォルト: 5） |
| `--no-report` |  | レポート生成をスキップ |
| `--check-existing` |  | 既存ファイルの確認のみ |

### URL形式の例

```
https://www.pokemon-card.com/deck/confirm.html/deckID/DcYJcK-ZEI9Zx-8Kx4ca
https://www.pokemon-card.com/deck/confirm.html/deckID/AnotherDeckID
```

## 💡 使用例

### 1. 基本的な使用

```bash
# カレントディレクトリのcardsフォルダに保存
python pokemon_card_downloader.py \
  "https://www.pokemon-card.com/deck/confirm.html/deckID/DcYJcK-ZEI9Zx-8Kx4ca" \
  -d ./cards
```

### 2. 高速ダウンロード（同時接続数増加）

```bash
# 同時接続数を10に増やして高速化
python pokemon_card_playwright_downloader.py \
  "https://www.pokemon-card.com/deck/confirm.html/deckID/DcYJcK-ZEI9Zx-8Kx4ca" \
  -d ~/PokemonCards \
  -c 10
```

### 3. 既存ファイルの確認

```bash
# ダウンロードせずに既存ファイルのみ確認
python pokemon_card_downloader.py \
  "dummy_url" \
  -d ./cards \
  --check-only
```

### 4. レポート生成なし（軽量実行）

```bash
# レポートファイルを生成しない
python pokemon_card_playwright_downloader.py \
  "https://www.pokemon-card.com/deck/confirm.html/deckID/DcYJcK-ZEI9Zx-8Kx4ca" \
  -d ./cards \
  --no-report
```

### 5. 絶対パス指定

```bash
# フルパスで保存先を指定
python pokemon_card_downloader.py \
  "https://www.pokemon-card.com/deck/confirm.html/deckID/DcYJcK-ZEI9Zx-8Kx4ca" \
  -d "/Users/username/Documents/PokemonCards"
```

## 📊 出力・ログ

### コンソール出力例

```
2025-01-14 10:30:15 - INFO - 処理開始: https://www.pokemon-card.com/...
2025-01-14 10:30:16 - INFO - 既存ファイル数: 3
2025-01-14 10:30:17 - INFO - カードデータを抽出中: ...
2025-01-14 10:30:18 - INFO - 15枚のカードを発見
2025-01-14 10:30:19 - INFO - カード画像をダウンロード中... (15枚)
2025-01-14 10:30:20 - INFO - ○ 既存: ドラパルトex.jpg
2025-01-14 10:30:21 - INFO - ✓ 完了: なかよしポフィン.jpg (23,456 bytes)
2025-01-14 10:30:22 - INFO - 進捗:  13% (  2/15) - 残り時間: 0:01:30
...
2025-01-14 10:32:15 - INFO - ダウンロード完了!
2025-01-14 10:32:15 - INFO - 総カード数: 15
2025-01-14 10:32:15 - INFO - ダウンロード: 12
2025-01-14 10:32:15 - INFO - 既存スキップ: 3
2025-01-14 10:32:15 - INFO - 成功率: 100.0%
```

### 生成されるファイル

```
cards/
├── ドラパルトex.jpg
├── なかよしポフィン.jpg
├── ...
├── pokemon_card_download.log          # 基本版ログ
├── pokemon_card_playwright_download.log  # Playwright版ログ
└── download_report.json              # ダウンロード結果レポート
```

### レポートファイル例（JSON）

```json
{
  "timestamp": "2025-01-14T10:32:15.123456",
  "total_cards": 15,
  "downloaded": 12,
  "skipped_existing": 3,
  "failed": 0,
  "success_rate": 100.0,
  "save_directory": "/Users/username/cards"
}
```

## 🔧 トラブルシューティング

### よくある問題と解決法

#### 1. 権限エラー

```bash
# エラー例
PermissionError: [Errno 13] Permission denied: '/protected/directory'

# 解決法
mkdir -p ~/PokemonCards
python script.py "URL" -d ~/PokemonCards
```

#### 2. ネットワークエラー

```bash
# タイムアウト・接続エラーの場合、同時接続数を減らす
python script.py "URL" -d ./cards -c 1
```

#### 3. URLエラー

```bash
# 無効なURLエラーの解決
# 正しいURL形式を確認
https://www.pokemon-card.com/deck/confirm.html/deckID/[実際のデッキID]
```

#### 4. ファイル名エラー

スクリプトは自動的に以下の処理を行います：
- 特殊文字 → アンダースコア変換
- スペース → アンダースコア変換
- 不正な文字の除去

### デバッグ用コマンド

```bash
# 詳細ログ出力
python -u script.py "URL" -d ./cards 2>&1 | tee debug.log

# 既存ファイル確認
find ./cards -name "*.jpg" | wc -l

# ファイルサイズチェック
find ./cards -name "*.jpg" -size -1k  # 1KB未満のファイル（破損の可能性）
```

## ⚠️ 注意事項とベストプラクティス

### 法的・倫理的考慮事項

- **著作権遵守**: 個人利用の範囲内で使用してください
- **利用規約確認**: サイトの利用規約を事前に確認
- **適切な利用**: 商用利用や再配布は避けてください

### 技術的推奨事項

- **適切な間隔**: サーバーに負荷をかけないよう同時接続数を調整（推奨: 3-5）
- **定期的な確認**: URL形式やサイト構造の変更に対応
- **バックアップ**: 重要なカードデータは複数箇所に保存
- **容量確認**: 事前にディスク容量を確認（1枚あたり約20-50KB）

### セキュリティ

- **信頼できるソース**: 公式サイトのみを対象とする
- **ログ確認**: 定期的にログファイルを確認
- **アクセス制限**: 必要に応じてファイアウォール設定を調整

## 📈 パフォーマンス最適化

### 推奨設定

```bash
# 一般的な用途（バランス重視）
python script.py "URL" -d ./cards -c 5

# 高速化重視（高性能環境）
python script.py "URL" -d ./cards -c 10

# 安定性重視（低性能環境・制限の厳しいネットワーク）
python script.py "URL" -d ./cards -c 2
```

### 処理時間の目安

| カード枚数 | 同時接続数 | 予想処理時間 |
|-----------|-----------|-------------|
| ~20枚 | 3 | 約30秒 |
| ~50枚 | 5 | 約1-2分 |
| ~100枚 | 8 | 約3-5分 |

## 🔄 アップデート・メンテナンス

### 定期的な確認項目

1. **URLパターンの変更**: ポケモンカード公式サイトの構造変更
2. **画像パスの変更**: `card_images/large/` パスの変更
3. **新しい特殊文字**: ファイル名正規化ルールの追加

### スクリプト更新時の注意

- 既存の設定ファイルをバックアップ
- 新機能のテスト実行
- ログファイルでの動作確認

## 📞 サポート・フィードバック

問題やバグを発見した場合は、以下の情報と共にご報告ください：

- 使用したスクリプト名とバージョン
- エラーメッセージの全文
- 実行時のコマンド
- 環境情報（OS、Pythonバージョン等）
- ログファイルの該当部分

---

**最終更新**: 2025-01-14  
**バージョン**: 1.0  
**対応サイト**: ポケモンカード公式サイト