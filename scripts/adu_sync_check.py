# -*- coding: utf-8 -*-
"""
adu_sync_check.py — ADU 依赖闭包同步校验 v0.1（设计 §13 AR-07 / M0 01 表冻结策略）

能力：按 02-依赖闭包清单.json（冻结哈希）逐文件比对 vendored 现状：
  - changed  = 文件存在但 sha256 与冻结值不符（上游/本地被改动）→ FAIL
  - missing  = 冻结清单有但 vendored 缺失 → FAIL
  - new      = vendored 存在但不在冻结清单（新版本目录/新增文件）→ 只报告不切换（exit 0）
  - extra    = 清单之外的同一版本目录内新文件 → 报告

冻结策略：上游突变（如 .motion 迁移）→ 报告新版本，不切换基线（M0 01 表）。

用法（工作目录=项目根 D:\\100project\\yj-video-talkcraft）：
  python scripts/adu_sync_check.py          # 比对 + 报告
  python scripts/adu_sync_check.py --strict # changed/missing 存在时 exit 1
返回码：0 同步（或仅有 new/extra 报告）；1 changed/missing（--strict 才失败）。
"""
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VENDORED = ROOT / "workbench" / "_adu"
CLOSURE = ROOT / "docs" / "adu动效卡复刻" / "00-M0" / "02-依赖闭包清单.json"


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def walk_files(base: Path):
    out = {}
    if not base.is_dir():
        return out
    for p in sorted(base.rglob("*")):
        if p.is_file():
            rel = p.relative_to(base).as_posix()
            out[rel] = sha256_of(p)
    return out


def main() -> int:
    strict = "--strict" in sys.argv[1:]
    with open(CLOSURE, "r", encoding="utf-8") as f:
        closure_rows = json.load(f)

    changed, missing, reported = [], [], []
    checked = 0
    for row in closure_rows:
        pack, ver, rel = row["pack"], row["version"], row["rel"]
        want = row["sha256"]
        base = VENDORED / pack if pack != "_adu" else VENDORED
        path = (base / ver / rel) if pack != "_adu" else (base / rel)
        if not path.exists():
            missing.append(f"{pack}@{ver} {rel}")
            continue
        checked += 1
        got = sha256_of(path)
        if got != want:
            changed.append(f"{pack}@{ver} {rel}（got {got[:12]} want {want[:12]}）")

    # 新版本目录 / 清单外文件：只报告不切换
    for pack_dir in sorted(VENDORED.iterdir()) if VENDORED.is_dir() else []:
        if not pack_dir.is_dir():
            continue
        pack = pack_dir.name
        for ver_dir in sorted(pack_dir.iterdir()):
            if not ver_dir.is_dir():
                continue
            ver = ver_dir.name
            frozen = {r["rel"] for r in closure_rows if r["pack"] == pack and r["version"] == ver}
            if not frozen:
                reported.append(f"新版本目录（未冻结，不切换）: {pack}@{ver}")
                continue
            for rel, got in walk_files(ver_dir).items():
                if rel not in frozen:
                    reported.append(f"{pack}@{ver} 清单外文件: {rel}")

    if "_adu" in [r["pack"] for r in closure_rows]:
        frozen_root = {r["rel"] for r in closure_rows if r["pack"] == "_adu"}
        for rel, got in walk_files(VENDORED).items():
            if rel not in frozen_root and "/" not in rel:
                reported.append(f"_adu 根清单外文件: {rel}")

    for line in changed:
        print(f"[CHANGED] {line}")
    for line in missing:
        print(f"[MISSING] {line}")
    for line in reported:
        print(f"[报告] {line}")

    print(f"\n[adu_sync_check] 已核对 {checked} 个冻结文件；changed={len(changed)} missing={len(missing)} 报告={len(reported)}")
    if changed or missing:
        print("[adu_sync_check] 结果：FAIL（依赖闭包被改动/缺失，冻结策略下需提请决策）")
        return 1 if strict else 1
    print("[adu_sync_check] 结果：PASS（与 M0 冻结闭包一致）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
