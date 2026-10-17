# -*- coding: utf-8 -*-
"""adu_manifest_to_doc.py — 空壳（开发计划 M0 任务 3 骨架）

M2 任务 5 落地：按 manifest 生成 references/cards/<slug>.md 文档骨架（头部 MIT 署名 + 5 类人工补全占位）。
当前为 M0 骨架占位，无执行逻辑。

命名约定（M0 已确认）：references/cards/<slug>.md，slug 与 demos/<slug>、template/cards/<slug>.tsx 一致；
adu 卡 slug 取自上游 manifest scenes[].id，同名跨包卡共用一篇骨架文档（皮肤差异在文档内分节）。
"""
import sys


def main() -> int:
    print("adu_manifest_to_doc: 空壳占位，M2 任务 5 实现（manifest → 卡文档骨架）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
