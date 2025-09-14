#!/usr/bin/env python3
"""
Playwright MCPを使用したポケモンカード画像ダウンローダー
"""

import asyncio
import aiohttp
import json
import logging
from pathlib import Path
import re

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

# Playwrightから取得したカードデータ（不要な画像を除去）
CARD_DATA = [
    {"name": "リザードンex", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV4a/044638_P_RIZADONEX.jpg"},
    {"name": "リザード", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV4a/044729_P_RIZADO.jpg"},
    {"name": "ヒトカゲ", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SVJL/045801_P_HITOKAGE.jpg"},
    {"name": "ヨルノズク", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV8a/046789_P_YORUNOZUKU.jpg"},
    {"name": "ホーホー", "url": "https://www.pokemon-card.com/assets/images/card_images/large/MA/047867_P_HOHO.jpg"},
    {"name": "ホーホー", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV5K/045200_P_HOHO.jpg"},
    {"name": "ピジョットex", "url": "https://www.pokemon-card.com/assets/images/card_images/large/MA/047866_P_PIJIXYOTTOEX.jpg"},
    {"name": "ポッポ", "url": "https://www.pokemon-card.com/assets/images/card_images/large/MA/047864_P_POPPO.jpg"},
    {"name": "スピンロトム", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV8a/046792_P_SUPINROTOMU.jpg"},
    {"name": "オーガポン いどのめんex", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV8a/046711_P_OGAPONIDONOMENEX.jpg"},
    {"name": "テラパゴスex", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV8a/046797_P_TERAPAGOSUEX.jpg"},
    {"name": "コダック", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV-P/047492_P_KODAKKU.jpg"},
    {"name": "キチキギスex", "url": "https://www.pokemon-card.com/assets/images/card_images/large/MA/047862_P_KICHIKIGISUEX.jpg"},
    {"name": "メタモン", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV-P/046127_P_METAMON.jpg"},
    {"name": "ネストボール", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SVM/046587_T_NESUTOBORU.jpg"},
    {"name": "ハイパーボール", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SVM/046588_T_HAIPABORU.jpg"},
    {"name": "なかよしポフィン", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV8a/046808_T_NAKAYOSHIPOFUIN.jpg"},
    {"name": "テラスタルオーブ", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SVN/047190_T_TERASUTARUOBU.jpg"},
    {"name": "夜のタンカ", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV8a/046812_T_YORUNOTANKA.jpg"},
    {"name": "すごいつりざお", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SVLN/046216_T_SUGOITSURIZAO.jpg"},
    {"name": "カウンターキャッチャー", "url": "https://www.pokemon-card.com/assets/images/card_images/large/MA/047873_T_KAUNTAKIXYATCHIXYA.jpg"},
    {"name": "ふしぎなアメ", "url": "https://www.pokemon-card.com/assets/images/card_images/large/MA/047880_T_FUSHIGINAAME.jpg"},
    {"name": "きらめく結晶(ACE SPEC)", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV8a/046813_T_KIRAMEKUKESSHIXYOU.jpg"},
    {"name": "ふうせん", "url": "https://www.pokemon-card.com/assets/images/card_images/large/MBG/048279_T_FUUSEN.jpg"},
    {"name": "ナンジャモ", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SVM/046614_T_NANJIXYAMO.jpg"},
    {"name": "リーリエの決心", "url": "https://www.pokemon-card.com/assets/images/card_images/large/MBD/048304_T_RIRIENOKESSHIN.jpg"},
    {"name": "アカマツ", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV8a/046824_T_AKAMATSU.jpg"},
    {"name": "ボスの指令", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SVM/046626_T_BOSUNOSHIREI.jpg"},
    {"name": "フトゥー博士のシナリオ", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV8a/046982_T_FUTOUHAKASENOSHINARIO.jpg"},
    {"name": "タケシのスカウト", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV9/047104_T_TAKESHINOSUKAUTO.jpg"},
    {"name": "ブライア", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV8a/046837_T_BURAIA.jpg"},
    {"name": "ゼロの大空洞", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV8a/046843_T_ZERONODAIKUUDOU.jpg"},
    {"name": "基本炎エネルギー", "url": "https://www.pokemon-card.com/assets/images/card_images/large/ENE/046117_E_KIHONHONOOENERUGI.jpg"},
    {"name": "基本水エネルギー", "url": "https://www.pokemon-card.com/assets/images/card_images/large/SV-P/046298_E_KIHONMIZUENERUGI.jpg"}
]

def normalize_filename(filename: str) -> str:
    """ファイル名を正規化"""
    # 特殊文字の置換
    filename = re.sub(r'[<>:"/\\|?*]', '_', filename)
    # スペースをアンダースコアに
    filename = filename.replace(' ', '_')
    # 連続するアンダースコアを単一に
    filename = re.sub(r'_+', '_', filename)
    # 先頭と末尾のアンダースコアを削除
    filename = filename.strip('_')
    
    return filename

async def download_single_card(session, save_directory, card_name, card_url):
    """単一カードをダウンロード"""
    filename = f"{normalize_filename(card_name)}.jpg"
    filepath = save_directory / filename
    
    logger.info(f"ダウンロード開始: {card_name}")
    
    # 既存ファイルのチェック
    if filepath.exists():
        logger.info(f"○ 既存: {filename}")
        return {'status': 'skipped', 'filename': filename}
    
    try:
        async with session.get(card_url) as response:
            if response.status == 200:
                content = await response.read()
                
                # ファイルサイズチェック
                if len(content) < 1000:
                    logger.warning(f"ファイルサイズが小さすぎます: {filename} ({len(content)} bytes)")
                    return {'status': 'failed', 'filename': filename, 'error': 'file_too_small'}
                
                # ファイル保存
                with open(filepath, 'wb') as f:
                    f.write(content)
                
                logger.info(f"✓ 完了: {filename} ({len(content):,} bytes)")
                return {'status': 'success', 'filename': filename, 'size': len(content)}
            else:
                logger.error(f"✗ HTTP {response.status}: {filename}")
                return {'status': 'failed', 'filename': filename, 'error': f'http_{response.status}'}
                
    except Exception as e:
        logger.error(f"✗ 失敗: {filename} - {e}")
        return {'status': 'failed', 'filename': filename, 'error': str(e)}

async def download_all_cards(save_directory_path: str):
    """全カードをダウンロード"""
    save_directory = Path(save_directory_path)
    save_directory.mkdir(parents=True, exist_ok=True)
    
    logger.info(f"保存先ディレクトリ: {save_directory}")
    logger.info(f"カード数: {len(CARD_DATA)}枚")
    
    results = {'success': 0, 'skipped': 0, 'failed': 0, 'details': []}
    
    connector = aiohttp.TCPConnector(limit=10)
    async with aiohttp.ClientSession(
        connector=connector,
        headers={'User-Agent': 'PokemonCardDownloader/1.0'},
        timeout=aiohttp.ClientTimeout(total=30)
    ) as session:
        
        # セマフォで同時接続数を制限
        semaphore = asyncio.Semaphore(3)
        
        async def download_with_semaphore(card):
            async with semaphore:
                result = await download_single_card(session, save_directory, card['name'], card['url'])
                results['details'].append(result)
                results[result['status']] += 1
                return result
        
        # すべてのダウンロードタスクを作成
        tasks = [download_with_semaphore(card) for card in CARD_DATA]
        
        # 進捗表示付きで実行
        total = len(tasks)
        for i, task in enumerate(asyncio.as_completed(tasks), 1):
            await task
            progress = (i * 100) // total
            logger.info(f"進捗: {progress:3d}% ({i:2d}/{total})")
    
    # 結果サマリー
    logger.info("=" * 50)
    logger.info("ダウンロード完了!")
    logger.info(f"総カード数: {len(CARD_DATA)}")
    logger.info(f"ダウンロード成功: {results['success']}")
    logger.info(f"既存ファイルスキップ: {results['skipped']}")
    logger.info(f"ダウンロード失敗: {results['failed']}")
    
    if results['success'] + results['failed'] > 0:
        success_rate = (results['success'] / (results['success'] + results['failed'])) * 100
        logger.info(f"成功率: {success_rate:.1f}%")
    
    logger.info(f"保存先: {save_directory}")
    logger.info("=" * 50)
    
    # 結果をJSONで保存
    report_path = save_directory / 'download_report.json'
    with open(report_path, 'w', encoding='utf-8') as f:
        json.dump({
            'total_cards': len(CARD_DATA),
            'results': results,
            'save_directory': str(save_directory)
        }, f, ensure_ascii=False, indent=2)
    
    logger.info(f"詳細レポート保存: {report_path}")

if __name__ == "__main__":
    import sys
    if len(sys.argv) != 2:
        print("使用方法: python download_cards_playwright.py <保存ディレクトリ>")
        sys.exit(1)
    
    save_dir = sys.argv[1]
    asyncio.run(download_all_cards(save_dir))