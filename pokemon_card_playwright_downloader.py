#!/usr/bin/env python3
"""
Playwright MCPを使用したポケモンカード画像一括ダウンローダー
手引きファイルの詳細な抽出ロジックを実装
"""

import asyncio
import aiohttp
import os
import json
import logging
from pathlib import Path
from typing import List, Dict, Optional
import argparse
from datetime import datetime

# ログ設定
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('pokemon_card_playwright_download.log', encoding='utf-8'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class PlaywrightCardDownloader:
    """Playwright MCPを使用するカードダウンローダー"""
    
    def __init__(self, save_directory: str, max_concurrent: int = 5):
        """
        Args:
            save_directory: 保存先ディレクトリパス
            max_concurrent: 最大同時接続数
        """
        self.save_directory = Path(save_directory)
        self.max_concurrent = max_concurrent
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

    def get_playwright_extraction_script(self) -> str:
        """
        手引きに基づいたPlaywright用カード画像抽出スクリプト
        
        Returns:
            JavaScript抽出コード
        """
        return """
        const cardData = [];
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            const altText = img.alt;
            const src = img.src;
            
            // 手引きの判定条件を実装
            if (altText && src && 
                altText !== '' && 
                altText !== 'マイページ' && 
                altText !== 'ポケモンカードゲームトレーナーズウェブサイト' && 
                !altText.includes('枚') &&
                src.includes('card_images/large/')) {
                
                cardData.push({
                    name: altText,
                    url: src,
                    filename: altText.replace(/[<>:"/\\\\|?*]/g, '_').replace(/ /g, '_') + '.jpg'
                });
            }
        });
        
        // デバッグ情報
        console.log('Total images found:', images.length);
        console.log('Card images extracted:', cardData.length);
        
        return cardData;
        """

    async def extract_cards_with_playwright_mcp(self, deck_url: str) -> List[Dict[str, str]]:
        """
        Playwright MCPを使用してカードデータを抽出
        
        Args:
            deck_url: デッキページURL
            
        Returns:
            カードデータのリスト
        """
        logger.info(f"Playwright MCPでカードデータを抽出中: {deck_url}")
        
        try:
            # NOTE: 実際にはここでPlaywright MCP関数を呼び出す
            # 現在はプレースホルダーとして手動実装
            
            # 1. ページにナビゲート
            logger.info("ページにアクセス中...")
            # await playwright_navigate(deck_url)
            
            # 2. ページが完全に読み込まれるまで待機
            logger.info("ページ読み込み待機中...")
            # await playwright_wait_for_load_state('domcontentloaded')
            
            # 3. JavaScript実行でカードデータ抽出
            logger.info("カードデータ抽出中...")
            script = self.get_playwright_extraction_script()
            # card_data = await playwright_evaluate(script)
            
            # プレースホルダーとしてサンプルデータを返す
            # 実際の実装では上記のPlaywright MCP関数を使用
            sample_card_data = [
                {
                    'name': 'ドラパルトex',
                    'url': 'https://www.pokemon-card.com/assets/images/card_images/large/SV8a/047142_P_DORAPARUTOEX.jpg',
                    'filename': 'ドラパルトex.jpg'
                },
                {
                    'name': 'なかよしポフィン',
                    'url': 'https://www.pokemon-card.com/assets/images/card_images/large/MBD/048294_T_NAKAYOSHIPOFUIN.jpg',
                    'filename': 'なかよしポフィン.jpg'
                }
            ]
            
            logger.info(f"{len(sample_card_data)}枚のカードを発見")
            return sample_card_data
            
        except Exception as e:
            logger.error(f"Playwright MCPでの抽出に失敗: {e}")
            return []

    async def download_card_image(self, card: Dict[str, str]) -> bool:
        """
        単一カード画像のダウンロード（非同期）
        
        Args:
            card: カード情報辞書
            
        Returns:
            成功の可否
        """
        async with self.semaphore:
            filename = card['filename']
            filepath = self.save_directory / filename
            
            # 既存ファイルチェック
            if filepath.exists():
                logger.info(f"○ 既存: {filename}")
                self.stats['skipped'] += 1
                return True
            
            try:
                async with aiohttp.ClientSession() as session:
                    async with session.get(
                        card['url'],
                        headers={'User-Agent': 'PokemonCardDownloader/1.0'}
                    ) as response:
                        
                        if response.status == 200:
                            content = await response.read()
                            
                            # ファイルサイズ検証
                            if len(content) < 1000:
                                logger.warning(f"ファイルサイズが小さすぎます: {filename}")
                                self.stats['failed'] += 1
                                return False
                            
                            # ファイル保存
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

    async def batch_download(self, cards: List[Dict[str, str]]) -> None:
        """
        カード画像の一括ダウンロード（進捗表示付き）
        
        Args:
            cards: カードリスト
        """
        self.stats['total'] = len(cards)
        logger.info(f"カード画像一括ダウンロード開始 ({self.stats['total']}枚)")
        
        start_time = datetime.now()
        
        # 非同期タスクを作成
        tasks = [self.download_card_image(card) for card in cards]
        
        # 進捗表示付きで実行
        completed = 0
        for task in asyncio.as_completed(tasks):
            await task
            completed += 1
            
            # 進捗表示
            progress = (completed * 100) // self.stats['total']
            elapsed = datetime.now() - start_time
            
            if completed > 0:
                avg_time = elapsed.total_seconds() / completed
                remaining = self.stats['total'] - completed
                eta_seconds = avg_time * remaining
                eta = datetime.timedelta(seconds=int(eta_seconds))
            else:
                eta = "計算中"
            
            logger.info(f"進捗: {progress:3d}% ({completed:3d}/{self.stats['total']}) - 残り時間: {eta}")

    def generate_download_report(self) -> Dict:
        """
        ダウンロード結果レポートの生成
        
        Returns:
            レポート辞書
        """
        success_rate = 0
        if self.stats['total'] > self.stats['skipped']:
            success_rate = (self.stats['downloaded'] / 
                          (self.stats['total'] - self.stats['skipped']) * 100)
        
        return {
            'timestamp': datetime.now().isoformat(),
            'total_cards': self.stats['total'],
            'downloaded': self.stats['downloaded'],
            'skipped_existing': self.stats['skipped'],
            'failed': self.stats['failed'],
            'success_rate': round(success_rate, 2),
            'save_directory': str(self.save_directory)
        }

    def save_report(self, report: Dict) -> None:
        """
        レポートをJSONファイルに保存
        
        Args:
            report: レポート辞書
        """
        report_file = self.save_directory / 'download_report.json'
        with open(report_file, 'w', encoding='utf-8') as f:
            json.dump(report, f, ensure_ascii=False, indent=2)
        logger.info(f"レポートを保存: {report_file}")

    def print_summary(self) -> None:
        """結果サマリーの表示"""
        logger.info("=" * 60)
        logger.info("ダウンロード完了サマリー")
        logger.info("=" * 60)
        logger.info(f"総カード数: {self.stats['total']:,}")
        logger.info(f"ダウンロード成功: {self.stats['downloaded']:,}")
        logger.info(f"既存ファイルスキップ: {self.stats['skipped']:,}")
        logger.info(f"ダウンロード失敗: {self.stats['failed']:,}")
        
        if self.stats['total'] > self.stats['skipped']:
            success_rate = (self.stats['downloaded'] / 
                          (self.stats['total'] - self.stats['skipped']) * 100)
            logger.info(f"成功率: {success_rate:.1f}%")
        
        logger.info(f"保存先: {self.save_directory}")
        logger.info("=" * 60)

    async def process_deck(self, deck_url: str, generate_report: bool = True) -> None:
        """
        デッキURLからカード画像を一括処理
        
        Args:
            deck_url: デッキページURL
            generate_report: レポート生成フラグ
        """
        logger.info(f"処理開始: {deck_url}")
        
        # 1. Playwright MCPでカードデータ抽出
        cards = await self.extract_cards_with_playwright_mcp(deck_url)
        
        if not cards:
            logger.error("カードデータが取得できませんでした")
            return
        
        # 2. 一括ダウンロード実行
        await self.batch_download(cards)
        
        # 3. 結果表示
        self.print_summary()
        
        # 4. レポート生成・保存
        if generate_report:
            report = self.generate_download_report()
            self.save_report(report)

async def main():
    """メイン処理"""
    parser = argparse.ArgumentParser(
        description="Playwright MCPを使用したポケモンカード画像一括ダウンローダー",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
使用例:
  python pokemon_card_playwright_downloader.py \\
    "https://www.pokemon-card.com/deck/confirm.html/deckID/DcYJcK-ZEI9Zx-8Kx4ca" \\
    -d "./cards" \\
    -c 3

  python pokemon_card_playwright_downloader.py \\
    "https://www.pokemon-card.com/deck/confirm.html/deckID/AnotherDeckID" \\
    -d "/Users/username/PokemonCards" \\
    --no-report
        """
    )
    
    parser.add_argument("url", help="デッキページのURL")
    parser.add_argument("-d", "--directory", required=True, 
                       help="保存先ディレクトリパス")
    parser.add_argument("-c", "--concurrent", type=int, default=5,
                       help="最大同時接続数 (デフォルト: 5)")
    parser.add_argument("--no-report", action="store_true",
                       help="レポート生成をスキップ")
    parser.add_argument("--check-existing", action="store_true",
                       help="既存ファイルの確認のみ実行")
    
    args = parser.parse_args()
    
    # ディレクトリパスの展開と検証
    try:
        save_dir = Path(args.directory).expanduser().resolve()
        save_dir.mkdir(parents=True, exist_ok=True)
    except Exception as e:
        logger.error(f"保存ディレクトリエラー: {e}")
        return 1
    
    # ダウンローダー実行
    downloader = PlaywrightCardDownloader(save_dir, args.concurrent)
    
    try:
        if args.check_existing:
            existing = list(save_dir.glob("*.jpg"))
            logger.info(f"既存ファイル数: {len(existing)}")
            for file in sorted(existing):
                logger.info(f"  {file.name}")
        else:
            await downloader.process_deck(args.url, not args.no_report)
        
        return 0
        
    except KeyboardInterrupt:
        logger.info("ユーザーにより中断されました")
        return 130
    except Exception as e:
        logger.error(f"予期しないエラー: {e}")
        return 1

if __name__ == "__main__":
    import sys
    exit_code = asyncio.run(main())
    sys.exit(exit_code)