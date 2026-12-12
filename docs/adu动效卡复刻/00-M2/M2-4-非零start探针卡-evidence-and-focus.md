# M2-4 非零 start 探针卡：evidence-and-focus（editorial）

日期：2026-10-18 ｜ 状态：完成 ｜ 关联：开发计划 M2 #13、AR-02、M2 门「非零 start 探针卡对照一致」

## 目的

验证时钟映射契约 **tSource = source.start + frame/30** 在 source.start 非零时正确：壳端与 Remotion 转写端在同一帧号下渲染同一时刻，逐帧对照一致。

## 契约（证据：units/evidence-and-focus.js）

- Scene(68.6, 84.3)，source.start=68.6 / end=84.3
- durationInFrames = round((84.3 − 68.6) × 30) = **471**
- 动画参数全部使用全局输出刻度（cap 68.68 / win 69.2 / seq 72.2 / 74.966 / small 77.84 / aside 78.42 / exit 82.65 / proof 83.05 / 83.22）
- 对照帧：f10 → t=68.93s（header 揭示中）、f300 → t=78.6s（相机 small 完成 + aside 揭示中）、f433 → t=83.03s（header 退场、win 缩小、aside 完整、proof 未揭示）

## 转写要点（tsx：workbench/src/cards/gen/adu-editorial-evidence-and-focus.tsx）

- 坐标横屏 ×0.5；竖屏 portrait.js 场景特例（源码 line 39/64-66）：
  - **sp = {x0:96, sx:.62, k:.72}，无 sy → 用包级 sy=1.5**（初版误用 sy=.84，导致竖屏 native 元素 y 全偏；壳像素证据 foot 实际 y=1448px 纠正）
  - macwin：fixed(540,1000,.5,.8,[708,510]) + **k=936/1212 同时缩放几何与字号**（壳像素实测窗口宽 934px=1212×0.772，证明 k 缩显式几何；初版只缩字号 + 双倍缩小，均纠正）
  - 大字行（_x≥1400 且 400≤_y≤810）：row=floor((y−424)/127)，fixed(64+row*312, y%127>100?1475:1410, .6,.8)，k=.75
  - win() 深色改色：窗口 #1c1c1e、标题栏 #2a2a2c、圆点灰 #888、字号 23px、圆角 6px、shadow none（style.css + units/evidence-and-focus.js win()）
  - 相机 small 动态：位置/尺寸/圆角 lerp(1594→1678, 487→267, 420→232, 640→232, 6→116)、_sm lerp(.08→1)；竖屏 camera() d110@(450,120) 圆形
- ②类渲染期资产（sc/soft_match|soft_tpl|prev 帧序列，M0 08 表登记）统一占位（决策待用户拍板「程序化生成 vs 统一占位」），对照差异登记

## 对照结果（壳 adu_shell_shot.mjs vs workbench render_stills.mjs，6 帧）

| 帧 | tSource | 横屏 diff% | 竖屏 diff% | 判定 |
| --- | --- | --- | --- | --- |
| f10 | 68.93s | 13.93 | 2.87 | 一致（≤ 校准卡基线 23.05–24.04 横 / 3.22–4.46 竖） |
| f300 | 78.60s | 5.65 | 4.49 | 一致 |
| f433 | 83.03s | 4.74 | 3.64 | 一致 |

- 逐帧要素核对（OCR 位置 + 像素检测）：header 揭示/完整/退场时序一致；win 分段标题（本期软件 → 模板选择 → 上期成片）与 foot 分段文本一致；aside 三行行距精确（127px 间距）；rule 蓝线半透明状态一致；相机 small 完成态圆形位置一致
- 像素检测证据：macwin 竖屏窗口 x 36–503（壳 72–1006/2）、标题栏 y 392–410（壳 790–810/2）、folio/header/foot 位置全部对齐
- 登记差异（预期）：① 窗口 body ②类占位内容（壳斜纹 SCENE FRAME·PLACEHOLDER vs workbench 统一占位文字）；② 相机宿主底（壳黑底灰人形 vs workbench 白底人形，口径 b）
- 壳四断言：零报错 / 无加载失败 / ready / 非空白（colors 527–815）全绿

## 缺陷修复记录（探针卡转写中暴露的通用规则）

1. **portrait sy 继承**：editorial 场景特例若未声明 sy，沿用包级 sy=1.5（不能凭印象假设 .84）
2. **k 同时缩放显式几何与字号**：带显式 width/height 的元素（macwin、rule 线、folio line）竖屏需 ×k；文字元素（宽度随字号）只缩字号
3. **ax=.5 元素必须显式传 ax/ay**：placeStyle 默认 ax=0，macwin（mk ax:.5）不传则中心定位失效

## 证据

- 壳：`demos/_adu_shell/records/probe-evidence/editorial__evidence-and-focus-{landscape,portrait}-f{10,300,433}.png`（1920×1080 / 1080×1920）
- workbench：`docs/adu动效卡复刻/00-M2/证据/probe-{land,port}/ev-f{10,300,433}.png`（960×540 / 540×960）
- diff 脚本：`workbench/qa/probe_diff.py`、`qa/calib_diff.py`（基线）
- fixture：`workbench/qa/fixtures/props-evidence-land.json` / `props-evidence-port.json`

## 结论

**非零 start 时钟映射契约验证通过**（tSource = source.start + frame/30，f 为卡内 0 基帧号）。M2 门该项全绿。
