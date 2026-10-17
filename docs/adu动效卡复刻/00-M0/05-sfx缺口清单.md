# adu 复刻 M0 · sfx 缺口清单（逐卡口径，A3 修复）

- 行键：**包@版本 × 卡**（同名卡跨包皮肤独立成行）；cue 列 = `t@type`（t 为 source 秒，`~` 表示变量时间）
- 现有音色库（`demos/_lib/sfx.js` 13 键）：whoosh, swipe, pop, click, tick, slam, riser, ding, scratch, typekey, paper, ping, lowpad
- 上游实测类型全集 34 类；缺口 **28 项**（上游有、现有库无，逐项见末表）
- 处置：缺口类型不自行合成，登记后由配音台/时间线音效层挂载；逐卡挂载依据以本表为准（FR-4/FR-6）

| 包 | 版本 | 卡 id | cue（t@type） |
|---|---|---|---|
| classic-performance | 1.0.0 | `claim-into-container` | .16@hit, 1.46@swipe, 3.4@whoosh, 4.64@card, 5.93@tick, 6.28@tick, 6.63@tick, 8.566@hit, 9.7@ding, 11.22@card, 13.2@stamp, 14.3@slash |
| classic-performance | 1.0.0 | `decompose-and-consolidate` | 86.533@hit, 87.933@hit, 89.966@card, 90.4@click, 91.68@click, 92.96@click, 95@whoosh, 95.5@whoosh, 96@whoosh, 98.5@card, 99.4@ding |
| classic-performance | 1.0.0 | `evidence-focus` | 69.34@card, 71.3@click, 72.2@ff, 72.9@click, 74.966@hit, 78.133@card, 79.35@swipe, 80.166@tick, 82.266@ding |
| classic-performance | 1.1.1-candidate | `claim-into-container` | .16@hit, 1.46@swipe, 3.4@whoosh, 4.64@card, 5.93@tick, 6.28@tick, 6.63@tick, 8.566@hit, 9.7@ding, 11.22@card, 13.2@stamp, 14.3@slash |
| classic-performance | 1.1.1-candidate | `decompose-and-consolidate` | 86.533@hit, 87.933@hit, 89.966@card, 90.4@click, 91.68@click, 92.96@click, 95@whoosh, 95.5@whoosh, 96@whoosh, 98.5@card, 99.4@ding |
| classic-performance | 1.1.1-candidate | `evidence-focus` | 69.34@card, 71.3@click, 72.2@ff, 72.9@click, 74.966@hit, 78.133@card, 79.35@swipe, 80.166@tick, 82.266@ding |
| continuous-performance | 1.1.1-candidate | `claim-into-container` | 2.07@tick, 3.35@whoosh, 4.65@card, 6.25@click, 6.59@click, 6.93@click, 8.566@whoosh, 9.38@ding, 11.06@whoosh, 12.53@hit, 13.28@tick |
| continuous-performance | 1.1.1-candidate | `decompose-and-consolidate` | 89.9@whoosh, 91.25@card, 92.4@click, 94.8@whoosh, 96.7@click, 99.55@card, 100.15@ding |
| doubao-console-performance | 0.3.1-candidate | `delivery-reading-complete` | 50.7@whoosh, 50.9@card, 51.65@hit, 58.9@slide, 60.5@whoosh, 60.8@achieve, ~@agent |
| doubao-console-performance | 0.3.1-candidate | `fusion-success` | .1@whoosh, .14@hit, .55@pop, .75@pop, 1.46@card, 2.6@hit, 2.95@crash, 3.05@check |
| doubao-console-performance | 0.3.1-candidate | `manual-agents-delivery` | 50.7@whoosh, 50.9@card, 51.65@hit, 58.9@slide, 60.5@whoosh, 60.8@achieve, ~@agent |
| doubao-console-performance | 0.3.1-candidate | `three-step-chat` | 17.8@swoosh, 19.43@whoosh, 19.95@card, 20.47@msg, 20.6@typing, 23.87@tick, 24.2@swipe, 25.43@notif, 25.7@fill, 26.7@achieve |
| editorial-performance | 1.2.1-candidate | `animated-contents` | 143.25@card, 144.05@card, 144.85@card, 145.65@card, 147.9@ding |
| editorial-performance | 1.2.1-candidate | `basic-keyword` | 0@card, .4@tick |
| editorial-performance | 1.2.1-candidate | `basic-points` | 0@card, .4@tick |
| editorial-performance | 1.2.1-candidate | `basic-summary` | 0@card, .4@tick |
| editorial-performance | 1.2.1-candidate | `claim-and-response` | 2.15@tick, 3.5@whoosh, 4.95@card, 6.2@ding, 8.55@whoosh, 11.13@card, 13.133@hit, 14.2@ding |
| editorial-performance | 1.2.1-candidate | `claim-to-evolving-timeline` | 51.7@hit, 53@whoosh, 54.5@whoosh, 55.22@tick, 55.64@tick, 58.03@ding, 61.566@tick, 65.54@ding |
| editorial-performance | 1.2.1-candidate | `closing-with-invitation` | 150.5@card, 151.73@ding, 153.2@tick, 154.5@tick, 155.8@tick, 160.433@whoosh, 161.8@ding |
| editorial-performance | 1.2.1-candidate | `decompose-and-consolidate` | 86.533@hit, 89.966@card, 91@tick, 91.8@tick, 94.8@whoosh, 95.64@whoosh, 97.25@card, 99.4@ding |
| editorial-performance | 1.2.1-candidate | `evidence-and-focus` | 69.2@card, 72.2@click, 74.966@card, 78.42@tick, 79.16@tick, 79.9@tick, 83.05@ding |
| editorial-performance | 1.2.1-candidate | `evidence-to-handbook` | 120.08@card, 122@card, 126.7@click, 129.05@tick, 130.55@tick, 134.4@whoosh, 135.24@whoosh, 136.2@card, 138.64@ding, 140.43@ding |
| editorial-performance | 1.2.1-candidate | `recap-to-evidence-to-incident` | 17.83@card, 19.866@whoosh, 22.266@ding, 25.7@card, 26.933@hit, 28.5@hit, 30.733@tick |
| editorial-performance | 1.2.1-candidate | `simplify-and-interrupt` | 102.1@card, 104.14@tick, 105.966@whoosh, 106.22@ding, 108.72@card, 109.28@tick, 112.566@card, 114.566@card, 115.733@card, 116.55@hit |
| editorial-performance | 1.2.1-candidate | `transfer-and-consequence` | 34.82@card, 35.4@whoosh, 36.4@tick, 38.18@card, 38.5@whoosh, 39.8@hit, 41.2@whoosh, 44.97@hit |
| kinetic-performance | 1.2.1-candidate | `claim-and-response` | 1.2@whoosh, 3.4@hit, 4.56@card, 5.933@hit, 6.05@click, 6.27@click, 6.49@click, 8.566@ding, 11.14@whoosh, 12.166@hit, 14.2@ding |
| kinetic-performance | 1.2.1-candidate | `decompose-and-consolidate` | 86.533@hit, 87.933@tick, 90.06@card, 90.42@card, 90.78@card, 91.14@card, 94.466@whoosh, 96.133@hit, 99.4@ding |
| kinetic-performance | 1.2.1-candidate | `evidence-and-focus` | 69.2@card, 72.2@click, 74.966@whoosh, 78.133@hit, 79.35@hit, 80.166@hit, 82.266@ding |
| kinetic-performance | 1.2.1-candidate | `three-items-consolidate` | 86.533@hit, 87.933@tick, 90.06@card, 90.5@card, 90.94@card, 94.466@whoosh, 96.133@hit, 99.4@ding |
| paper-balance | 1.1.1-candidate | `apparent-tension-to-value` | 13.7@whoosh, 13.8@swoosh, 14.5@pop, 15.4@creak, 16.9@creak, 17.7@hit, 20.6@pop, 21.3@write, 23.45@hit, 23.6@check, 24.1@check, 24.6@check |
| paper-ball-performance | 1.1.1-candidate | `calendar-to-delivery` | 102.75@whoosh, 103.3@thud, 103.35@marker, 104.53@check, 104.55@achieve, 105.3@whoosh, 118.6@swoosh, 121.9@card, 122.12@rep, 122.2@boing, 123.85@hit, ~@write, ~@jump |
| paper-ball-performance | 1.1.1-candidate | `cards-to-network` | 40.47@hit, 42.6@shine, 44.15@thud, 44.45@marker, 102.75@whoosh, 103.3@thud, 103.35@marker, 104.53@check, 104.55@achieve, 105.3@whoosh, ~@write |
| stage-performance | 1.1.1-candidate | `claim-and-response` | .12@hit, 1.1@tick, 4.55@card, 5.933@click, 6.27@click, 6.61@click, 8.566@hit, 9.566@ding, 11.24@card, 13.22@hit |
| stage-performance | 1.1.1-candidate | `decompose-and-consolidate` | 86.62@hit, 90.18@card, 90.39@card, 90.6@card, 91.1@pop, 92.2@whoosh, 95.7@whoosh, 98.18@card |
| stage-performance | 1.1.1-candidate | `evidence-and-focus` | 69.35@card, 72.2@click, 74.966@whoosh, 78.22@card, 79.22@card, 80.24@card, 82.75@ding |
| vibrant-color-performance | 0.1.1-candidate | `answer-to-question` | 61.3@hit, 61.75@slash, 62.72@swipe |
| vibrant-color-performance | 0.1.1-candidate | `basic-keyword` | 300.16@hit, 300.55@pop |
| vibrant-color-performance | 0.1.1-candidate | `basic-points` | 310.1@swipe, 310.65@card, 311.4@card |
| vibrant-color-performance | 0.1.1-candidate | `basic-summary` | 320.16@hit, 320.65@pop |
| vibrant-color-performance | 0.1.1-candidate | `cost-to-verdict` | 126.04@fill_up, 134.44@coin, 134.5@hit, 134.88@swipe, ~@card |
| vibrant-color-performance | 0.1.1-candidate | `echo-focus` | 98.64@hit, 100.1@pop |
| vibrant-color-performance | 0.1.1-candidate | `steps-to-uniformity` | 69.18@stamp, 69.76@tick_run, 70.9@dissolve, 71.66@hit, ~@pop |
| vivid-sticker-performance | 0.2.1-candidate | `feedback-to-update` | 121.83@whoosh, 121.9@swipe, 125.73@card, 125.9@suck, 126.63@levelup, ~@msg |
| vivid-sticker-performance | 0.2.1-candidate | `feedback-to-update-natural-end` | 121.83@whoosh, 121.9@swipe, 125.73@card, 125.9@suck, 126.63@levelup, ~@msg |
| vivid-sticker-performance | 0.2.1-candidate | `keyword-to-conclusion` | 50.87@whoosh, 50.95@rise_s, 57.03@hit, 57.03@crash, ~@swipe |
| vivid-sticker-performance | 0.2.1-candidate | `prepared-to-reuse` | 101.53@whoosh, 101.55@swipe, 103.9@swoosh, 104.6@pop, 105.77@whoosh, 105.9@boing, 106.6@write, 107.91@stamp |
| vivid-sticker-performance | 0.2.1-candidate | `prepared-to-reuse-natural-end` | 101.53@whoosh, 101.55@swipe, 103.9@swoosh, 104.6@pop, 105.77@whoosh, 105.9@boing, 106.6@write, 107.91@stamp |

**类型全集（36）**：achieve, agent, boing, card, check, click, coin, crash, creak, ding, dissolve, ff, fill, fill_up, hit, jump, levelup, marker, msg, notif, pop, rep, rise_s, shine, slash, slide, stamp, suck, swipe, swoosh, thud, tick, tick_run, typing, whoosh, write

**缺口（30 项）**：achieve, agent, boing, card, check, coin, crash, creak, dissolve, ff, fill, fill_up, hit, jump, levelup, marker, msg, notif, rep, rise_s, shine, slash, slide, stamp, suck, swoosh, thud, tick_run, typing, write