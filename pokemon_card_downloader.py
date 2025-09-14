#!/usr/bin/env python3
"""
ポケモンカード画像一括ダウンロードスクリプト
手引きファイルの内容に基づいて、URLと保存ディレクトリから画像を自動取得
"""

import asyncio
import aiohttp
import os
import re
import json
import logging
from pathlib import Path
from typing import List, Dict, Optional
from urllib.parse import urlparse, urljoin
import argparse
from datetime import datetime

# ログ設定 - デバッグレベルに変更
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(levelname)s - %(funcName)s:%(lineno)d - %(message)s',
    handlers=[
        logging.FileHandler('pokemon_card_download.log', encoding='utf-8'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class PokemonCardDownloader:
    """ポケモンカード画像ダウンローダー"""
    
    def __init__(self, save_directory: str, max_concurrent: int = 5):
        """
        Args:
            save_directory: 保存先ディレクトリパス
            max_concurrent: 最大同時接続数
        """
        self.save_directory = Path(save_directory)
        self.max_concurrent = max_concurrent
        self.session = None
        self.semaphore = asyncio.Semaphore(max_concurrent)
        
        # 保存ディレクトリの作成
        self.save_directory.mkdir(parents=True, exist_ok=True)
        
        # 統計情報
        self.stats = {
            'downloaded': 0,
            'skipped': 0,
            'failed': 0,
            'total': 0
        }

    async def __aenter__(self):
        """async context manager entry"""
        connector = aiohttp.TCPConnector(limit=20)
        self.session = aiohttp.ClientSession(
            connector=connector,
            headers={'User-Agent': 'PokemonCardDownloader/1.0'}
        )
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """async context manager exit"""
        if self.session:
            await self.session.close()

    def normalize_filename(self, filename: str) -> str:
        """
        ファイル名を正規化（手引きの命名規則に基づく）
        
        Args:
            filename: 元のファイル名
            
        Returns:
            正規化されたファイル名
        """
        # 特殊文字の置換
        filename = re.sub(r'[<>:"/\\|?*]', '_', filename)
        # スペースをアンダースコアに
        filename = filename.replace(' ', '_')
        # 連続するアンダースコアを単一に
        filename = re.sub(r'_+', '_', filename)
        # 先頭と末尾のアンダースコアを削除
        filename = filename.strip('_')
        
        return filename

    async def extract_card_data_from_playwright(self, url: str) -> List[Dict[str, str]]:
        """
        Playwright経由でカードデータを抽出
        手引きのJavaScriptロジックを使用
        
        Args:
            url: デッキページURL
            
        Returns:
            カードデータのリスト
        """
        # 実際の実装ではPlaywright MCPを使用
        # ここでは手引きの抽出ロジックをPythonで再現
        
        logger.info(f"カードデータを抽出中: {url}")
        
        try:
            async with self.session.get(url) as response:
                logger.debug(f"HTTPレスポンス: {response.status}")
                logger.debug(f"レスポンスヘッダー: {dict(response.headers)}")
                
                if response.status != 200:
                    logger.error(f"ページの取得に失敗: {response.status}")
                    return []
                
                html_content = await response.text()
                logger.debug(f"HTMLコンテンツサイズ: {len(html_content)} 文字")
                logger.debug(f"HTMLの最初の500文字: {html_content[:500]}")
                
                # すべてのimg要素を抽出してデバッグ
                all_img_pattern = r'<img[^>]*>'
                all_imgs = re.findall(all_img_pattern, html_content)
                logger.debug(f"見つかったimg要素数: {len(all_imgs)}")
                
                for i, img in enumerate(all_imgs):
                    logger.debug(f"img[{i}]: {img}")
                
                # 簡易的な画像URL抽出（実際にはPlaywrightを使用すべき）
                card_pattern = r'<img[^>]+src="([^"]*card_images/large/[^"]*)"[^>]+alt="([^"]*)"'
                matches = re.findall(card_pattern, html_content)
                logger.debug(f"card_images/large/ パターンマッチ数: {len(matches)}")
                
                # より柔軟なパターンも試す
                flexible_pattern = r'<img[^>]+src="([^"]*)"[^>]+alt="([^"]*)"'
                flexible_matches = re.findall(flexible_pattern, html_content)
                logger.debug(f"全img要素のsrc/altマッチ数: {len(flexible_matches)}")
                
                card_data = []
                for src, alt in matches:
                    logger.debug(f"検証中 - src: {src}, alt: {alt}")
                    
                    if (alt and alt != '' and 
                        'マイページ' not in alt and
                        'ポケモンカードゲームトレーナーズウェブサイト' not in alt and
                        '枚' not in alt):
                        
                        # 相対URLの場合は絶対URLに変換
                        if not src.startswith('http'):
                            src = urljoin(url, src)
                        
                        logger.debug(f"カード追加: {alt} -> {src}")
                        card_data.append({
                            'name': alt,
                            'url': src
                        })
                    else:
                        logger.debug(f"カードスキップ: {alt} (除外条件に該当)")
                
                # 柔軟なパターンで追加のカードを探す
                if len(card_data) == 0:
                    logger.warning("card_images/large/ パターンでカードが見つからなかったので、より柔軟なパターンを試します")
                    for src, alt in flexible_matches:
                        if ('card_images' in src and alt and alt != '' and 
                            'マイページ' not in alt and
                            'ポケモンカードゲームトレーナーズウェブサイト' not in alt and
                            '枚' not in alt):
                            
                            if not src.startswith('http'):
                                src = urljoin(url, src)
                            
                            logger.debug(f"柔軟パターンでカード追加: {alt} -> {src}")
                            card_data.append({
                                'name': alt,
                                'url': src
                            })
                
                logger.info(f"{len(card_data)}枚のカードを発見")
                return card_data
                
        except Exception as e:
            logger.error(f"カードデータの抽出に失敗: {e}")
            return []

    async def download_single_card(self, card_name: str, card_url: str) -> bool:
        """
        単一カードの画像をダウンロード
        
        Args:
            card_name: カード名
            card_url: 画像URL
            
        Returns:
            ダウンロード成功の可否
        """
        async with self.semaphore:
            filename = f"{self.normalize_filename(card_name)}.jpg"
            filepath = self.save_directory / filename
            
            logger.debug(f"ダウンロード開始: {card_name}")
            logger.debug(f"ファイル名: {filename}")
            logger.debug(f"保存パス: {filepath}")
            logger.debug(f"画像URL: {card_url}")
            
            # 既存ファイルのチェック
            if filepath.exists():
                logger.info(f"○ 既存: {filename}")
                self.stats['skipped'] += 1
                return True
            
            try:
                logger.debug(f"HTTP GETリクエスト送信: {card_url}")
                async with self.session.get(card_url) as response:
                    logger.debug(f"レスポンス受信: {response.status}")
                    logger.debug(f"Content-Type: {response.headers.get('Content-Type', 'unknown')}")
                    
                    if response.status == 200:
                        content = await response.read()
                        logger.debug(f"データ読み込み完了: {len(content)} bytes")
                        
                        # ファイルサイズチェック（破損ファイル対策）
                        if len(content) < 1000:  # 1KB未満は破損の可能性
                            logger.warning(f"ファイルサイズが小さすぎます: {filename} ({len(content)} bytes)")
                            self.stats['failed'] += 1
                            return False
                        
                        # ファイル保存
                        logger.debug(f"ファイル保存中: {filepath}")
                        with open(filepath, 'wb') as f:
                            f.write(content)
                        
                        logger.info(f"✓ 完了: {filename} ({len(content):,} bytes)")
                        self.stats['downloaded'] += 1
                        return True
                    else:
                        logger.error(f"✗ HTTP {response.status}: {filename}")
                        self.stats['failed'] += 1
                        return False
                        
            except Exception as e:
                logger.error(f"✗ 失敗: {filename} - {e}")
                self.stats['failed'] += 1
                return False

    async def download_cards(self, card_data: List[Dict[str, str]]) -> None:
        """
        カード画像の一括ダウンロード
        
        Args:
            card_data: カードデータのリスト
        """
        self.stats['total'] = len(card_data)
        logger.info(f"カード画像をダウンロード中... ({self.stats['total']}枚)")
        
        # 進捗表示用
        start_time = datetime.now()
        
        # 非同期でダウンロード実行
        tasks = [
            self.download_single_card(card['name'], card['url'])
            for card in card_data
        ]
        
        # 進捗表示付きで実行
        for i, task in enumerate(asyncio.as_completed(tasks), 1):
            await task
            progress = (i * 100) // self.stats['total']
            elapsed = datetime.now() - start_time
            eta = elapsed * (self.stats['total'] - i) / i if i > 0 else "計算中"
            
            logger.info(f"進捗: {progress}% ({i}/{self.stats['total']}) - 残り時間: {eta}")

    def print_stats(self) -> None:
        """統計情報を表示"""
        logger.info("=" * 50)
        logger.info("ダウンロード完了!")
        logger.info(f"総カード数: {self.stats['total']}")
        logger.info(f"ダウンロード: {self.stats['downloaded']}")
        logger.info(f"既存スキップ: {self.stats['skipped']}")
        logger.info(f"失敗: {self.stats['failed']}")
        logger.info(f"成功率: {(self.stats['downloaded'] / max(self.stats['total'] - self.stats['skipped'], 1) * 100):.1f}%")
        logger.info("=" * 50)

    def check_existing_files(self) -> List[str]:
        """既存ファイルの確認"""
        existing_files = list(self.save_directory.glob("*.jpg"))
        logger.info(f"既存ファイル数: {len(existing_files)}")
        return [f.name for f in existing_files]

    async def process_deck_url(self, deck_url: str) -> None:
        """
        デッキURLを処理してカード画像をダウンロード
        
        Args:
            deck_url: デッキページのURL
        """
        logger.info(f"処理開始: {deck_url}")
        
        # 既存ファイルの確認
        self.check_existing_files()
        
        # カードデータの抽出
        card_data = await self.extract_card_data_from_playwright(deck_url)
        
        if not card_data:
            logger.error("カードデータが取得できませんでした")
            return
        
        # 画像のダウンロード
        await self.download_cards(card_data)
        
        # 統計情報の表示
        self.print_stats()

async def main():
    """メイン処理"""
    parser = argparse.ArgumentParser(description="ポケモンカード画像一括ダウンローダー")
    parser.add_argument("url", help="デッキページのURL")
    parser.add_argument("-d", "--directory", required=True, help="保存先ディレクトリ")
    parser.add_argument("-c", "--concurrent", type=int, default=5, help="最大同時接続数")
    parser.add_argument("--check-only", action="store_true", help="既存ファイルの確認のみ")
    
    args = parser.parse_args()
    
    # URLの検証
    parsed_url = urlparse(args.url)
    if not parsed_url.scheme or not parsed_url.netloc:
        logger.error("無効なURLです")
        return
    
    # ディレクトリの検証
    try:
        save_dir = Path(args.directory).expanduser().resolve()
        if not save_dir.parent.exists():
            logger.error(f"親ディレクトリが存在しません: {save_dir.parent}")
            return
    except Exception as e:
        logger.error(f"ディレクトリパスエラー: {e}")
        return
    
    # ダウンローダーを実行
    async with PokemonCardDownloader(args.directory, args.concurrent) as downloader:
        if args.check_only:
            downloader.check_existing_files()
        else:
            await downloader.process_deck_url(args.url)

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("処理が中断されました")
    except Exception as e:
        logger.error(f"予期しないエラー: {e}")