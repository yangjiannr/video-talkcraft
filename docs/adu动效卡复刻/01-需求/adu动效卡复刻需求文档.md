# adu-motion-video 动效卡复刻至 yj-video-talkcraft 需求文档

- 版本：v0.4（2026-10-17。v0.3 按《adu复刻三文档评审意见_2026-10-16》修订，v0.3.1 按《adu复刻三文档复核结论》修订；v0.4 按《三文档独立技术审查_2026-10-17》修订：AR-01 播放器依赖链与占位桩、AR-02 源时钟映射契约、AR-03 双画幅基准双向缺口、AR-05 对照 fixture 与取样规则、AR-06 完整性双校验、AR-07 同步依赖闭包、AR-08/09 文本约束与伸缩承载、口径 1 注册统一）
- 状态：M0（只读盘点与基线固化）可开工；M1/M2 实现前须补齐对应契约（AR-01/02/04/05 等），M3 铺量前关闭全部 P1
- 来源调研：上游仓库已 clone 至 `C:\Users\yangjian\Documents\Trae-CN\temp_20261016_01\adu-motion-video`

## 0. 已确认决策记录（2026-10-16）

| # | 决策项 | 结论 |
|---|---|---|
| D1 | 开工范围 | 直接全量 44 张卡，不设分期门禁（批次仅作内部执行顺序） |
| D2 | 画幅 | 横竖屏都做，**竖屏优先**（用户以后主力产出为竖屏口播，横屏保留） |
| D3 | 上游同步 | 每周一次，手动触发：拉取 → 变更报告 → 用户确认后动工 |
| D4 | 人像窗口 | `hostMode` 三态参数（video / placeholder / none），默认 placeholder 起步、正式使用接口播画面；`none` 逐卡适配；3 张纸面系卡天然无人像 |

---

## 1. 背景与目标

**观察到的机会**：博主 adunext 的开源仓库 [adunext/adu-motion-video](https://github.com/adunext/adu-motion-video)（MIT 协议）包含 10 个风格包、44 个原子动效单元（units），是质量较高的口播视频动效卡资产。这些 unit 为原生 JS 实现：`sc.update(t)` 确定性时间驱动（t 为秒，60fps；除 vibrant-color-performance 原生 1080×1920 竖屏外，其余 9 包原生 1920×1080 横屏——画幅基准分布见 §6 注），自带纯函数缓动库（EZ）与声明式音效 cue 表，无随机、无累积状态；unit 依赖包内共享运行时（lib/motion/presenter_motion/portrait 等，见各 manifest.runtimeFiles），非单文件自包含。

**受影响的用户与时刻**：目标项目 `F:\100Project\yj-video-talkcraft`（口播视频制作 skill + Remotion 工作台）已有 108 张自研卡，采用成熟管线：`demos/<slug>/index.html`（可播 demo）→ `template/cards/<slug>.tsx`（自包含 Remotion 卡）→ `references/cards/<slug>.md`（使用文档）→ workbench 注册（Library 拖入、Inspector 调参、渲染导出）→ `scripts/card_lint.py` 保真校验。

**产品决策**：将上游 44 个动效 unit 按 talkcraft 标准管线完整复刻为可参数化卡片（横竖双版式），而非简单添加源码文件。复刻在技术上可行且可高保真：上游"时间→状态"的确定性映射与 Remotion 逐帧渲染同构，同帧画面可做到一致。

**期望的可观察结果**：

- 每张复刻卡在浏览器有可播、可拖时间轴的 demo 页（横竖画幅可切换）；
- 每张卡在工作台 Library 中可见、可拖入时间线、可替换文案/素材/颜色/人像、可渲染导出 MP4；
- 复刻卡与上游原版**同时刻（同 t 秒）对照一致**（坐标等比映射、缓动常数一致、动效节奏秒级等值；渲染帧率 30fps 与现库时间线一致，上游 60fps 仅作为保真取样基准）；
- 上游每周更新产生的新卡，可按同一管线低成本增量同步。

## 2. 范围

**入口条件**：用户在 talkcraft 工作台制作口播视频，需要某种动效卡（如"主张→证据→回应"结构卡）。

**总范围（D1）**：44 张卡 × 横竖双版式 + 通用播放器壳 + 每卡信息文档 + workbench 集成 + 每周同步机制。

**执行批次（内部排期，非范围门禁；竖屏优先，D2）**：

1. 批次一：通用播放器壳（含横竖画幅切换）+ editorial-performance 13 张（双版式）——用最大最全的核心包校准复刻管线；
2. 批次二：classic-performance 3 张 + 其余 8 包 28 张，沿用批次一跑通的管线铺满。

**明确排除**：

- 上游 3 个整片模板（anim3、anim4、dark-3d-showcase，scenes.js 全片工程）不转为卡片；
- 同步流程不升级为全自动定时任务（D3：手动触发）。

## 3. 核心流程（复刻管线）

```
上游仓库（每周 git pull）
  → 差异比对（依赖闭包清单哈希：units + 共享运行时 + 布局契约 + manifest 关键字段，见 FR-1 第 2 条）
  → 新增/变更卡清单 → 生成变更报告
  → 播放器壳逐卡预览确认画面（横竖画幅各一遍）
  → 复刻四件套（demo 页 → tsx 卡 → 信息文档 → 注册）
  → 验收（同时刻对照 + card_lint + 完整性校验 + sfx 映射，双画幅）
  → 工作台可用
```

## 4. 功能需求

### FR-1 上游同步与差异比对

- **目的**：按用户确认的频率（一周一次，手动触发，D3）跟踪上游更新，产出可执行的增量复刻清单。
- **触发**：用户每周发起，或按固定节奏提醒后执行。
- **处理规则**：
  1. `git pull` 本地 clone；按包选择版本目录（`packs/<pack>/<版本>/`）；**候选/stable 选择策略与 44 卡版本映射冻结于 M0《版本映射表》——新版本只生成报告，不隐式切换已交付基线**；
  2. 比对维度按 M0 固化的《依赖闭包清单》（包@显式版本 × 卡 × 画幅）执行：`units/*.js` 文件 SHA、全部 `manifest.runtimeFiles`（motion.js、presenter_motion.js、typography.js 等共享运行时）、layouts 声明文件（portrait.js 等）、`config/lib/style`、manifest 中影响时长/slots/输入/动作窗的字段（`sourceBlockSha256`、`source.start/end`、`minFrames`、`cues`、`motionWindows`）、实际引用资产；**共享文件变化时保守列出该包全部依赖卡**。仅比对 unit 文件与 `sourceBlockSha256` 会漏报共享运行时与布局更新（AR-07）；
  3. 输出变更报告：新增卡、修改卡（列出变化维度：时长/槽位/动效/风格）、无变化确认。
- **结果与状态**：报告落盘并展示给用户；修改卡进入 FR-7 增量流程，未确认前不改动已交付卡。
- **异常**：上游仓库结构变化（如 .motion 格式迁移导致 units 消失）时，报告中标注并暂停同步，提交用户决策，不做猜测性适配。

### FR-2 通用 unit 播放器壳

- **目的**：上游无单卡展示（仅 3 个整片模板有 index.html，units 只有源码）；补齐"每张卡有配套展示"的能力，同时作为复刻验收的开发底座。
- **位置**：目标项目 `demos/_adu_shell/`。
- **形态**：`player.html` 一个通用壳 + `?pack=<pack>&unit=<id>&layout=landscape|portrait` 参数加载；每张卡在 `demos/<slug>/` 下有入口页（与 talkcraft demo 形态一致）。
- **处理规则**：
  1. 按参数加载对应包 manifest 声明的**完整运行时链**（AR-01）：`config.js` → `lib.js` → `runtimeFiles`（如 editorial 的 `motion.js`/`presenter_motion.js`——unit 内 `MOTION.at()` 等依赖于此；vibrant 的 `typography.js`）→ 布局运行时与样式（`portrait.js` 等）→ 指定 `units/*.js` + 所需字体与引用资产；只加载 config/lib/units 会因共享运行时缺失报未定义错误；
  2. 舞台容器支持横屏（1920×1080）与竖屏（1080×1920）切换，等比缩放适配窗口；
  3. 时间轴控制：播放/暂停/拖动/逐帧步进/帧码显示（沿用上游 `tc(t)` 时间码格式）；
  4. SFX cue 显示：从 `window.SFX` cue 表读取，时间轴上标注节拍点；
  5. 依赖桩：**不定义 `TALKMAP`**（lib.js `HAS_MAP=false` 走单帧 fallback 路径，`CONFIG.talkFrames` 保持默认），由 M0 实测各包 fallback 图片地址的解析规则，壳通过路径映射/服务路由将其指向 `assets/placeholder-host.png`——**禁止定义空 TALKMAP 数组**（`HAS_MAP=true` 后进入映射分支，`TALKMAP[0]` 为 undefined 直接 TypeError）；`camCard` 人像窗口不依赖真实口播素材即可预览；
  6. 媒体依赖检查：unit 通过 `img()` 引用 `assets/` 图片时逐卡登记，缺失素材用占位并在卡文档中记录；
  7. 初始化契约（AR-01）：上游原文件零改动，壳适配层补齐上游运行时期望的初始化状态（READY、MACRO_PLAN、输出时钟、ADU_PRESENTER 等），并统一 `renderAt`/ready 调用契约（顺序见设计 §4）；竖屏包装（portrait.js 对 `renderAt` 的包装）必须实际执行——仅把舞台尺寸改为 1080×1920 不等于竖屏适配。
- **结果**：44 张卡全部可单独打开预览（横竖两版）、可拖时间轴、可对照音效节拍；壳验收自动检查四项：console/pageerror 零报错、无图片加载失败、ready 完成、竖屏适配已执行（M1 落地，AR-01）。
- **异常**：个别 unit 引用上游未打包素材导致画面残缺时，壳正常渲染其余元素，缺素材区域用显著占位样式标注。

### FR-3 卡复刻（unit → Remotion 卡）

- **目的**：每张上游 unit 生成一张 talkcraft 标准卡，动效与视觉逐帧一致，内容可参数化，横竖双版式。
- **触发**：FR-1 变更报告中的新增卡；执行批次计划内的卡。
- **处理规则**：
  1. **保真基线**：保持上游原时长与结构（unit 为 15 秒级宏场景，作为长卡收录，参照 evidence-scroll-tour 先例）；横屏坐标系 1920×1080（vibrant 包原生竖屏，见 §6 注）；**渲染帧率 30fps（与现库时间线一致）；时钟映射契约（AR-02）：`sourceDuration = source.end − source.start`、`durationInFrames = round(sourceDuration × 30)`、`tLocal = frame / 30`、`tSource = source.start + tLocal`——原样保留的动画表达式一律吃 `tSource`，重写为本地时钟的表达式统一减 `source.start`；cue 与 motionWindows 先核实原字段时钟再换算，禁止不加辨别地统一相减；用户媒体的输入偏移与播放时钟独立声明。注意 `source.start` 非零的卡（如 editorial evidence-and-focus 68.6~84.3s）本地时长是 15.7s 而非 84.3s**；缓动函数按 EZ 数学定义精确移植（out/out5/expo/inout/in/back/spring）；摄像机运镜（`sc.cam`/`camAt`）原样保留；
  2. **确定性纪律**：零 `Math.random`（上游 noise 为 sin 基确定性伪随机，可原样移植）、元素初始 `opacity:0`、逐帧设置绝对值保证 seek-safe（符合 talkcraft 渲染铁律）；
  3. **双版式（D2）**：卡组件以 `orientation` 参数承载横竖两版；版式以上游各包布局契约（portrait.css / layout=portrait profile 等）为准，执行时逐包确认契约载体；**上游基准缺口按方向登记（AR-03，以 M0《44 卡 × 横/竖双画幅基准覆盖表》为准）：vibrant-color-performance 原生竖屏、无横屏契约，其 7 张卡横版属 derived layout（自研版式），单独估算并经人工确认，不宣称与上游横版对照；classic 1.0.0 无 layouts，双画幅基准以 1.1.1-candidate 为准**；动效骨架横竖共享，版式（坐标、字号、元素排布）按各自契约实现；orientation 默认 `portrait`（用户主力画幅），拖入后可在 Inspector 手动切换——工作台拖入时自动感知项目画幅属可选增强，需改动现有时间线代码，不在本期承诺范围（评审 A3 处置 b）；
  4. **内容参数化**：manifest `slots[]` → 卡的 props schema；`maxChars` 转为 text/textarea 的可选 `maxChars` 字段（含字符计数口径、超限提示与处理行为），由工作台 schema/Inspector/导入导出校验共同承载——数值型 `max` 不适用于文本约束（AR-08）；默认值取 manifest `inputExample`；`inputPath`（如 `claim.line1`）作为 prop 命名参考。**保真对照与参数化默认值分离（AR-05）：Remotion 保真测试使用上游源码原始文案（unit 硬编码/sourceText），`inputExample` 仅作为独立的参数化使用测试输入——两者可能不同（如 claim-and-response 源码文案为"公开蒸馏/剪辑能力"而 inputExample 为"把观察/变成方法"），不得混用；若要在壳侧绑定新文案，须声明外置绑定机制与绑定证据**；
  5. **人像窗口三态（D4）**：`hostMode` 参数——
     - `video`：接用户口播画面（talkcraft `hostSrc` 模式，quote-card 先例），正式出片用；
     - `placeholder`：占位头像，demo/预览默认值；
     - `none`：不渲染人像窗口，供纯图文使用。
     `none` 逐卡适配规则：人像是配角的卡（人像缩在角落，如 evidence-and-focus 类）直接移除、构图补位或留白；人像是构图主体/运镜对象的卡（如 claim-into-container）制作"无头版式"（人像位置替换为内容卡/留白/元素补位），适配方式逐卡登记在卡文档；3 张天然无人像卡（apparent-tension-to-value、cards-to-network、calendar-to-delivery）无此参数；
  6. **音效**：unit 内 `S(t,type)` cue 表映射到 `demos/_lib/sfx-map.js` 的同名音效；上游 cue 类型不在现有音效库时，登记缺口并在报告中列出；
  7. **字体**：上游推荐 PingFang SC，Windows 环境回退 Microsoft YaHei；按 talkcraft 卡字体栈约定处理，字体栈是对照 fixture 的冻结项之一（见 FR-6 第 1 条），文档中记录回退导致的排版差异检查结果；
  8. **交付物**：`demos/<slug>/index.html`、`template/cards/<slug>.tsx`（自包含单文件）、`workbench/tplcards/<slug>.tsx` 同步副本、`workbench/src/cards/registry.ts` 参数化注册项（CardDef：id/name/category/durationInFrames/component/schema，含 orientation 与 hostMode）——**schema 一律注册在 registry.ts（同 id 优先），`templateCards.ts` 仅承载静态模板集合**（与设计 §10 统一，口径 1）。
- **结果**：卡在 demo 页与工作台两处呈现一致画面，横竖两版均可出片。
- **异常**：无 hostSrc 时人像窗口显示占位图并保持动效；不阻断卡的其他部分。

### FR-4 卡信息文档

- **目的**：对齐 talkcraft 每卡文档标准（参照 `references/cards/quote-card.md`）。
- **处理规则**：
  1. **自动骨架**：写一个转换脚本，从上游 `manifest.json` 的每卡 scene 对象生成文档骨架——意图（semanticUse.purpose）、适用/避免（semanticUse.avoid）、时长（source.start/end、minFrames、maxHoldFrames）、参数表（slots：id/类型/字数上限/默认值）、节拍点（cues）、动作窗口（motionWindows）、使用限制（limits）；
  2. **人工补写 5 类**（adu 缺失，复刻过程中顺手产出）：动效核心（从 unit 源码提炼）、调参手感、已知坑、talkcraft 分类体系字段（能量/类别/优先级）、复用指引（Remotion 移植接口说明）；
  3. 文档头部记录来源：上游包名、版本、unit id、`sourceBlockSha256`、MIT 协议与仓库链接（署名合规）；
  4. 每卡登记双版式实现状态与 `hostMode: none` 的无头版式适配方式（如适用）。
- **结果**：44 张卡每张一篇 `references/cards/<slug>.md`。
- **异常**：manifest 缺字段的卡（旧版本包）以实际源码为准补齐，并在文档标注与 manifest 的出入。

### FR-5 workbench 集成

- **目的**：复刻卡成为工作台一等公民，与现有 108 张卡同等待遇。
- **处理规则**：
  1. Library 中按上游风格包归入分类（如"复刻·现代图文口播"），展示卡缩略预览与时长；
  2. Inspector 中按卡 schema 渲染参数表单，text/textarea 的 `maxChars` 超限校验（字符计数、超限提示与处理行为随通用 schema 能力扩展实现，导入/导出校验同步覆盖——AR-08），`hostMode`/`orientation` 为下拉选择；
  3. 时间线拖入后 durationInFrames = round((source.end − source.start) × 30)（AR-02 时钟契约）；**伸缩为非保真编辑模式**：源帧边界（minFrames/maxHoldFrames）先按源 fps 保留原值，再按 round(源帧 / 源fps × 30) 换算为 30fps 目标值（如 794 帧@60fps → 397 帧@30fps，禁止把源帧数直接当 30fps 帧数——AR-09）；默认行为照抄上游语义（仅在两端 hold 段延长，中段动效不变；maxHoldFrames 是"额外 hold 预算"还是"总上限"以 M2 实测为准，禁止未核实代入；上游无该行为支持的卡标记"不可伸缩"——能力标记并在 Inspector 禁用超界时长输入）；时长改变后各区间重映射规则与工作台承载字段在 M2 定稿；用户强行变速视为显式脱离保真基线，不做限制但卡文档登记该行为差异；orientation 默认竖版，可在 Inspector 手动切换；
  4. Remotion 渲染导出流程与现有卡一致，无特殊分支。
- **结果**：用户不感知"复刻卡"与"自研卡"的使用差异。
- **异常**：参数替换导致排版溢出时，卡内按上游 `maxChars` 约束的行为处理（缩排/截断策略以源码实际行为为准），不做上游没有的自动重排。

### FR-6 保真验收

- **目的**：落实"完美复刻"的可验证定义。
- **处理规则**：
  1. **同时刻对照**：复用 `scripts/render_stills.mjs` 渲染 Remotion 卡指定帧，与播放器壳（自动化截图，见设计文档 §4）截图比对。**对照前置条件（AR-05）：每卡先冻结对照 fixture——源码文件哈希、全部文案 props（保真对照用上游源码原始文案，见 FR-3 第 4 条）、同一张占位媒体、字体栈、orientation、hostMode、尺寸；截图以目标帧 f 为唯一输入，双方统一在 f/30 秒取样并同时记录源时间 tSource 与本地帧号；等待字体加载、媒体解码与壳 ready；统一 DPR、裁剪与比较分辨率**；横竖两版各至少取 3 帧（入场中段、动效峰值、出场前）；差异点在卡文档中登记（字体回退导致的字形差异可接受，几何/时序差异不可接受；人像窗口几何按设计 §7 口径执行——保留上游确定性 faceAt/camAt 公式，或将 video 模式简化 cover 登记为批准的视觉偏差，两者取一，不得既要求几何一致又默认允许简化）；
     **derived layout 豁免规则（按方向，AR-03）**：无上游基准的画幅（如 vibrant 7 卡的横版）不适用"与上游对照"，改验：动效时序公式与有基准画幅一致 + 构图自检清单（元素无重叠/无出画/文字可读）+ 人工确认通过，并在卡文档显著标记 `derived layout`（自研方向在覆盖表登记，横竖两个方向均可适用）；
  2. **双校验通过（AR-06）**：`card_lint.py`（其实际能力仅限工程内 tsx 存在性与 template 副本 0.55 相似度，不覆盖注册/文档/清单完整性）**且** `adu_integrity_check.py` 完整性校验——以冻结的 44 卡清单为输入：slug 唯一、template/tplcards 哈希一致、每卡文档与来源记录、生效 registry/schema/defaults、预览资产、sfx 映射或缺口登记；漏卡/漏注册/漏文档必须失败；
  3. **sfx 映射完整**：每卡 cue 表全部映射或有登记缺口；
  4. **铁律检查**：零 Math.random、初始 opacity 0、seek-safe（拖动时间轴无状态残留）。
- **结果**：验收通过的卡才进入注册（FR-5 第 1 条）。

### FR-7 增量更新（已交付卡的上游变更）

- **触发**：FR-1 报告中"修改卡"。
- **处理规则**：
  1. **前置环节**：用户确认变更后，先手动更新 vendored 对应包的版本目录（`workbench/_adu/<pack>/<新版本>/`），再进入下述修订流程；
  2. 按依赖闭包哈希（FR-1 第 2 条，含共享运行时与布局文件）与人工 diff 界定变化范围：共享文件变化先按该包全部依赖卡处理、再由人工缩小影响面；仅时长/文案变化 → 更新对应参数与文档；动效逻辑变化 → 重走 FR-3 的 demo 确认与 FR-6 验收；上游横竖版式任一变化 → 仅更新对应版式；
  3. 更新卡文档的来源版本号与 SHA 记录；
  4. 已被用户用于成片的卡，更新前提示影响。
- **结果**：已交付卡与上游保持可追溯的一致性。

## 5. 共享规则

- **命名**：卡 slug 沿用上游 unit id（如 `claim-into-container`），跨包同名不同皮肤加包前缀（如 `editorial-basic-keyword` / `vibrant-basic-keyword`）；
- **时长**：帧数 = round((source.end − source.start) × 30)；伸缩边界 = minFrames / maxHoldFrames（源 fps 原值保留，按 round(源帧/源fps×30) 换算，语义与承载见 FR-5 第 3 条）；伸缩语义见 FR-5 第 3 条（非保真编辑模式）；
- **参数默认值**：一律取 manifest `inputExample`；无该字段的卡以源码硬编码值为默认；`hostMode` 默认 `placeholder`；
- **画幅**：横屏 1920×1080、竖屏 1080×1920；orientation 为卡级参数，默认 `portrait`，Inspector 手动切换；双画幅基准覆盖以 M0 覆盖表为准（vibrant 7 卡横版为 derived layout——AR-03）；
- **字体栈**：`-apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif`（按上游 F 常量扩展 Windows 回退）；每次换字体记录排版检查结果；
- **授权合规**：卡片源码衍生自 MIT 项目，在 `references/cards/<slug>.md` 头部与目标项目适当位置保留署名与许可证引用；上游 THIRD_PARTY.md 涉及素材权利的条目（用户自备媒体）不随卡打包。

## 6. 卡片清单（上游最新版本，44 张）

| 风格包 | 版本 | units 数 | unit 列表 |
|---|---|---|---|
| editorial-performance | 1.2.1-candidate | 13 | animated-contents, basic-keyword, basic-points, basic-summary, claim-and-response, claim-to-evolving-timeline, closing-with-invitation, decompose-and-consolidate, evidence-and-focus, evidence-to-handbook, recap-to-evidence-to-incident, simplify-and-interrupt, transfer-and-consequence |
| vibrant-color-performance | 0.1.1-candidate | 7 | answer-to-question, basic-keyword, basic-points, basic-summary, cost-to-verdict, echo-focus, steps-to-uniformity |
| vivid-sticker-performance | 0.2.1-candidate | 5 | feedback-to-update, feedback-to-update-natural-end, keyword-to-conclusion, prepared-to-reuse, prepared-to-reuse-natural-end |
| doubao-console-performance | 0.3.1-candidate | 4 | delivery-reading-complete, fusion-success, manual-agents-delivery, three-step-chat |
| kinetic-performance | 1.2.1-candidate | 4 | claim-and-response, decompose-and-consolidate, evidence-and-focus, three-items-consolidate |
| stage-performance | 1.1.1-candidate | 3 | claim-and-response, decompose-and-consolidate, evidence-and-focus |
| classic-performance | 1.1.1-candidate（1.0.0 stable） | 3 | claim-into-container, decompose-and-consolidate, evidence-focus |
| continuous-performance | 1.1.1-candidate | 2 | claim-into-container, decompose-and-consolidate |
| paper-ball-performance | 1.1.1-candidate | 2 | calendar-to-delivery, cards-to-network |
| paper-balance | 1.1.1-candidate | 1 | apparent-tension-to-value |
| **合计** | 10 包 | **44** | 跨包同名复用后语义去重约 25~30 种核心卡 |

注：

- 跨包同名 unit 是同一动效骨架的不同风格皮肤，复刻时按"骨架一次移植 + 皮肤分支参数化"评估，具体策略在 FR-3 执行时逐卡确认；
- 人像依赖分布（manifest 实测）：41/44 张含 presenter（talk）槽位；3 张纸面系卡天然无人像，无 `hostMode` 参数；
- **画幅基准分布（AR-03，manifest 实测）**：10 个指定候选版本中 9 包声明横竖双布局（classic 1.1.1-candidate 含 portrait 契约）；**vibrant-color-performance 0.1.1-candidate 原生竖屏（画布 1080×1920、layouts 仅 portrait、runtimeFiles 含 typography.js），其 7 张卡横版无上游基准，属 derived layout**；**classic 1.0.0 stable 无 layouts 字段**（pack_layout.py 明确拒绝 frozen 包 portrait），双画幅基准以 1.1.1-candidate 为准，1.0.0 仅作历史横版参照。逐卡覆盖以 M0《44 卡 × 横/竖双画幅基准覆盖表》为准。

## 7. 已确认决策（原开放问题，全部关闭）

1. **开工范围**：直接全量 44 张（D1，2026-10-16 用户确认）；
2. **竖屏布局**：纳入范围且优先级最高，每卡横竖双版式（D2，2026-10-16 用户确认："以后大部分是竖屏，横屏也有"）；
3. **同步自动化**：手动触发，每周一次（D3，默认方案）；
4. **人像素材**：`hostMode` 三态，默认 placeholder，正式接口播；`none` 逐卡适配登记（D4，2026-10-16 用户确认"按建议来"）。

## 8. 修订记录

- **v0.4（2026-10-17）**：按《三文档独立技术审查_2026-10-17》修订——AR-01：FR-2 改为完整运行时加载链、依赖桩定为"不定义 TALKMAP + fallback 地址映射"、新增初始化契约与壳验收四检查；AR-02：FR-3 第 1 条与共享规则落 tSource 时钟映射契约（source.start 非零卡实测）；AR-03：FR-3 第 3 条/FR-6/共享规则/§6 注落双画幅基准双向缺口（vibrant 7 卡横版 derived layout、classic 以 1.1.1-candidate 为准）；AR-05：FR-3 第 4 条保真对照与 inputExample 分离、FR-3 第 7 条字体入 fixture、FR-6 第 1 条冻结 fixture 与帧号取样规则、人像几何口径二选一；AR-06：FR-6 第 2 条改为 card_lint + adu_integrity_check 双校验；AR-07：FR-1/FR-7 比对维度扩为依赖闭包并冻结版本映射；AR-08：FR-3 第 4 条/FR-5 第 2 条 maxChars 文本 schema 承载；AR-09：FR-5 第 3 条伸缩边界换算与执行主体；口径 1：FR-3 第 8 条注册统一为 registry.ts。
- **v0.3.1（2026-10-16）**：按《adu复刻三文档复核结论》修 FR-6 引用表述——自动化截图指向设计文档 §4（FR-2 不再承担该引用）；M2 执行时验证项（hold 段延长语义）落在开发计划 v0.2.1。
- **v0.3（2026-10-16）**：按三文档评审意见处置 3A/5B/6C——A1 帧率口径统一（30fps、秒×30、同时刻对照）；A3 orientation 语义（默认 portrait + 手动切换，自动感知列为可选增强）；FR-6 补 derived layout 豁免规则（A2）；FR-5 伸缩定义为非保真编辑模式（C1）；FR-7 补 vendored 更新前置环节（C6）。B1（壳侧自动化截图）、B2（fps 已验证为项目级）、B3/B4/C3（M0 前置盘点）、C2（同步脚本提前至 M2 后）、C4/C5 落实于设计文档 v0.2 与开发计划 v0.2。
- v0.2（2026-10-16）：并入 D1~D4 全部已确认决策。
