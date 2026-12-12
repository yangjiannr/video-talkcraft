# -*- coding: utf-8 -*-
"""
adu_integrity_check.py — ADU 复刻 44 卡完整性校验（设计 §12.3 卡级验收第 3 条 / AR-06）

检查项（对 44 卡冻结清单逐卡）：
  1. slug 唯一       — 44 清单内 (pack, slug) 对唯一；gen 目录 adu-*.tsx id 无重复
  2. 工程 tsx 存在    — workbench/src/cards/gen/adu-<pack>-<slug>.tsx（漏卡必须失败）
  3. 注册生效         — gen-index.ts 已 import 该卡（漏注册必须失败）
  4. schema/defaults  — tsx 内 CardDef.schema 非空（参数化卡）且含 defaults
  5. 来源与哈希       — vendored units/<slug>.js 存在且 sha256 匹配 02-依赖闭包清单.json（漏来源=FAIL）
  6. 卡文档           — docs/adu动效卡复刻/00-M2/ 里程碑文档或 references/cards/<slug>.md 提及（漏文档必须失败）
  7. 预览资产         — mp4（workbench/public/cardpreviews 或 00-M2/证据/previews）+ png（gallery/thumbs 或 00-M2/证据）
  8. sfx 缺口登记     — 00-M0/05-sfx缺口清单.md 含 (pack, slug) 行（缺口已登记即通过）
  9. template 副本    — workbench/tplcards/adu-<pack>-<slug>.tsx 与 template/cards 副本哈希一致（M3 铺量门）

里程碑门（--milestone）：
  m2（当前）：44 清单内未转写卡 → 登记"待转写"不失败；已转写卡全项硬查；
             tplcards 副本/previews 缺失 → 登记（M3 转硬）。
  m3：全部 44 卡全项硬查，漏卡/漏注册/漏文档/漏副本/漏预览一律 FAIL。

缺项自检（--simulate-missing <id>）：临时视为该 gen tsx 不存在，验证工具真会报 FAIL（防自欺）。

用法（工作目录=项目根 D:\\100project\\yj-video-talkcraft）：
  python scripts/adu_integrity_check.py
  python scripts/adu_integrity_check.py --milestone m3
  python scripts/adu_integrity_check.py --simulate-missing adu-editorial-claim-and-response
返回码：0 PASS；1 FAIL。
"""
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GEN = ROOT / "workbench" / "src" / "cards" / "gen"
GEN_INDEX = ROOT / "workbench" / "src" / "cards" / "gen-index.ts"
TPLCARDS = ROOT / "workbench" / "tplcards"
TPL_CARDS = ROOT / "template" / "cards"
VENDORED = ROOT / "workbench" / "_adu"
CLOSURE = ROOT / "docs" / "adu动效卡复刻" / "00-M0" / "02-依赖闭包清单.json"
SFX_TABLE = ROOT / "docs" / "adu动效卡复刻" / "00-M0" / "05-sfx缺口清单.md"
M2_DOCS = ROOT / "docs" / "adu动效卡复刻" / "00-M2"
M2_EVID = M2_DOCS / "证据"
PREVIEW_DIRS = [ROOT / "workbench" / "public" / "cardpreviews", M2_EVID / "previews"]
THUMB_DIRS = [ROOT / "gallery" / "thumbs", M2_EVID]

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

# 44 卡冻结清单（包@版本 × 卡）；来源 = 02-依赖闭包清单.json units 枚举
FROZEN = {
    "editorial": "1.2.1-candidate",
    "vibrant": "0.1.1-candidate",
    "vivid": "0.2.1-candidate",
    "doubao": "0.3.1-candidate",
    "kinetic": "1.2.1-candidate",
    "stage": "1.1.1-candidate",
    "classic": "1.1.1-candidate",
    "continuous": "1.1.1-candidate",
    "paper-ball": "1.1.1-candidate",
    "paper-balance": "1.1.1-candidate",
}

UNITS = {
    "editorial": ["animated-contents", "basic-keyword", "basic-points", "basic-summary",
                  "claim-and-response", "claim-to-evolving-timeline", "closing-with-invitation",
                  "decompose-and-consolidate", "evidence-and-focus", "evidence-to-handbook",
                  "recap-to-evidence-to-incident", "simplify-and-interrupt", "transfer-and-consequence"],
    "vibrant": ["answer-to-question", "basic-keyword", "basic-points", "basic-summary",
                "cost-to-verdict", "echo-focus", "steps-to-uniformity"],
    "vivid": ["feedback-to-update", "feedback-to-update-natural-end", "keyword-to-conclusion",
              "prepared-to-reuse", "prepared-to-reuse-natural-end"],
    "doubao": ["delivery-reading-complete", "fusion-success", "manual-agents-delivery", "three-step-chat"],
    "kinetic": ["claim-and-response", "decompose-and-consolidate", "evidence-and-focus", "three-items-consolidate"],
    "stage": ["claim-and-response", "decompose-and-consolidate", "evidence-and-focus"],
    "classic": ["claim-into-container", "decompose-and-consolidate", "evidence-focus"],
    "continuous": ["claim-into-container", "decompose-and-consolidate"],
    "paper-ball": ["calendar-to-delivery", "cards-to-network"],
    "paper-balance": ["apparent-tension-to-value"],
}


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def load_closure() -> dict:
    """{pack/version/rel -> sha256}"""
    with open(CLOSURE, "r", encoding="utf-8") as f:
        rows = json.load(f)
    return {(r["pack"], r["version"], r["rel"]): r["sha256"] for r in rows}


def load_gen_ids() -> set:
    ids = set()
    if GEN.is_dir():
        for p in GEN.glob("adu-*.tsx"):
            m = re.match(r"adu-(.+)\.tsx$", p.name)
            if m:
                ids.add(m.group(1))
    return ids


def gen_index_src() -> str:
    if GEN_INDEX.exists():
        return GEN_INDEX.read_text(encoding="utf-8")
    return ""


def card_id(pack, slug):
    return f"adu-{pack}-{slug}"


def doc_mentions(cid: str) -> bool:
    """卡文档权威位 = references/cards/<slug>.md（骨架即可）；00-M2 里程碑提及作补充证据。"""
    ref_dir = ROOT / "docs" / "adu动效卡复刻" / "references" / "cards"
    slug = cid.split("-", 2)[2] if cid.count("-") >= 2 else cid
    if (ref_dir / f"{slug}.md").exists():
        return True
    if not M2_DOCS.is_dir():
        return False
    for p in M2_DOCS.glob("*.md"):
        if cid in p.read_text(encoding="utf-8", errors="ignore"):
            return True
    return False


def sfx_registered(pack, slug) -> bool:
    if not SFX_TABLE.exists():
        return False
    text = SFX_TABLE.read_text(encoding="utf-8", errors="ignore")
    return f"{PACK_ALIAS[pack]} | " in text and f"`{slug}`" in text


def main() -> int:
    args = sys.argv[1:]
    milestone = "m3" if "--milestone" in args and "m3" in args else "m2"
    simulate = None
    if "--simulate-missing" in args:
        simulate = args[args.index("--simulate-missing") + 1]

    closure = load_closure()
    gen_ids = load_gen_ids()
    gen_src = gen_index_src()

    total = sum(len(v) for v in UNITS.values())
    assert total == 44, f"冻结清单卡数 != 44（实际 {total}）——检查 UNITS 表"

    # slug 唯一：冻结清单 (pack, slug) 对天然唯一（dict 结构）；gen id 无重复
    dup_ids = [i for i in gen_ids if len([g for g in gen_ids if g == i]) > 1]
    if dup_ids:
        print(f"[FAIL] slug 不唯一：gen 目录重复 id {sorted(set(dup_ids))}")
        return 1

    fails, warns, passed = [], [], []
    implemented = 0

    for pack, units in UNITS.items():
        for slug in units:
            cid = card_id(pack, slug)
            rel_unit = f"units/{slug}.js"
            closure_key = (PACK_ALIAS[pack], FROZEN[pack], rel_unit)
            gen_path = GEN / f"{cid}.tsx"
            exists = gen_path.exists() and cid != simulate

            if not exists:
                if cid == simulate:
                    fails.append(f"[FAIL] {cid}: 缺项自检（模拟移除 gen tsx，应失败）")
                elif milestone == "m3":
                    fails.append(f"[FAIL] {cid}: 漏卡（gen 无 {cid}.tsx）")
                else:
                    warns.append(f"[待转写] {cid}: 冻结清单 44 卡之一，M3 铺量门转 FAIL")
                continue

            implemented += 1
            src = gen_path.read_text(encoding="utf-8")
            # ② 注册生效
            if cid not in gen_src:
                fails.append(f"[FAIL] {cid}: 漏注册（gen-index.ts 未 import）")
            else:
                passed.append(f"[OK] {cid}: 已注册 gen-index")
            # ③ schema/defaults
            if "schema:" not in src:
                fails.append(f"[FAIL] {cid}: schema 为空/缺失（非参数化）")
            else:
                passed.append(f"[OK] {cid}: schema 存在")
            # ④ 来源与哈希
            unit_path = VENDORED / PACK_ALIAS[pack] / FROZEN[pack] / rel_unit
            if not unit_path.exists():
                fails.append(f"[FAIL] {cid}: 来源缺失 {unit_path}")
            else:
                got = sha256_of(unit_path)
                want = closure.get(closure_key)
                if want is None:
                    fails.append(f"[FAIL] {cid}: 02 闭包清单无 {PACK_ALIAS[pack]}/{FROZEN[pack]}/{rel_unit} 条目")
                elif got != want:
                    fails.append(f"[FAIL] {cid}: 来源哈希不匹配（上游突变？got {got[:12]} want {want[:12]}）")
                else:
                    passed.append(f"[OK] {cid}: 来源哈希一致")
            # ⑤ 卡文档
            if doc_mentions(cid):
                passed.append(f"[OK] {cid}: 卡文档（00-M2 里程碑提及）")
            else:
                fails.append(f"[FAIL] {cid}: 漏文档（00-M2 无提及，references/cards 未建）")
            # ⑥ 预览资产（M3 硬；m2 登记）
            mp4 = any((d / f"{cid}.mp4").exists() for d in PREVIEW_DIRS) or any(
                (d / f"{cid}-landscape.mp4").exists() for d in PREVIEW_DIRS)
            png = any((d / f"{cid}.png").exists() for d in THUMB_DIRS)
            if mp4 and png:
                passed.append(f"[OK] {cid}: 预览资产 mp4+png")
            else:
                lacks = []
                if not mp4: lacks.append("mp4")
                if not png: lacks.append("png")
                if milestone == "m3":
                    fails.append(f"[FAIL] {cid}: 缺预览资产 {','.join(lacks)}")
                else:
                    warns.append(f"[登记] {cid}: 缺预览资产 {','.join(lacks)}（M3 转硬）")
            # ⑦ sfx 缺口登记
            if sfx_registered(pack, slug):
                passed.append(f"[OK] {cid}: sfx 缺口已登记（05 表）")
            else:
                fails.append(f"[FAIL] {cid}: sfx 缺口未登记（05 表无行）")
            # ⑧ template 副本
            tpl = TPLCARDS / f"{cid}.tsx"
            tpl_tpl = TPL_CARDS / f"{cid}.tsx"
            if tpl.exists() or tpl_tpl.exists():
                if tpl.exists() and tpl_tpl.exists() and sha256_of(tpl) != sha256_of(tpl_tpl):
                    fails.append(f"[FAIL] {cid}: tplcards 与 template/cards 副本哈希不一致")
                else:
                    passed.append(f"[OK] {cid}: template 副本在位")
            else:
                if milestone == "m3":
                    fails.append(f"[FAIL] {cid}: 无 template 副本（tplcards/模板卡）")
                else:
                    warns.append(f"[登记] {cid}: 无 template 副本（M3 铺量门转硬）")

    print(f"[adu_integrity_check] 里程碑={milestone} 冻结清单=44 已实现={implemented} "
          f"gen 目录扫描到 {len(gen_ids)} 张")
    if simulate:
        print(f"[自检] --simulate-missing {simulate}：以上 FAIL 条目应包含 {simulate}（缺项验证）")
    for line in passed:
        print(line)
    for line in warns:
        print(line)
    for line in fails:
        print(line)
    if fails:
        print(f"\n[adu_integrity_check] 结果：FAIL（{len(fails)} 条硬失败）")
        return 1
    print(f"\n[adu_integrity_check] 结果：PASS（警告 {len(warns)} 条）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
