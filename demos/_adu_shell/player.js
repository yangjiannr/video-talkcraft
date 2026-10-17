/* adu 复刻 · 播放器壳（M1）
 * 设计：docs/adu动效卡复刻/02-设计/adu复刻设计文档.md §4
 * 契约：需求 AR-01（完整运行时链/初始化状态/壳验收四检查）、AR-02（tSource 时钟）、
 *       M0《07-fallback实测与初始化依赖.md》加载顺序与注入符号
 * 原则：上游原文件零改动；壳适配层补齐 READY/MACRO_PLAN/MACRO_OUTPUT_T/PACK_LAYOUT/renderAt；
 *       talk 桩不定义 TALKMAP，走 fallback 路径映射到 placeholder-host.png。
 */
(function () {
  'use strict';
  const Q = new URLSearchParams(location.search);
  const $ = id => document.getElementById(id);

  const pack = Q.get('pack');
  const unit = Q.get('unit');
  const layout = Q.get('layout') === 'portrait' ? 'portrait' : 'landscape';
  const fParam = Q.get('f') != null ? Number(Q.get('f')) : null;
  const tParam = Q.get('t') != null ? Number(Q.get('t')) : null;
  const pixel1 = Q.get('pixel') === '1';

  /* M0《01-版本映射表》冻结的 10 包目标版本（URL 可 &version= 覆盖） */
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
  const version = Q.get('version') || PACK_VERSIONS[pack];
  if (!pack || !unit || !version) {
    document.title = 'adu shell · 参数缺失';
    $('status').textContent = '需要 ?pack=&unit=&layout=&f= 参数';
    return;
  }
  /* 壳资源与 vendored 根的相对路径（player.html 位于 demos/_adu_shell/）。
   * 占位图为壳自有资源，一律用绝对 URL——避免被 MC-02 的 assets/ 前缀重写误吞。 */
  const SHELL_ASSETS = 'assets/';
  const ADU_ROOT = '../../workbench/_adu/';
  const BASE = ADU_ROOT + pack + '/' + version + '/';
  const PLACEHOLDER_HOST = new URL('assets/placeholder-host.png', document.baseURI).href;
  const PLACEHOLDER_FRAME = new URL('assets/placeholder-frame.png', document.baseURI).href;

  /* ---------- loader ---------- */
  /* MC-01：CSS 文本级注入（放弃 CSSOM 改写——CSSOM 对带引号 url 捕串失败且晚于 fonts.load）。
   * 所有 url() 绝对化：fonts/* → workbench/_adu/fonts/（共享字体目录），其余相对 → 包目录基准（与原 link 语义一致）。 */
  async function loadCSS(href) {
    const text = await (await fetch(href)).text();
    const baseAbs = new URL(BASE, document.baseURI).href;
    const aduAbs = new URL(ADU_ROOT, document.baseURI).href;
    const rewritten = text.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, p) => {
      if (/^(https?:|data:|blob:|#)/.test(p)) return m;
      const abs = p.startsWith('fonts/') ? (aduAbs + p) : new URL(p, baseAbs).href;
      return 'url(' + abs + ')';
    });
    const style = document.createElement('style');
    style.textContent = rewritten;
    document.head.appendChild(style);
  }
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = res; s.onerror = () => rej(new Error('script load failed: ' + src));
      document.head.appendChild(s);
    });
  }

  /* ---------- 壳适配层 ---------- */
  /* 上游 template/main.js 的 renderAt 语义（源时钟 t；场景显隐 + update/cam + world transform）。
   * 竖屏时被 portrait.js 包装（original=本函数），包装后 await 本函数再 tick()。 */
  window.renderAt = async function (t) {
    window.MACRO_OUTPUT_T = t;
    const active = SCENES.filter(sc => t >= sc.s - 1e-4 && t < sc.e);
    for (const sc of SCENES) sc.el.style.display = active.includes(sc) ? 'block' : 'none';
    let cam = null;
    for (const sc of active) { sc.update(t); const c = sc.cam(t); if (c) cam = c; }
    const w = $('world');
    if (cam) {
      w.style.transform =
        `translate(${(cam.sx || 0).toFixed(2)}px,${(cam.sy || 0).toFixed(2)}px) ` +
        `scale(${(cam.z || 1).toFixed(4)}) ` +
        `translate(${(960 - (cam.x || 960)).toFixed(2)}px,${(540 - (cam.y || 540)).toFixed(2)}px)`;
    } else w.style.transform = '';
    transFx(t);
    const fade = $('fx').lastElementChild;
    if (fade && fade.classList.contains('fade')) {
      /* MC-11（复审 P1）：片长 END 一律从已注册场景推，CONFIG.end 是 race 轨道端点（end:1/0），
       * 作片长来源会让 fade 恒不透明、纯黑盖满舞台（33/44 卡）。 */
      fade.style.opacity = String(clamp01((t - (getEnd() - 0.45)) / 0.4));
    }
    if (window.OVERLAY) window.OVERLAY(t);
    if (window.imgWait) await window.imgWait();
  };

  /* 转场覆盖层（上游 main.js trans() 对应；fx 元素由壳创建） */
  function createFx() {
    const fx = $('fx');
    const wipe = document.createElement('div');
    wipe.style.cssText = 'position:absolute;inset:0;transform:translateX(100%)';
    fx.appendChild(wipe);
    const circ = document.createElement('div');
    circ.style.cssText = 'position:absolute;left:960px;top:540px;width:10px;height:10px;border-radius:50%;transform:translate(-50%,-50%) scale(0)';
    fx.appendChild(circ);
    const flash = document.createElement('div');
    flash.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:0';
    fx.appendChild(flash);
    const fade = document.createElement('div');
    fade.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0';
    fade.className = 'fade';
    fx.appendChild(fade);
  }
  function transFx(t) {
    const fx = $('fx');
    const [wipe, circ, flash] = fx.children;
    wipe.style.transform = 'translateX(100%)';
    circ.style.transform = 'translate(-50%,-50%) scale(0)';
    flash.style.opacity = 0;
    let wf = '';
    for (const sc of SCENES) {
      const tr = sc.opt.trans; if (!tr) continue;
      const d = sc.opt.td || 0.5, x = (t - (sc.s - d / 2)) / d;
      if (x < 0 || x > 1) continue;
      if (tr === 'wipe') {
        wipe.style.background = sc.opt.tc || sc.el.style.background;
        const p = EZ.inout(x);
        wipe.style.transform = `translateX(${lerp(100, -100, p)}%)`;
      }
      if (tr === 'circle') {
        circ.style.background = sc.opt.tc || sc.el.style.background;
        const p = x < 0.5 ? EZ.in(x * 2) : 1, q = x < 0.5 ? 0 : EZ.out((x - 0.5) * 2);
        circ.style.left = (sc.opt.cx || 960) + 'px';
        circ.style.top = (sc.opt.cy || 540) + 'px';
        circ.style.transform = `translate(-50%,-50%) scale(${p * 460})`;
        circ.style.opacity = String(Math.min(1 - q, clamp01(p * 25)));  // MC-08：clamp01 防 NaN
      }
      if (tr === 'flash') flash.style.opacity = String(Math.max(0, 1 - Math.abs(x - 0.5) * 2.2) * (sc.opt.fa || 0.9));
      if (tr === 'blur') { const k = Math.sin(x * Math.PI); wf = `blur(${(k * 24).toFixed(1)}px)`; }
    }
    $('world').style.filter = wf;
  }

  /* MC-01：字体/资产 URL 文本级重写已并入 loadCSS（见上）；此处旧 CSSOM 方案删除。 */

  /* ---------- 初始化流程 ---------- */
  async function boot() {
    document.title = `adu shell · ${pack}/${unit} · ${layout}`;
    const manifest = await (await fetch(BASE + 'manifest.json')).json();
    const sceneDef = manifest.scenes.find(s => s.id === unit);
    if (!sceneDef) throw new Error('unit not in manifest: ' + unit);
    const fps = manifest.fps || 60;

    /* 1. 样式：横屏 style.css（包基准）→ 竖屏按 manifest.layouts.portrait.stylesheet（MC-06：不再硬编码 portrait.css） */
    const layouts = manifest.layouts || {};
    if (!layouts[layout]) {
      throw new Error(`layout '${layout}' 不在 manifest.layouts（${Object.keys(layouts).join('+')}）— ${pack} 无该画幅契约（derived 留 M5）`);
    }
    await loadCSS(BASE + 'style.css');
    if (layout === 'portrait') {
      const ps = layouts.portrait && layouts.portrait.stylesheet;
      if (ps) await loadCSS(BASE + ps);
    }
    createFx();

    /* 2. 运行时链：config → lib → runtimeFiles（manifest 声明，AR-01 完整闭包） */
    await loadScript(BASE + 'config.js');
    /* MC-03：包级依赖桩（壳适配层，不改上游）。
     *  talk：doubao/vibrant/vivid 16 卡 unit 内联 talkSrc guard，TALK_N=0 且无 TALKMAP 时 throw，
     *  仅 CONFIG.demo=true 时返回 assets/demo-presenter.svg。
     *  口径（MC-19：审查建议 (b)，2026-10-17 起待用户确认，确认前不写入 M2 基线决策记录）：默认 (b) 统一走 talk/t_%05d.jpg → setFrame 拦 →
     *  placeholder-host.png（与 classic 一致）；?talk=demo 可切回上游 demo 讲者 SVG。 */
    window.CONFIG = window.CONFIG || {};
    if (Q.get('talk') === 'demo') {
      window.CONFIG.demo = true;
    } else {
      window.CONFIG.talkFrames = Math.max(window.CONFIG.talkFrames || 0, 1);
      window.CONFIG.demo = false;
    }
    /* MC-04：doubao 四卡需 window.DOUBAO_OUTPUT_VOX（voxAt() 每帧取值，缺失即 throw 且竖屏 READY 永不完成）——等长零位移桩 */
    if (pack === 'doubao-console-performance' && Q.get('stub_vox') !== '0') {
      const n = Math.ceil(((sceneDef.source.end || 10124 / 60) * fps)) + 100;
      window.DOUBAO_OUTPUT_VOX = new Array(n).fill(0);
    }
    await loadScript(BASE + 'lib.js');
    for (const rf of manifest.runtimeFiles || []) await loadScript(BASE + rf);

    /* 3. 壳适配注入（须在 units 与 portrait.js 之前）：
     *    MC-02：资产解析统一入口 resolveAsset（表驱动，来源 08 表②类缺失/①类已收），
     *    setFrame 层 + #world MutationObserver 共用（img() 用 innerHTML 直出 `<img src=…>`
     *    绕过 setFrame，故两者都要拦；lib.js 内 `const talkSrc` 是全局词法绑定，window 覆写无效——拦 setFrame 生效）。 */
    const baseAbs = new URL(BASE, document.baseURI).href;
    const aduAbs = new URL(ADU_ROOT, document.baseURI).href;
    const MISSING_PREFIXES = [
      'assets/noise', 'assets/f_0300', 'assets/f_02000', 'assets/mirror_cut',
      'assets/p_handover', 'assets/x_notebook', 'assets/x_robot', 'sc/', 'gen/'
    ];
    const ASSET_POLICY = { mapped: [], placeholders: [], unmapped: [] };
    window.__ADU_ASSET_POLICY = ASSET_POLICY;
    function resolveAsset(src) {
      if (!src || /^(https?:|data:|blob:)/.test(src)) return { src: src, hit: false };
      for (const p of MISSING_PREFIXES) {
        if (src.indexOf(p) === 0) {
          ASSET_POLICY.placeholders.push(src);
          return { src: PLACEHOLDER_FRAME, hit: true };
        }
      }
      let abs;
      if (src.startsWith('assets/')) abs = aduAbs + src;
      else if (src.startsWith('works/') || src.startsWith('gen/')) abs = baseAbs + src;
      else abs = new URL(src, baseAbs).href;
      ASSET_POLICY.mapped.push(src);
      return { src: abs, hit: true };
    }
    const _origSetFrame = window.setFrame;
    window.setFrame = function (imgEl, src) {
      if (typeof src === 'string') {
        if (src.indexOf('talk/') === 0) src = PLACEHOLDER_HOST;
        else src = resolveAsset(src).src;
      }
      return _origSetFrame.call(window, imgEl, src);
    };
    {
      function rewriteImg(img) {
        const src = img.getAttribute('src');
        if (!src || /^(https?:|data:|blob:)/.test(src) || img.dataset.aduMapped) return;
        img.dataset.aduMapped = '1';
        const r = resolveAsset(src);
        img.addEventListener('error', function handler() {
          img.removeEventListener('error', handler);
          img.src = PLACEHOLDER_FRAME;
          ASSET_POLICY.placeholders.push(src + '(error兜底)');
        }, true);
        img.src = r.src;
      }
      const world = $('world');
      new MutationObserver(muts => {
        for (const m of muts) {
          for (const n of m.addedNodes) {
            if (n.nodeType !== 1) continue;
            if (n.tagName === 'IMG') rewriteImg(n);
            else if (n.querySelectorAll) for (const im of n.querySelectorAll('img')) rewriteImg(im);
          }
        }
      }).observe(world, { childList: true, subtree: true });
      /* observer 挂载前已存在的 img 兜底 */
      for (const im of world.querySelectorAll('img')) rewriteImg(im);
    }
    /* CSS 级 ②类缺失资产 → 占位（noise.png/f_02000.jpg 等常由上游 JS 注入的 style 标签或
     * 内联 style 属性以 url() 引用，绕过 img 路径；相对文档解析必 404） */
    {
      function rewriteCssUrls(cssText) {
        return cssText.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, p) => {
          if (/^(https?:|data:|blob:|#)/.test(p)) return m;
          for (const mp of MISSING_PREFIXES) if (p.indexOf(mp) === 0) return 'url(' + PLACEHOLDER_FRAME + ')';
          return m;
        });
      }
      function fixStyleEl(st) {
        if (st.dataset.aduCss) return;
        st.dataset.aduCss = '1';
        st.textContent = rewriteCssUrls(st.textContent);
      }
      for (const st of document.querySelectorAll('style')) fixStyleEl(st);
      new MutationObserver(muts => {
        for (const m of muts) {
          for (const n of m.addedNodes) {
            if (n.nodeType === 1 && n.tagName === 'STYLE') fixStyleEl(n);
            else if (n.nodeType === 1 && n.querySelectorAll) for (const st of n.querySelectorAll('style')) fixStyleEl(st);
          }
          if (m.type === 'attributes' && m.attributeName === 'style') {
            const el = m.target;
            const bgi = el.style && el.style.backgroundImage;
            if (bgi && bgi.indexOf('url(') >= 0) {
              const nv = rewriteCssUrls(bgi);
              if (nv !== bgi) el.style.backgroundImage = nv;
            }
          }
        }
      }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    }

    const initialT = computeInitialT(sceneDef, fps);
    /* MC-09：?f= 越界（f/30 超出场景时长）显式告警并登记 clamped，脚本可读入 summary。
     * manifest 场景字段为 source.start/end（无 .s/.e——旧写法 dur=NaN 为死代码）。 */
    if (fParam != null) {
      const dur = (sceneDef.source.end || 0) - (sceneDef.source.start || 0), tl = fParam / 30;
      if (tl > dur || tl < 0) {
        window.__ADU_FRAME_CLAMPED = { requestedF: fParam, requestedT: tl, clampedT: Math.min(Math.max(tl, 0), dur) };
        document.title = `adu shell · ${pack}/${unit} · f 越界`;
      }
    }
    window.MACRO_OUTPUT_T = initialT;
    window.READY = (async () => {
      await document.fonts.ready;
      if (window.imgWait) await window.imgWait();
      await window.renderAt(initialT);
    })();

    /* 4. unit（注册 SCENES；渲染用源码原始文案 = 保真对照口径 AR-05） */
    await loadScript(BASE + sceneDef.sourceCodeFile);

    /* MACRO_PLAN：横竖统一注入（doubao hudUpdate 读 MACRO_PLAN.scenes/end_frame，横屏缺失即抛错） */
    window.MACRO_PLAN = {
      fps: fps,
      end_frame: Math.round(getEnd() * fps),
      scenes: SCENES.map((sc, i) => ({
        sceneId: i === 0 ? sceneDef.id : 'scene-' + i,
        output_start_frame: Math.round(sc.s * fps),
        time_map: [
          { output_frame: Math.round(sc.s * fps), source: sc.s },
          { output_frame: Math.round(sc.e * fps), source: sc.e }
        ]
      }))
    };

    /* 5. 竖屏注入布局契约 + 执行 portrait.js 包装（AR-01：实际执行包装与初始化序列） */
    if (layout === 'portrait') {
      window.PACK_LAYOUT = { name: 'portrait', pack: pack, version: version };
      if (manifest.layouts.portrait && manifest.layouts.portrait.runtime) {
        await loadScript(BASE + manifest.layouts.portrait.runtime);
      }
    } else {
      window.PACK_LAYOUT = { name: 'landscape', pack: pack, version: version };
    }

    /* 6. 就绪后启动时间轴 UI（SHELL_READY 标志 = 完整 READY 链完成，
     *    含 portrait.js 初始化序列——供截图脚本等待） */
    await window.READY;
    window.SHELL_READY = true;
    /* PORTRAIT_REPORT 兜底：classic 的 portrait.js 源码会自设；其余包（vibrant/vivid/doubao 等）
     * 的上游 portrait runtime 不提供该机制，壳按 #stage 实际尺寸判定。
     * 说明（MC-15 修订）：SHELL_READY 时刻 .sc 可能尚未显示（渲染在 startUI 首帧后推进），
     * visibleScenes 在此刻判 0 会误报 geometry-failed——"0 可见场景 = 硬失败"由截图脚本在
     * 渲染稳定后 evaluate 断言承担（MC-13），壳兜底只负责画幅几何。 */
    if (layout === 'portrait' && !window.PORTRAIT_REPORT) {
      const stage = $('stage');
      const pw = (layouts.portrait && layouts.portrait.width) || 1080;
      const ph = (layouts.portrait && layouts.portrait.height) || 1920;
      const ok = !!stage && Math.abs(stage.offsetWidth - pw) < 2 && Math.abs(stage.offsetHeight - ph) < 2;
      window.PORTRAIT_REPORT = {
        schema: 'adu-shell-derived/2',
        status: ok ? 'geometry-ready' : 'geometry-failed',
        visibleScenes: visibleScenesCount(),
        note: '上游 portrait runtime 未提供 PORTRAIT_REPORT，壳按 stage 尺寸兜底判定；可见场景数由截图脚本断言'
      };
    }
    startUI(sceneDef, fps, initialT);
  }

  function computeInitialT(sceneDef, fps) {
    if (fParam != null) return sceneDef.source.start + fParam / 30;   // 对照口径：帧号 f → f/30 秒（AR-02）
    if (tParam != null) return tParam;                                 // 调试别名：?t= 秒
    return sceneDef.source.start;
  }

  /* ---------- 时间轴 UI ---------- */
  function startUI(sceneDef, fps, initialT) {
    const scene = SCENES[0];
    const dur = scene.e - scene.s;
    let tLocal = clamp01((initialT - scene.s) / dur) * dur;
    let playing = false, lastTs = 0;

    const btnPlay = $('btn-play'), btnPrev = $('btn-prev'), btnNext = $('btn-next');
    const seek = $('seek'), frameCode = $('frame-code'), tSource = $('t-source');
    const cueNow = $('cue-now'), status = $('status'), cueBar = $('cue-bar');

    /* cue 打点：时间轴主 cue 用 manifest scenes[].cues（语义 cue，审查意见 6）；
     * SFX 表（units 源码音频 cue，源时钟已核实）作为次层浅色标注，两类不混用。 */
    const semanticCues = sceneDef.cues || [];
    const sfxCues = (window.SFX || []).map(c => ({ at: c.t, id: c.type, sfx: true }));
    function buildCueBar() {
      for (const c of semanticCues) {
        const d = document.createElement('div');
        d.className = 'cue';
        d.style.left = clamp01((c.at - scene.s) / dur) * 100 + '%';
        d.title = `语义 cue: ${c.id} @ ${c.at.toFixed(3)}s`;
        cueBar.appendChild(d);
      }
      for (const c of sfxCues) {
        const d = document.createElement('div');
        d.className = 'cue sfx';
        d.style.left = clamp01((c.at - scene.s) / dur) * 100 + '%';
        d.title = `SFX: ${c.id} @ ${c.at.toFixed(3)}s`;
        cueBar.appendChild(d);
      }
    }
    buildCueBar();

    function currentSemanticCue(t) {
      let hit = null;
      for (const c of semanticCues) if (t >= c.at - 0.02 && t <= c.at + 0.35) hit = c;
      return hit;
    }

    function render() {
      const tSrc = scene.s + tLocal;
      window.renderAt(tSrc);
      const f30 = Math.round(tLocal * 30);
      frameCode.textContent = `f30=${f30}`;
      tSource.textContent = `tSource=${tSrc.toFixed(3)}s`;
      seek.value = String(Math.round(tLocal / dur * 1000));
      const cue = currentSemanticCue(tSrc);
      cueNow.textContent = cue ? `▸ ${cue.id} @ ${cue.at.toFixed(3)}s` : '';
      status.textContent = `${pack}/${unit} · ${layout} · ${playing ? '▶' : '❚❚'}`;
    }
    function loop(ts) {
      if (playing) {
        const dt = lastTs ? (ts - lastTs) / 1000 : 0;
        lastTs = ts;
        tLocal = Math.min(dur, tLocal + dt);
        if (tLocal >= dur) { tLocal = 0; lastTs = ts; }
      } else lastTs = ts;
      render();
      requestAnimationFrame(loop);
    }

    btnPlay.onclick = () => { playing = !playing; lastTs = 0; btnPlay.textContent = playing ? '暂停' : '播放'; };
    btnPrev.onclick = () => { playing = false; btnPlay.textContent = '播放'; tLocal = Math.max(0, tLocal - 1 / 60); render(); };
    btnNext.onclick = () => { playing = false; btnPlay.textContent = '播放'; tLocal = Math.min(dur, tLocal + 1 / 60); render(); };
    seek.oninput = () => { playing = false; btnPlay.textContent = '播放'; tLocal = Number(seek.value) / 1000 * dur; render(); };

    /* 舞台缩放适配窗口（?pixel=1 关闭 → 1:1 精查） */
    function fit() {
      const wrap = $('stage-wrap'), stage = $('stage');
      const sw = stage.offsetWidth, sh = stage.offsetHeight;
      if (pixel1) { wrap.style.justifyContent = 'flex-start'; wrap.style.alignItems = 'flex-start'; return; }
      const s = Math.min(window.innerWidth / sw, (window.innerHeight - 70) / sh);
      stage.style.transform = `scale(${s.toFixed(4)})`;
      stage.style.transformOrigin = 'center center';
    }
    window.addEventListener('resize', fit);
    fit();

    status.textContent = `${pack}/${unit} · ${layout} · READY`;
    requestAnimationFrame(loop);
  }

  function clamp01(x) { return Math.min(1, Math.max(0, x)); }
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  /* MC-11：片长 = 已注册场景 e 的最大值（unit 加载后 SCENES 非空；SCENES 为空时 0 → fade 不启用） */
  function getEnd() {
    if (!SCENES || !SCENES.length) return 0;
    return Math.max(0, ...SCENES.map(s => (Number.isFinite(s.e) ? s.e : 0)));
  }
  /* MC-15：可见场景数（.sc display 非 none）——PORTRAIT_REPORT 兜底判据用 */
  function visibleScenesCount() {
    return [...document.querySelectorAll('.sc')].filter(s => getComputedStyle(s).display !== 'none').length;
  }
  function lerp(a, b, x) { return a + (b - a) * x; }

  boot().catch(e => {
    document.title = 'adu shell · 加载失败';
    $('status').textContent = 'ERROR: ' + e.message;
    console.error('[adu-shell]', e);
  });
})();
