import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { CardDef } from "../types";
import { FONT_STACK, HostSilhouette } from "../shared";

// adu editorial-performance@1.2.1-candidate / evidence-and-focus · 非零 start 探针卡
// source.start=68.6 / end=84.3（全局输出刻度）；t = SOURCE_START + frame/30；durationInFrames = round(15.7×30) = 471
// 复刻自 workbench/_adu/editorial-performance/1.2.1-candidate/units/evidence-and-focus.js + lib.js + portrait.js
// ②类渲染期资产（sc/soft_match|soft_tpl|prev 帧序列）统一占位（待用户拍板「程序化生成 vs 统一占位」），对照差异登记
// 横屏 ×0.5；竖屏 portrait.js evidence-and-focus 特例：x0:96 sx:.62 sy:.84 y:430 k:.72（大字 .75 行映射、macwin 特例）

export const meta = { width: 960, height: 540, fps: 30, durationInFrames: 471, source: { start: 68.6, end: 84.3 } };

const FPS = 30;
const SOURCE_START = 68.6;

interface Props {
  chapter?: string;
  chapterCount?: string;
  brand?: string;
  label?: string;
  presenterLabel?: string;
  header?: string;
  winTitle?: string;         // 占位段标题（②类素材未决，探针固定「真实素材 · 本期工具软件演示」）
  footText?: string;
  aside0?: string;
  aside1?: string;
  aside2?: string;
  proofLine?: string;
  proofNote?: string;
  hostMode?: "video" | "placeholder" | "none";
  orientation?: "landscape" | "portrait";
  hostSrc?: string;
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pr = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const q = (t: number, a: number, b: number) => smooth(pr(t, a, b));
const v = (t: number, a: number, b: number, d = 0.2) => pr(t, a, a + d) * (1 - pr(t, b - d, b));
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

const K = "#0A0A0A", B = "#2462EA";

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

/* portrait.js evidence-and-focus 特例（editorial[sceneId]={x0:96,sx:.62,k:.72}，无 sy→用包级 sy=1.5；macwin/rows 特例 line64-66） */
const PEF = { x0: 96, sx: 0.62, sy: 1.5, y0: 130, y: 430, k: 0.72 };
const nativeEF = (x: number, y: number): [number, number] => [64 + (x - PEF.x0) * PEF.sx, PEF.y + (y - PEF.y0) * PEF.sy];
// line64-66：macwin → fixed(540,1000,.5,.8,[708,510]) k=936/1212；大字行（_x>=1400 && 400<=_y<=810）→ fixed(64+row*312, y%127>100?1475:1410,.6,.8) k=.75
const MAC_K = 936 / 1212;
const ROW_K = 0.75;

const AduEditorialEvidenceAndFocus: React.FC<Props> = ({
  chapter = "05",
  chapterCount = "10",
  brand = "本期品牌",
  label = "从开发者视角",
  presenterLabel = "// on air · 本期品牌",
  header = "创作能力，毋庸置疑",
  winTitle = "真实素材 · 本期工具软件演示",
  footText = "真实软件录屏 · 原速",
  aside0 = "画面排版",
  aside1 = "动效路径",
  aside2 = "声音节拍",
  proofLine = "细节，会改变观感",
  proofNote = "排版　／　动效　／　动画　／　音效",
  hostMode = "placeholder",
  orientation = "portrait",
  hostSrc = "",
}) => {
  const t = SOURCE_START + useCurrentFrame() / FPS;
  const P0 = orientation === "portrait";

  /* 时序（上游 s.update(t) 原样，全局刻度） */
  const small = q(t, 77.84, 78.52);
  const cSm = lerp(0.08, 1, small);
  const cW = lerp(420, 232, small), cH = lerp(640, 232, small);
  const cX = lerp(1594, 1678, small), cY = lerp(487, 267, small);
  const cR = lerp(6, 116, small);
  const headerC = capT(68.68, 83.02);
  const exit = q(t, 82.65, 83.15);
  const wO = v(t, 69.2, 83.16), wSx = 1 - 0.14 * exit;
  const footO = v(t, 69.2, 83.03);
  const asideC = [0, 1, 2].map((i) => ({ n: capT(78.42 + i * 0.74, 83.06), r: ruleT(78.69 + i * 0.74, 83.06) }));
  const proofC = capT(83.05, 84.3, 0.35);
  const proof2C = capT(83.22, 84.3, 0.3);

  /* win 分段标题（②类素材占位，标题文本如实） */
  const winSeg =
    t >= 69.2 && t < 83.16
      ? t < 72.2 ? "真实软件录屏 · 本期软件"
        : t < 74.966 ? "真实软件录屏 · 模板选择"
        : "上期成片 · 细节观察"
      : winTitle;
  const footSeg =
    t >= 69.2 && t < 83.16
      ? t < 72.2 ? "真实软件录屏 · 原速"
        : t < 74.966 ? "真实软件录屏 · ▶▶ 2.4×"
        : "原成片回顾 · 非本次软件操作"
      : footText;

  function capT(a: number, b: number, d = 0.46) {
    const z = q(t, a, a + d);
    const o = v(t, a, b, 0.18);
    const dy = 17 * (1 - z) - 9 * q(t, b - 0.2, b);
    return { z, o, dy };
  }
  function ruleT(a: number, b: number) { return { sx: q(t, a, a + 0.7), o: v(t, a, b, 0.15) }; }

  /* 位置：横屏 ×0.5；竖屏 evidence-and-focus 特例映射 */
  const L = (x: number, y: number): [number, number] => (P0 ? nativeEF(x, y).map((k2) => k2 / 2) as [number, number] : [x / 2, y / 2]);
  const kS = P0 ? PEF.k : 1;

  const [hX, hY] = L(96, 139);
  const [fX, fY] = L(99, 809);
  const asideN = [0, 1, 2].map((i) => L(1408, 424 + i * 127));
  const [pX, pY] = L(139, 416);
  const [p2X, p2Y] = L(145, 587);

  /* 相机（横屏：place(c,{x,y,o}) ax=.5；face 动态尺寸）——竖屏 small 圆形（portrait.js camera 220@(900,240)） */
  let camX: number, camY: number, camW: number, camH: number, camR: number, imgLeft: number, imgTop: number, imgW: number, imgH: number;
  if (P0) {
    // portrait：d110@(450,120)，占位图 small 等效（300 圆 fit 110）
    camX = 450; camY = 120; camW = 110; camH = 110; camR = 55;
    imgW = 110; imgH = 195.8; imgLeft = 0; imgTop = -85.8;
  } else {
    camX = cX / 2; camY = cY / 2; camW = cW / 2; camH = cH / 2; camR = cR / 2;
    // camAt：k=sm；fallback {.5,.42,.28} → zoom 常数（无 FACE/TALKMAP）
    const cover = Math.max(cW / 720, cH / 1280);
    const want = (cH * 0.44) / (0.28 * 1280 * cover);
    const z = lerp(1, clamp(want, 1, 2.6), cSm);
    const iw = 720 * cover * z, ih = 1280 * cover * z;
    const ox = clamp(cW / 2 - 0.5 * iw, cW - iw, 0), oy = clamp(cH * 0.56 - 0.42 * ih, cH - ih, 0);
    imgW = iw / 2; imgH = ih / 2; imgLeft = ox / 2; imgTop = oy / 2;
  }

  /* folio dark（editorial 通用：tag/num fixed .9、line k=936/1728；seam 隐藏） */
  const [tagX, tagY] = P0 ? [32, 24] : [48, 26];
  const [numX, numY] = P0 ? [370, 44] : [909.5, 25.5];
  const [lineX, lineY] = P0 ? [32, 70] : [48, 53.5];
  const folioLineK = P0 ? 936 / 1728 : 1;
  const folioCol = "#b8b8b8";

  const capEl = (px: number, py: number, c: { z: number; o: number; dy: number }, k = kS): React.CSSProperties => {
    const st = placeStyle(px, py + c.dy, c.o, k);
    st.clipPath = `inset(${(1 - c.z) * 100}% 0 0 0)`;
    return st;
  };
  const ruleEl = (px: number, py: number, r: { sx: number; o: number }, k = kS): React.CSSProperties =>
    placeStyle(px, py, r.o, k, r.sx);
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

  // 竖屏 macwin 特例位置（fixed(540,1000,.5,.8,[708,510]) k=936/1212：k 同时缩几何与字号；macwin mk ax=.5 → 中心定位）
  const mac = (x: number, y: number): React.CSSProperties => {
    const px = P0 ? (540 + (x - 708) * 0.5) / 2 : x / 2;
    const py = P0 ? (1000 + (y - 510) * 0.8) / 2 : y / 2;
    return placeStyle(px, py, wO, 1, wSx, 1, 0, 0, 0.5, 0.5);
  };
  // 竖屏大字行特例（_x>=1400 && 400<=_y<=810 → fixed(64+row*312, ...) k=.75）——本卡 aside 行适用
  const rowMap = (x: number, y: number): [number, number] => {
    if (!P0) return [x / 2, y / 2];
    const row = Math.min(2, Math.max(0, Math.floor((y - 424) / 127)));
    return [(64 + row * 312) / 2, (y % 127 > 100 ? 1475 : 1410) / 2];
  };

  return (
    <AbsoluteFill style={{ background: K, overflow: "hidden", fontFamily: FONT_STACK }}>
      {/* folio dark */}
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(tagX, tagY, 1, P0 ? 0.9 : 1) }}>
        <div style={{ font: `500 12.5px/1.13 ${FONT_STACK}`, color: folioCol, letterSpacing: -0.75 }}>
          {brand}　／　{label}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(numX, numY, 1, P0 ? 0.9 : 1, 1, 1, 0, 0, 1) }}>
        <div style={{ font: `500 12.5px/1.13 ${FONT_STACK}`, color: folioCol, letterSpacing: -0.75 }}>
          {chapter}　/　{chapterCount}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(lineX, lineY, 1, folioLineK, q(t, SOURCE_START - 0.1, SOURCE_START + 0.6)) }}>
        <div style={{ width: 864 * (P0 ? folioLineK : 1), height: 2, background: "#444" }} />
      </div>

      {/* 相机 */}
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(camX, camY, 1, 1, 1, 1, 0, 0, 0.5, 0.5) }}>
        <div style={{ width: camW, height: camH, borderRadius: P0 ? "50%" : camR, background: "#111", overflow: "hidden", position: "relative" }}>
          {hostMode === "none" ? null : hostMode === "placeholder" ? (
            <HostSilhouette />
          ) : (
            <img src={hostSrc || undefined} style={{ position: "absolute", left: imgLeft, top: imgTop, width: imgW, height: imgH, maxWidth: "none", objectFit: "fill" }} />
          )}
          {!P0 && hostMode !== "none" && (
            <div style={{ position: "absolute", left: 9, top: 8, font: `400 9.5px 'SFM',${FONT_STACK}`, color: "#fff", background: "rgba(10,10,10,.5)", padding: "3px 7px", borderRadius: 15, opacity: 1 - lerp(0.08, 1, small) * 0.92 }}>
              <span style={{ color: "#6d9bff" }}>●</span> {presenterLabel}
            </div>
          )}
        </div>
      </div>

      {/* 主标题 */}
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(hX, hY, headerC, P0 ? 0.9 : 1) }}>
        <div style={textStyle(35, 700, "#fff")}>{header}</div>
      </div>

      {/* mac 窗口（②类素材占位；win() 深色改色：bg #1c1c1e、tb #2a2a2c、圆点灰 #888、字号 23px、圆角 6px、shadow none） */}
      <div style={{ position: "absolute", left: 0, top: 0, ...mac(708, 510) }}>
        <div style={{ width: 606 * (P0 ? MAC_K : 1), borderRadius: 6 * (P0 ? MAC_K : 1), background: "#1c1c1e", overflow: "hidden", boxShadow: "none" }}>
          <div style={{ display: "flex", alignItems: "center", height: 20 * (P0 ? MAC_K : 1), gap: 4.5 * (P0 ? MAC_K : 1), padding: `0 ${8 * (P0 ? MAC_K : 1)}px`, background: "#2a2a2c", font: `500 ${11.5 * (P0 ? MAC_K : 1)}px ${FONT_STACK}`, color: "#d8d8d8" }}>
            <span style={{ width: 6.5 * (P0 ? MAC_K : 1), height: 6.5 * (P0 ? MAC_K : 1), borderRadius: "50%", background: "#888", display: "block" }} />
            <span style={{ width: 6.5 * (P0 ? MAC_K : 1), height: 6.5 * (P0 ? MAC_K : 1), borderRadius: "50%", background: "#888", display: "block" }} />
            <span style={{ width: 6.5 * (P0 ? MAC_K : 1), height: 6.5 * (P0 ? MAC_K : 1), borderRadius: "50%", background: "#888", display: "block" }} />
            <span style={{ marginLeft: 7 * (P0 ? MAC_K : 1) }}>{winSeg}</span>
          </div>
          <div style={{ height: 255 * (P0 ? MAC_K : 1), background: "#1c1c1e", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#8e8e8e", font: `500 ${16 * (P0 ? MAC_K : 1)}px ${FONT_STACK}` }}>
              【②类素材占位】sc/soft_match|soft_tpl|prev
            </div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...placeStyle(fX, fY, footO, kS) }}>
        <div style={noteStyle(14, "#aaa", 450)}>{footSeg}</div>
      </div>

      {/* 右侧三行观察（大字行竖屏 rowMap 特例 + k=.75） */}
      {asideN.map((_pos, i) => {
        const [rx, ry] = rowMap(1408, 424 + i * 127);
        return (
          <div key={`n${i}`} style={{ position: "absolute", left: 0, top: 0, ...capEl(rx, ry, asideC[i].n, P0 ? ROW_K : kS) }}>
            <div style={textStyle(23.5, 700, "#fff")}>{[aside0, aside1, aside2][i]}</div>
          </div>
        );
      })}
      {asideN.map((_pos, i) => {
        const [rx, ry] = rowMap(1410, 492 + i * 127);
        return (
          <div key={`r${i}`} style={{ position: "absolute", left: 0, top: 0, ...ruleEl(rx, ry, asideC[i].r, P0 ? ROW_K : kS) }}>
            <div style={{ width: 198 * (P0 ? ROW_K : 1), height: 2, background: B }} />
          </div>
        );
      })}

      {/* 结论 */}
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(pX, pY, proofC, P0 ? 0.9 : 1) }}>
        <div style={textStyle(53.5, 700, "#fff")}>{proofLine}</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, ...capEl(p2X, p2Y, proof2C, kS) }}>
        <div style={noteStyle(14, "#a9c6ff", 450)}>{proofNote}</div>
      </div>
    </AbsoluteFill>
  );
};

export const card: CardDef = {
  id: "adu-editorial-evidence-and-focus",
  name: "ADU·证据聚焦（editorial）",
  category: "ADU 复刻",
  durationInFrames: meta.durationInFrames,
  meta: { width: 960, height: 540, fps: 30, stretch: { minFrames: 298, maxHoldFrames: 180, srcFps: 60 } },
  accent: "#2462EA",
  component: AduEditorialEvidenceAndFocus as React.ComponentType<Record<string, unknown>>,
  schema: [
    { type: "select", key: "orientation", label: "画幅", default: "portrait", options: [{ value: "landscape", label: "横屏 16:9" }, { value: "portrait", label: "竖屏 9:16" }] },
    { type: "select", key: "hostMode", label: "主讲人", default: "placeholder", options: [{ value: "video", label: "视频（hostSrc）" }, { value: "placeholder", label: "占位图" }, { value: "none", label: "无" }] },
    { type: "text", key: "hostSrc", label: "口播素材（hostMode=video）", default: "" },
    { type: "text", key: "header", label: "主标题", default: "创作能力，毋庸置疑", maxChars: 10 },
    { type: "text", key: "winTitle", label: "窗口标题", default: "真实素材 · 本期工具软件演示", maxChars: 20 },
    { type: "text", key: "footText", label: "窗口脚注", default: "真实软件录屏 · 原速", maxChars: 16 },
    { type: "text", key: "aside0", label: "观察 · 1", default: "画面排版", maxChars: 8 },
    { type: "text", key: "aside1", label: "观察 · 2", default: "动效路径", maxChars: 8 },
    { type: "text", key: "aside2", label: "观察 · 3", default: "声音节拍", maxChars: 8 },
    { type: "text", key: "proofLine", label: "结论", default: "细节，会改变观感", maxChars: 10 },
    { type: "text", key: "proofNote", label: "结论 · 说明", default: "排版　／　动效　／　动画　／　音效", maxChars: 20 },
    { type: "text", key: "brand", label: "品牌标签", default: "本期品牌", maxChars: 30 },
    { type: "text", key: "presenterLabel", label: "主讲人标签", default: "// on air · 本期品牌", maxChars: 32 },
    { type: "text", key: "chapter", label: "章节", default: "05", maxChars: 3 },
    { type: "text", key: "chapterCount", label: "章节总数", default: "10", maxChars: 3 },
  ],
};
