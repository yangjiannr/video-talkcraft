# adu 复刻 M0 · talk fallback 实测与运行时初始化依赖登记

> 来源：开发计划 M0 任务 9（AR-01 前置）。全部结论来自对基线 commit `31a03c36` 各包源码的逐包实测（lib.js / portrait.js / presenter_motion.js / config.js）。

## 1. talk fallback 实测（不定义 TALKMAP 时）

**实测位置**：各包 `lib.js` 约 116–149 行（talk frame mapping 区块），11 个版本目录逐一验证，规则完全一致：

```js
const HAS_MAP = typeof TALKMAP !== 'undefined';
const TALK_N  = HAS_MAP ? TALKMAP.length : (CONFIG.talkFrames || 1);
const talkSrc = t => {
  const i = clamp(Math.floor(t * CONFIG.fps + 1e-6), 0, TALK_N - 1);
  if (!HAS_MAP) return `talk/t_${String(i + 1).padStart(5, '0')}.jpg`;   // ← fallback
  const m = TALKMAP[i]; return `talk/${TALKF[m[0]]}/f_${String(m[1]).padStart(5, '0')}.jpg`;
};
```

**fallback 规则（冻结）**：
- 不定义 `TALKMAP` → 图片地址解析为 `talk/t_%05d.jpg`（1-based 帧序列，帧号 `i = floor(t × CONFIG.fps)`，`TALK_N = CONFIG.talkFrames || 1`）。
- 各包 `config.js` 的 `talkFrames: 0` → `TALK_N = 1`，即始终请求 `talk/t_00001.jpg`（单帧占位）。
- `face(t)`（人脸窗口）：`typeof FACE === 'undefined' || !HAS_MAP || !TALK_N` → 返回默认 `{ cx: .5, cy: .42, h: .28 }`（画布中心偏上、占高 28%）。

**壳路径映射 / 服务路由方案（M1 执行）**：talkcraft 壳把 `talk/t_*.jpg` 请求统一映射到 `assets/placeholder-host.png`（单帧占位图），`FACE` 不注入即获得默认人脸窗口。**不做**空 `TALKMAP` 数组（AR-01 禁止）。

## 1b. unit 内联 talkSrc guard（M1 实施核查补录，MC-03）

§1 只覆盖各包 `lib.js` 的 `HAS_MAP` 分支；**doubao / vibrant / vivid 三包的 unit 文件内联了自己的 `talkSrc`**，guard 不同：

```js
// 16 个 unit 内联（doubao 4 / vibrant 7 / vivid 5），grep "No talk frames" 命中
const TALK_N = CONFIG.talkFrames || 0;
if (!TALK_N) { if (CONFIG.demo) return 'assets/demo-presenter.svg'; throw Error('No talk frames: prepare talkmap.js + talk/ or set talkFrames…'); }
```

- `TALK_N=0` 且无 TALKMAP 时**直接 throw**（pageerror 每帧一次）；仅 `CONFIG.demo === true` 返回 `assets/demo-presenter.svg`。
- **M1 壳处置（MC-03；口径 b 已由用户确认，2026-10-18 拍板）**：默认 `CONFIG.talkFrames=1`、`CONFIG.demo=false` → 所有包统一走 lib.js/unit 内联 fallback `talk/t_%05d.jpg` → 壳 setFrame 拦 / 服务器 talk 契约路由 → placeholder-host.png（与 classic 同视觉）；`?talk=demo` 才切回上游 demo 讲者 SVG。**人像位口径（按包分述）**：10 包全部 = placeholder-host（口径 b 统一）；classic/editorial/paper-ball 走 lib.js fallback，doubao/vibrant/vivid 走 unit 内联 guard（TALK_N=1 不再 throw），paper-balance innerHTML 直出由服务器 talk 路由 200。

## 2. 运行时初始化依赖（逐包登记）

各包通过全局符号初始化，壳适配层职责划分如下：

| 全局符号 | 提供方 | 说明 | 缺失后果 |
|---|---|---|---|
| `window.CONFIG` | 包内 `config.js`（第一行） | `{fps:60, width, height, talkFrames, subtitles, race, ...}` | lib 直接引用，缺失即抛错 |
| `TALKMAP` / `TALKF` | **壳可选注入** | 口播帧映射；不注入走 fallback（见 §1） | 无——fallback 兜底 |
| `FACE` | **壳可选注入** | 人脸跟踪数据；不注入走默认窗口 | 无——fallback 兜底 |
| `MOTION` | 包内 `motion.js` | 缓动工具（at/settle/bezier/stroke） | units 引用，缺失即抛错 |
| `ADU_PRESENTER` | 包内 `presenter_motion.js`（IIFE 挂 `global`） | `{version:'1.0.0', compile, at, small, wrapper, resetSeams, rect, seam}` | portrait 包装引用，缺失即抛错 |
| `window.renderAt` | **壳必须注入**（上游仅包装不定义） | 原始渲染函数；`portrait.js` 在加载时读 `const original = window.renderAt` 再包装 | **加载顺序约束：壳必须先定义 renderAt 再加载 portrait.js**，否则 original=undefined |
| `window.PACK_LAYOUT` | **壳注入** | `{name:'portrait', pack:'<packId>', ...}`；`name!=='portrait'` 时 portrait.js 直接 return | 横屏不需要；竖屏缺失则 portrait 不执行 |
| `window.MACRO_PLAN` | **壳注入（横竖统一）** | `{fps, end_frame, scenes:[{sceneId, output_start_frame, time_map:[{output_frame, source}]}]}`；竖屏时序映射，**doubao `hudUpdate` 横屏也读 `MACRO_PLAN.scenes/end_frame`**（MC：壳原先只给竖屏设 → 横屏 `undefined.scenes` throw） | portrait 包装与 doubao HUD 引用，缺失即抛错 |
| `window.MACRO_OUTPUT_T` | **壳注入/更新** | 当前输出时间；tick 时更新，portrait 用它取 face/sourceTime | 竖屏时序错误 |
| `window.READY` | `portrait.js` 自挂链 | `window.READY = Promise.resolve(ready).then(...)`，await 原 READY 后执行初始化序列（逐场景 `original(output_start_frame/fps)` + `setup(...)` + 首帧） | 壳可 `await window.READY` 判断竖屏就绪 |
| 字体 ready | 包内 `doubao_fonts.js`（doubao）/ `fonts_ready.js`（paper-ball）/ `paper_ball_fonts_ready.js`（paper-balance） | `document.fonts.load(...)` 的 Promise（`window.DOUBAO_FONT_READY` / `window.PAPER_BALL_FONT_READY` 等） | 截图/预览需等待字体 |
| `SCENES` | units 注册（全局数组） | 各 unit 顶层 `scenes.push(...)` | portrait.js 用 `SCENES.findIndex` |
| `DOUBAO_OUTPUT_VOX` | **壳桩（MC-04，仅 doubao 四卡）** | 数组，`voxAt()` 取 `vox[clamp(frame,0,len-1)]`，元素为数值（阴影/辉光强度）；壳给等长全 0 桩（`?stub_vox=0` 关闭） | doubao unit 每帧 throw，**竖屏 READY 永不完成** |

**包级数据依赖（M1 实施核查补录）**：除 `DOUBAO_OUTPUT_VOX` 外，其余包同类守卫后续按同法扫（M4 doubao 批次前完成核对）。

## 3. portrait.js 包装结构（竖屏适配执行要求）

统一骨架（editorial/classic/continuous/stage/paper-balance/paper-ball/doubao/kinetic 8 包一致）：

```js
const cfg = window.PACK_LAYOUT; if (!cfg || cfg.name !== 'portrait') return;
const original = window.renderAt;                    // 读取时机：加载即读
const p = profiles[id]; if (!p) throw Error('No reviewed portrait profile for ' + id);
function setup(sc, sceneId){ ... }                  // 按 profile 重排 DOM（wrap 进 .portrait-island、camera、fixed 映射）
function sourceTime(sc){ ... MACRO_PLAN.scenes[index].time_map ... }  // 输出帧 ↔ source 时间
window.renderAt = async function(t){ if(!initialized) return original(t); resetCanvas(); const result = await original(t); tick(); return result; };
const ready = window.READY || Promise.resolve();
window.READY = Promise.resolve(ready).then(async () => {  // 初始化序列：逐场景 original(plans[i].output_start_frame/fps) + setup + await window.renderAt(0)）
```

**已实测的结构差异**：
- `vibrant-color-performance`（原生竖屏包）：portrait.js 是**主版式**而非横版包装——`renderAt` 包装含 `ADU_PRESENTER.resetSeams() / seam(e, e, from[i], ...)`，依赖 `MACRO_PLAN.scenes[].output_end_frame`。
- `vivid-sticker-performance`：包装额外做 canvas 上下文 `reset()` 兼容（`c.getContext('2d').reset() || c.width=c.width`）。
- 其余 8 包为同一模板生成（行号/结构一致）。

**执行要求（M1 壳）**：竖屏加载顺序 = config → lib → motion → presenter_motion → runtimeFiles → **壳注入 `window.renderAt`/`MACRO_PLAN`/`MACRO_OUTPUT_T`/`PACK_LAYOUT`** → 布局运行时/样式 → units（注册 SCENES）→ portrait.js（包装 + 挂 READY）→ `await window.READY`。

## 4. 遗留观察（不阻塞 M0）

- 上游 runtime 为 **60fps**（`config.js` fps:60），talkcraft 输出 30fps——帧率换算（tSource 契约、cue 原时钟核实）留 M1/M2（AR-02）。
- `lib.js` 另有 `sc/wall/%03d.jpg`（editorial/continuous/vivid/kinetic/vibrant 资产墙引用，background-image）与 `sc/<dir>/f_%04d.jpg`（seqSrc）。**注意：这些引用资产未随代码闭包 vendored**（上游仓库不发布二进制/渲染期产物，详见《08-引用资产与字体登记表》A1）——M1 壳验收"无图片加载失败"前须按 08 表逐项闭环（补收 demo-presenter.svg 已做；noise/sc/**/f_*.jpg 等走壳内占位/生成策略）。
- `doubao_fonts.js` 等字体 ready 仅 doubao/paper 系存在；editorial 等包无字体预加载文件（字体栈在 CSS 中声明）。
