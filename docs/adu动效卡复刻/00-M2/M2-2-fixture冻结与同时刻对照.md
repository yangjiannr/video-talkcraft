# M2-2 fixture 冻结 + 同时刻对照（editorial claim-and-response）

- 日期：2026-10-17
- 任务：#13
- 对照对象：workbench Remotion 复刻卡 `adu-editorial-claim-and-response` ↔ 壳 `demos/_adu_shell/player.html?pack=editorial-performance&unit=claim-and-response`

## 1. Fixture 冻结

- 文件：`workbench/qa/fixtures/adu-editorial-claim-and-response.json`
- 保真 props = **manifest slots 的 sourceText 原文**（非 inputExample 候选值）：公开蒸馏/剪辑能力/方法索引/adu-motion-video/01 场景与动画/Codex ／ 豆包 ／ 更多助手/这条视频 就在使用它/个人吐槽 · 不是平台通知/永久 黑名单？/方法，照样公开。/本期品牌/公开方法/01/10/on air · 本期品牌
- maxChars 表已冻结（claimLine1=6 … chapterCount=3），供 M2-2 注册参数化（schema maxChars 回填）与 M3 文案扫描口径
- 时钟：tSource = frame/30（SOURCE_START=0）；durationInFrames=464

## 2. 壳证据帧的时间基准（实证修正）

- 壳 autoFrames = round(dur×30) × [0.2, 0.55, 0.9] → editorial f93/f255/f418
- **实证判定壳证据帧为 30fps 语义**（非 manifest 60fps）：
  - f93 = 3.1s：cover 完整在场 + coverN 完整（1.55s 时 coverN cap 未揭示，不可能可见）→ 3.1s ✓
  - f255 = 8.5s：方法索引已收束（8.45s 淡出）、proof 未入场（8.55s）→ 仅 folio+相机 ✓
  - f418 = 13.93s：黑卡 + 个人吐槽 + 永久黑名单？完整（resolve 14.2s 未开始）✓
- 同时刻对照刻度：workbench f93/f255/f418（同帧号 30fps）

## 3. 对照结果（6 组，fixture 文案）

| 对照 | 帧 | 画面 | 结果 |
| --- | --- | --- | --- |
| 横 f93 | 3.1s | cover 公开蒸馏/剪辑能力 + coverN + 蓝下划线 | ✅ 像素级一致 |
| 横 f255 | 8.5s | 过渡空（仅 folio+相机） | ✅ 一致 |
| 横 f418 | 13.93s | 黑卡 + 个人吐槽 + 永久黑名单？ | ✅ 像素级一致 |
| 竖 f93 | 3.1s | cover + coverN（native 几何） | ✅ 1:1 吻合（千分比 72/75、276/280） |
| 竖 f255 | 8.5s | 过渡空 | ✅ 一致 |
| 竖 f418 | 13.93s | 黑卡 + 永久黑名单？ | ✅ 1:1 吻合 |

**预期差异（口径 (b) 所致，非转写误差）**：相机窗口样式——壳 = 黑底 #111 + 灰人形轮廓；workbench = HostSilhouette 白底人形。文字、几何、动画全部像素级一致。

## 4. 转写过程中修正的问题（M2-1 迭代）

1. 竖屏坐标未 ×0.5（nativeP 1080 级坐标直接用于 540×960 画布 → 元素偏右下）→ 全部 /2 + 字号 /2（竖屏画布与横屏同尺寸，视觉 = 上游 1080 画布等比 0.5）
2. portrait.js 大字 k 规则：字号 ≥55px 文本元素 k = min(.9, 936/内容宽)（cover/issue/skill/proof/joke 用 .9，其余 .94）——初版统一 .94 已修正
3. cover 缩放双重（placeStyle s 传了 kS×coverS 导致竖屏平方缩放）→ s=coverS、sx=sy=kS

## 5. 产物

- 证据：`docs/adu动效卡复刻/00-M2/证据/workbench-land/{land-f93,land-f255,land-f418}.png`（960×540）
- 证据：`docs/adu动效卡复刻/00-M2/证据/workbench-port/{port-f93,port-f255,port-f418}.png`（540×960）
- 壳参照：`demos/_adu_shell/records/m2evidence/editorial__claim-and-response-{landscape,portrait}-f{f93,255,418}.png`
- 渲染命令（复现）：
  ```
  cd workbench
  node ../scripts/render_stills.mjs --entry src/remotion/index.ts --comp adu-editorial-claim-and-response --frames 93,255,418 --props @qa/fixtures/props-land.json --out ../docs/adu动效卡复刻/00-M2/证据/workbench-land --prefix land-
  node ../scripts/render_stills.mjs --entry src/remotion/index.ts --comp adu-editorial-claim-and-response --frames 93,255,418 --props @qa/fixtures/props-port.json --out ../docs/adu动效卡复刻/00-M2/证据/workbench-port --prefix port-
  ```
