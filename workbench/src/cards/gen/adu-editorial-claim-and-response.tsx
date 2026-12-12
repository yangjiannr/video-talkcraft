import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { CardDef } from "../types";
import { FONT_STACK, HostSilhouette } from "../shared";

// adu editorial-performance@1.2.1-candidate / claim-and-response · 主张 → 方法与对象 → 本期实践 → 回应
// 复刻自 adu-motion-video (MIT)。上游源码：workbench/_adu/editorial-performance/1.2.1-candidate/
//   units/claim-and-response.js（source.start=0, end=15.466s）+ lib.js + motion.js + style.css + portrait.js
// 对照基准：demos/_adu_shell/player.html?pack=editorial-performance&unit=claim-and-response&layout=landscape|portrait&f=<帧号>
// 时钟契约（AR-02）：tSource = SOURCE_START + frame/30；durationInFrames = round((15.466-0)*30) = 464
// 横屏坐标 ×0.5（1920→960 / 1080→540，字号同步 ×0.5）；竖屏按 portrait.js editorial 包级几何
//   （x0:834, sx:.96, y0:130, sy:1.5, y:430, k:.94）——元素位置 native 映射、字号不变、transform scale 承担缩放
// 保真对照用 manifest slots 的 sourceText 原始文案（fixture 冻结）；schema 默认值 = inputExample（AR-05）

export const meta = { width: 960, height: 540, fps: 30, durationInFrames: 464, source: { start: 0, end: 15.466 } };

const FPS = 30;
const SOURCE_START = 0;

// —— 参数（schema 同名；默认值 = manifest inputExample；保真对照传入 sourceText）——
interface Props {
  chapter?: string;
  label?: string;
  brand?: string;
  chapterCount?: string;
  claimLine1?: string;
  claimLine2?: string;
  claimContext?: string;
  methodHeading?: string;
  methodName?: string;
  steps0?: string;
  steps1?: string;
  steps2?: string;
  audience?: string;
  proofLine1?: string;
  proofLine2?: string;
  proofNote?: string;
  responseContext?: string;
  responseLine1?: string;
  responseLine2?: string;
  responseConclusion?: string;
  presenterLabel?: string;
  hostMode?: "video" | "placeholder" | "none";
  orientation?: "landscape" | "portrait";
  hostSrc?: string;
}

// —— 上游 lib.js / motion.js 内联 helper（公式原样，AR-02）——
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pr = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10); // MOTION.at 同式
const q = (t: number, a: number, b: number) => smooth(pr(t, a, b));
const v = (t: number, a: number, b: number, d = 0.2) => pr(t, a, a + d) * (1 - pr(t, b - d, b));
const EZ = { out5: (x: number) => 1 - Math.pow(1 - x, 5) };

const W = "#F7F7F5", K = "#0A0A0A", B = "#2462EA";

function placeStyle(x: number, y: number, o = 1, s = 1, sx = 1, sy = 1, r = 0, blur = 0, ax = 0, ay = 0): React.CSSProperties {
  const sxs = sx * s, sys = sy * s;
  const op = o <= 0.002 ? 0 : Math.min(1, Math.max(0, o));
  return {
    transform: `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) translate(${-ax * 100}%,${-ay * 100}%) rotate(${r.toFixed(3)}deg) scale(${sxs.toFixed(4)},${sys.toFixed(4)})`,
    transformOrigin: `${ax * 100}% ${ay * 100}%`,
    opacity: op,
    filter: blur ? `blur(${blur.toFixed(2)}px)` : undefined,
    visibility: op <= 0.002 ? "hidden" : "visible",
  };
}

/* —— 竖屏 portrait.js editorial 包级几何（claim-and-response 无 scene 级覆盖） —— */
const P = { x0: 834, sx: 0.96, y0: 130, sy: 1.5, y: 430, k: 0.94 };
const nativeP = (x: number, y: number): [number, number] => [64 + (x - P.x0) * P.sx, P.y + (y - P.y0) * P.sy];
// portrait.js 特例：folio tag/num → fixed(64,48)/(740,88) k=.9；folio line(y=107) → fixed(64,140) k=936/1728；seam(x=798) → 隐藏
const FIXED_TAG_X = (ax: number) => (ax ? 740 : 64);
const FIXED_TAG_Y = (ax: number) => (ax ? 88 : 48);
const FOLIO_LINE_K = 936 / 1728;

const AduEditorialClaimAndResponse: React.FC<Props> = ({
  chapter = "01",
  label = "公开方法",
  brand = "本期品牌",
  chapterCount = "10",
  claimLine1 = "公开蒸馏",
  claimLine2 = "剪辑能力",
  claimContext = "从一支成片，到一套制作方法",
  methodHeading = "方法索引",
  methodName = "adu-motion-video",
  steps0 = "01　场景与动画",
  steps1 = "02　声音与节奏",
  steps2 = "03　导出与复用",
  audience = "Codex　／　豆包　／　更多助手",
  proofLine1 = "这条视频",
  proofLine2 = "就在使用它",
  proofNote = "把方法，落实到这支成片",
  responseContext = "个人吐槽 · 不是平台通知",
  responseLine1 = "永久",
  responseLine2 = "黑名单？",
  responseConclusion = "方法，照样公开。",
  presenterLabel = "// on air · 本期品牌",
  hostMode = "placeholder",
  orientation = "portrait",
  hostSrc = "",
}) => {
  const t = SOURCE_START + useCurrentFrame() / FPS;
  const P0 = orientation === "portrait";

  /* —— 时序（上游 sc.update(t) 原样） —— */
  const slam = EZ.out5(pr(t, 0, 0.35));
  const coverO = 1 - pr(t, 3.1, 3.4);
  const coverS = 1 + 0.13 * (1 - slam);
  const coverY = 198 - 20 * (1 - slam);
  const folioSx = q(t, -0.1, 0.6);
  const proofBandO = v(t, 8.55, 10.98), proofBandSx = q(t, 8.55, 9.3);
  const asideO = v(t, 11.13, 15.466), asideSx = q(t, 11.1, 11.8);

  /* cap(e,t,a,b,d=.46)：z=smoothstep(pr(t,a,a+d))；o=v(t,a,b,.18)；dy=17(1-z)-9*q(t,b-.2,b)（34/18 ×0.5） */
  const cap = (a: number, b: number, d = 0.46) => {
    const z = q(t, a, a + d);
    const o = v(t, a, b, 0.18);
    const dy = 17 * (1 - z) - 9 * q(t, b - 0.2, b);
    return { z, o, dy };
  };
  const rule = (a: number, b: number) => ({ sx: q(t, a, a + 0.7), o: v(t, a, b, 0.15) });
  const capEl = (px: number, py: number, c: { z: number; o: number; dy: number }, k = kS): React.CSSProperties => {
    const st = placeStyle(px, py + c.dy, c.o, k);
    st.clipPath = `inset(${(1 - c.z) * 100}% 0 0 0)`;
    return st;
  };
  const ruleEl = (px: number, py: number, r: { sx: number; o: number }): React.CSSProperties =>
    placeStyle(px, py, r.o, kS, r.sx);

  /* —— 位置（横屏 ×0.5；竖屏 nativeP 1080 级坐标 → /2 到 540×960，字号同步 /2，k 缩放保持） —— */
  const L = (x: number, y: number): [number, number] => (P0 ? nativeP(x, y).map((v) => v / 2) as [number, number] : [x / 2, y / 2]);
  const kS = P0 ? P.k : 1;
  // portrait.js line56-58：字号≥55px 的文本元素 k 上限 min(.9, 936/内容宽)——竖屏大字统一 .9（内容宽均 <1040）
  const kB = P0 ? 0.9 : 1;

  // 相机窗口：横屏矩形 660×700 @(430,483)（sm=.08）；竖屏 ADU_PRESENTER.small 圆 d220@(900,240)（1080 级 → /2 = 110@(450,120)）
  const camW = P0 ? 110 : 330;
  const camH = P0 ? 110 : 350;
  const [camX, camY] = P0 ? [450, 120] : [215, 241.5];
  // 占位图（face fallback {cx:.5,cy:.42,h:.28}，无 FACE/TALKMAP → zoom 恒 1）：
  // 横屏 camAt：iw=330, ih=586.7, oy=-50.4；竖屏 small 等效（1080 级 → /2）：iw=110, ih=195.8, top=-85.8
  const imgW = P0 ? 110 : 330;
  const imgH = P0 ? 195.8 : 586.7;
  const imgTop = P0 ? -85.8 : -50.4;

  const [tx, ty] = P0 ? [FIXED_TAG_X(0) / 2, FIXED_TAG_Y(0) / 2] : [48, 26];       // folio tag（ax=0）
  const [nx, ny] = P0 ? [FIXED_TAG_X(1) / 2, FIXED_TAG_Y(1) / 2] : [909.5, 25.5]; // folio num（ax=1）
  const [flx, fly] = P0 ? [32, 70] : [48, 53.5];                                  // folio line
  const folioFs = 12.5;
  const folioCol = P0 ? "#b8b8b8" : "#747474";
  const folioLineK = P0 ? FOLIO_LINE_K : 1;

  const [coverX, coverYf] = L(856, coverY);
  const [coverNX, coverNY] = L(860, 555);
  const [coverRuleX, coverRuleY] = L(860, 622);
  const [issueX, issueY] = L(860, 169);
  const [skillX, skillY] = L(862, 287);
  const rowsPos = [0, 1, 2].map((i) => L(864, 399 + i * 119));
  const barsPos = [0, 1, 2].map((i) => L(861, 474 + i * 119));
  const [appsX, appsY] = L(861, 756);
  const [proofBandX, proofBandY] = L(833, 319);
  const [proofX, proofY] = L(870, 350);
  const [proofNX, proofNY] = L(863, 700);
  const [asideX, asideY] = L(834, 219);
  const [aLabelX, aLabelY] = L(867, 253);
  const [jokeX, jokeY] = L(870, 340);
  const [resolveX, resolveY] = L(868, 753);

  const c1 = cap(1.56, 3.35);          // coverN
  const c2 = cap(3.5, 8.45);           // issue
  const c3 = cap(4.45, 8.45);          // skill
  const rowsCap = [0, 1, 2].map((i) => cap(4.95 + i * 0.32, 8.45));
  const rowsRule = [0, 1, 2].map((i) => rule(5.05 + i * 0.32, 8.45));
  const c4 = cap(6.2, 8.45);           // apps
  const c5 = cap(8.78, 10.98);         // proof
  const c6 = cap(9.95, 10.98);         // proofN
  const c7 = cap(11.5, 15.466);        // aLabel
  const c8 = cap(12.13, 15.466, 0.36); // joke
  const c9 = cap(14.2, 15.466, 0.3);   // resolve

  // 文本样式（上游 text()：font:weight size/1.13 F + letterSpacing:-1.5px；横竖画布同尺寸 → 统一 ×0.5 字号）
  const textStyle = (fs: number, w: number, c: string, width?: number): React.CSSProperties => ({
    font: `${w} ${fs}px/1.13 ${FONT_STACK}`,
    color: c,
    letterSpacing: -0.75,
    ...(width ? { width, whiteSpace: "normal" as const } : {}),
  });
  const noteStyle = (fs: number, c = "#777", width = 450): React.CSSProperties => ({
    font: `450 ${fs}px/1.13 ${FONT_STACK}`,
    color: c,
    letterSpacing: -0.75,
    width,
  });

  const camBox: React.CSSProperties = {
    width: camW, height: camH,
    borderRadius: P0 ? "50%" : 6,
    background: "#111", overflow: "hidden", position: "relative",
    ...(P0 ? { boxShadow: "0 0 0 5px #fff, 0 24px 50px rgba(0,0,0,.35)" } : {}),
  };

  return (
    <AbsoluteFill style={{ background: W, overflow: "hidden", fontFamily: FONT_STACK }}>
      {/* folio 页眉（tag/num 恒 o=1；line scaleX 展开） */}
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(tx, ty, 1, P0 ? 0.9 : 1) }}>
        <div style={{ font: `500 ${folioFs}px/1.13 ${FONT_STACK}`, color: folioCol, letterSpacing: -0.75 }}>
          {brand}　／　{label}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(nx, ny, 1, P0 ? 0.9 : 1, 1, 1, 0, 0, 1) }}>
        <div style={{ font: `500 ${folioFs}px/1.13 ${FONT_STACK}`, color: folioCol, letterSpacing: -0.75 }}>
          {chapter}　/　{chapterCount}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(flx, fly, 1, folioLineK, folioSx) }}>
        <div style={{ width: 864, height: 2, background: P0 ? "#444" : "#c8c8c4" }} />
      </div>

      {/* 相机窗口（人像占位） */}
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(camX, camY, 1, 1, 1, 1, 0, 0, 0.5, 0.5) }}>
        <div style={camBox}>
          {hostMode === "none" ? null : hostMode === "placeholder" ? (
            <HostSilhouette />
          ) : (
            <img
              src={hostSrc || undefined}
              style={{
                position: "absolute", left: 0, top: imgTop,
                width: imgW, height: imgH, maxWidth: "none", objectFit: "fill",
              }}
            />
          )}
          {!P0 && hostMode !== "none" && (
            <div
              style={{
                position: "absolute", left: 9, top: 8,
                font: `400 9.5px 'SFM',${FONT_STACK}`, color: "#fff",
                background: "rgba(10,10,10,.5)", padding: "3px 7px", borderRadius: 15,
                opacity: 0.92,
              }}
            >
              <span style={{ color: "#6d9bff" }}>●</span> {presenterLabel}
            </div>
          )}
        </div>
      </div>

      {/* 分隔线（portrait.js：editorial e._x===798 → 隐藏） */}
      {!P0 && (
        <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(399, 73.5, 1) }}>
          <div style={{ width: 2, height: 338, background: "#bcbcb8" }} />
        </div>
      )}

      {/* cover 大标题（slams + 3.1s 出；竖屏大字 k=.9） */}
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(coverX, coverYf, coverO, coverS, kB, kB) }}>
        <div style={textStyle(59, 700, K, 390)}>
          {claimLine1}
          <br />
          <span style={{ color: B }}>{claimLine2}</span>
        </div>
      </div>

      {/* 主张背景说明 + 下划线 */}
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(coverNX, coverNY, c1) }}>
        <div style={noteStyle(14, "#777", 225)}>{claimContext}</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...ruleEl(coverRuleX, coverRuleY, rule(2.15, 3.35)) }}>
        <div style={{ width: 458, height: 2, background: B }} />
      </div>

      {/* 方法索引（cap 遮罩组） */}
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(issueX, issueY, c2, kB) }}>
        <div style={textStyle(44.5, 650, K)}>{methodHeading}</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(skillX, skillY, c3, kB) }}>
        <div style={textStyle(29.5, 700, B)}>{methodName}</div>
      </div>
      {rowsPos.map((pos, i) => (
        <div key={`r${i}`} style={{ position: "absolute", left: 0, top: 0, ...capEl(pos[0], pos[1], rowsCap[i]) }}>
          <div style={textStyle(24.5, 600, K)}>{[steps0, steps1, steps2][i]}</div>
        </div>
      ))}
      {barsPos.map((pos, i) => (
        <div key={`b${i}`} style={{ position: "absolute", left: 0, top: 0, ...ruleEl(pos[0], pos[1], rowsRule[i]) }}>
          <div style={{ width: 457.5, height: 2, background: "#bbb" }} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(appsX, appsY, c4) }}>
        <div style={noteStyle(14, B, 450)}>{audience}</div>
      </div>

      {/* 本期实践证据带 */}
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(proofBandX, proofBandY, proofBandO, kS, proofBandSx) }}>
        <div style={{ width: 487, height: 139, background: B, overflow: "hidden", position: "relative" }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(proofX, proofY, c5, kB) }}>
        <div style={textStyle(43.5, 700, "#fff", 350)}>
          {proofLine1}
          <br />
          {proofLine2}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(proofNX, proofNY, c6) }}>
        <div style={noteStyle(14, B, 450)}>{proofNote}</div>
      </div>

      {/* 回应（暗卡 + 文本） */}
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(asideX, asideY, asideO, kS, asideSx) }}>
        <div style={{ width: 487, height: 241.5, background: K, overflow: "hidden", position: "relative" }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(aLabelX, aLabelY, c7) }}>
        <div style={noteStyle(14, "#bcbcbc", 450)}>{responseContext}</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(jokeX, jokeY, c8, kB) }}>
        <div style={textStyle(55, 750, "#fff", 375)}>
          {responseLine1}
          <br />
          {responseLine2}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(resolveX, resolveY, c9) }}>
        <div style={textStyle(25.5, 650, B)}>{responseConclusion}</div>
      </div>
    </AbsoluteFill>
  );
};

export const card: CardDef = {
  id: "adu-editorial-claim-and-response",
  name: "ADU·主张与方法（editorial）",
  category: "ADU 复刻",
  durationInFrames: meta.durationInFrames,
  meta: { width: 960, height: 540, fps: 30, stretch: { minFrames: 397, maxHoldFrames: 180, srcFps: 60 } },
  accent: "#2462EA",
  component: AduEditorialClaimAndResponse as React.ComponentType<Record<string, unknown>>,
  schema: [
    { type: "select", key: "orientation", label: "画幅", default: "portrait", options: [{ value: "landscape", label: "横屏 16:9" }, { value: "portrait", label: "竖屏 9:16" }] },
    { type: "select", key: "hostMode", label: "主讲人", default: "placeholder", options: [{ value: "video", label: "视频（hostSrc）" }, { value: "placeholder", label: "占位图" }, { value: "none", label: "无" }] },
    { type: "text", key: "hostSrc", label: "口播素材（hostMode=video）", default: "" },
    { type: "text", key: "claimLine1", label: "主张 · 第一行", default: "把观察" },
    { type: "text", key: "claimLine2", label: "主张 · 第二行", default: "变成方法" },
    { type: "text", key: "claimContext", label: "主张 · 背景说明", default: "从一次尝试，整理出自己的步骤" },
    { type: "text", key: "methodHeading", label: "方法 · 标题", default: "实践索引" },
    { type: "text", key: "methodName", label: "方法 · 名称", default: "我的练习手册" },
    { type: "text", key: "steps0", label: "步骤 · 1", default: "01　观察具体过程" },
    { type: "text", key: "steps1", label: "步骤 · 2", default: "02　尝试可行步骤" },
    { type: "text", key: "steps2", label: "步骤 · 3", default: "03　回顾与再使用" },
    { type: "text", key: "audience", label: "受众", default: "新手　／　同行　／　创作者" },
    { type: "text", key: "proofLine1", label: "证据 · 第一行", default: "这次实践" },
    { type: "text", key: "proofLine2", label: "证据 · 第二行", default: "就在验证" },
    { type: "text", key: "proofNote", label: "证据 · 说明", default: "从自己的步骤里，检验方法" },
    { type: "text", key: "responseContext", label: "回应 · 背景说明", default: "个人体验 · 过程示意" },
    { type: "text", key: "responseLine1", label: "回应 · 第一行", default: "继续" },
    { type: "text", key: "responseLine2", label: "回应 · 第二行", default: "实践" },
    { type: "text", key: "responseConclusion", label: "回应 · 结论", default: "让方法逐渐完善。" },
    { type: "text", key: "brand", label: "品牌标签", default: "本期实践" },
    { type: "text", key: "presenterLabel", label: "主讲人标签", default: "// on air · 主讲人" },
    { type: "text", key: "chapter", label: "章节", default: "01" },
    { type: "text", key: "chapterCount", label: "章节总数", default: "03" },
  ],
};
