# adu 动效卡复刻 · 设计文档

- 版本：v0.3（2026-10-17。v0.2 按《adu复刻三文档评审意见_2026-10-16》修订；v0.3 按《三文档独立技术审查_2026-10-17》修订：AR-01 完整运行时链与初始化契约、AR-02 tSource 时钟映射、AR-03 双向基准缺口、AR-04 画布真实承载、AR-05 冻结 fixture 与帧号取样、AR-06 完整性双校验、AR-07 依赖闭包同步、AR-08 文本 maxChars 承载、AR-09 伸缩换算、AR-10 发布闭包；修订明细见 §14）
- 上游需求：见《adu动效卡复刻需求文档》v0.4（决策 D1~D4：全量 44 张、竖屏优先、每周手动同步、hostMode 三态；AR-01~09 契约修订）
- 已核实的接口契约来源：`template/cards/quote-card.tsx`、`workbench/src/cards/types.ts`、`templateCards.ts`、`tplMeta.ts`、`workbench/src/remotion/Root.tsx`（fps 项目级）、`workbench/src/demoProject.ts`、上游 `packs/*/lib.js`、`manifest.json`

---

## 1. 设计原则

1. **确定性移植**：上游动画是"时间→状态"的纯映射，复刻不做近似——缓动公式逐个照抄、坐标等比映射、时间轴秒值等值。复刻卡与上游原版在相同 t 秒画面一致。
2. **自包含卡**：每张卡是单文件 tsx（现有库规范），不引共享基类；上游 lib.js 的通用函数（EZ 缓动、pr/lerp/place 语义）作为每卡内联 helper 模板复制，不建跨卡运行时。骨架副本维护成本用**登记制**消化：每卡文档登记"所属骨架组"（25~30 组），周同步报告按骨架组列影响面（同一骨架的上游改动需同步哪些卡）；未来如副本同步负担过重，可选代码生成方案（脚本从骨架模板生成各卡变体）——列为远期选项，本期不做。
3. **无侵入接入**：完全复用现有注册体系（tpl-index 静态索引 + registry 参数化同 id 优先），不为复刻卡新增任何专属渲染分支；通用 schema 能力扩展（如文本 `maxChars` 字段与 Inspector 字符计数）不视为侵入（AR-08）。
4. **上游源码原样保存**（vendored）：播放器壳直接跑上游未改动源码，是保真对照的基准；复刻卡是它的 Remotion 转写。**vendored 内容为 manifest 声明的完整依赖闭包（AR-01）**：config/lib/style、全部 runtimeFiles、layouts 运行时与样式、所需字体、引用资产——而非仅 config/lib/style/units。上游原文件零改动，其期望的初始化状态（READY、MACRO_PLAN、输出时钟等）由壳适配层补齐（见 §4）。
5. **每卡留痕**：SHA、来源版本、无头版式适配、sfx 缺口全部登记进卡文档。周同步以《依赖闭包清单》（包@显式版本 × 卡 × 画幅 × 文件哈希，覆盖 runtimeFiles/layouts/manifest 关键字段）为比对底座，共享文件变化保守列出全部依赖卡（AR-07）。

## 2. 三层架构与数据流

```
┌─ 第 1 层 · 上游源码（vendored，只读）────────────────────┐
│ workbench/_adu/<pack>/<version>/                          │
│   {lib.js, config.js, style.css, units/*.js,             │
│    manifest.json, runtimeFiles/*, layouts/*,             │
│    fonts/*, assets/*}  ← 完整依赖闭包（AR-01）           │
│ 目录：demos/_adu_shell/ 通过相对路径引用，零改动          │
│ 发布：依赖不在现有 gallery 发布闭包内，方案见 §10 第 6 条（AR-10） │
└──────────────┬───────────────────────────────────────────┘
               │ 浏览器直接执行（IIFE 注册 Scene；初始化状态
               │ 与时钟由壳适配层提供，见 §4）
┌─ 第 2 层 · 播放器壳（demos/_adu_shell/player.html）────────┐
│ loader（完整运行时链 + 初始化/ready 契约）· 舞台缩放 ·     │
│ 时间轴（播放/拖动/逐帧/帧码）· SFX cue 标注 ·              │
│ 画幅切换（1920×1080 / 1080×1920）· talk 桩 + 占位头像      │
│ （不定义 TALKMAP，fallback 地址映射到占位图——AR-01）       │
└──────────────┬───────────────────────────────────────────┘
               │ 人工对照 + 同时刻截图（冻结 fixture、帧号取样——AR-05）
┌─ 第 3 层 · Remotion 卡（自包含 tsx）───────────────────────┐
│ template/cards/<slug>.tsx → gen-index.mjs → tpl-index     │
│   （静态入库，schema 空）                                  │
│ workbench/src/cards/registry.ts 同 id 参数化注册（优先）   │
│ references/cards/<slug>.md（骨架自动生成 + 人工 5 类）     │
└───────────────────────────────────────────────────────────┘
```

## 3. 画布与时间映射（关键决策）

| 维度 | 上游 | talkcraft 卡 | 映射规则 |
|---|---|---|---|
| 横版画布 | 1920×1080（vibrant 包无横版契约，其 7 卡横版为 derived layout——AR-03） | 960×540（设计画布，与现库一致） | 坐标 ×0.5，字号 ×0.5，px 值等比 |
| 竖版画布 | 1080×1920 | 540×960（设计画布，与现库一致） | 同上 |
| 帧率 | 60fps | 30fps（CardDef/时间线约定） | **时间按秒等值**，动效时长（秒）一律不变 |
| 时长（AR-02） | sourceDuration = source.end − source.start | durationInFrames = round(sourceDuration × 30) | 例：source 68.6~84.3s → 15.7s → 471 帧（**不是** 84.3s）；`claim-and-response` 恰好从 0 开始，不能以其掩盖非零 start 卡 |
| 时钟（AR-02） | 动画表达式吃源时钟 | tLocal = frame / 30；**tSource = source.start + tLocal** | 原样保留的表达式一律吃 tSource；重写为本地时钟的表达式统一减 source.start；cue/motionWindows 先核实原字段时钟再换算，禁止不加辨别统一相减；用户媒体的输入偏移与播放时钟独立声明 |
| 画布承载（AR-04） | — | meta.width/height 为卡内设计画布 | 单卡 Composition 按 orientation 输出真实尺寸——Root.tsx 现状对每卡固定 960×540@30 且无 calculateMetadata，**meta 对象变化不会自动改变实际画布**；M2 落 calculateMetadata（按卡 meta/orientation 返回）或专用验收 Composition；卡绘制经项目实际宽高计算缩放与定位，orientation 与项目比例不一致时等比缩放 + 居中，不裁切丢元素 |
| 对照基准 | 相同 tSource 取样 | 以帧号 f 为唯一输入，双方在 f/30 秒截图并记录 tSource | 60fps 源在 30fps 渲染下为重采样，逐"秒"一致而非逐"帧"一致；双方等待字体/媒体解码与壳 ready，统一 DPR 与裁剪 |

- 现库时间线是 30fps（`CardDef.durationInFrames` 注释明确），复刻卡必须 30fps，秒级等值保证动效节奏与上游完全相同。
- **fps 为项目级（已核实，评审 B2 关闭）**：`workbench/src/remotion/Root.tsx` 的 Composition 使用 `project.fps`（`demoProject.ts` 定为 30）——Remotion 帧刻度由 Composition 决定，**不存在可行的"卡级 60fps 逃生门"**。若同帧对照发现高频动效（如 `shake()` 的 `noise(t*45)`）在 30fps 采样下有可感知失真：首选在该卡内以参数级手段缓解（如降低 shake 频率并登记差异，显式脱离保真基线）；整项目 60fps 属用户级决策，不在本期范围。

## 4. 播放器壳设计

**目录**：

```
demos/_adu_shell/
├── player.html        # 唯一入口，URL 参数驱动
├── player.js          # 壳逻辑（loader/时间轴/画幅/cue）
├── vendor.md          # 说明 vendored 源码来源与版本
└── assets/placeholder-host.png   # 占位头像
```

**URL 协议**：`player.html?pack=<pack>&unit=<unitId>&layout=landscape|portrait&f=<目标帧号>`（`&t=<秒>` 作为调试别名保留，等价于 f = round((t − source.start) × 30)——对照清单一律用帧号）

**模块**：

1. **loader（AR-01）**：按 manifest 声明拼接 `<script>`/资源顺序——`config.js` → `lib.js` → `runtimeFiles`（motion.js/presenter_motion.js/typography.js 等）→ 布局运行时与样式（横竖屏差异由上游契约决定，见 §6）→ 指定 `units/<unitId>.js` + 所需字体/引用资产；执行后从 `SCENES[]` 取场景（`scene.s`/`scene.e` 为起止秒）。**壳适配层补齐上游运行时期望的初始化状态（READY、MACRO_PLAN、输出时钟、ADU_PRESENTER 等），统一 `renderAt`/ready 调用契约——上游原文件零改动**；unit 只在壳提供的状态与时钟就绪后才注册/执行；
2. **舞台**：`#world` 容器（上游 style.css 依赖），外层 wrapper 按 layout 设 1920×1080 或 1080×1920，`transform: scale()` 适配窗口；**portrait 布局必须实际执行上游 portrait.js 的 `renderAt` 包装与初始化序列——仅改 wrapper 尺寸不算竖屏适配（AR-01）**；
3. **时间轴**：`requestAnimationFrame` 驱动 `scene.update(tSource)` + `scene.cam(tSource)`（tSource = scene.s + tLocal，AR-02）；播放/暂停/拖动/逐帧步进（±1/60s）/帧码显示（复用 `tc(t)`）；
4. **SFX 标注**：读 `window.SFX` cue 表，在时间轴上打点，播放越过 cue 时显示名称（cue 原时钟先核实再换算）；
5. **talk 桩（AR-01）**：**不定义 `TALKMAP`**（lib.js `HAS_MAP=false` 走单帧 fallback，`CONFIG.talkFrames` 保持默认），按 M0 实测的各包 fallback 地址解析规则，用路径映射/服务路由把 fallback 图片指向 `assets/placeholder-host.png`；**禁止定义空 TALKMAP 数组**——`HAS_MAP=true` 后进入映射分支，`TALKMAP[0]` 为 undefined 直接 TypeError；
6. **自动化截图**（评审 B1，AR-05 强化）：`scripts/adu_shell_shot.mjs`（Playwright）——加载 `player.html?pack=&unit=&layout=&f=<帧号>`，**以目标帧 f 为唯一输入，在 tSource = source.start + f/30 秒取样**（PNG 文件名与记录同时保存 f 与 tSource），等待字体加载、媒体解码与壳 ready 事件后截取舞台区域 PNG 到 `demos/_adu_shell/records/<slug>-<layout>-f<帧号>.png`；固定 DPR、统一裁剪与比较分辨率；支持批量（清单文件驱动，44 卡 × 双画幅 × 3 帧 = 264 张一键产出）；与 `render_stills.mjs` 的 Remotion 卡输出按 slug/帧号配对，供 diff 与人工复核；**对照使用冻结 fixture（源文案输入，非 inputExample，见 §12 第 0 条）**。壳同时保留 1:1 无缩放模式（`?pixel=1`）供人工精查。

**验收用法**：每卡横竖两版各截 3 帧（入场中段/动效峰值/出场前），与 Remotion 卡 `render_stills.mjs` 输出对照；M1 起壳验收脚本化检查：console/pageerror 零报错、无图片加载失败、ready 完成、竖屏适配已执行（AR-01）。

## 5. Remotion 卡内部规范

**文件骨架模板**（每卡照此结构，自包含）：

```tsx
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

// adu <pack>@<version> / <unitId> · <中文名> —— 复刻自 adu-motion-video (MIT)
// 对照基准：demos/_adu_shell/player.html?pack=...&unit=...&layout=...
export const meta = { width: 960, height: 540, fps: 30, durationInFrames: <N> };
// meta.width/height 是卡内设计画布；单卡 Composition 的真实输出尺寸
// 由 Root.tsx 按 orientation 提供（calculateMetadata 或专用验收 Composition，AR-04）

const FPS = meta.fps;
const SOURCE_START = <source.start>;   // AR-02 时钟契约：tSource = SOURCE_START + tLocal

// —— 参数（schema 同名；默认值 = manifest inputExample）——
export const CONFIG = { /* slots 映射的文案/颜色/开关 + hostMode + orientation */ };

// —— 上游 lib.js 内联 helper（逐卡复制，保持公式原样）——
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const pr = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const EZ = {
  out:   (x: number) => 1 - Math.pow(1 - x, 3),
  out5:  (x: number) => 1 - Math.pow(1 - x, 5),
  expo:  (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  inout: (x: number) => (x < 0.5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3) / 2),
  in:    (x: number) => x * x * x,
  back:  (x: number) => { const c1 = 1.6, c3 = c1 + 1;
           return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  spring:(x: number) => (x >= 1 ? 1 :
           1 - Math.exp(-7 * x) * Math.cos(8.5 * x) * (1 - x * 0.2)),
};
// place() 语义 → style 对象：translate(x,y) + rotate(r) + scale(sx,sy) + opacity + blur
// 坐标一律 ×0.5（1920→960 / 1080→540）

export default function AdoCard(props: Props) {
  const t = SOURCE_START + useCurrentFrame() / FPS;   // tSource，与上游 update(t) 同刻度（AR-02）
  // orientation / hostMode 分支 + update(tSource) 的逐元素转写
  return <AbsoluteFill>...</AbsoluteFill>;
}
```

**转写规则**：

| 上游概念 | Remotion 转写 |
|---|---|
| `mk(parent, html, x, y, opt)` | JSX 元素 + `style.left/top`（坐标 ×0.5），`_x/_y` 为基础位置 |
| `place(e, {o,x,y,s,r,blur})` | 计算式 style：`transform: translate() rotate() scale()`、`opacity`、`filter: blur()`——每帧绝对值，天然 seek-safe |
| `show()/reveal()/wordsAt()` | 同公式内联（它们只是 place 的预设组合，公式照抄） |
| `sc.update(t)` | 组件体内逐元素计算（t = tSource = source.start + frame/FPS，AR-02 时钟契约），顺序与上游一致 |
| `sc.cam(t)` / `camAt()` | 场景根 wrapper 的 transform；人像窗口见 §7 |
| `S(t,type,...)` | 注释保留 cue 表（正式 sfx 由时间线音效层挂载，卡内不发声） |
| `hash()/noise()` | 照抄（sin 基确定性伪随机，符合零 Math.random 铁律） |
| `img()/setFrame()` | 普通媒体槽（props 传入 src），逐卡登记素材依赖 |

**画布承载（AR-04，贯穿 §3/§6/§10/§12）**：

- meta.width/height 只是卡内设计画布；`workbench/src/remotion/Root.tsx` 现状对每张参数化卡固定 `fps=30, width=960, height=540`，`CardDef`/`templateCards.ts`/`TplModule.meta` 均无宽高字段——**仅声明 meta 对象不会改变单卡 Composition 的真实画布**；
- 单卡输出方案（M2 定稿并贯穿）：给单卡 Composition 增加 `calculateMetadata`（按卡 meta + orientation 返回输出宽高），或注册专用双画幅验收 Composition 承载横竖静帧/预览；
- 预览与成片：卡绘制经项目实际宽高计算缩放与定位（预览 Composition 不自动等比缩放卡 meta）；orientation 与项目比例不一致时等比缩放 + 居中，不裁切丢元素；M2 在真实 1920×1080 与 1080×1920 项目各验证预览/导出一次。

## 6. 双版式策略（D2：竖屏优先）

- **上游事实（AR-03，manifest 实测）**：竖屏不是缩放，是独立布局契约（各包 portrait.css / layout=portrait profile）。指定候选版本中 9 包声明横竖双布局；**vibrant-color-performance 0.1.1-candidate 原生竖屏（1080×1920、layouts 仅 portrait）——其 7 张卡横版无上游基准，属 derived layout：自研版式、单独估算并经人工确认，不宣称与上游横版对照**；**classic 1.0.0 stable 无 layouts 字段**（pack_layout.py 明确拒绝 frozen 包 portrait）——双画幅基准以 1.1.1-candidate 为准，1.0.0 仅作历史横版参照。**基准缺口按方向登记**，契约载体逐包确认是各批次第一个任务，确认结果登记进该包复刻记录。
- **实现模式**：动效骨架（时序公式、缓动、出场）横竖共享；版式差异收敛在两个分支函数里：
  - `layoutLandscape(t)` / `layoutPortrait(t)`：各自返回元素位置/字号/排布；
  - `orientation` 作为 `select` 参数（landscape/portrait），**默认 `portrait`**（用户主力竖屏；CardDef 无项目感知，拖入后可在 Inspector 手动切换——A3 处置 b；拖入时自动感知项目画幅需改现有时间线代码，列为可选增强不承诺）。
- **坐标系与画布承载**：上游横 1920×1080 / 竖 1080×1920 → 设计画布 960×540 / 540×960，同 ×0.5；单卡真实输出尺寸按 §5"画布承载"方案由 Composition 层提供（AR-04）。
- **验收**：有上游基准的画幅，横竖各同时刻对照 3 帧；无基准（derived layout）的画幅按 §12 第 2 条豁免规则验收（按方向判定）。双画幅基准覆盖情况以 M0 的《44 卡 × 横/竖双画幅基准覆盖表》为准（B3 前置盘点），不逐批事后发现。

## 7. hostMode 设计（D4：三态）

```tsx
type HostMode = "video" | "placeholder" | "none";
```

| 值 | 实现 | 默认场景 |
|---|---|---|
| `video` | `HostWindow` 组件接 `hostSrc`（OffthreadVideo/帧序列，quote-card 先例），`faceAt()` 桩返回居中构图 | 正式出片 |
| `placeholder` | 内置占位头像图（import 一张 4KB 内 PNG），窗口动效照常 | demo/预览（**schema 默认值**） |
| `none` | 不渲染 HostWindow，按该卡登记的"无头版式"补位 | 纯图文使用 |

- **无头版式登记**：复刻时逐卡判定人像角色并写入卡文档——
  - *配角型*（角落窗口）：直接移除，其余元素不动或按 `none` 微调占位；
  - *主体型*（运镜对象/构图中心，如 claim-into-container）：设计替换物（内容卡/留白/元素放大补位），作为该卡 `none` 版式实现；
  - 3 张纸面系卡（apparent-tension-to-value、cards-to-network、calendar-to-delivery）天然无人像，schema 不含 hostMode。
- `camAt()` 的人像特写逻辑（faceAt/cover 缩放，AR-05 口径二选一）：**保留上游无跟踪数据时的确定性 faceAt/camAt 几何公式**；`video` 模式若采用整体 cover 简化，须在卡文档登记为**批准的视觉偏差**——不得既声称人像几何一致又默认允许简化。真实脸部跟踪不在本期范围。

## 8. 参数映射（manifest slots → schema）

| slot type | PropField | 说明 |
|---|---|---|
| text（短文案） | `text` | 可选 `maxChars` 字段（AR-08）：types.ts 现有 text/textarea 仅有 key/label/default（`max` 只属数值/滑杆控件），需通用能力扩展——schema 字段 + Inspector 字符计数与超限提示 + 导入/导出校验共同承载；数值 `max` 不适用于文本 |
| text（长句/多行） | `textarea` | 同上 |
| video | `text`（src 路径）+ `boolean`（是否启用） | 传空则用卡内占位 |
| talk | `hostMode` select | 见 §7 |
| 颜色类 | `color` | 上游硬编码主题色（如 #2462EA）提为 color 参数 |
| 数值类（计数等） | `number` | inputExample 推导 |

- prop 命名参考 manifest `inputPath`（`claim.line1` → `claimLine1` 或嵌套对象）；`inputExample` 全量作为默认值（仅用于参数化使用测试；保真对照用源码原始文案，见需求 FR-3 第 4 条）；
- schema 声明位置：`registry.ts` 参数化条目（`PropField[]`），与 tsx 内 `CONFIG` 键名一致（`defaultsOf()` 直接生效）；
- **无侵入边界（AR-08）**：`maxChars` 等文本约束属通用 schema 能力扩展（全库文本卡皆可用），不为复刻卡新增专属渲染分支；Inspector 超限提示与导入/导出校验的行为口径在 M2 定稿。

## 9. SFX 映射

- 上游 cue 类型（实测出现）：`swoosh / hit / swipe / whoosh / card / tick / ding / stamp / slash`；
- 映射到 `demos/_lib/sfx-map.js` 现有条目；无对应音效的类型**登记缺口**（卡文档 + 汇总表），不自行合成新音效；
- 卡内不播放声音（现有库同样如此）：cue 表以注释 + 文档表格保留，供时间线音效层与未来 sfx 自动挂载使用。

## 10. 注册与预览接入（无侵入）

1. tsx 落 `template/cards/<slug>.tsx` → 在仓库根执行 `node workbench/scripts/gen-index.mjs`（或 `npm --prefix workbench run gen`）重新生成 `tpl-index.ts` → 卡以"未参数化"形态入库（可上轨/裁剪/变速）；
2. `workbench/tplcards/<slug>.tsx` 符号链接/同步副本保持一致（card_lint 检查项）；
3. `tplMeta.ts` 补 `name`（中文）/`category`（沿用现有分类体系：转场结构/运镜/字幕花字/数据信息图/人物互动/素材呈现/强调标注…，复刻卡建议新增前缀分类如"复刻·现代图文口播"）；
4. 参数化：`registry.ts` 同 id 注册带 schema 的 CardDef（优先级高于静态索引；`templateCards.ts` 仅承载静态模板集合，与需求 FR-3 第 8 条统一）；
5. 预览资产：`gallery/cardpreviews/<id>.mp4`、`cardthumbs/<id>.png` 按现有约定生成（render 脚本 + contact_sheet），横竖两版按单卡真实输出尺寸生成（AR-04）；
6. **发布闭包（AR-10）**：现有 `deploy-update.ps1` 归档仅含 gallery/demos、服务器仅配置 /gallery/ 与 /demos/ 转发——`workbench/_adu/` 播放器依赖**不在发布闭包内**，新卡 demo 上传后会缺脚本/CSS。发布方式二选一并在 M0 定稿：在 demos 可发布目录生成**经哈希核验的只读依赖副本**，或显式增加 `_adu` 静态资源打包与路由；不得直接公开整个 workbench。本期若不含公网发布，在交付范围明确排除并保留部署前置条件（M7 检查）。

## 11. 文档与转换工具

**工具**：`scripts/adu_manifest_to_doc.py`（新增）——读 vendored `manifest.json`，每卡输出 `references/cards/<slug>.md` 骨架。

| 文档字段 | 来源（自动） |
|---|---|
| 一句话/意图 | `semanticUse.purpose` |
| 适用/避免 | `semanticUse.avoid` |
| 时长/伸缩边界 | `source.start/end`（时钟契约见 §3）、`minFrames`、`maxHoldFrames`（记录源 fps 原值与 30fps 换算值 round(源帧×30/源fps)；**语义已 M2-5 实测回写：`maxHoldFrames` = 额外 hold 预算（非总上限）——仅 motionWindows 之外的 hold 区可拉长、上限为 maxHoldFrames；窗口内真实运动保持约 1×，不随语速线性缩放；`minFrames` = 总时长下限（不能强行缩短，场景过短/关键词过密时编译明确失败）；基准 = 源时钟 60fps（manifest 帧字段均 60fps 语义）；两端 hold：入场/出场 hold 区可延长，入场音效前移保持声音长度**；承载字段 = `CardDef.meta.stretch{minFrames,maxHoldFrames,srcFps}`（30fps 换算值 + 源 fps），Inspector 消费留待 M3 铺量） |
| 参数表 | `slots[]`（id/类型/字数上限）+ `inputExample` |
| 节拍点 | `cues[]` |
| 动作窗口 | `motionWindows[]` |
| 使用限制 | `limits[]` |
| 来源与授权 | 包名/版本/unit id/`sourceBlockSha256`/MIT 链接 |

**人工补写 5 类**（复刻过程中产出）：动效核心、调参手感、已知坑、能量/类别/优先级归类、复用指引（含 hostMode none 适配方式与双版式说明）。

## 12. 验收设计

**每卡验收清单**（全过才注册参数化条目）：

0. **fixture 冻结（AR-05）**：对照前冻结每卡 fixture——源码文件哈希、全部文案 props（保真对照用源码原始文案）、同一张占位媒体、字体栈、orientation、hostMode、尺寸；fixture 变更即对照作废重做；
1. 壳内横竖两版预览通过（画面元素齐全、无缺素材；console/pageerror 零报错、无图片加载失败、ready 完成、竖屏适配已执行——AR-01）；
2. **同时刻对照**：自动化截图（`adu_shell_shot.mjs`，以帧号 f 为输入、f/30 秒取样、记录 tSource）与 `render_stills.mjs` 输出按 slug/帧号配对比对；横竖各 3 帧，几何/时序差异 = 不通过；字形差异（字体回退）= 登记后可接受；人像几何偏差按 §7 口径二选一并登记；**无上游基准的画幅（derived layout，按方向判定）豁免对照**，改验：动效时序公式与有基准画幅一致 + 构图自检（无重叠/无出画/文字可读）+ 人工确认，卡文档显著标记 `derived layout`（A2/AR-03/AR-05）；
3. **双校验全绿（AR-06）**：`card_lint.py`（能力仅限工程 tsx 存在性与 template 副本 0.55 相似度）+ `adu_integrity_check.py` 完整性校验（44 卡冻结清单：slug 唯一、template/tplcards 哈希、文档与来源、生效 registry/schema/defaults、预览资产、sfx 映射或缺口登记；漏卡/漏注册/漏文档必须失败；命令与工作目录写入手册）；
4. sfx cue 全映射或缺口已登记；
5. 铁律自检：零 Math.random、初始 opacity 0、拖动时间轴无状态残留（seek-safe）；
6. `none` 版式（如卡有 hostMode）：三态各截 1 帧确认构图成立；
7. 预览资产（mp4/png）已生成（按单卡真实输出尺寸，AR-04）；
8. **画幅实测（AR-04）**：单卡 Composition 横竖静帧输出尺寸正确；真实 1920×1080 与 1080×1920 项目的预览/导出构图正确。

**批次级验收**：`card_lint` + `adu_integrity_check` 全库跑 + contact sheet 目检 + 工作台端到端（拖入→改参→渲染 MP4，横竖项目各一条）。

## 13. 风险与对策

| 风险 | 影响 | 对策 |
|---|---|---|
| 上游向 .motion 格式迁移，units 源码停止更新 | 同步断流 | vendored 源码已固化当前 44 张；FR-1 报告中检测结构变化即暂停并提请决策；.motion 解包另立需求 |
| 双画幅基准缺口（双向，AR-03） | 横/竖版式无基准 | M0 全包盘点产出《44 卡 × 横/竖双画幅基准覆盖表》（B3 前置）；无基准方向（vibrant 7 卡横版、classic 1.0.0 若沿用竖版）标 "derived layout"，按 §12 豁免规则验收并登记，单独估算人工确认 |
| 同步漏报共享运行时/布局更新（AR-07） | 已交付卡沿用旧画面 | 比对按依赖闭包清单哈希执行（units + 全部 runtimeFiles + layouts + manifest 关键字段 + 资产）；共享文件变化保守列出全部依赖卡；版本映射冻结、新版本只报告 |
| 素材依赖（assets/ 图片不随包分发） | 壳预览缺素材 | 占位 + 登记表；正式使用由 props 注入 |
| 30fps 采样损失高频动效 | 对照差异 | fps 为项目级（已核实 Root.tsx/demoProject.ts），无卡级逃生门；卡内参数级缓解（如降 shake 频率）并登记差异；整项目 60fps 属用户级决策不在本期 |
| 30fps 下上游 60fps 时序概念（帧精确触发） | 节拍偏移 | 全部换算为秒制（上游源码本身以秒为刻度，风险低） |
| 跨包同名卡重复移植 | 工作量浪费 | 骨架一次移植 + 皮肤分支参数化；皮肤差异以逐包 manifest/源码 diff 确认 |
| 上游破坏性更新（单位改动） | 增量同步冲突 | 依赖闭包哈希（含 sourceBlockSha256）定位变化面，FR-7 流程处理 |
| 播放器依赖不在发布闭包（AR-10） | 公网新卡 demo 缺脚本/CSS | §10 第 6 条发布方案（哈希核验只读副本或显式打包路由）；M7 发布包解压加载检查或显式排除公网发布 |

## 14. 修订记录

- **v0.3（2026-10-17）**：按《三文档独立技术审查_2026-10-17》修订——AR-01：§1/§2/§4 vendored 扩为完整依赖闭包、loader 完整运行时链与初始化/ready 契约、talk 桩改为"不定义 TALKMAP + fallback 地址映射"、竖屏适配执行要求、壳验收四检查；AR-02：§3/§5 落 tSource 时钟映射契约（sourceDuration = end − start，非零 start 实测例）；AR-03：§3/§6 双向基准缺口（vibrant 7 卡横版 derived layout、classic 以 1.1.1-candidate 为准）；AR-04：§3/§5/§6/§10/§12 落设计画布 + 单卡 Composition 真实输出尺寸 + 真实项目验证；AR-05：§4/§12 冻结 fixture 与帧号取样、§7 人像几何口径二选一；AR-06：§12 双校验（card_lint 能力澄清 + adu_integrity_check）；AR-07：§1/§2/§13 依赖闭包同步底座；AR-08：§8 文本 maxChars 通用能力扩展与无侵入边界；AR-09：§11 伸缩边界换算与语义实测回写（执行主体随需求 FR-5/计划 M2）；AR-10：§10 第 6 条发布闭包方案；口径 2：§10 gen-index.mjs 工作目录写明（`node workbench/scripts/gen-index.mjs` 或 `npm --prefix workbench run gen`）。
