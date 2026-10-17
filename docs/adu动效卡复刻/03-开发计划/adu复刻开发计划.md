# adu 动效卡复刻 · 开发计划

- 版本：v0.3（2026-10-17。v0.2 按《adu复刻三文档评审意见_2026-10-16》修订，v0.2.1 按《adu复刻三文档复核结论》修订；v0.3 按《三文档独立技术审查_2026-10-17》修订：M0 扩为依赖闭包/版本映射/双向基准/fallback 实测盘点，M1 改用 classic 1.1.1-candidate 并落壳验收四检查与烟测口径，M2 补时钟探针/画布实测/fixture 冻结/完整性校验/伸缩实测，M7 补发布闭包检查；修订明细见各里程碑）
- 配套：需求文档 v0.4（D1~D4 + AR-01~09 契约修订）+ 设计文档 v0.3
- 范围：44 张卡 × 横竖双版式 + 播放器壳 + 文档/工具 + workbench 集成 + 每周同步机制
- 说明：只排顺序与依赖，不承诺日历时间；每批以"验收门"收敛，未过门不进下一批；M0 为只读盘点与基线固化，M1/M2 实现前须关闭对应 AR 契约，M3 铺量前全部 P1 关闭

---

## 1. 里程碑总览

| 里程碑 | 内容 | 产物 | 验收门 |
|---|---|---|---|
| M0 | 工程准备（只读盘点与基线固化） | 完整依赖闭包 vendored 源码、《依赖闭包清单》《版本映射表》《44 卡 × 横/竖双画幅基准覆盖表》、fallback 实测记录、MIT 归属 | 结构检查 + 盘点表归档通过 |
| M1 | 播放器壳 | player.html + 初始化/ready 契约 + talk 桩 + 占位头像 | classic **1.1.1-candidate** 三卡横竖预览可用 + 壳验收四检查通过 |
| M2 | 管线校准（1 卡全链 + 探针） | 校准卡全套 + 非零 start 探针 + 《复刻操作手册》 + 完整性校验工具 | 设计文档 §12 清单全绿（含画幅实测）|
| M3 | editorial 铺量 | 13 张卡全套 | 批次验收 + 工作台端到端 |
| M4 | 主系四包 | classic 3 + kinetic 4 + stage 3 + continuous 2 | 批次验收 |
| M5 | 鲜色两包 | vibrant 7（横版 derived layout 单独估算）+ vivid-sticker 5 | 批次验收（重点：素材依赖与 derived 横版登记） |
| M6 | 深色与纸面 | doubao 4 + paper-ball 2 + paper-balance 1 | 批次验收（纸面系：无 hostMode） |
| M7 | 收尾与机制 | 全库验收 + 周同步脚本 + 缺口清零 | 全库 lint + 完整性校验绿 + 缺口清单归档（含发布闭包检查或公网发布排除记录） |

依赖链：M0 → M1 → M2 →（M3 → M4 → M5 → M6）→ M7。M3 起各包之间无硬依赖，顺序可按用户当期需要调整（如优先某风格包）。

## 2. 各里程碑任务分解

### M0 工程准备

1. 上游源码 vendored 进 `workbench/_adu/<pack>/<version>/`（44 张卡对应的 10 包指定候选版本，版本映射见第 8 条冻结表；classic 额外收 1.0.0 stable 仅作历史横版参照）；**复制 manifest 声明的完整依赖闭包**（AR-01）：全部 `runtimeFiles`、layouts 运行时/样式、所需字体与引用资产，而非仅 config/lib/style/units；
2. MIT 归属：`workbench/_adu/LICENSE` + `workbench/_adu/README.md`（来源、commit SHA、THIRD_PARTY 注意事项）；
3. 目录骨架创建：`demos/_adu_shell/`、`scripts/adu_manifest_to_doc.py` 空壳、`references/cards/` 命名约定确认；
4. 跨包同名卡去重表（骨架卡 ↔ 皮肤卡关系）落盘；
5. **《44 卡 × 横/竖双画幅基准覆盖表》**（B3/AR-03）：逐卡记录版本、原生画幅、契约文件、衍生方向与验收方式——已实测：vibrant 0.1.1-candidate 原生竖屏无横版契约（7 卡横版 derived layout，需单独估算并人工确认）、classic 1.0.0 无 layouts（双画幅以 1.1.1-candidate 为准）、其余 9 包指定版本均声明横竖双布局；
6. **sfx 盘点**（B4）：上游 9 种 cue 类型与现有 `demos/_lib/sfx-map.js` 条目对照，产出缺口清单（涉及外部音效资产/授权的尽早暴露）；
7. **人像类型分布**（C3）：逐卡判定"配角型 / 主体型"并登记，得出无头版式（hostMode: none）工作量分布；
8. **《依赖闭包清单》与《版本映射表》**（AR-07）：按"包@显式版本 × 卡 × 画幅"登记文件哈希（units、全部 runtimeFiles、layouts 声明文件、config/lib/style、manifest 关键字段：source/minFrames/maxHoldFrames/cues/motionWindows/sourceBlockSha256、实际引用资产）——周同步比对底座；冻结候选/stable 选择策略，新版本只生成报告、不隐式切换已交付基线；
9. **talk fallback 实测**（AR-01 前置）：逐包实测不定义 TALKMAP 时 fallback 图片地址的解析规则，登记壳路径映射/服务路由方案（指向 `assets/placeholder-host.png`）；逐包登记运行时初始化依赖（READY、MACRO_PLAN、输出时钟、ADU_PRESENTER 等）与 portrait.js 包装的执行要求。

**门**：目录结构检查 + 10 包 manifest 可读 + 同名卡映射表评审 + 双画幅覆盖表（AR-03）/《依赖闭包清单》与《版本映射表》（AR-07）/ sfx 缺口清单 / 人像分布 / fallback 实测五表归档。

### M1 播放器壳

1. `player.html` + `player.js`：loader 按 manifest 声明拼接完整运行时链（config → lib → runtimeFiles → 布局运行时/样式 → unit → 字体/资产，AR-01）；壳适配层补齐上游初始化状态（READY、MACRO_PLAN、输出时钟、ADU_PRESENTER），统一 renderAt/ready 契约，上游文件零改动；舞台缩放 / 时间轴（播放、暂停、拖动、逐帧 ±1/60s、帧码；`scene.update(tSource)` + `scene.cam(tSource)`，tSource = source.start + tLocal——AR-02）/ SFX cue 标注（cue 原时钟先核实再换算）；
2. 画幅切换 `?layout=landscape|portrait`（1920×1080 / 1080×1920）；**portrait 布局实际执行上游 portrait.js 的 renderAt 包装与初始化序列，仅改 wrapper 尺寸不算竖屏适配（AR-01）**；
3. talk 桩：**不定义 TALKMAP** + M0 实测的 fallback 地址映射 → `assets/placeholder-host.png`（AR-01；禁止空 TALKMAP 数组）；
4. `?f=<帧号>` 目标帧参数（tSource = source.start + f/30，对照清单一律用帧号；`?t=` 秒参数保留为调试别名）；
5. **自动化截图脚本**（B1/AR-05）：`scripts/adu_shell_shot.mjs`（Playwright，帧号清单驱动批量截图，设计 §4 第 6 条）——以目标帧 f 为唯一输入、f/30 秒取样、记录 tSource、等待字体/媒体解码与壳 ready；
6. **壳验收四检查**（AR-01）：console/pageerror 零报错、无图片加载失败、ready 完成、竖屏适配已执行——脚本化并入 adu_shell_shot.mjs。

**门**：classic-performance **1.1.1-candidate** 三张卡（claim-into-container、decompose-and-consolidate、evidence-focus）横竖预览正常、时间轴手感正常、cue 点可见、壳验收四检查通过（AR-01 关闭证据）；`adu_shell_shot.mjs` 对该三卡产出 18 张对照 PNG（3 卡 × 横竖 × 3 帧，口径 3：完整覆盖；若仅出 6 张则明确为抽样烟测，不冒充三卡完整覆盖）。此门通过宣告"三卡播放器烟测通过"（口径 4）；"adu 卡有配套展示"的完整宣称待 M7 清单全量通过后确认。

### M2 管线校准（选 editorial `claim-and-response` 单卡全链）

1. 对照 M0《双画幅基准覆盖表》核实 editorial 包横竖契约细节（AR-03）；
2. 壳内预览确认横竖两版画面基准（含壳验收四检查，AR-01）；
3. tsx 卡：骨架模板转写（meta 960×540@30 / 540×960@30、坐标 ×0.5、**tSource 时钟契约**：t = source.start + frame/FPS、durationInFrames = round((end − start) × 30——AR-02；EZ 内联；fps 为项目级已核实，无卡级逃生门——B2 关闭）；
4. `gen-index.mjs` 静态入库 → 壳预览 + 工作台预览一致；
5. `adu_manifest_to_doc.py` 生成该卡文档骨架 + 人工补 5 类；
6. `registry.ts` 参数化（slots → PropField，hostMode/orientation select；**text/textarea `maxChars` 通用能力扩展**：schema 字段 + Inspector 字符计数与超限提示 + 导入/导出校验——AR-08）；
7. **冻结对照 fixture**（AR-05）：源码文件哈希 + 源码原始文案 props + 同一张占位媒体 + 字体栈 + orientation/hostMode + 尺寸——对照前落盘；
8. 同时刻对照（`adu_shell_shot.mjs` 帧号取样 vs `render_stills.mjs` 同帧号，横竖各 3 帧，记录 tSource；AR-05）+ card_lint + 三态截图（video/placeholder/none）；
9. **单卡画布实测**（AR-04）：单卡 Composition 横竖静帧输出尺寸正确（calculateMetadata 或专用验收 Composition 方案定稿）；真实 1920×1080 与 1080×1920 项目各一次预览/导出构图验证；
10. 预览资产（cardpreviews/cardthumbs，按单卡真实输出尺寸生成）；
11. **沉淀《复刻操作手册》**（demos/_adu_shell/HANDBOOK.md）：单卡从预览到注册的逐步操作 + 常见坑（含双校验命令与工作目录——AR-06）——后续所有卡照此执行；
12. **实测单卡全链工时**（C5）：按手册走查计时，给出 44 张总量的数量级估算（只给量级，不承诺日期）；
13. **非零 start 探针卡**（AR-02）：选一张 source.start 非零的卡（如 editorial `evidence-and-focus`，68.6~84.3s）完成壳预览 + Remotion 转写 + 帧号对照，证明时钟映射契约正确（壳端在 M1 就位后本项随之完成，随 M2 门一起验收）；
14. **`adu_sync_check.py` v0.1**（C2/AR-07）：git pull + **依赖闭包哈希比对**（units + 全部 runtimeFiles + layouts 声明文件 + manifest 关键字段，按 M0《依赖闭包清单》；共享文件变化保守列出全部依赖卡）+ 变更报告基础版 + 新版本只报告不切换基线，M3 起每周即可用（M7 再完善）；
15. **`adu_integrity_check.py` 完整性校验**（AR-06）：以冻结 44 卡清单为输入——slug 唯一、template/tplcards 哈希一致、每卡文档与来源、生效 registry/schema/defaults、预览资产、sfx 映射或缺口登记；漏卡/漏注册/漏文档必须失败；**缺项验证**：人为移除一项验证工具能报错；
16. **伸缩语义验证**（复核遗留项 2/AR-09）：校准卡实测 `maxHoldFrames` 是"额外 hold 预算"还是"总上限"、上游是否支持两端 hold 延长，回写设计 §11；工作台侧验证：时长加长/缩短/变速/分割各一次——确认 Inspector 现有 duration/speed 控件与"不可伸缩"标记的实际行为，伸缩边界换算（源 fps → 30fps）与承载字段定稿。

**门**：设计文档 §12 清单（含 fixture 冻结、画幅实测项）全绿；双校验（card_lint + adu_integrity_check）全绿且缺项验证通过；非零 start 探针卡对照一致；手册经实际走查可复现；单卡工时数量级报告产出；伸缩语义实测结论回写。
**跨包壳验收门（修复复审 MC-13 建议，防止"全绿但黑图"复现）**：`adu_shell_shot.mjs --list scripts/m2_evidence.json` 全绿——10 包各至少 1 卡 × 横竖 × 3 帧（vibrant 仅竖屏契约），帧号按卡时长生成，硬断言：console/pageerror 零、无加载失败、ready、竖屏适配、**截图唯一色数 ≥20、可见场景 ≥1、同卡不同帧 MD5 互异、无越界帧、无未知资产 404**。

### M3 editorial-performance 铺量（13 张，含 M2 校准卡 claim-and-response）

M2 校准卡已交付，本批铺量其余 12 张（门按 13 张全绿计）：

1. basic-keyword / basic-points / basic-summary（同骨架组，优先做——跨包皮肤源头）；
2. decompose-and-consolidate / evidence-and-focus（跨包骨架源头）；
3. animated-contents / claim-to-evolving-timeline / closing-with-invitation / evidence-to-handbook / recap-to-evidence-to-incident / simplify-and-interrupt / transfer-and-consequence；
4. 每卡走手册全链（横竖双版式 + hostMode + 文档 + 注册 + 验收）。

**门**：13 张全部清单绿；双校验（card_lint + adu_integrity_check）全库跑无回归；工作台拖一张真实口播项目出片一次（端到端抽查）。

### M4 主系四包（12 张）

- classic-performance 3：claim-into-container（主体型人像，首个"无头版式"重点卡）、decompose-and-consolidate、evidence-focus；
- kinetic 4 / stage 3 / continuous 2：多为 M3 已建骨架的皮肤（claim-and-response、decompose-and-consolidate、evidence-and-focus），按"骨架复用 + 皮肤分支"实施；three-items-consolidate 为新骨架；
- 每包首任务：对照 M0《双画幅基准覆盖表》核对该包契约细节（矩阵已前置，此处仅核对不盘点）。

**门**：12 张清单绿 + 跨包皮肤卡与骨架卡 diff 记录归档。

### M5 鲜色两包（12 张）

- vibrant-color 7 + vivid-sticker 5；
- **vibrant 7 卡横版为 derived layout**（上游原生竖屏、无横版契约——AR-03）：横版自研布局需**单独估算并经人工确认**后开工，不宣称与上游横版对照，验收走设计 §12 豁免规则并显著登记；
- 重点：这两包素材依赖最多（贴纸/角色元素），逐卡登记素材表，缺素材占位；
- vivid-sticker 的 natural-end 变体卡（2 张）注意结尾差异，不做合并。

**门**：12 张清单绿 + 素材依赖表归档 + vibrant derived 横版估算与人工确认记录归档。

### M6 深色与纸面（7 张）

- doubao-console 4（delivery-reading-complete、fusion-success、manual-agents-delivery、three-step-chat）；
- paper-ball 2 + paper-balance 1（天然无人像，schema 无 hostMode）；
- 纸面系透视/天平动效（camAt 缺席，卡结构最简），作为低风险收尾批。

**门**：7 张清单绿；44 张总数盘点。

### M7 收尾与长期机制

1. 全库验收：card_lint + **adu_integrity_check 全库全绿**（44 卡冻结清单全量核对——AR-06）、contact sheet 目检、工作台端到端（横竖项目各出片一条）；
2. **对照补验（AR-05/AR-02）**：按冻结 fixture 全量抽验对照一致性（至少每包 1 张非零 start 卡）；
3. **发布闭包检查（AR-10）**：若本期含公网发布——按设计 §10 第 6 条方案打包/路由 `_adu` 依赖，执行"发布包解压后的独立站点加载全部新卡"检查；若本期不含公网发布——在交付范围中明确排除并归档部署前置条件；
4. 文档核对：44 篇卡文档"人工 5 类"齐全、无头版式登记齐全、sfx 缺口清单归档；
5. **周同步脚本正式版**：`adu_sync_check.py`（v0.1 已于 M2 交付）——补充骨架组/皮肤影响面列（共享文件变化 → 该包全部依赖卡 → 人工缩小）、vendored 更新提醒、新版本报告机制核对（FR-7 前置环节）；用户每周触发；
6. 设计文档回写：执行中偏离设计处（如双画幅契约实测结论、30fps 失真缓解记录、伸缩语义实测）更新进设计文档版本记录。

**门**：M7 完成即项目交付；此后进入每周同步例行（FR-1/FR-7）。

## 3. 单卡 Definition of Done（每卡 12 项）

1. 壳内横版预览通过（含壳验收四检查）；2. 壳内竖版预览通过（含壳验收四检查）；3. tsx 卡横版同帧号对照 3 帧（冻结 fixture，AR-05）；4. 竖版同帧号对照 3 帧（无基准方向按设计 §12 豁免规则并登记）；5. hostMode 三态截图（有 hostMode 的卡）；6. schema 参数化注册且参数化默认值 = inputExample（保真对照用源码原始文案，AR-05）；7. 卡文档骨架生成 + 人工 5 类补齐；8. 来源 SHA/版本登记；9. sfx 映射或缺口登记；10. 预览 mp4 + 缩略图 png（按单卡真实输出尺寸，AR-04）；11. card_lint + adu_integrity_check 通过（AR-06）；12. 工作台拖入-调参-渲染自测一次。

## 4. 风险缓冲

| 风险 | 触发点 | 缓冲动作 |
|---|---|---|
| 双画幅基准缺口（双向，AR-03） | M0 覆盖表即暴露 | 该卡无基准方向标 "derived layout"（vibrant 7 卡横版需单独估算并人工确认），按设计 §12 豁免规则验收，登记后继续，不阻塞批次 |
| 共享运行时/布局更新漏报（AR-07） | M2 起每周同步 | 比对按 M0 依赖闭包清单哈希执行；共享文件变化保守列全部依赖卡；版本映射冻结 |
| 对照 fixture 漂移（文案/媒体/字体不一致，AR-05） | M2 起 | 对照前冻结 fixture 并落盘；fixture 变更即对照作废重做 |
| 单卡画布与项目画幅不匹配（AR-04） | M2 | calculateMetadata/专用验收 Composition 定稿后贯穿；真实双画幅项目实测 |
| 高频动效 30fps 失真 | M2 同时刻对照（首个暴露点） | fps 项目级已核实、无卡级逃生门；卡内参数级缓解（如降 shake 频率）并登记差异 |
| 素材依赖无法预览 | M1/M5 | 占位样式 + 登记表，不阻塞其余元素 |
| 跨包皮肤差异超预期（非纯皮肤） | M4 铺量时 | 升级为新骨架独立移植，重排该批任务 |
| 上游更新引入新卡 | 常态 | 不插入当前批次，进 FR-1 报告队列，M7 后统一排期 |
| 同名卡多皮肤维护成本 | M4 之后每周 | 周报告含"骨架组/皮肤影响面"列（同一骨架的上游改动需同步哪些卡，设计 §1 原则 2 登记制） |
| 播放器依赖不在发布闭包（AR-10） | gallery 发布 | 设计 §10 第 6 条方案定稿；M7 发布闭包检查或明确排除公网发布 |

## 5. 执行约定

- 每批开工前：本批清单核对（版本目录、单元列表与需求文档 §6 一致）；
- 每卡完成即提交（小步提交，卡粒度 commit），不攒批；
- 过程产物（对照截图、diff 记录、契约确认结论）统一落 `demos/_adu_shell/records/`，供周同步与追溯；
- 任何偏离设计文档的实现决策，当天回写设计文档变更记录。

## 6. 修订记录

- **v0.3（2026-10-17）**：按《三文档独立技术审查_2026-10-17》修订——M0：vendored 扩为完整依赖闭包（AR-01）、新增《依赖闭包清单》与《版本映射表》（AR-07）、竖屏覆盖表改为《44 卡 × 横/竖双画幅基准覆盖表》并落 vibrant/classic 实测（AR-03）、新增 talk fallback 实测；M1：talk 桩改为不定义 TALKMAP + fallback 映射（AR-01）、壳适配层初始化/ready 契约、tSource 时钟（AR-02）、壳验收四检查、三卡门改用 classic 1.1.1-candidate、18 张对照（口径 3）与"烟测"口径（口径 4）；M2：非零 start 探针卡（AR-02）、冻结 fixture 与帧号对照（AR-05）、单卡画布实测与真实双画幅项目验证（AR-04）、maxChars 通用能力扩展（AR-08）、adu_integrity_check 与缺项验证（AR-06）、伸缩语义与工作台侧验证（AR-09）、sync v0.1 改依赖闭包比对（AR-07）；M5：vibrant derived 横版单独估算与人工确认；M7：全库完整性校验、对照补验、发布闭包检查/排除（AR-10）；DoD 与风险表同步更新。
