# adu shell · vendored 来源与版本

播放器壳 `demos/_adu_shell/` 只包含壳代码（player.html / player.js / assets/placeholder-host.png），
上游源码**零改动** vendored 在 `workbench/_adu/<pack>/<version>/`（见 `workbench/_adu/README.md`）。

## 版本映射（M0《01-版本映射表》冻结，壳内 PACK_VERSIONS 同源）

| pack | 版本 | 画幅契约 |
|---|---|---|
| editorial-performance | 1.2.1-candidate | 横竖双布局 |
| vibrant-color-performance | 0.1.1-candidate | 原生竖屏（横版 derived layout） |
| vivid-sticker-performance | 0.2.1-candidate | 横竖双布局 |
| doubao-console-performance | 0.3.1-candidate | 横竖双布局 |
| kinetic-performance | 1.2.1-candidate | 横竖双布局 |
| stage-performance | 1.1.1-candidate | 横竖双布局 |
| classic-performance | 1.1.1-candidate | 横竖双布局 |
| continuous-performance | 1.1.1-candidate | 横竖双布局 |
| paper-ball-performance | 1.1.1-candidate | 横竖双布局 |
| paper-balance | 1.1.1-candidate | 横竖双布局 |

URL 可 `&version=` 覆盖；classic 1.0.0 仅历史横版参照（无 layouts），不在壳默认表内。

## 壳资源

- `assets/placeholder-host.png`（720×1280 程序生成占位）——talk 桩 fallback 目标（M0 实测规则：
  不定义 TALKMAP → `talk/t_%05d.jpg` → 壳 setFrame 层映射到本图；FACE 不注入 → 默认人脸窗口）。
- `assets/placeholder-frame.png`（960×540 程序生成占位）——②类渲染期缺失资产统一占位
  （sc/** 帧序列、noise/f_0300/f_02000/mirror_cut/p_handover/x_notebook/x_robot、gen/*_cut 等，08 表登记）。
- 字体（A2 已定稿）：`workbench/_adu/fonts/`（9 woff2 + 3 OFL，SIL OFL 1.1，jsDelivr npm geist@1.3.1 + Google Fonts Anton）。
  壳在 **loadCSS 文本级**重写（fetch 后正则含引号可选）把 `url(fonts/…)` → `workbench/_adu/fonts/…` 绝对 URL、
  其余相对 url 按包基准绝对化（MC-01：CSSOM 改写 0 生效，已弃）。

## 壳适配层（M1 实施核查 MC-01~MC-10 后）

| 机制 | 说明 |
|---|---|
| 资产解析 `resolveAsset` | 表驱动（08 表②类缺失前缀 + ①类已收）：命中缺失 → 占位不发请求；命中已收 → 真取；未知 → 按前缀解析 + error 兜底。`setFrame` 层与 `#world` MutationObserver 共用（MC-02） |
| CSS 级重写 | style 标签 + 内联 style 属性 `url()` 中的 ②类缺失资产 → 占位（MC-02；observer 挂 `document.documentElement`，覆盖 body） |
| 服务器层兜底 | 截图脚本静态服务器按来源分类记账 `summary.meta.asset404`：`talk/` → placeholder-host（口径 b 契约路由，先于 strict）；②类策略前缀 → placeholder-frame（strategy）；其他缺失 → 占位 200 但计入 FAIL（unknown）；`--strict` 完全关闭（真 404 交付口径，MC-14） |
| talk 桩 | 默认口径 b（**用户已确认，2026-10-18 拍板**）：`CONFIG.talkFrames=1` + `CONFIG.demo=false` → 10 包统一 `talk/t_%05d.jpg` → placeholder-host；`?talk=demo` 切上游 demo 讲者 SVG。paper-balance innerHTML 直出由服务器 talk 路由 200（`--strict` 下 talk 一并真 404，MC-20） |
| VOX 桩 | doubao 四卡 `window.DOUBAO_OUTPUT_VOX` 等长全 0（`?stub_vox=0` 关闭），voxAt() 不 throw（MC-04） |
| MACRO_PLAN | 横竖统一注入（end_frame 由 `getEnd()` = 已注册场景 e 最大值推，**不用 CONFIG.end**——MC-11） |
| 片尾淡出 END | `getEnd()`：`Math.max(...SCENES.map(s=>s.e))`（MC-11：CONFIG.end 是 race 端点 1/0，作片长来源曾致 33/44 卡全黑） |
| PORTRAIT_REPORT | classic portrait.js 自设；其余包壳按 stage 尺寸兜底判定（schema adu-shell-derived/2；**0 可见场景硬失败由截图脚本断言承担**——SHELL_READY 时刻 .sc 未显示，MC-15） |
| 四检查 | 脚本补 broken img / font error / 占位决策 / **唯一色数≥20 / 可见场景≥1 / 同卡帧 MD5 互异 / 越界帧告警**（MC-07/13）；截图 1:1 原生尺寸 + 隐藏控制条（MC-05，`--ui` 出 UI 手感档） |

## 验收挂钩

- 壳验收四检查（AR-01）：console/pageerror 零报错、无图片加载失败、ready 完成、竖屏适配已执行——
  由 `scripts/adu_shell_shot.mjs` 脚本化检查，见 M1 门记录。
- R2（02 清单补录 15 行哈希）：vendored 根 LICENSE/README + assets/demo-presenter.svg + fonts 9 woff2 + 3 OFL，
  见 `docs/adu动效卡复刻/00-M0/02-依赖闭包清单.json`。
