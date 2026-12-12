# evidence-and-focus · adu 复刻卡文档

> MIT 归属声明：本卡为 `editorial-performance@1.2.1-candidate` 上游 `units/evidence-and-focus.js` 的复刻转写（vendored 冻结，sha256 `b2613f2f343c…`），
> 代码结构/动效公式/文案口径照上游，复刻工程与工具链归本项目。生成于 2026-10-18，由 `scripts/adu_manifest_to_doc.py` 产出骨架并补全（M2-4 探针卡）。

## 卡信息

| 项 | 值 |
|---|---|
| 来源 | `editorial-performance@1.2.1-candidate` · `units/evidence-and-focus.js` |
| source.start / end | `68.6` / `84.3` |
| duration（上游秒） | 15.7（30fps 工程 → durationInFrames=471，非零 start 探针） |
| 伸缩边界（AR-09） | minFrames=595→298、maxHoldFrames=360→180（30fps 换算，源 60fps；语义=M2-5 实测回写） |
| hostMode | present（口径 b） |
| 工程 tsx | `workbench/src/cards/gen/adu-editorial-evidence-and-focus.tsx` |
| fixture | `workbench/qa/fixtures/props-evidence-land.json` / `props-evidence-port.json` |

## 转写要点（M2-4，已补全）

- **portrait 场景特例 sy 继承**：evidence-and-focus 特例 sp={x0:96,sx:.62,k:.72} 无 sy → 沿用包级 sy=1.5（初版误用 .84 致 y 全偏，壳像素证据 foot 实际 y=1448px 纠正）。
- **k 同时缩放显式几何与字号**：带显式 width/height 的元素竖屏需 ×k（macwin 窗口 734px、rule 198px、folio line 864px）；文字元素只缩字号。壳窗宽实测 934px=1212×0.772 证明。
- **ax=.5 元素必须显式传 ax/ay**（macwin mk ax:.5，placeStyle 默认 0 时中心定位失效）。
- **win() 深色改色重建**：窗口 #1c1c1e、标题栏 #2a2a2c、圆点 #888 23px、圆角 6px、shadow none。
- 3 条通用缺陷规则已写入 M2-4 文档，M3 铺量转写直接套用。

## 双画幅对照结果（M2-4，已补全）

- 壳 f10/300/433（=68.93s/78.6s/83.03s）vs workbench 同帧：diff% 横 13.93/5.65/4.74、竖 2.87/4.49/3.64，全部 ≤ 校准卡基线（横 23.05–24.04、竖 3.22–4.46）判为一致。
- 壳四断言（colors 527–815 等）全绿。
- 证据：`docs/adu动效卡复刻/00-M2/证据/probe-land|port/{ev-f10,ev-f300,ev-f433}.png`。

## sfx 挂载（已登记，05 表 editorial 行）

- 69.2@card, 72.2@click, 74.966@card, 78.42@tick, 79.16@tick, 79.9@tick, 83.05@ding
- 挂载依据以 `docs/adu动效卡复刻/00-M0/05-sfx缺口清单.md` 为准（FR-4/FR-6）。

## 差异与豁免登记（已登记）

- 相机窗口口径 b（与 claim-and-response 同源差异）。
- 探针卡暂未渲染 mp4 预览（M3 铺量门补 cardpreviews/cardthumbs）。

## 待办

- M3 铺量门：template 副本、cardpreviews/cardthumbs 资产、批次验收。
