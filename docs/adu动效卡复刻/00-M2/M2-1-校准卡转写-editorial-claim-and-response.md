# M2-1 校准卡转写：editorial · claim-and-response

- 日期：2026-10-17（M2 开工第 1 项，任务 #12）
- 卡：`adu-editorial-claim-and-response`（editorial-performance@1.2.1-candidate / claim-and-response）
- 产物：`workbench/src/cards/gen/adu-editorial-claim-and-response.tsx`（已入库 gen-index，tsc 通过）
- 对照基准：`demos/_adu_shell/player.html?pack=editorial-performance&unit=claim-and-response&layout=landscape|portrait&f=<帧号>`

## 1. 契约来源

| 项 | 值 | 出处 |
| --- | --- | --- |
| 上游包 | editorial-performance@1.2.1-candidate | PACK_VERSIONS / vendor.md |
| 场景源 | `units/claim-and-response.js`（36 行） | `workbench/_adu/editorial-performance/1.2.1-candidate/` |
| 核心 helper | `lib.js`（mk/place/show/words/Scene/tags/tc/bob/breathe/hopIn/shake/counter/camCard/faceAt/camAt/macWin/race） | 同上 |
| 动效 | `motion.js`（MOTION.smooth/at/settle/vis/bezier/stroke） | 同上 |
| 竖屏几何 | `portrait.js` editorial 包级 profile | 同上 |
| 源时间轴 | source.start=0 / end=15.466（manifest.json） | 08 表 / manifest |
| 卡长 | durationInFrames = round(15.466×30) = 464（30fps） | AR-02 |
| 时钟 | tSource = SOURCE_START + frame/30 = frame/30 | AR-02 |

## 2. 转写规则（设计 §5 + AR-02/04/05）

1. **公式原样**：lib.js/motion.js 的 place/pr/smooth(EZ.out5)/q(MOTION.at)/v 全部内联复制，参数一一对应，不做近似。
2. **坐标缩放**：横屏 ×0.5（1920→960 / 1080→540，字号、线宽、位移同步 ×0.5）；竖屏**不改字号/线宽**，按 portrait.js 几何做 native 映射 + transform scale(k) 承担整体缩放。
3. **竖屏几何**（editorial 包级 p，卡无 scene 级覆盖）：
   - `nativeP(x,y) = [64+(x-834)*0.96, 430+(y-130)*1.5]`
   - folio tag/num → fixed(64,48)/(740,88)，k=0.9（字号不变，scale 承担）
   - folio 下划线(y=107) → fixed(64,140)，k=936/1728
   - seam（editorial e._x=798）→ display:none
   - 相机 = ADU_PRESENTER.small 圆形人像：d220@(900,240)，占位图 220×391.6 @top -171.6（fallback 常数，face 无 FACE/TALKMAP → zoom 恒 1）
4. **人像口径 (b)**（用户 2026-10-18 拍板）：默认 `hostMode=placeholder`（HostSilhouette 占位，等价壳侧 placeholder-host.png）；`hostMode=video` 走 hostSrc 图片源；`none` 无主讲人。
5. **保真对照**：用 manifest slots 的 sourceText 原始文案（fixture 冻结在 M2-2）；schema 默认值 = manifest inputExample。
6. **画布承载（AR-04 定稿）**：CardDef 增可选 `meta{width,height,fps}`；Root.tsx 单卡 Composition 增 calculateMetadata，按 `meta + props.orientation` 输出真实画幅（默认 portrait → 540×960；landscape → 960×540）；无 meta 的存量卡保持 960×540@30 不变。
7. **maxChars 扩展（AR-08）**：PropField text/textarea 增可选 `maxChars`（M2-2 注册时按 manifest 填）。

## 3. 场景时序（上游 sc.update(t) 原样，秒）

| 时刻 | 事件 |
| --- | --- |
| 0–0.35 | cover slam 入场（EZ.out5）：scale 1→1.13 反推（coverS=1+0.13*(1-slam)），y 198→178（×0.5 后 99→89） |
| -0.1–0.6 | folio 下划线 scaleX 展开 |
| 1.56 | coverN 背景说明 cap 揭示（clip inset 从上往下） |
| 2.15 | cover 下划线 rule 展开 |
| 3.1–3.4 | cover 大标题退出（o→0） |
| 3.5 / 4.45 / 4.95+i*0.32 | issue / skill / rows cap 揭示 |
| 5.05+i*0.32 | rows 分隔线 rule |
| 6.2 | apps cap |
| 8.55–9.3 | proofBand（蓝带）scaleX 展开 + o 进入 |
| 8.78 / 9.95 | proof / proofN cap |
| 11.1–11.8 | aside（暗卡）scaleX 展开 |
| 11.5 / 12.13(d=.36) / 14.2(d=.3) | aLabel / joke / resolve cap |
| 15.466 | 全部收束（aside/joke/resolve 保持，片尾壳 fade） |

cap 通式：`z=smoothstep(pr(t,a,a+d))`（clip inset (1-z)×100% 自上而下揭示），`o=v(t,a,b,.18)`，`dy=17(1-z)-9*q(t,b-.2,b)`（上游 34/18 ×0.5）。

## 4. 参数映射（schema ↔ manifest slots）

| schema key | manifest slot | 默认值（inputExample） |
| --- | --- | --- |
| chapter / chapterCount | chapter / chapterCount | 01 / 10 |
| brand / label | brand / label | 本期品牌 / 公开方法 |
| claimLine1/2 | claim.sourceText | 公开蒸馏 / 剪辑能力 |
| claimContext | claim 背景（s=2 文本） | 从一支成片，到一套制作方法 |
| methodHeading / methodName | method 标题/名称 | 方法索引 / adu-motion-video |
| steps0–2 | steps[] | 01 场景与动画 / 02 声音与节奏 / 03 导出与复用 |
| audience | audience | Codex ／ 豆包 ／ 更多助手 |
| proofLine1/2 / proofNote | proof / proofNote | 这条视频 / 就在使用它 / 把方法，落实到这支成片 |
| responseContext / responseLine1/2 / responseConclusion | response 各段 | 个人吐槽 · 不是平台通知 / 永久 / 黑名单？ / 方法，照样公开。 |
| presenterLabel | presenterLabel | // on air · 本期品牌 |
| orientation / hostMode / hostSrc | 画幅 / 人像口径 / 视频源 | portrait / placeholder / "" |

## 5. 遗留项（进 M2-2/3）

1. **fixture 冻结**：保真对照 props（orientation/hostMode/sourceText 原文）冻结为 fixtures 文件 + 同时刻对照命令（M2-2）。
2. **maxChars**：schema 各文本槽按 manifest 填 maxChars（M2-2 注册参数化）。
3. **video 模式**：hostMode=video 现按图片源渲染（img），多帧序列/OffthreadVideo 留 M3（hostMode 三态已注册）。
4. **竖屏视觉复核**：folio 字号竖屏 25px（原字号）经 scale 承担——对照壳 portrait 截图复核字重/字距。
5. **MC-18 确定性取样**：render_stills 批次为 wall-clock 竞态源，M2 对照夹具需连跑两次 MD5 全等自检（M2-5）。

## 6. 验证记录

- [ ] gen-index 入库（src/cards/gen-index.ts 含 adu-editorial-claim-and-response）
- [ ] tsc --noEmit 通过
- [ ] 横屏 6 帧渲染（0.3/4.25/8.5/11.5/14.0/15.4s）
- [ ] 竖屏 6 帧渲染（同上，orientation=portrait）
- [ ] 与壳截图同时刻对照（4.25s ↔ 壳 f255@60fps 或 m2evidence 同刻帧）
