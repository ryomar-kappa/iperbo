# ポケモンカード画像ダウンローダー セットアップガイド

他の人でも実行可能にするための環境構築手順です。

## 📋 前提条件

- Python 3.8以上
- インターネット接続
- Chrome または Chromiumブラウザ（推奨）

## 🚀 クイックスタート

### 1. リポジトリのダウンロード

```bash
# GitHubからダウンロードした場合
cd Pokemon-main/iperbo

# または、ファイルを手動でダウンロード
# - pokemon_card_downloader_standalone.py
# - このSETUP_GUIDE.md
```

### 2. 必要なライブラリのインストール

```bash
# 基本ライブラリ
pip install aiohttp selenium

# または requirements.txtから（後述）
pip install -r requirements.txt
```

### 3. ChromeDriverのインストール（自動）

最新のSeleniumは自動でChromeDriverをダウンロードします。手動インストールは不要です。

### 4. 実行テスト

```bash
python pokemon_card_downloader_standalone.py \
  "https://www.pokemon-card.com/deck/confirm.html/deckID/gQggNN-b97I6u-ngg6LQ" \
  ./test_cards
```

## 📦 詳細なセットアップ

### A. Python環境の確認

```bash
# Pythonバージョン確認（3.8以上推奨）
python --version
# または
python3 --version

# pipの確認
pip --version
# または
pip3 --version
```

### B. 仮想環境の作成（推奨）

```bash
# 仮想環境作成
python -m venv pokemon_card_env

# 仮想環境の有効化
# Windows:
pokemon_card_env\Scripts\activate
# macOS/Linux:
source pokemon_card_env/bin/activate

# 無効化する場合
deactivate
```

### C. 依存関係のインストール

requirements.txtを作成：

```text
aiohttp>=3.8.0
selenium>=4.15.0
```

インストール実行：

```bash
pip install -r requirements.txt
```

### D. ブラウザの確認

```bash
# Chromeの確認（バージョン表示）
google-chrome --version
# または
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --version

# Chromiumでも可能
chromium --version
```

## 🔧 トラブルシューティング

### 問題1: Seleniumエラー

```
selenium.common.exceptions.WebDriverException
```

**解決方法:**

```bash
# Chromeが正しくインストールされているか確認
which google-chrome
# または
which chromium

# 手動でwebdriver-managerを使用
pip install webdriver-manager
```

### 問題2: パーミッションエラー

```
PermissionError: [Errno 13] Permission denied
```

**解決方法:**

```bash
# 保存ディレクトリの作成
mkdir -p ~/pokemon_cards
chmod 755 ~/pokemon_cards

# 実行時にホームディレクトリを指定
python pokemon_card_downloader_standalone.py "URL" ~/pokemon_cards
```

### 問題3: ネットワークエラー

```
aiohttp.client_exceptions.ClientConnectorError
```

**解決方法:**

```bash
# 同時接続数を減らす
python pokemon_card_downloader_standalone.py "URL" ./cards -c 1

# プロキシ環境の場合、環境変数設定
export HTTP_PROXY=http://proxy.example.com:8080
export HTTPS_PROXY=http://proxy.example.com:8080
```

### 問題4: ChromeDriverバージョン不一致

```
SessionNotCreatedException: session not created
```

**解決方法:**

```bash
# Chromeバージョン確認
google-chrome --version

# Seleniumを最新に更新
pip install --upgrade selenium

# または手動でChromeDriverダウンロード
# https://chromedriver.chromium.org/
```

## 💻 使用方法

### 基本的な使用

```bash
python pokemon_card_downloader_standalone.py \
  "https://www.pokemon-card.com/deck/confirm.html/deckID/[デッキID]" \
  ./保存先ディレクトリ
```

### オプション付き使用

```bash
# 詳細ログ付き
python pokemon_card_downloader_standalone.py \
  "デッキURL" \
  ./cards \
  --verbose

# 同時接続数指定
python pokemon_card_downloader_standalone.py \
  "デッキURL" \
  ./cards \
  --concurrent 5

# ヘルプ表示
python pokemon_card_downloader_standalone.py --help
```

### バッチ処理例

複数のデッキを処理する場合：

```bash
#!/bin/bash
# batch_download.sh

DECKS=(
  "gQggNN-b97I6u-ngg6LQ"
  "AnotherDeckID" 
  "ThirdDeckID"
)

for deck_id in "${DECKS[@]}"; do
  echo "処理中: $deck_id"
  python pokemon_card_downloader_standalone.py \
    "https://www.pokemon-card.com/deck/confirm.html/deckID/$deck_id" \
    "./decks/$deck_id"
done
```

## 🌟 機能

### ✅ 実装済み機能

- [x] 自動カード画像抽出
- [x] 非同期並列ダウンロード  
- [x] 重複ファイルスキップ
- [x] 進捗表示
- [x] エラーハンドリング
- [x] ログ出力
- [x] クロスプラットフォーム対応

### 🔄 フォールバック機能

1. **Selenium（推奨）**: JavaScript実行でカード画像を正確に抽出
2. **静的解析**: Seleniumが使えない場合のフォールバック

### 📊 出力

```
保存先ディレクトリ/
├── カード1.jpg
├── カード2.jpg
├── ...
└── pokemon_card_download.log
```

## ⚠️ 注意事項

### 法的・倫理的配慮

- **個人利用に限定**: 商用利用や再配布は禁止
- **適切なアクセス間隔**: サーバーに負荷をかけないよう配慮
- **利用規約遵守**: ポケモンカード公式サイトの利用規約を確認

### 技術的制限

- **サイト構造変更**: 公式サイトの更新により動作しなくなる可能性
- **レート制限**: 大量アクセスによりIPアドレスが制限される可能性
- **ブラウザ依存**: Chromeが必要（Firefoxは未対応）

## 📞 サポート

### よくある質問

**Q: Macでエラーが出る**
A: Homebrewでのインストールを推奨
```bash
brew install python3
pip3 install aiohttp selenium
```

**Q: Windowsでパスエラー**
A: パスを引用符で囲む
```cmd
python pokemon_card_downloader_standalone.py "URL" "C:\Cards"
```

**Q: カードが取得できない**
A: `--verbose` オプションでデバッグログを確認

### トラブル時の情報収集

問題報告時は以下の情報を含めてください：

```bash
# 環境情報
python --version
pip list | grep -E "(aiohttp|selenium)"
google-chrome --version

# エラーログ
cat pokemon_card_download.log
```

---

**作成日**: $(date '+%Y-%m-%d')  
**対象OS**: Windows, macOS, Linux  
**Pythonバージョン**: 3.8+