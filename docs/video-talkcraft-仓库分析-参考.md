# video-talkcraft 仓库分析

> 分析时间：2026-10-13 | 仓库路径：F:\100Project\githubTest\video-talkcraft
> 用途：结构 / 用法 / 技术栈速查，供后续参考

## 1. 项目定位

开源的 **AI agent skill**（Claude Code / Codex 技能包）：口播稿 + 成品配音 → 字级时间戳对齐 → SHOTBOOK 分镜 → Remotion 渲染口播解说成片（动态字卡 / 证据截图 / 运镜 / 字幕 / 音效）。
- 上游姊妹项目：video-shotcraft
- 授权：PolyForm Noncommercial 1.0.0（个人/教育/研究免费，商业需授权）
- 画廊：https://vincentwei1021.github.io/video-talkcraft/（108 张动效卡预览）

## 2. 目录结构

| 目录 | 内容 | 规模 |
|---|---|---|
| SKILL.md | agent 入口：八步管线 + 硬规则（41KB） | 核心 |
| references/ | 方法论文档：design-language / shot-design / cinematography / layout / schematic / review-protocol / taxonomy 等 11 份 + cards/ 108 张配方卡 md | 119 文件 |
| template/ | 即取即用 Remotion 代码：cards/ 108 张自包含 tsx、motion-systems/（相机/让位/转场/长镜头/桥）、components/（字幕/花字/铅笔等） | 133 文件 |
| scripts/ | 21 个管线脚本（Python + Node mjs） | 168KB |
| demos/ | 108 个可跑 HTML 预览 + _lib（共享音效采样 / 素材 / sfx-map.js cue 表） | 152 文件 |
| gallery/ | 单页本地画廊（build.mjs 生成） | 220 文件 |
| workbench/ | 剪映式动效工作台（Vite + React + Remotion Player） | 205 文件 |
| assets/ | logo / 截图 / 二维码 | 4 文件 |
| .github/ | deploy-pages.yml（GitHub Pages 发布） | 1 文件 |

## 3. 用法：八步管线

```
① 口播稿（每句一个信息点，数字写汉字）
② 配音输入 + 字级时间戳（本机 CPU，FireRedASR2-CTC / faster-whisper）
③ 素材（B-roll / 图片 / 截图 / 纯动效；零实拍素材 = FAIL）
④ SHOTBOOK 分镜（层矩阵 + 素材行 + 未完成清单，机器可验 beats.json）
⑤ 实现（Remotion：全局系统先行，108 卡选卡复制改 CONFIG + 蒙皮）
⑥ 渲染（分段母版：段并行渲 + 拼装 + 音轨混入 + 帧数断言）
⑦ 三重验收（机器闸 5 条命令 + 1 轮独立审片修 P0/P1）
⑧ 交付（两遍 loudnorm 响度归一 + 打开动效工作台）
```

输入：口播稿 + 成品配音（wav/mp3）+ 可选人物素材 / B-roll
输出：可发布的口播解说成片（mp4）

安装：`npx skills add Vincentwei1021/video-talkcraft` 或 clone 后 symlink 到 ~/.claude/skills 或 ~/.codex/skills

## 4. 技术栈 / 依赖

| 层 | 技术 | 用途 |
|---|---|---|
| 渲染 | **Remotion 4.0.x**（React 视频框架）+ React 18 + TS | 全部视频合成 |
| 时间戳 | Python 3.10+：**sherpa-onnx + FireRedASR2-CTC int8**（默认）/ **faster-whisper**（备选）+ zhconv / pypinyin / soundfile / numpy | 字级对齐 |
| 人物检测 | OpenCV YuNet（face_bbox.py） | 人脸安全区 |
| 网页素材 | **Playwright**（package.json 唯一依赖） | 全页长截图 + DOM 坐标实测 |
| 音视频处理 | **ffmpeg** | loudnorm 响度 / 转码 / VP9 |
| 动效桥 | anime.js v4、three.js（可选，仅两座桥需要） | seek-safe 动效 |
| 工作台 | Vite 6 + zustand + zod + @remotion/player + @remotion/cli | 成片人工微调/导出 |
| demo 预览 | gsap.min.js、lottie.min.js（HTML demo） | 预览动效 |
| 图标 | Iconify lucide（fetch_icons.py 抓取，ISC/MIT） | G5 线稿示意图 |
| 素材源 | Pexels / Pixabay / NASA / Mixkit（免署名） | B-roll |
| CI | GitHub Actions deploy-pages.yml | 发布画廊 |

## 5. 关键机制（对本项目可借鉴）

- 108 张动效配方卡：意图 / 参数 / 已知坑 / 自包含 tsx + HTML demo 双份，选卡先按素材类型过滤
- 七层反 PPT 系统：极缓推拉相机曲线 + 让位生命周期 + 六式运动承接转场
- 三重验收：静止段检测（freezedetect）+ 音效能量检查 + 独立审片
- 分段渲染母版制：改一个镜头只重渲该段±邻段（实测 53s 出有声新片）
- 字级时间戳锚定：每个动效节拍锚在确切字上（中位 20-40ms 偏差）
