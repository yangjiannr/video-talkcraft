# claim-and-response · adu 复刻卡文档

> MIT 归属声明：本卡为 `editorial-performance@1.2.1-candidate` 上游 `units/claim-and-response.js` 的复刻转写（vendored 冻结，sha256 `8dc7ae6048ab…`），
> 代码结构/动效公式/文案口径照上游，复刻工程与工具链归本项目。生成于 2026-10-18，由 `scripts/adu_manifest_to_doc.py` 产出骨架并补全（M2-1）。

## 卡信息

| 项 | 值 |
|---|---|
| 来源 | `editorial-performance@1.2.1-candidate` · `units/claim-and-response.js` |
| source.start / end | `0.0` / `15.466` |
| duration（上游秒） | 15.466（30fps 工程 → durationInFrames=464） |
| 伸缩边界（AR-09） | minFrames=794→397、maxHoldFrames=360→180（30fps 换算，源 60fps；语义=M2-5 实测回写） |
| hostMode | present（口径 b：默认 `talk/t_%05d.jpg` → placeholder-host.png 占位，用户 2026-10-18 拍板） |
| 工程 tsx | `workbench/src/cards/gen/adu-editorial-claim-and-response.tsx` |
| fixture | `workbench/qa/fixtures/adu-editorial-claim-and-response.json`（props 全取 manifest slots sourceText 原文） |

## 转写要点（M2-1，已补全）

- 动效公式原样内联：EZ.out5/q/v/cap/clip 按上游逐条揭示，未参数化掉时序。
- 竖屏 nativeP 输出是 1080 级坐标 → 全部 /2 到 540×960，字号同步 /2。
- portrait.js 大字规则：字号 ≥55px 元素 k=min(.9, 936/内容宽)，cover/issue/skill/proof/joke 用 .9。
- cover 双重缩放修正：placeStyle s 误传 kS×coverS 致平方缩放 → s=coverS、sx=sy=kS。
- CardDef.meta{width,height,fps} + PropField maxChars 扩展；Root.tsx calculateMetadata 按 orientation 输出 960×540/540×960。

## 双画幅对照结果（M2-2/M2-3，已补全）

- **壳证据帧号 = 30fps 语义**（实证）：autoFrames=round(dur×30)×[0.2,0.55,0.9] → f93=3.1s（cover 完整）、f255=8.5s（方法索引已收束）、f418=13.93s（黑卡+joke 完整）。
- 壳 vs workbench 同帧号对照**像素级一致**；唯一预期差异=相机窗口样式（壳黑底 #111 灰人形 vs HostSilhouette 白底，口径 b 登记）。
- diff% 基线（LANCZOS resize、步长 2 采样、tol=18）：横 23.05–24.04、竖 3.22–4.46（含人像口径差异）。
- 画幅实测：`npx remotion render` 横 960×540 / 竖 540×960 mp4 渲染通过，calculateMetadata 生效。
- 证据：`docs/adu动效卡复刻/00-M2/证据/workbench-land|port/{land,port}-f{93,255,418}.png`、`previews/adu-editorial-claim-and-response-{landscape,portrait}.mp4`。

## sfx 挂载（已登记，05 表 editorial 行）

- 2.15@tick, 3.5@whoosh, 4.95@card, 6.2@ding, 8.55@whoosh, 11.13@card, 13.133@hit, 14.2@ding
- 挂载依据以 `docs/adu动效卡复刻/00-M0/05-sfx缺口清单.md` 为准（FR-4/FR-6）。

## 差异与豁免登记（已登记）

- 相机窗口：壳 #111 黑底灰人形 vs workbench HostSilhouette 白底（口径 b，预期差异）。
- 30fps 采样为项目级（无卡级逃生门），无高频动效损失登记。

## 待办

- M3 铺量门：template 副本（tplcards/adu-editorial-claim-and-response.tsx）、cardpreviews/cardthumbs 资产、批次验收。
