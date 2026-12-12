# -*- coding: utf-8 -*-
"""
adu_manifest_to_doc.py — 按 manifest 生成卡文档骨架（开发计划 M2 任务 5 落地）

产出：docs/adu动效卡复刻/references/cards/<slug>.md（slug 与 gen tsx / demos 一致）
  - 头部：MIT 署名 + 来源（pack@version units/<slug>.js + 闭包哈希）
  - 卡信息：manifest scenes[].id 的 start/end/duration、双画幅基准、hostMode（若有）
  - 5 类人工补全占位：转写要点 / 双画幅对照结果 / sfx 挂载 / 差异与豁免登记 / 待办
同名跨包卡共用一篇骨架（皮肤差异在文档内分节）。

用法（工作目录=项目根）：
  python scripts/adu_manifest_to_doc.py                    # 默认 editorial 全部卡
  python scripts/adu_manifest_to_doc.py --pack vibrant     # 指定包
  python scripts/adu_manifest_to_doc.py --slug claim-and-response  # 指定卡
已存在文档不覆盖（--force 覆盖）。
"""
import hashlib
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VENDORED = ROOT / "workbench" / "_adu"
CLOSURE = ROOT / "docs" / "adu动效卡复刻" / "00-M0" / "02-依赖闭包清单.json"
OUT_DIR = ROOT / "docs" / "adu动效卡复刻" / "references" / "cards"

PACK_ALIAS = {
    "editorial": "editorial-performance",
    "vibrant": "vibrant-color-performance",
    "vivid": "vivid-sticker-performance",
    "doubao": "doubao-console-performance",
    "kinetic": "kinetic-performance",
    "stage": "stage-performance",
    "classic": "classic-performance",
    "continuous": "continuous-performance",
    "paper-ball": "paper-ball-performance",
    "paper-balance": "paper-balance",
}

# 卡→来源 start/end（manifest scenes 同名字段；缺省回退读 manifest）
START_END = {
    "claim-and-response": (0.0, 15.466),
    "evidence-and-focus": (68.6, 84.3),
}


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def load_closure() -> dict:
    with open(CLOSURE, "r", encoding="utf-8") as f:
        rows = json.load(f)
    return {(r["pack"], r["version"], r["rel"]): r["sha256"] for r in rows}


def scene_meta(pack, slug):
    """从 manifest.json 提取该卡场景信息（start/end/duration/hostMode）"""
    try:
        with open(VENDORED / PACK_ALIAS[pack] / "manifest.json", "r", encoding="utf-8") as f:
            man = json.load(f)
    except Exception:
        return None
    for scene in man.get("scenes", []) or man.get("cards", []):
        if scene.get("id") == slug or scene.get("name") == slug:
            return scene
    return None


def main() -> int:
    args = sys.argv[1:]
    pack = None
    slug_only = None
    force = "--force" in args
    if "--pack" in args:
        pack = args[args.index("--pack") + 1]
    if "--slug" in args:
        slug_only = args[args.index("--slug") + 1]

    closure = load_closure()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    if pack is None and slug_only is None:
        packs = list(PACK_ALIAS.keys())
    elif pack is not None:
        packs = [pack]
    else:
        packs = list(PACK_ALIAS.keys())

    generated = 0
    for p in packs:
        if p not in PACK_ALIAS:
            print(f"SKIP 未知包 {p}（可用: {', '.join(PACK_ALIAS)}）")
            continue
        ver = None
        unit_dir = VENDORED / PACK_ALIAS[p]
        if unit_dir.is_dir():
            vers = [d.name for d in unit_dir.iterdir() if d.is_dir() and d.name != "manifest.json"]
            ver = sorted(vers)[-1] if vers else None
        if ver is None:
            print(f"SKIP {p}: vendored 无版本目录")
            continue
        units = sorted(u.name[:-3] for u in (unit_dir / ver / "units").glob("*.js")) if (unit_dir / ver / "units").is_dir() else []
        if slug_only:
            units = [u for u in units if u == slug_only]
        for slug in units:
            out = OUT_DIR / f"{slug}.md"
            if out.exists() and not force:
                print(f"SKIP {out.name}: 已存在（--force 覆盖）")
                continue
            rel = f"units/{slug}.js"
            hsh = closure.get((PACK_ALIAS[p], ver, rel), "?")
            meta = scene_meta(p, slug)
            se = START_END.get(slug, (None, None))
            start = meta.get("start", se[0]) if meta else se[0]
            end = meta.get("end", se[1]) if meta else se[1]
            dur = meta.get("duration") if meta else None
            host = meta.get("hostMode", "?") if meta else "?"

            body = f"""# {slug} · adu 复刻卡文档

> MIT 归属声明：本卡为 `{PACK_ALIAS[p]}@{ver}` 上游 `units/{slug}.js` 的复刻转写（vendored 冻结，sha256 `{hsh[:12] if hsh != '?' else '?'}…`），
> 代码结构/动效公式/文案口径照上游，复刻工程与工具链归本项目。生成于 {date.today().isoformat()}，由 `scripts/adu_manifest_to_doc.py` 产出骨架。

## 卡信息

| 项 | 值 |
|---|---|
| 来源 | `{PACK_ALIAS[p]}@{ver}` · `units/{slug}.js` |
| source.start / end | `{start}` / `{end}` |
| duration（上游秒） | `{dur if dur is not None else '（待读 manifest）'}` |
| hostMode | `{host}` |

## 转写要点（人工补全）

- （占位）动效公式如何内联、portrait 竖屏几何特例、字号/坐标换算规则。

## 双画幅对照结果（人工补全）

- 横屏 1920×1080：壳 vs workbench 同时刻 3 帧 diff%（缺省按设计 §12 验收门记录）。
- 竖屏 1080×1920：同上。
- derived layout 方向按 §12 豁免规则标注并登记。

## sfx 挂载（人工补全）

- cue 表来源：`docs/adu动效卡复刻/00-M0/05-sfx缺口清单.md`；挂载依据以该表为准（FR-4/FR-6）。

## 差异与豁免登记（人工补全）

- （占位）与上游的已知差异（30fps 采样、字体回退、②类资产占位等）逐条登记。

## 待办

- （占位）M3 铺量门：template 副本、cardpreviews/cardthumbs 资产、批次验收。
"""
            out.write_text(body, encoding="utf-8")
            print(f"生成 {out.relative_to(ROOT).as_posix()}")
            generated += 1

    print(f"\n[adu_manifest_to_doc] 生成 {generated} 篇卡文档骨架 -> {OUT_DIR.as_posix()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
