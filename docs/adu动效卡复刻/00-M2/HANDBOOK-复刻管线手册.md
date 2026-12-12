# ADU 动效卡复刻 · 工作手册（HANDBOOK）

- 版本：M2（2026-10-17）
- 根目录：`D:\100project\yj-video-talkcraft`（Windows，仅 PowerShell）
- 适用：editorial `claim-and-response` 校准卡全链；44 卡批次复用同管线

## 1. 目录与约定

| 路径 | 内容 |
| --- | --- |
| `workbench/_adu/<pack>/<version>/` | vendored 上游源码（MIT 归属保留，零改动） |
| `workbench/src/cards/gen/*.tsx` | 复刻卡参数化实现（CardDef + schema） |
| `workbench/src/cards/registry.ts` | 卡注册（CORE + GEN + TEMPLATE 三路，同 id 核心优先） |
| `workbench/qa/fixtures/*.json` | 保真对照 fixture（sourceText 原文 + maxChars + 对照刻度） |
| `scripts/adu_shell_shot.mjs` | 壳截图+四断言校验（MC-13/14/17 修复版） |
| `scripts/render_stills.mjs` | Remotion 批量静帧（--frames/--times/--comp/--props） |
| `scripts/m2_evidence.json` | 壳证据清单（10 包各 1 卡） |
| `demos/_adu_shell/records/` | 壳证据（summary.json + PNG，slug 带包前缀） |
| `docs/adu动效卡复刻/00-M2/证据/` | M2 同时刻对照帧与预览资产 |
| `docs/adu动效卡复刻/02-设计/adu复刻设计文档.md` | 契约（§3 时钟/§5 转写/§6 双版式/§7 hostMode/§12 验收） |

## 2. 常用命令（工作目录：`workbench/`，除非注明）

### 2.1 复刻卡入库（tsx 改后必跑）

```powershell
cd workbench
node scripts/gen-index.mjs          # 重新生成 gen-index.ts + tpl-index + mediaManifest + kbMeta
node node_modules/typescript/bin/tsc --noEmit   # 类型检查
```

### 2.2 渲染单卡静帧（同时刻对照）

```powershell
cd workbench
node ../scripts/render_stills.mjs --entry src/remotion/index.ts --comp adu-editorial-claim-and-response `
  --frames 93,255,418 --props @qa/fixtures/props-land.json `
  --out ../docs/adu动效卡复刻/00-M2/证据/workbench-land --prefix land-
```

- `--props @file.json`（@ 前缀读文件；PowerShell 内联 JSON 引号易碎，一律用文件）
- 帧号 = 30fps（壳证据帧同为 30fps 语义，见 fixture `compareShellFrames`）
- 画布：`calculateMetadata` 按卡 meta + orientation 输出 960×540 / 540×960

### 2.3 壳截图校验（工作目录：项目根）

```powershell
node scripts/adu_shell_shot.mjs --list scripts/m2_evidence.json --out demos/_adu_shell/records --strict
node scripts/adu_shell_shot.mjs --list scripts/m2_probe_twice.json --out demos/_adu_shell/records/probe-twice --twice
```

- 四断言：唯一色数 ≥20 / 同卡不同帧 MD5 互异 / 可见场景 ≥1 / 越界帧告警
- `--strict`：真 404 计入 FAIL（`assets/noise.png`、`assets/f_02000.jpg` 等 ②类登记缺口）
- `--twice`（MC-18）：连跑两遍逐帧 MD5 全等自检——证据重跑一律带 `--twice`

### 2.4 渲染全片预览（mp4，真实尺寸）

```powershell
cd workbench
npx remotion render src/remotion/index.ts adu-editorial-claim-and-response `
  ..\docs\adu动效卡复刻\00-M2\证据\previews\adu-editorial-claim-and-response-landscape.mp4 `
  --props=qa/fixtures/props-land.json
```

## 3. Fixture 契约（AR-05）

- 文件：`workbench/qa/fixtures/adu-editorial-claim-and-response.json`
- 冻结内容：源码哈希、全部文案 props（manifest sourceText 原文）、占位媒体（hostMode=placeholder）、orientation、对照刻度与壳帧号
- **fixture 变更即对照作废重做**；默认参数 = manifest `inputExample`（候选值，非保真对照）

## 4. 调参与复刻规则速查

- 时钟：`tSource = SOURCE_START + frame/30`；`durationInFrames = round((end-start)×30)`
- 横屏：坐标/字号 ×0.5（1920→960）；竖屏：nativeP 映射后 /2 + 字号 /2 + k 缩放（大字 ≥55px 用 .9，其余按 portrait.js 包级 k）
- **伸缩语义（AR-09，M2-5 实测）**：`maxHoldFrames` = 额外 hold 预算（仅 motionWindows 外 hold 区可拉长）；`minFrames` = 总时长下限（禁强行缩短）；60fps 基准，30fps 换算 = round(源帧/2)；承载 = `CardDef.meta.stretch{minFrames,maxHoldFrames,srcFps}`；Inspector 消费留 M3
- hostMode 三态：placeholder（口径 b，默认占位图）/ video（hostSrc 图片源）/ none
- 铁律：零 Math.random；初始 opacity 0；seek-safe（纯函数，无状态残留）
- sfx cue：上游 `S()` 表以注释保留（本卡 hit/tick/whoosh/card/ding），供时间线音效层挂载

## 5. 双校验（AR-06，M2-4 已落地）

工作目录 = 项目根 `D:\100project\yj-video-talkcraft`（全部用 `python scripts/…`）：

```powershell
python scripts/card_lint.py --adu                 # 工程 tsx 存在性 + tplcards 副本 0.55 相似度
python scripts/adu_integrity_check.py             # 44 卡冻结清单完整性（默认 m2 门）
python scripts/adu_integrity_check.py --milestone m3   # M3 铺量门：漏卡/漏注册/漏文档/漏副本/漏预览一律 FAIL
python scripts/adu_integrity_check.py --simulate-missing adu-editorial-claim-and-response  # 缺项自检（防自欺）
python scripts/adu_sync_check.py                  # 依赖闭包同步（191 冻结文件哈希比对，新版本只报告不切换）
python scripts/adu_manifest_to_doc.py --pack editorial   # manifest → references/cards/<slug>.md 骨架
```

- `card_lint.py --adu`：gen 缺失 = FAIL（P1）；tplcards 副本缺失 = WARN（M3 铺量门转 FAIL）
- `adu_integrity_check.py` 检查项：slug 唯一 / 工程 tsx 存在（漏卡 FAIL）/ gen-index 注册（漏注册 FAIL）/ schema+defaults / 来源哈希（02 闭包表）/ 卡文档（references/cards/<slug>.md 权威位，漏文档 FAIL）/ 预览资产 mp4+png（M3 硬）/ sfx 缺口登记（05 表）/ template 副本哈希
- `adu_sync_check.py`：changed/missing = FAIL（冻结策略下提请决策）；新版本目录/清单外文件 = 报告不切换（M0 01 表）
- 卡文档权威位：`docs/adu动效卡复刻/references/cards/<slug>.md`（骨架由 adu_manifest_to_doc.py 生成，M 里程碑补全）

## 6. 已知口径（用户拍板）

- 人像默认 (b) 占位图（2026-10-18 确认）；`?talk=demo` 切上游 SVG
- ②类渲染期资产「程序化生成 vs 统一占位」**待拍板**（`--strict` 真 404 = noise/f_02000 等，决策输入）
