#!/usr/bin/env python3
"""
ポケモンカード画像一括ダウンローダー（スタンドアローン版）
他の人でも実行可能な独立したバージョン

使用方法:
    python pokemon_card_downloader_standalone.py <デッキURL> <保存ディレクトリ>
    
例:
    python pokemon_card_downloader_standalone.py "https://www.pokemon-card.com/deck/confirm.html/deckID/gQggNN-b97I6u-ngg6LQ" ./cards
"""

import asyncio
import aiohttp
import json
import logging
import re
import sys
from pathlib import Path
from typing import List, Dict, Optional
from urllib.parse import urljoin
import argparse

# 依存関係チェック
try:
    from selenium import webdriver
    from selenium.webdriver.common.by import By
    from selenium.webdriver.support.ui import WebDriverWait
    from selenium.webdriver.support import expected_conditions as EC
    from selenium.webdriver.chrome.options import Options
    SELENIUM_AVAILABLE = True
except ImportError:
    SELENIUM_AVAILABLE = False

# ログ設定
def setup_logging(verbose: bool = False):
    """ログ設定"""
    level = logging.DEBUG if verbose else logging.INFO
    logging.basicConfig(
        level=level,
        format='%(asctime)s - %(levelname)s - %(message)s',
        handlers=[
            logging.FileHandler('pokemon_card_download.log', encoding='utf-8'),
            logging.StreamHandler()
        ]
    )
    return logging.getLogger(__name__)

class PokemonCardDownloader:
    """ポケモンカード画像ダウンローダー（スタンドアローン版）"""
    
    def __init__(self, save_directory: str, max_concurrent: int = 3, verbose: bool = False):
        self.save_directory = Path(save_directory)
        self.max_concurrent = max_concurrent
        self.logger = setup_logging(verbose)
        
        # 保存ディレクトリの作成
        self.save_directory.mkdir(parents=True, exist_ok=True)
        
        # 統計情報
        self.stats = {
            'downloaded': 0,
            'skipped': 0,
            'failed': 0,
            'total': 0
        }

    def normalize_filename(self, filename: str) -> str:
        """ファイル名を正規化"""
        filename = re.sub(r'[<>:"/\\|?*]', '_', filename)
        filename = filename.replace(' ', '_')
        filename = re.sub(r'_+', '_', filename)
        filename = filename.strip('_')
        return filename

    def extract_cards_with_selenium(self, url: str) -> List[Dict[str, str]]:
        """Seleniumを使用してカード画像を抽出"""
        if not SELENIUM_AVAILABLE:
            self.logger.error("Seleniumがインストールされていません。pip install seleniumを実行してください")
            return []
            
        self.logger.info("Seleniumでカードデータを抽出中...")
        
        # Chrome オプション設定
        chrome_options = Options()
        chrome_options.add_argument('--headless')
        chrome_options.add_argument('--no-sandbox')
        chrome_options.add_argument('--disable-dev-shm-usage')
        chrome_options.add_argument('--disable-gpu')
        chrome_options.add_argument('--window-size=1920,1080')
        chrome_options.add_argument('--user-agent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36')
        
        try:
            driver = webdriver.Chrome(options=chrome_options)
            driver.get(url)
            
            # ページが完全に読み込まれるまで待機
            WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.TAG_NAME, "img"))
            )
            
            # JavaScript でカード画像を抽出
            card_data = driver.execute_script("""
                const cardImages = document.querySelectorAll('img[alt]');
                const cardData = [];
                
                cardImages.forEach(img => {
                    const altText = img.alt;
                    const src = img.src;
                    
                    // ポケモンカードの画像を判定
                    if (altText && src && 
                        altText !== '' && 
                        altText !== 'マイページ' && 
                        altText !== 'ポケモンカードゲームトレーナーズウェブサイト' && 
                        !altText.includes('枚') &&
                        !altText.includes('LINEで送る') &&
                        !altText.includes('ポスト') &&
                        !altText.includes('ENJOY') &&
                        !altText.includes('CHALLENGE') &&
                        !altText.includes('チャンピオンシップ') &&
                        !altText.includes('プレイヤーズクラブ') &&
                        src.includes('card_images')) {
                        
                        cardData.push({
                            name: altText,
                            url: src
                        });
                    }
                });
                
                return cardData;
            """)
            
            driver.quit()
            
            self.logger.info(f"抽出完了: {len(card_data)}枚のカード")
            return card_data
            
        except Exception as e:
            self.logger.error(f"Seleniumでの抽出に失敗: {e}")
            if 'driver' in locals():
                driver.quit()
            return []

    async def extract_cards_fallback(self, url: str) -> List[Dict[str, str]]:
        """フォールバック: 静的HTML解析"""
        self.logger.info("フォールバック: 静的HTML解析を試行")
        
        async with aiohttp.ClientSession() as session:
            try:
                async with session.get(url, headers={
                    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
                }) as response:
                    if response.status != 200:
                        self.logger.error(f"ページ取得失敗: {response.status}")
                        return []
                    
                    html_content = await response.text()
                    
                    # カード画像URLパターンを検索
                    patterns = [
                        r'https://www\.pokemon-card\.com/assets/images/card_images/large/[^"]*',
                        r'/assets/images/card_images/large/[^"]*'
                    ]
                    
                    card_urls = set()
                    for pattern in patterns:
                        urls = re.findall(pattern, html_content)
                        for url in urls:
                            if not url.startswith('http'):
                                url = urljoin("https://www.pokemon-card.com", url)
                            card_urls.add(url)
                    
                    # URLからカード名を推測
                    card_data = []
                    for card_url in card_urls:
                        # ファイル名からカード名を推測
                        filename = card_url.split('/')[-1]
                        # ファイル名の形式: 数字_タイプ_カード名.jpg
                        match = re.search(r'_[A-Z]_(.+)\.jpg$', filename)
                        if match:
                            card_name = match.group(1)
                            # ローマ字を適当に変換（完全ではない）
                            card_name = card_name.replace('EX', 'ex')
                            card_data.append({
                                'name': card_name,
                                'url': card_url
                            })
                    
                    self.logger.info(f"フォールバック抽出: {len(card_data)}枚")
                    return card_data
                    
            except Exception as e:
                self.logger.error(f"フォールバック抽出失敗: {e}")
                return []

    async def download_single_card(self, session: aiohttp.ClientSession, card_name: str, card_url: str) -> Dict:
        """単一カードをダウンロード"""
        filename = f"{self.normalize_filename(card_name)}.jpg"
        filepath = self.save_directory / filename
        
        # 既存ファイルチェック
        if filepath.exists():
            self.logger.debug(f"既存: {filename}")
            return {'status': 'skipped', 'filename': filename}
        
        try:
            async with session.get(card_url) as response:
                if response.status == 200:
                    content = await response.read()
                    
                    if len(content) < 1000:
                        self.logger.warning(f"ファイルサイズ小: {filename}")
                        return {'status': 'failed', 'filename': filename}
                    
                    with open(filepath, 'wb') as f:
                        f.write(content)
                    
                    self.logger.info(f"✓ {filename} ({len(content):,} bytes)")
                    return {'status': 'success', 'filename': filename, 'size': len(content)}
                else:
                    self.logger.error(f"HTTP {response.status}: {filename}")
                    return {'status': 'failed', 'filename': filename}
                    
        except Exception as e:
            self.logger.error(f"失敗: {filename} - {e}")
            return {'status': 'failed', 'filename': filename}

    async def download_all_cards(self, card_data: List[Dict[str, str]]) -> None:
        """全カードをダウンロード"""
        if not card_data:
            self.logger.error("ダウンロードするカードがありません")
            return
        
        self.stats['total'] = len(card_data)
        self.logger.info(f"ダウンロード開始: {self.stats['total']}枚")
        
        connector = aiohttp.TCPConnector(limit=20)
        async with aiohttp.ClientSession(
            connector=connector,
            headers={'User-Agent': 'PokemonCardDownloader/1.0'},
            timeout=aiohttp.ClientTimeout(total=30)
        ) as session:
            
            semaphore = asyncio.Semaphore(self.max_concurrent)
            
            async def download_with_semaphore(card):
                async with semaphore:
                    result = await self.download_single_card(session, card['name'], card['url'])
                    self.stats[result['status']] += 1
                    return result
            
            tasks = [download_with_semaphore(card) for card in card_data]
            
            # 進捗表示
            for i, task in enumerate(asyncio.as_completed(tasks), 1):
                await task
                if i % 5 == 0 or i == len(tasks):
                    progress = (i * 100) // len(tasks)
                    self.logger.info(f"進捗: {progress:3d}% ({i}/{len(tasks)})")
        
        # 結果表示
        self.logger.info("=" * 50)
        self.logger.info(f"ダウンロード完了: {self.stats['downloaded']}/{self.stats['total']}")
        self.logger.info(f"スキップ: {self.stats['skipped']}, 失敗: {self.stats['failed']}")
        if self.stats['downloaded'] + self.stats['failed'] > 0:
            success_rate = (self.stats['downloaded'] / (self.stats['downloaded'] + self.stats['failed'])) * 100
            self.logger.info(f"成功率: {success_rate:.1f}%")
        self.logger.info("=" * 50)

    async def process_deck_url(self, deck_url: str) -> None:
        """デッキURLを処理してカード画像をダウンロード"""
        self.logger.info(f"処理開始: {deck_url}")
        
        # 1. Seleniumで抽出を試行
        card_data = []
        if SELENIUM_AVAILABLE:
            card_data = self.extract_cards_with_selenium(deck_url)
        
        # 2. フォールバックで静的解析
        if not card_data:
            self.logger.warning("Seleniumが利用できないか、抽出に失敗しました")
            card_data = await self.extract_cards_fallback(deck_url)
        
        # 3. ダウンロード実行
        if card_data:
            await self.download_all_cards(card_data)
        else:
            self.logger.error("カードデータを取得できませんでした")
            self.logger.info("解決方法:")
            self.logger.info("1. pip install selenium でSeleniumをインストール")
            self.logger.info("2. ChromeDriverをインストール")
            self.logger.info("3. ネットワーク接続を確認")

def main():
    """メイン処理"""
    parser = argparse.ArgumentParser(
        description="ポケモンカード画像一括ダウンローダー（スタンドアローン版）",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
使用例:
  python pokemon_card_downloader_standalone.py \\
    "https://www.pokemon-card.com/deck/confirm.html/deckID/gQggNN-b97I6u-ngg6LQ" \\
    ./cards

前提条件:
  pip install aiohttp selenium

推奨:
  ChromeDriverのインストール（自動ダウンロードされる場合あり）
        """
    )
    
    parser.add_argument("url", help="デッキページのURL")
    parser.add_argument("directory", help="保存先ディレクトリ")
    parser.add_argument("-c", "--concurrent", type=int, default=3,
                       help="最大同時接続数（デフォルト: 3）")
    parser.add_argument("-v", "--verbose", action="store_true",
                       help="詳細ログ出力")
    
    args = parser.parse_args()
    
    # 引数検証
    if not args.url.startswith('http'):
        print("エラー: 有効なURLを指定してください")
        return 1
    
    # ダウンローダー実行
    try:
        downloader = PokemonCardDownloader(
            args.directory, 
            args.concurrent, 
            args.verbose
        )
        asyncio.run(downloader.process_deck_url(args.url))
        return 0
        
    except KeyboardInterrupt:
        print("\nユーザーにより中断されました")
        return 130
    except Exception as e:
        print(f"予期しないエラー: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())