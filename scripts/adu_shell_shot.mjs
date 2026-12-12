#!/usr/bin/env node
/* adu 复刻 · M1 壳自动化截图 + 壳验收四检查（AR-01）
 * 设计文档 §4 第 6 条：以目标帧 f 为唯一输入，tSource = source.start + f/30 取样；
 * PNG 文件名与记录同时保存 f 与 tSource；等待字体/媒体解码与壳 ready；固定 DPR。
 * 四检查：console/pageerror 零报错 / 无图片加载失败 / ready 完成 / 竖屏适配已执行。
 *
 * 用法：
 *   node scripts/adu_shell_shot.mjs                          # M1 默认三卡 18 帧
 *   node scripts/adu_shell_shot.mjs --list shots.json        # 清单驱动（见 README 结构）
 *   node scripts/adu_shell_shot.mjs --out <dir> --port 8123
 */
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
let OUT_DIR = path.join(ROOT, 'demos', '_adu_shell', 'records');

/* M0《01-版本映射表》与 player.js PACK_VERSIONS 同源（fetch manifest 用） */
const PACK_VERSIONS = {
  'editorial-performance': '1.2.1-candidate',
  'vibrant-color-performance': '0.1.1-candidate',
  'vivid-sticker-performance': '0.2.1-candidate',
  'doubao-console-performance': '0.3.1-candidate',
  'kinetic-performance': '1.2.1-candidate',
  'stage-performance': '1.1.1-candidate',
  'classic-performance': '1.1.1-candidate',
  'continuous-performance': '1.1.1-candidate',
  'paper-ball-performance': '1.1.1-candidate',
  'paper-balance': '1.1.1-candidate'
};

const M1_DEFAULT = [
  { pack: 'classic-performance', unit: 'claim-into-container',       frames: [60, 260, 400] },
  { pack: 'classic-performance', unit: 'evidence-focus',             frames: [90, 190, 340] },
  { pack: 'classic-performance', unit: 'decompose-and-consolidate',  frames: [60, 170, 430] }
];

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.md': 'text/plain; charset=utf-8'
};

/* ---------- 静态文件服务器（仓库根） ---------- */
/* MC-02/MC-14 服务器层兜底：②类缺失资产（noise/f_0300/f_02000/mirror_cut 等，08 表登记为渲染期
 * 产物、上游不发布）常以 CSS url()/内联 style 引用，浏览器层改写存在竞态（404 可能已发出）。
 * 兜底按来源分类记账（summary.asset404）：
 *   - talk/          → placeholder-host.png（口径 b 契约映射，用户已确认 2026-10-18；paper-balance innerHTML 直出绕过 setFrame）
 *   - strategy 前缀  → placeholder-frame.png（②类登记资产，kind=strategy，不 FAIL）
 *   - unknown        → 占位 200 但计入 FAIL（真实闭包缺口，M2 期间收敛）
 *   --strict：以上兜底（含 talk）全部关闭，缺失一律真 404（MC-14/20）。 */
const PLACEHOLDER_PNG = path.join(ROOT, 'demos', '_adu_shell', 'assets', 'placeholder-frame.png');
const PLACEHOLDER_HOST = path.join(ROOT, 'demos', '_adu_shell', 'assets', 'placeholder-host.png');
const STRATEGY_PREFIXES = [
  '/assets/noise', '/assets/f_0300', '/assets/f_02000', '/assets/mirror_cut',
  '/assets/p_handover', '/assets/x_notebook', '/assets/x_robot', '/sc/', '/gen/'
];
const serverLog = [];
function startServer(port, strictMode) {
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let fp = path.normalize(path.join(ROOT, urlPath));
      if (!fp.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        const fpLow = fp.toLowerCase();
        /* talk/*（口径 b 契约路由，用户已确认 2026-10-18）：任何位置缺失的 talk 图片 → placeholder-host，
         * paper-balance innerHTML 直出 talk/t_00001.jpg 相对页面基准解析到壳目录（demos/_adu_shell/talk/），
         * 不在资产白名单内，须在此显式映射。MC-20：--strict 下 talk 兜底一并关闭（真 404）。 */
        if (urlPath.includes('/talk/') && /\.(png|jpe?g|svg)$/.test(fpLow)) {
          if (strictMode) {
            serverLog.push({ url: urlPath, kind: 'strict-404' });
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 ' + urlPath); return;
          }
          serverLog.push({ url: urlPath, kind: 'talk' });
          res.writeHead(200, { 'Content-Type': 'image/png' });
          fs.createReadStream(PLACEHOLDER_HOST).pipe(res);
          return;
        }
        const shellAssets = path.join(ROOT, 'demos', '_adu_shell', 'assets').toLowerCase();
        const aduAssets = path.join(ROOT, 'workbench', '_adu').toLowerCase();
        const isAsset404 = (fpLow.startsWith(shellAssets + path.sep) || fpLow.startsWith(aduAssets + path.sep)) &&
          /\.(png|jpe?g|svg)$/.test(fpLow);
        if (isAsset404) {
          if (strictMode) {
            serverLog.push({ url: urlPath, kind: 'strict-404' });
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 ' + urlPath); return;
          }
          let kind = 'unknown', place = PLACEHOLDER_PNG;
          if (STRATEGY_PREFIXES.some(p => urlPath.includes(p))) kind = 'strategy';
          serverLog.push({ url: urlPath, kind });
          console.log(`[server] 缺失资产 → ${kind} 占位: ${urlPath}`);
          res.writeHead(200, { 'Content-Type': 'image/png' });
          fs.createReadStream(place).pipe(res);
          return;
        }
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 ' + urlPath); return;
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    srv.on('error', e => { console.error('[server] listen failed:', e.message); reject(e); });
    srv.listen(port, '127.0.0.1', () => resolve(srv));
  });
}

/* ---------- 最小 PNG 解码（唯一色数判定，MC-13 非空白硬断言） ----------
 * 只处理 Playwright screenshot 输出：8-bit、color type 2(RGB)/6(RGBA)；逐 filter 还原后
 * 步长采样计数唯一 RGB。不做灰度/16bit（Playwright 不会输出）。 */
function pngUniqueColors(buf, step = 4) {
  let off = 8, w = 0, h = 0, colorType = 0, bitDepth = 8;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.slice(off + 8, off + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bitDepth = data[8]; colorType = data[9]; }
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (!w || !h) return 0;
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) return -1;
  const bpp = colorType === 6 ? 4 : 3;
  const stride = w * bpp;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const px = Buffer.alloc(h * stride);
  let p = 0;
  for (let y = 0; y < h; y++) {
    const filter = raw[p++];
    const prev = y ? px.slice((y - 1) * stride, y * stride) : null;
    const out = px.slice(y * stride, (y + 1) * stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[x - bpp] : 0;
      const b = prev ? prev[x] : 0;
      const c = prev && x >= bpp ? prev[x - bpp] : 0;
      let v = raw[p + x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[x] = v & 0xFF;
    }
    p += stride;
  }
  const set = new Set();
  for (let y = 0; y < h; y += step) for (let x = 0; x < stride; x += step * bpp) {
    const i = y * stride + x;
    set.add((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]);
  }
  return set.size;
}

/* ---------- 单卡截图 + 四检查（MC-05：1:1 原生尺寸 + 隐藏控制条；MC-07：补 broken/font/占位断言；MC-13：非空白断言） ---------- */
async function shoot(browser, base, item, layout, frames, log, man, uiMode) {
  const out = [];
  const lk = (man.layouts || {})[layout] || {};
  const vw = lk.width || (layout === 'portrait' ? 1080 : 1920);
  const vh = lk.height || (layout === 'portrait' ? 1920 : 1080);
  for (const f of frames) {
    const page = await browser.newPage({ viewport: { width: uiMode ? 1400 : vw, height: uiMode ? 900 : vh }, deviceScaleFactor: 1 });
    /* MC-05：1:1 对照帧隐藏壳控制条（addStyleTag 在 goto 前注入会被导航清空，须 addInitScript） */
    if (!uiMode) {
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          const st = document.createElement('style');
          st.textContent = '#ctl{display:none !important}';
          document.head.appendChild(st);
        });
      });
    }
    const errors = [], pageErrors = [], failed = [];
    page.on('response', r => {
      if (r.status() >= 400 && r.url().startsWith(base)) failed.push(`${r.status()} ${r.url()}`);
    });
    page.on('pageerror', e => pageErrors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('requestfailed', r => failed.push(`${r.url()} :: ${r.failure()?.errorText || '?'}`));
    await page.addInitScript(() => {
      window.__aduRejections = [];
      window.addEventListener('unhandledrejection', e => window.__aduRejections.push(String(e.reason)));
    });

    const url = `${base}/demos/_adu_shell/player.html?pack=${item.pack}&unit=${item.unit}&layout=${layout}&f=${f}${uiMode ? '' : '&pixel=1'}`;
    let readyOk = false, portraitOk = null;
    try {
      log(`  … goto ${layout}-f${f}`);
      await page.goto(url, { waitUntil: 'load', timeout: 30000 });
      log(`  … waitReady ${layout}-f${f}`);
      await page.waitForFunction(() => window.SHELL_READY === true, { timeout: 30000 });
      readyOk = true;
      if (layout === 'portrait') {
        portraitOk = await page.evaluate(() =>
          !!(window.PORTRAIT_REPORT &&
             (window.PORTRAIT_REPORT.status.startsWith('geometry-ready') ||
              window.PORTRAIT_REPORT.status.startsWith('geometry-only'))));
      }
      /* MC-18（闭环核查）：确定性等待——所有图片必须 settle（onload/onerror 都会触发），
       * 不再用 5s Promise.race 静默兜底（异步解码竞态 → 同参重跑 MD5 不稳）。
       * 15s 上限仅在图片既不 complete 也不触发事件时超时，记 decodeFail 计入 FAIL。 */
      log(`  … decode ${layout}-f${f}`);
      const decodeFail = await page.evaluate(() => new Promise(resolve => {
        const imgs = [...document.images].filter(im => !im.complete);
        if (!imgs.length) return resolve(false);
        let settled = 0, done = false;
        const fin = () => { if (!done) { done = true; resolve(false); } };
        const timer = setTimeout(() => { done = true; resolve(true); }, 15000);
        imgs.forEach(im => {
          im.addEventListener('load', () => { if (++settled === imgs.length) { clearTimeout(timer); fin(); } }, { once: true });
          im.addEventListener('error', () => { if (++settled === imgs.length) { clearTimeout(timer); fin(); } }, { once: true });
        });
      }));
      if (decodeFail) failed.push(`decode-timeout ${layout}-f${f}`);
      log(`  … shot ${layout}-f${f}`);
      const stage = await page.$('#stage');
      const box = await stage.boundingBox();
      /* MC-13 硬断言数据（非空白判据）：可见场景数（页面端 DOM）；唯一色数（node 端 PNG 解码） */
      const visibleScenes = await page.evaluate(() =>
        [...document.querySelectorAll('.sc')].filter(s => getComputedStyle(s).display !== 'none').length);
      const slug = `${item.pack.replace(/-performance$/, '')}__${item.unit}-${layout}-f${f}${uiMode ? '-ui' : ''}`;
      const pngPath = path.join(OUT_DIR, `${slug}.png`);
      await page.screenshot({ path: pngPath, clip: { x: box.x, y: box.y, width: box.width, height: box.height } });
      const md5 = crypto.createHash('md5').update(fs.readFileSync(pngPath)).digest('hex');
      const uniqueColors = pngUniqueColors(fs.readFileSync(pngPath));
      const rej = await page.evaluate(() => window.__aduRejections || []);
      const broken = await page.evaluate(() => [...document.images].filter(i => i.getAttribute('src') && i.complete && i.naturalWidth === 0).length);
      const fontErr = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'error').length);
      const placeholders = await page.evaluate(() => (window.__ADU_ASSET_POLICY || { placeholders: [] }).placeholders.length);
      const clamped = await page.evaluate(() => window.__ADU_FRAME_CLAMPED || null);
      const portraitReport = layout === 'portrait' ? await page.evaluate(() => window.PORTRAIT_REPORT || null) : null;
      out.push({
        pack: item.pack, unit: item.unit, layout, f,
        tSource: (await page.evaluate(() => window.MACRO_OUTPUT_T))?.toFixed(3),
        png: pngPath, md5, portraitReport,
        checks: {
          readyOk, portraitOk, consoleErrors: errors.length, pageErrors: pageErrors.length,
          failed: failed.length, rejections: rej.length,
          brokenImages: broken, fontErrors: fontErr, placeholderAssets: placeholders,
          clamped: !!clamped, uniqueColors, visibleScenes
        },
        detail: { errors: errors.slice(0, 5), pageErrors: pageErrors.slice(0, 3), failed: failed.slice(0, 5), rejections: rej.slice(0, 3) }
      });
      log(`  ✓ ${slug}  tSource=${out[out.length - 1].tSource}s  err=${errors.length} pageErr=${pageErrors.length} failed=${failed.length} rej=${rej.length} broken=${broken} fontErr=${fontErr} colors=${uniqueColors} sc=${visibleScenes}${clamped ? ' CLAMPED' : ''}`);
    } catch (e) {
      let pageState = '';
      try {
        pageState = await page.evaluate(() => ({
          status: (document.getElementById('status') || {}).textContent || '',
          title: document.title
        }));
      } catch (_) { /* page may be gone */ }
      out.push({ pack: item.pack, unit: item.unit, layout, f, error: String(e).split('\n')[0], pageState, checks: { readyOk, portraitOk } });
      log(`  ✗ ${item.unit}-${layout}-f${f}  ${String(e).split('\n')[0]}  page=${JSON.stringify(pageState)}`);
    } finally {
      await page.close();
    }
  }
  return out;
}

/* ---------- main ---------- */
const args = process.argv.slice(2);
function arg(name, dflt) { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; }
const listPath = arg('--list', null);
const outOverride = arg('--out', null);
const port = Number(arg('--port', '8123'));
const uiMode = args.includes('--ui');
const strictMode = args.includes('--strict');
const twiceMode = args.includes('--twice');
if (outOverride) { OUT_DIR = path.resolve(outOverride); fs.mkdirSync(OUT_DIR, { recursive: true }); }

/* MC-13（复审）：帧号按每卡时长生成——dur*30 的 0.2/0.55/0.9 位置（不再用固定帧号打天下） */
function autoFrames(sceneDef, fps) {
  const dur = ((sceneDef.source && sceneDef.source.end) || 0) - ((sceneDef.source && sceneDef.source.start) || 0);
  const n = Math.max(2, Math.round(dur * 30));
  return [...new Set([0.2, 0.55, 0.9].map(r => Math.min(n - 1, Math.max(1, Math.round(n * r)))))];
}

const list = listPath ? JSON.parse(fs.readFileSync(listPath, 'utf-8')) : M1_DEFAULT;
const BASE = `http://127.0.0.1:${port}`;

const srv = await startServer(port, strictMode);
fs.mkdirSync(OUT_DIR, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL || 'msedge',
  args: ['--no-sandbox', '--disable-blink-features=AutomationControlled']
});

const t0 = Date.now();
console.log(`[adu_shell_shot] server=${BASE}  browser=msedge  out=${OUT_DIR}${uiMode ? '  [ui-mode]' : ''}${strictMode ? '  [strict-404]' : ''}${twiceMode ? '  [twice-md5]' : ''}`);

/* MC-18：runOnce 抽成函数，--twice 时连跑两遍比对 MD5（确定性取样自检） */
async function runOnce() {
  const out = [];
  for (const item of list) {
    const version = PACK_VERSIONS[item.pack];
    const man = await (await fetch(`${BASE}/workbench/_adu/${item.pack}/${version}/manifest.json`)).json();
    const sceneDef = man.scenes.find(s => s.id === item.unit);
    if (!sceneDef) throw new Error(`unit '${item.unit}' not in ${item.pack} manifest: ` + man.scenes.map(s => s.id).join(','));
    const frames = item.frames || autoFrames(sceneDef, man.fps || 60);
    console.log(`▶ ${item.pack}/${item.unit}  frames=${frames.join(',')}  layouts=${Object.keys(man.layouts || {}).join('+')}`);
    const want = item.layouts || ['landscape', 'portrait'];
    if (want.includes('landscape')) out.push(...(await shoot(browser, BASE, item, 'landscape', frames, console.log, man, uiMode)));
    if (want.includes('portrait') && (man.layouts || {})['portrait']) {
      out.push(...(await shoot(browser, BASE, item, 'portrait', frames, console.log, man, uiMode)));
    }
  }
  return out;
}
const all = await runOnce();
let all2 = null;
if (twiceMode) {
  console.log('[adu_shell_shot] --twice：第二遍重跑（确定性自检）…');
  all2 = await runOnce();
}
await browser.close();
srv.close();

/* MC-13：同卡不同帧 PNG 的 MD5 必须互不相同（抓 MC-12 字节级重复 = 空白帧） */
const dupMd5 = [];
const md5Groups = {};
for (const x of all) {
  if (!x.md5) continue;
  const g = `${x.pack}|${x.unit}|${x.layout}`;
  (md5Groups[g] ||= []).push(x);
}
for (const [g, xs] of Object.entries(md5Groups)) {
  const seen = new Map();
  for (const x of xs) {
    if (seen.has(x.md5)) dupMd5.push({ group: g, f1: seen.get(x.md5).f, f2: x.f, md5: x.md5 });
    else seen.set(x.md5, x);
  }
}

/* MC-17（闭环核查）：每条记录 png 必须能在磁盘找到同名文件且 MD5 相等（抓跨包覆盖/丢失） */
const diskMiss = [];
for (const x of all) {
  if (!x.png || !x.md5) continue;
  if (!fs.existsSync(x.png)) { diskMiss.push(`${x.unit}-${x.layout}-f${x.f}: file missing`); continue; }
  const diskMd5 = crypto.createHash('md5').update(fs.readFileSync(x.png)).digest('hex');
  if (diskMd5 !== x.md5) diskMiss.push(`${x.unit}-${x.layout}-f${x.f}: md5 mismatch`);
}

/* MC-18：--twice 确定性自检——两遍同帧 MD5 必须全等 */
const twiceMiss = [];
if (all2) {
  const byKey = (xs) => new Map(xs.map(x => [`${x.pack}|${x.unit}|${x.layout}|f${x.f}`, x.md5]));
  const m1 = byKey(all), m2 = byKey(all2);
  for (const [k, md5] of m1) {
    if (!m2.has(k)) { twiceMiss.push(`${k}: 第二遍缺失`); continue; }
    if (m2.get(k) !== md5) twiceMiss.push(`${k}: md5 两遍不一致 ${md5.slice(0, 8)} vs ${m2.get(k).slice(0, 8)}`);
  }
}

/* 汇总（MC-14：asset404 记账进 summary；unknown 类 = 真实闭包缺口，计入 FAIL） */
const unknown404 = serverLog.filter(x => x.kind === 'unknown');
const summaryPath = path.join(OUT_DIR, 'summary.json');
fs.writeFileSync(summaryPath, JSON.stringify({
  meta: {
    generatedAt: new Date().toISOString(), mode: strictMode ? 'strict-404' : 'default',
    shots: all.length, asset404: serverLog,
    dupMd5Groups: dupMd5,
    diskMiss,
    twiceMd5Miss: twiceMiss,
    unknownAsset404: unknown404.length
  },
  shots: all
}, null, 2), 'utf-8');
const fail = all.filter(x =>
  x.error || x.checks.failed > 0 || x.checks.consoleErrors > 0 || x.checks.pageErrors > 0 ||
  x.checks.rejections > 0 || !x.checks.readyOk ||
  (x.layout === 'portrait' && x.checks.portraitOk === false) ||
  x.checks.brokenImages > 0 || x.checks.fontErrors > 0 ||
  x.checks.visibleScenes < 1 || x.checks.uniqueColors < 20 || x.checks.clamped);
console.log(`\n[adu_shell_shot] done in ${((Date.now() - t0) / 1000).toFixed(1)}s  shots=${all.length}  summary=${summaryPath}`);
if (fail.length || dupMd5.length || unknown404.length || diskMiss.length || twiceMiss.length) {
  console.log(`[adu_shell_shot] FAILED/ISSUE: shots=${fail.length}  dupMd5=${dupMd5.length}  unknownAsset404=${unknown404.length}  diskMiss=${diskMiss.length}  twiceMd5=${twiceMiss.length}`);
  for (const x of fail) console.log(`  - ${x.unit}-${x.layout}-f${x.f}: ${x.error || JSON.stringify(x.checks)}`);
  for (const d of dupMd5) console.log(`  - dupMd5 ${d.group}: f${d.f1}==f${d.f2} ${d.md5}`);
  for (const u of unknown404) console.log(`  - unknownAsset404: ${u.url}`);
  for (const m of diskMiss) console.log(`  - diskMiss: ${m}`);
  for (const m of twiceMiss) console.log(`  - twiceMd5: ${m}`);
  process.exit(1);
} else {
  console.log('[adu_shell_shot] 壳验收检查全部通过（零报错 / 无加载失败 / ready / 竖屏适配 / 非空白：唯一色数≥20、可见场景≥1、同卡帧 MD5 互异、无越界帧、无未知 404 / 磁盘文件 MD5 全等）' + (twiceMode ? ' / --twice 两遍 MD5 全等' : ''));
}
