"""关卡 1.75：卡片保真 lint——动效实现必须复制自 template/cards/<slug>.tsx。

用法：
  python3 scripts/card_lint.py <工程src目录> [slug,slug,...]
  python3 scripts/card_lint.py --adu [slug,slug,...]
  slug 列表给出时逐一要求存在（从 SHOTBOOK 用到的卡列出）；省略时只查
  <工程src>/cards/ 里已有的文件（此时"漏复制整张卡"查不出来，尽量传全量清单）。

判定：
  1) <工程src>/cards/<slug>.tsx 必须存在——SKILL.md ④ 的实现方式就是
     "复制 tsx 进工程改 CONFIG"，工程里没有这份文件 = 凭卡名手写了简化版
     （回弹/拍击/密度全丢、取景框括号方向画反，2026-08-30 翻车实录）→ FAIL（P1 级）。
  2) 与 skill 的 template/cards/<slug>.tsx 归一化文本相似度 ≥ 0.55
     （difflib；改 CONFIG/theme/文案在容忍内，从零重写过不了）。

template 目录按脚本自身位置解析（scripts/ 的上一级 / template/cards）。

--adu 模式（adu 复刻，设计 §12.3 卡级验收第 3 条）：
  - 工程 tsx = workbench/src/cards/gen/adu-<slug>.tsx（参数化卡，gen-index 注册源）
  - template 副本 = workbench/tplcards/adu-<slug>.tsx（与 template/cards 同步；0.55 相似度）
  - 副本缺失登记为 WARN（M3 铺量门转 FAIL），gen 缺失为 FAIL。
"""
import difflib
import re
import sys
from pathlib import Path

TEMPLATE = Path(__file__).resolve().parent.parent / "template" / "cards"
THRESHOLD = 0.55


def norm(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def check_adu(slugs):
    """adu 复刻模式：gen tsx 存在性（硬）+ tplcards 副本 0.55 相似度（缺副本=WARN）。"""
    root = Path(__file__).resolve().parent.parent
    gen_dir = root / "workbench" / "src" / "cards" / "gen"
    tpl_dir = root / "workbench" / "tplcards"
    if not slugs:
        slugs = sorted(p.stem.replace("adu-", "", 1) for p in gen_dir.glob("adu-*.tsx"))
        print(f"（未传 slug 清单，扫描 gen 目录 {len(slugs)} 张 adu 卡）")
    if not slugs:
        print("FAIL: workbench/src/cards/gen/ 里没有 adu-*.tsx——没有任何复刻卡入库")
        return 1

    bad = 0
    for slug in slugs:
        gen = gen_dir / f"adu-{slug}.tsx"
        if not gen.exists():
            print(f"MISS {slug}: gen 缺 adu-{slug}.tsx（没转写入库）")
            bad += 1
            continue
        tpl = tpl_dir / f"adu-{slug}.tsx"
        if not tpl.exists():
            print(f"WARN {slug}: tplcards 无 adu-{slug}.tsx 副本（M3 铺量门转 FAIL）")
            continue
        ratio = difflib.SequenceMatcher(
            None, norm(tpl.read_text()), norm(gen.read_text())
        ).ratio()
        ok = ratio >= THRESHOLD
        bad += 0 if ok else 1
        print(f"{'OK  ' if ok else 'FAIL'} {slug}: 工程 tsx 存在, 副本相似度 {ratio:.2f}"
              + ("" if ok else f" < {THRESHOLD}"))
    print(f"\n{'PASS' if bad == 0 else 'FAIL'}: adu 卡工程存在性 + 副本保真")
    return 0 if bad == 0 else 1


def main() -> int:
    args = sys.argv[1:]
    if args and args[0] == "--adu":
        slugs = [s.strip() for s in args[1].split(",") if s.strip()] if len(args) > 1 else []
        return check_adu(slugs)

    src = Path(sys.argv[1])
    cards_dir = src / "cards"
    if len(sys.argv) > 2:
        slugs = [s.strip() for s in sys.argv[2].split(",") if s.strip()]
    else:
        slugs = sorted(p.stem for p in cards_dir.glob("*.tsx")) if cards_dir.is_dir() else []
        print(f"（未传 slug 清单，只校验 {cards_dir} 里已有的 {len(slugs)} 份——漏复制的卡查不出来）")
    if not slugs:
        print("FAIL: 工程里没有 src/cards/*.tsx——所有动效都不是从卡片源码复制的")
        return 1

    bad = 0
    for slug in slugs:
        tpl = TEMPLATE / f"{slug}.tsx"
        got = cards_dir / f"{slug}.tsx"
        if not tpl.exists():
            print(f"SKIP {slug}: template 里没有这张卡（slug 拼错？）")
            bad += 1
            continue
        if not got.exists():
            print(f"MISS {slug}: 工程缺 src/cards/{slug}.tsx（没有复制卡源码 = 手写简化版）")
            bad += 1
            continue
        ratio = difflib.SequenceMatcher(
            None, norm(tpl.read_text()), norm(got.read_text())
        ).ratio()
        ok = ratio >= THRESHOLD
        bad += 0 if ok else 1
        print(f"{'OK  ' if ok else 'FAIL'} {slug}: 相似度 {ratio:.2f}"
              + ("" if ok else f" < {THRESHOLD}（改动大到不像同一张卡）"))
    print(f"\n{'PASS' if bad == 0 else 'FAIL'}: {len(slugs) - bad}/{len(slugs)} 张卡保真")
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
