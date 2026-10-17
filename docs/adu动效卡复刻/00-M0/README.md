# adu 复刻 M0 · 只读盘点与基线固化

> 里程碑门：目录结构检查 + 10 包 manifest 可读 + 同名卡映射表评审 + 双画幅覆盖表（AR-03）/《依赖闭包清单》与《版本映射表》（AR-07）/ sfx 缺口清单 / 人像分布 / fallback 实测五表归档。

## 产物索引（本目录 00-M0/）

| # | 表 | 文件 | 状态 |
|---|---|---|---|
| 1 | 版本映射表（冻结基线） | `01-版本映射表.md` | ✅ 归档 |
| 2 | 依赖闭包清单（176 文件哈希） | `02-依赖闭包清单.md` + `.json` | ✅ 归档 |
| 3 | 44 卡 × 横/竖双画幅基准覆盖表 | `03-双画幅基准覆盖表.md` | ✅ 归档 |
| 4 | 同名卡去重表（32 骨架 ↔ 47 皮肤） | `04-同名卡去重表.md` | ✅ 归档 |
| 5 | sfx 缺口清单（逐卡口径） | `05-sfx缺口清单.md` | ✅ 归档 |
| 6 | 人像分布表（41 有 presenter / 3 纸面系） | `06-人像分布表.md` | ✅ 归档 |
| 7 | talk fallback 实测 + 初始化依赖登记 | `07-fallback实测与初始化依赖.md` | ✅ 归档 |
| 8 | 引用资产与字体登记表（A1/A2） | `08-引用资产与字体登记表.md` | ✅ 归档 |

## 落盘位置

- 上游源码 vendored：`workbench/_adu/<pack>/<version>/`（11 目录，176 文件，**上游原文件零改动**）+ `LICENSE`（MIT）+ `README.md`（来源/commit SHA/THIRD_PARTY 注意事项）+ `assets/demo-presenter.svg`（A1 ①类已补收）+ `fonts/`（A2 已定稿：Geist/Geist Mono/Anton 共 9 woff2 + 3 OFL 许可，SIL OFL 1.1 自动下载）
- 目录骨架：`demos/_adu_shell/`（+`assets/`）、`scripts/adu_manifest_to_doc.py`（空壳占位，M2 任务 5 实现）
- 命名约定确认：`references/cards/<slug>.md`（现有 108 篇，含 `quote-card.md` 参照）

## M0 门检查清单（2026-10-17 审查复核，结论：有条件通过）

- [x] 目录结构检查（vendored + 骨架 + 归属文件）
- [x] 10 包 manifest 可读（11 版本目录全部解析成功）
- [x] 同名卡映射表评审（id 口径 32 骨架 / 47 皮肤；**语义口径 30**，落在需求 §6 预期 25~30 上界）
- [x] 双画幅覆盖表（AR-03：vibrant 7 卡横版 derived layout 豁免、classic 1.0.0 无 layouts 参照、其余 9 包双布局原生）
- [x] 依赖闭包清单 + 版本映射表（AR-07：周同步比对底座；**同步手段约束=A8：基线 commit 不在本地 clone，只能按 API tree/快照哈希比对，不能 git pull diff**）
- [x] sfx 缺口清单（上游实测 36 种 cue 类型 vs 现有库 13 键，缺口 **30** 项；逐卡口径=包@版本×卡，含 cue 时间戳）
- [x] 人像分布（41 有 presenter / 3 纸面系；editorial 13 卡完成窗口判定，**其余 31 卡待确认**——不阻塞 M1，M4/M5/M6 批次估时前逐包补完）
- [x] fallback 实测（11 版本逐一验证：无 TALKMAP → `talk/t_%05d.jpg` 序列 + 默认 face 窗口；壳路径映射方案冻结）
- [x] 引用资产与字体登记（A1/A2：17 类缺失字面量 + 85 条动态路径 + 12 字体，处置分类登记）

## 审查修复记录（对照《04-评审/M0只读盘点与基线固化核查_2026-10-17》）

| 编号 | 级别 | 处置 | 说明 |
|---|---|---|---|
| A1 | P1 | ✅ 已修 | 08 表登记 17 类缺失资产 + 85 条动态路径；07 表 §4 表述纠正；demo-presenter.svg 已补 vendored |
| A2 | P1 | ✅ 已修（用户定稿：自动下载） | 9 个 woff2（Geist 400-800 / Geist Mono 400-600 / Anton 400，SIL OFL 1.1）已下载至 `workbench/_adu/fonts/`（含 3 份 OFL 许可，分发合规）；横竖对照按上游原字体同时刻对照 |
| A3 | P2 | ✅ 已修 | 05 表重做：包@版本×卡分行 + cue 时间戳（47 行全覆盖，跨包皮肤独立） |
| A4 | P2 | ✅ 已修 | README 缺口数 27→**30**（实测 36 类 = 审查 34 + `agent`/`jump` 源码直证补全） |
| A5 | P2 | ⏸ 不修（登记保留） | 审查自身判定"不阻塞 M1"；31 卡窗口判定在 M4/M5/M6 批次估时前逐包补完 |
| A6 | P3 | ✅ 已修 | 04 表补语义口径换算：32 id − 2 natural-end 变体 = 30，落在 25~30 上界 |
| A7 | P3 | ✅ 已修 | 04 表加"44 卡口径"列（classic 1.0.0 参照皮肤标注） |
| A8 | P3 | 🔶 部分 | 同步手段约束已写入 01 表与本文；**提交 M0 基线待用户决策**（见下方） |
| E1 | 环境 | ✅ 已修 | `workbench/tplcards` junction 重建；`deploy-update.ps1` 路径已更新（见下） |

## 盘点中发现的新事实（后续处理挂账）

1. **上游 main 与基线差异巨大**：基线 commit `31a03c3` 仍存在，但 main（HEAD `6d24b62`）的 packs 版本结构整体不同（vibrant 包已移除、各包版本目录迁移，疑 .motion 格式迁移）——按 FR-1 异常条款基线冻结、暂停同步，**已生成差异报告，提请用户决策**（见 `01-版本映射表.md`）。
2. **sfx 类型 36 种 > 审查报告 34 种**：审查复算 34 类，M0 源码级实测补全 `agent`（doubao manual-agents-delivery）与 `jump`（paper-ball calendar-to-delivery）两类。
3. **人像表 41/44 有 presenter 槽位**：纸面系仅 3 张无人像；大量卡含人脸跟踪需求，M1 播放器壳的 placeholder 策略是主路径。
4. **上游 runtime 60fps**：config.js fps:60，talkcraft 输出 30fps——帧率换算与 cue 原时钟核实留 M1/M2（AR-02）。
5. **portrait.js 包装依赖壳注入 renderAt/MACRO_PLAN/MACRO_OUTPUT_T/PACK_LAYOUT**（vibrant 为原生竖屏主版式、vivid 有 canvas reset 差异）——M1 壳初始化序列已按 07 表定稿。

## 已知缺口（诚实声明）

- 人像"主角型/配角型"仅 editorial 包 13 卡完成源码窗口判定，其余包标"待确认"（复刻时逐卡登记，C3 工作量分布随后续填充）。
- fallback 实测为源码级验证（11 版本逐包核对规则一致）；浏览器内实际加载行为留 M1 壳验收四检查（console/pageerror 零报错等）。
- classic 1.0.0 参照包 vendored 完整，但不在 44 卡口径内（03/04/06 表均已标注口径）。

## 待用户决策（不阻塞 M1 开工，但影响 fixture 冻结）

1. **基线**：继续以 `31a03c3` 为复刻基线推进 M1，还是先评估上游 main 新结构？
2. **渲染期资产（A1 ②类）**：`noise.png`、`sc/**` 帧序列、`f_*.jpg`、`mirror_cut.png` 等上游不发布产物——壳内程序化生成（贴近原效果，成本落 M1/M2）还是统一占位图？
3. **提交策略（A8）**：M0 产物（191 文件 vendored + 8 表）现在入库，还是先留未跟踪？
