/* 节日头像工作室 — 编辑器逻辑（纯本地 Canvas） */
(function () {
  'use strict';

  const PACKS = window.AVD_PACKS;
  const MODELS = window.AVD_MODELS;
  const SIZE = 1024;

  // 背景渐变预设
  const GRADIENTS = [
    { name: '暖金', colors: ['#fbe9b8', '#e0a83c'] },
    { name: '酒红', colors: ['#7a1f1a', '#c9453b'] },
    { name: '松绿', colors: ['#123d2b', '#2f7d52'] },
    { name: '夜蓝', colors: ['#0d1622', '#1c3a5e'] },
    { name: '中国红', colors: ['#b81f1f', '#e8442f'] },
    { name: '香槟', colors: ['#e8d5a8', '#c8a45c'] },
  ];

  // ---------- 状态 ----------
  const params = new URLSearchParams(location.search);
  let theme = PACKS[params.get('theme')] ? params.get('theme') : 'christmas';
  let mixPack = theme; // 当前素材包（可混搭）
  let activeTab = 'templates';
  let guide = 'circle';

  const state = {
    photo: null,          // HTMLImageElement 用户照片
    photoUrl: null,
    bg: '#f3ede2',        // 画布背景色（solid 模式 / 导出垫底）
    bgMode: 'solid',      // 背景模式：solid | gradient | blur | transparent
    bgGrad: 0,            // 渐变预设索引
    bgBlur: 18,           // 模糊强度（px）
    photoScale: 1,        // 照片缩放
    photoX: 0,            // 照片偏移（归一化）
    photoY: 0,
    photoRot: 0,          // 照片旋转角度
    photoFlip: false,     // 照片水平翻转
    photoFit: 'cover',    // 照片适应：cover 铺满 | contain 留白（露出背景）
    headBox: { cx: .5, cy: .45, w: .36, h: .42 }, // 头部定位框（归一化）
    layers: [],           // 贴纸图层
    selected: null,       // 选中图层 id
  };

  // 参考头部（示例人像图），用于把模板头饰迁移到新照片的脸
  const REF_HEAD = { cx: .5, cy: .45, w: .36, h: .42 };
  let locating = false;   // 是否处于头部定位模式
  let headDrag = null;    // 定位框拖动状态
  let photoDrag = null;   // 照片拖动状态（统一走 drag 对象里的 type）
  let history = [];
  let historyIdx = -1;
  let compareMode = false;

  // ---------- DOM ----------
  const $ = (s) => document.querySelector(s);
  const canvas = $('#canvas');
  const ctx = canvas.getContext('2d');
  const shell = $('#canvasShell');
  const empty = $('#canvasEmpty');
  const panelBody = $('#panelBody');
  const panelTitle = $('#panelTitle');
  const quickbar = $('#quickbar');
  const toastEl = $('#toast');

  const imgCache = {};
  function loadImg(src) {
    return new Promise((res, rej) => {
      if (imgCache[src]) return res(imgCache[src]);
      const im = new Image();
      im.onload = () => { imgCache[src] = im; res(im); };
      im.onerror = rej;
      im.src = src;
    });
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove('show'), 2000);
  }

  // ---------- 渲染 ----------
  function drawPhoto(c, scale, ox, oy) {
    const img = state.photo;
    // cover 铺满；contain 完整显示并露出背景
    const baseCover = state.photoFit === 'contain'
      ? Math.min(SIZE / img.width, SIZE / img.height) * 0.86  // 留一圈背景
      : Math.max(SIZE / img.width, SIZE / img.height);
    const w = img.width * baseCover * scale;
    const h = img.height * baseCover * scale;
    const cx = SIZE/2 + ox*SIZE, cy = SIZE/2 + oy*SIZE;
    c.save();
    c.translate(cx, cy);
    c.rotate((state.photoRot||0) * Math.PI/180);
    if (state.photoFlip) c.scale(-1, 1);
    c.drawImage(img, -w/2, -h/2, w, h);
    c.restore();
  }

  function drawSticker(c, im, layer) {
    const w = SIZE * layer.scale;
    const h = im.height / im.width * w;
    const x = layer.x * SIZE;
    const y = layer.y * SIZE;
    c.save();
    c.translate(x, y);
    c.rotate((layer.rot || 0) * Math.PI / 180);
    if (layer.flip) c.scale(-1, 1);
    c.drawImage(im, -w / 2, -h / 2, w, h);
    c.restore();

    if (layer.id === state.selected && !compareMode) {
      c.save();
      c.translate(x, y);
      c.rotate((layer.rot || 0) * Math.PI / 180);
      c.strokeStyle = 'rgba(232,201,160,.9)';
      c.lineWidth = 3;
      c.setLineDash([10, 8]);
      c.strokeRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16);
      c.setLineDash([]);
      c.fillStyle = '#e8c9a0';
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx, sy]) => {
        c.beginPath();
        c.arc(sx * (w/2 + 8), sy * (h/2 + 8), 8, 0, Math.PI * 2);
        c.fill();
      });
      c.restore();
    }
  }

  function drawGuide(c, kind) {
    c.save();
    c.strokeStyle = 'rgba(255,255,255,.55)';
    c.lineWidth = 2;
    c.setLineDash([12, 10]);
    if (kind === 'circle') {
      c.beginPath(); c.arc(SIZE/2, SIZE/2, SIZE/2 - 2, 0, Math.PI*2); c.stroke();
    } else if (kind === 'rounded') {
      const r = SIZE * 0.22;
      c.beginPath();
      c.moveTo(r, 0); c.lineTo(SIZE-r, 0); c.quadraticCurveTo(SIZE,0,SIZE,r);
      c.lineTo(SIZE, SIZE-r); c.quadraticCurveTo(SIZE,SIZE,SIZE-r,SIZE);
      c.lineTo(r, SIZE); c.quadraticCurveTo(0,SIZE,0,SIZE-r);
      c.lineTo(0, r); c.quadraticCurveTo(0,0,r,0); c.closePath(); c.stroke();
    }
    c.restore();
  }

  // ---------- 预览 ----------
  function renderPreviews() {
    const slots = [
      ['prevSquare', 'square'],
      ['prevRounded', 'rounded'],
      ['prevCircle', 'circle'],
    ];
    slots.forEach(([id, kind]) => {
      const pc = document.getElementById(id);
      const pctx = pc.getContext('2d');
      pctx.clearRect(0, 0, 200, 200);
      pctx.save();
      if (kind === 'circle') { pctx.beginPath(); pctx.arc(100,100,100,0,Math.PI*2); pctx.clip(); }
      else if (kind === 'rounded') { roundRectPath(pctx,0,0,200,200,44); pctx.clip(); }
      pctx.drawImage(canvas, 0, 0, SIZE, SIZE, 0, 0, 200, 200);
      pctx.restore();
    });
  }

  function roundRectPath(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x+r,y); c.lineTo(x+w-r,y); c.quadraticCurveTo(x+w,y,x+w,y+r);
    c.lineTo(x+w,y+h-r); c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    c.lineTo(x+r,y+h); c.quadraticCurveTo(x,y+h,x,y+h-r);
    c.lineTo(x,y+r); c.quadraticCurveTo(x,y,x+r,y); c.closePath();
  }

  function scheduleRender() {
    render();
  }

  // ---------- 历史 ----------
  function snapshot() {
    return JSON.stringify({
      bg: state.bg, bgMode: state.bgMode, bgGrad: state.bgGrad, bgBlur: state.bgBlur,
      photoScale: state.photoScale, photoX: state.photoX, photoY: state.photoY,
      photoRot: state.photoRot, photoFlip: state.photoFlip, photoFit: state.photoFit, headBox: state.headBox,
      layers: state.layers,
    });
  }
  function pushHistory() {
    const snap = snapshot();
    if (history[historyIdx] === snap) return;
    history = history.slice(0, historyIdx + 1);
    history.push(snap);
    if (history.length > 21) history.shift();
    historyIdx = history.length - 1;
    updateHistoryBtns();
  }
  function restore(snap) {
    const s = JSON.parse(snap);
    state.bg = s.bg; state.bgMode = s.bgMode || 'solid';
    state.bgGrad = s.bgGrad || 0; state.bgBlur = s.bgBlur || 18;
    state.photoScale = s.photoScale;
    state.photoX = s.photoX; state.photoY = s.photoY;
    state.photoRot = s.photoRot || 0; state.photoFlip = !!s.photoFlip;
    state.photoFit = s.photoFit || 'cover';
    if (s.headBox) state.headBox = s.headBox;
    state.layers = s.layers;
    if (!s.layers.find(l => l.id === state.selected)) state.selected = null;
    locating = false;
    updateHistoryBtns();
    renderQuickbar();
    syncPhotoSliders();
    scheduleRender();
  }
  function updateHistoryBtns() {
    $('#undoBtn').disabled = historyIdx <= 0;
    $('#redoBtn').disabled = historyIdx >= history.length - 1;
  }

  // ---------- 面板内容 ----------
  function renderPanel() {
    const pack = PACKS[mixPack];
    panelTitle.textContent = pack.name + ' · ' + tabName(activeTab);
    let html = '';
    if (activeTab === 'templates') {
      html = `<p class="panel-hint">点一下套用整套节日组合，可再自由微调。</p><div class="option-grid">` +
        pack.templates.map(t => `<button class="option-item" data-tpl="${t.id}"><span style="font-size:12px;font-weight:700">${t.name}</span></button>`).join('') +
        `</div>`;
    } else if (activeTab === 'hats' || activeTab === 'badges' || activeTab === 'frames') {
      const items = pack.items.filter(i => i.cat === activeTab);
      html = `<p class="panel-hint">点击添加到画布，拖动调整位置，选中后可缩放旋转。</p><div class="option-grid">` +
        items.map(i => `<button class="option-item ${activeTab==='frames'?'frame-option':''}" data-item="${i.id}" title="${i.name}"><img src="${i.src}" alt="${i.name}" loading="lazy"><span>${i.name}</span></button>`).join('') +
        `</div>`;
    } else if (activeTab === 'text') {
      html = `<div class="text-options">
        <div class="field-row"><label>文字内容</label><input id="textInput" type="text" maxlength="18" value="新年快乐" placeholder="输入祝福文字"></div>
        <div class="field-row"><label>文字颜色</label><div class="color-row" id="colorRow">
          ${['#ffffff','#f4d06f','#e8c9a0','#d9483f','#3f7d52','#1e1c19'].map((c,i)=>`<button class="color-swatch" data-color="${c}" aria-pressed="${i===1}" style="background:${c}"></button>`).join('')}
        </div></div>
        <button class="btn btn-primary" id="addTextBtn" style="width:100%">添加文字图层</button>
        <p class="panel-hint">添加后可在画布上拖动、缩放、旋转。</p>
      </div>`;
    } else if (activeTab === 'photo') {
      html = `<div class="text-options">
        <button class="btn btn-primary" id="panelUploadBtn" style="width:100%">上传照片</button>
        <p class="rail-label" style="margin-top:8px">示例照片</p>
        <div class="option-grid">${MODELS.map(m=>`<button class="option-item" data-model="${m.src}"><img src="${m.src}" alt="${m.name}"><span>${m.name}</span></button>`).join('')}</div>

        <div class="rail-divider"></div>
        <p class="rail-label">照片调整</p>
        <div class="field-row"><label>缩放 <span id="scaleVal">${Math.round(state.photoScale*100)}%</span></label><input id="photoScaleRange" type="range" min="50" max="220" value="${Math.round(state.photoScale*100)}"></div>
        <div class="field-row"><label>旋转 <span id="rotVal">${state.photoRot}°</span></label><input id="photoRotRange" type="range" min="-45" max="45" value="${state.photoRot}"></div>
        <div class="field-row"><label>照片适应</label>
          <div class="fit-row" id="photoFitRow">
            <button class="fit-btn" data-fit="cover" aria-pressed="${state.photoFit==='cover'}">铺满画布</button>
            <button class="fit-btn" data-fit="contain" aria-pressed="${state.photoFit==='contain'}">完整留白</button>
          </div>
        </div>
        <div class="adjust-actions">
          <button class="btn" id="photoFlipBtn" aria-pressed="${state.photoFlip}">⇄ 翻转</button>
          <button class="btn" id="photoResetBtn">重置</button>
        </div>
        <p class="panel-hint">完整留白可完整显示照片、露出下方背景；空白处拖动可移动照片，滚轮缩放。选择背景会自动切到这里。</p>

        <div class="rail-divider"></div>
        <p class="rail-label">智能适配头饰</p>
        <button class="btn btn-warm" id="autoFitBtn" style="width:100%">✦ 自动检测脸部并适配</button>
        <button class="btn" id="manualFitBtn" style="width:100%">手动定位头部</button>
        <p class="panel-hint" id="fitHint">自动检测会识别照片中的人脸，把帽子/头饰移到头顶并调整大小。识别失败时可用手动定位：拖动框对准脸部，再点下方按钮。</p>
        <button class="btn btn-primary" id="applyFitBtn" style="width:100%" hidden>✓ 应用定位到头饰</button>

        <div class="rail-divider"></div>
        <p class="rail-label">背景</p>
        <p class="panel-hint">选择背景颜色或模式会自动切到「完整留白」，让背景真正显示出来。</p>
        <div class="bg-mode-row" id="bgModeRow">
          <button class="bg-mode-btn" data-bgmode="solid" aria-pressed="${state.bgMode==='solid'}">纯色</button>
          <button class="bg-mode-btn" data-bgmode="gradient" aria-pressed="${state.bgMode==='gradient'}">渐变</button>
          <button class="bg-mode-btn" data-bgmode="blur" aria-pressed="${state.bgMode==='blur'}">照片模糊</button>
          <button class="bg-mode-btn" data-bgmode="transparent" aria-pressed="${state.bgMode==='transparent'}">透明</button>
        </div>
        <div class="bg-panel" id="bgPanelSolid" ${state.bgMode!=='solid'?'hidden':''}>
          <div class="color-row" id="bgRow">
            ${['#f3ede2','#ffffff','#1e1c19','#2b8fd0','#123d2b','#d9483f'].map((c)=>`<button class="color-swatch" data-bg="${c}" aria-pressed="${c===state.bg}" style="background:${c}" title="${c}"></button>`).join('')}
          </div>
        </div>
        <div class="bg-panel" id="bgPanelGradient" ${state.bgMode!=='gradient'?'hidden':''}>
          <div class="gradient-grid" id="bgGradGrid">
            ${GRADIENTS.map((g,i)=>`<button class="gradient-swatch" data-grad="${i}" aria-pressed="${i===state.bgGrad}" style="background:linear-gradient(135deg,${g.colors[0]},${g.colors[1]})" title="${g.name}"><span>${g.name}</span></button>`).join('')}
          </div>
        </div>
        <div class="bg-panel" id="bgPanelBlur" ${state.bgMode!=='blur'?'hidden':''}>
          <div class="field-row"><label>模糊强度 <span id="bgBlurVal">${state.bgBlur}px</span></label><input id="bgBlurRange" type="range" min="4" max="60" value="${state.bgBlur}"></div>
          <p class="panel-hint">用你的照片放大模糊后铺底，氛围感更强。导出 JPG 时自动垫底色。</p>
        </div>
        <div class="bg-panel" id="bgPanelTransparent" ${state.bgMode!=='transparent'?'hidden':''}>
          <p class="panel-hint">透明背景仅 PNG 有效；导出 JPG 时自动用上方纯色垫底，避免出现黑块。</p>
        </div>
      </div>`;
    }
    panelBody.innerHTML = html;
    bindPanel();
  }

  function tabName(t) {
    return { templates:'模板', hats:'帽子道具', frames:'边框', badges:'贴纸徽章', text:'自定义文字', photo:'照片与背景' }[t];
  }

  // ---------- 操作 ----------
  function addItem(id) {
    const item = PACKS[mixPack].items.find(i => i.id === id);
    if (!item) return;
    const layer = {
      id: uid(), src: item.src, name: item.name, cat: item.cat,
      x: item.x != null ? item.x : 0.5,
      y: item.y != null ? item.y : 0.5,
      scale: item.scale || 0.4, rot: 0, flip: false,
      isFrame: !!item.isFrame, type: 'image'
    };
    state.layers.push(layer);
    state.selected = layer.id;
    loadImg(layer.src).then(() => { pushHistory(); renderQuickbar(); scheduleRender(); });
  }

  function addText(text, color) {
    const layer = { id: uid(), type: 'text', text, color, x: 0.5, y: 0.8, scale: 0.12, rot: 0, flip: false };
    state.layers.push(layer);
    state.selected = layer.id;
    pushHistory(); renderQuickbar(); scheduleRender();
  }

  function applyTemplate(id) {
    const tpl = PACKS[mixPack].templates.find(t => t.id === id);
    if (!tpl) return;
    state.layers = [];
    state.selected = null;
    const jobs = tpl.layers.map(l => {
      const item = PACKS[mixPack].items.find(i => i.id === l.itemId);
      if (!item) return Promise.resolve();
      return loadImg(item.src).then(() => {
        state.layers.push({
          id: uid(), src: item.src, name: item.name, cat: item.cat,
          x: l.x != null ? l.x : (item.x != null ? item.x : 0.5),
          y: l.y != null ? l.y : (item.y != null ? item.y : 0.5),
          scale: l.scale || item.scale || 0.4, rot: l.rot || 0, flip: false,
          isFrame: !!item.isFrame, type: 'image'
        });
      });
    });
    Promise.all(jobs).then(() => { empty.style.display = 'none'; pushHistory(); renderQuickbar(); scheduleRender(); toast('已套用「' + tpl.name + '」'); });
  }

  // 渲染背景：纯色 / 渐变 / 照片模糊 / 透明
  function drawBackground(c) {
    if (state.bgMode === 'transparent') return;
    if (state.bgMode === 'gradient') {
      const g = GRADIENTS[state.bgGrad] || GRADIENTS[0];
      const grad = c.createLinearGradient(0, 0, SIZE, SIZE);
      grad.addColorStop(0, g.colors[0]);
      grad.addColorStop(1, g.colors[1]);
      c.fillStyle = grad;
      c.fillRect(0, 0, SIZE, SIZE);
      return;
    }
    if (state.bgMode === 'blur' && state.photo) {
      const img = state.photo;
      c.save();
      c.filter = `blur(${state.bgBlur}px)`;
      // 放大铺满，避免模糊后边缘露白
      const cover = Math.max(SIZE / img.width, SIZE / img.height) * 1.25;
      const w = img.width * cover, h = img.height * cover;
      c.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
      c.restore();
      c.fillStyle = 'rgba(0,0,0,.12)';
      c.fillRect(0, 0, SIZE, SIZE);
      return;
    }
    c.fillStyle = state.bg;
    c.fillRect(0, 0, SIZE, SIZE);
  }

  // 渲染全部图层（含文字）
  function drawAll() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    drawBackground(ctx);
    if (compareMode) { if (state.photo) drawPhoto(ctx, 1, 0, 0); return; }
    if (state.photo) drawPhoto(ctx, state.photoScale, state.photoX, state.photoY);
    state.layers.forEach(layer => {
      if (layer.type === 'text') drawTextLayer(layer);
      else { const im = imgCache[layer.src]; if (im) drawSticker(ctx, im, layer); }
    });
    if (guide !== 'none' && !locating) drawGuide(ctx, guide);
    if (locating) drawHeadBox(ctx);
  }

  function drawHeadBox(c) {
    const hb = state.headBox;
    const x = (hb.cx - hb.w/2)*SIZE, y = (hb.cy - hb.h/2)*SIZE;
    const w = hb.w*SIZE, h = hb.h*SIZE;
    c.save();
    // 半透明遮罩
    c.fillStyle = 'rgba(0,0,0,.5)';
    c.fillRect(0,0,SIZE,y); c.fillRect(0,y+h,SIZE,SIZE-y-h);
    c.fillRect(0,y,x,h); c.fillRect(x+w,y,SIZE-x-w,h);
    // 框线
    c.strokeStyle = '#e8c9a0'; c.lineWidth = 4; c.setLineDash([14,10]);
    c.strokeRect(x,y,w,h); c.setLineDash([]);
    // 四角手柄
    [[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach(([hx,hy]) => {
      c.beginPath(); c.arc(hx,hy,11,0,Math.PI*2);
      c.fillStyle = '#e8c9a0'; c.fill();
      c.strokeStyle = '#0a0a0a'; c.lineWidth = 2; c.stroke();
    });
    // 中心十字
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3;
    c.beginPath();
    c.moveTo(hb.cx*SIZE-16, hb.cy*SIZE); c.lineTo(hb.cx*SIZE+16, hb.cy*SIZE);
    c.moveTo(hb.cx*SIZE, hb.cy*SIZE-16); c.lineTo(hb.cx*SIZE, hb.cy*SIZE+16);
    c.stroke();
    c.restore();
  }

  function drawTextLayer(layer) {
    const x = layer.x * SIZE, y = layer.y * SIZE;
    const fontSize = SIZE * layer.scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((layer.rot || 0) * Math.PI / 180);
    if (layer.flip) ctx.scale(-1, 1);
    ctx.font = `700 ${fontSize}px 'Space Grotesk','Noto Sans SC',sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = fontSize * 0.14;
    ctx.strokeStyle = 'rgba(0,0,0,.55)';
    ctx.strokeText(layer.text, 0, 0);
    ctx.fillStyle = layer.color;
    ctx.fillText(layer.text, 0, 0);
    if (layer.id === state.selected) {
      const w = ctx.measureText(layer.text).width + 30, h = fontSize * 1.5;
      ctx.strokeStyle = 'rgba(232,201,160,.9)'; ctx.lineWidth = 3; ctx.setLineDash([10,8]);
      ctx.strokeRect(-w/2, -h/2, w, h); ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // 覆盖 scheduleRender 使用 drawAll
  function render() { drawAll(); renderPreviews(); }

  function uid() { return 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  // ---------- 选中图层快捷栏 ----------
  function renderQuickbar() {
    const layer = state.layers.find(l => l.id === state.selected);
    if (!layer) { quickbar.innerHTML = ''; return; }
    quickbar.innerHTML = `
      <button class="qbtn" data-act="zoom-out" title="缩小">−</button>
      <button class="qbtn" data-act="zoom-in" title="放大">＋</button>
      <button class="qbtn" data-act="rot-left" title="左转">↺</button>
      <button class="qbtn" data-act="rot-right" title="右转">↻</button>
      <button class="qbtn" data-act="flip" title="镜像翻转">⇄ 翻转</button>
      <button class="qbtn" data-act="up" title="上移一层">↑</button>
      <button class="qbtn" data-act="down" title="下移一层">↓</button>
      <button class="qbtn danger" data-act="delete" title="删除">✕ 删除</button>`;
  }

  function selectedLayer() { return state.layers.find(l => l.id === state.selected); }

  function mutateLayer(fn) {
    const l = selectedLayer();
    if (!l) return;
    fn(l);
    pushHistory(); render();
  }

  // ---------- 画布交互 ----------
  let drag = null; // { type:'layer'|'photo'|'head', ... }
  function pointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width * SIZE,
      y: (e.clientY - rect.top) / rect.height * SIZE,
    };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function layerBounds(layer) {
    let w, h;
    if (layer.type === 'text') { w = Math.max(120, layer.text.length * SIZE * layer.scale * 0.9); h = SIZE * layer.scale * 1.6; }
    else { const im = imgCache[layer.src]; w = SIZE * layer.scale; h = im ? (im.height/im.width)*w : w; }
    return { w, h };
  }
  function hitTest(px, py) {
    for (let i = state.layers.length - 1; i >= 0; i--) {
      const l = state.layers[i];
      const { w, h } = layerBounds(l);
      const dx = px - l.x*SIZE, dy = py - l.y*SIZE;
      const cos = Math.cos(-(l.rot||0)*Math.PI/180), sin = Math.sin(-(l.rot||0)*Math.PI/180);
      const rx = dx*cos - dy*sin, ry = dx*sin + dy*cos;
      if (Math.abs(rx) <= w/2 && Math.abs(ry) <= h/2) return l;
    }
    return null;
  }

  // 定位框的角点/内部命中检测
  function headHit(p) {
    const hb = state.headBox;
    const l = (hb.cx-hb.w/2)*SIZE, r = (hb.cx+hb.w/2)*SIZE;
    const t = (hb.cy-hb.h/2)*SIZE, b = (hb.cy+hb.h/2)*SIZE;
    const near = (x,y) => Math.hypot(p.x-x,p.y-y) < 34;
    if (near(l,t)) return 'lt'; if (near(r,t)) return 'rt';
    if (near(l,b)) return 'lb'; if (near(r,b)) return 'rb';
    if (p.x>=l && p.x<=r && p.y>=t && p.y<=b) return 'move';
    return null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (compareMode) return;
    const p = pointerPos(e);

    // 定位模式：拖动定位框（角点缩放 / 框内移动）
    if (locating) {
      const hh = headHit(p);
      const hb = state.headBox;
      if (hh) {
        headDrag = { mode: hh, sx: p.x, sy: p.y, box: { ...hb }, moved: false };
        canvas.setPointerCapture(e.pointerId);
        canvas.classList.add('dragging');
      }
      return;
    }

    const hit = hitTest(p.x, p.y);
    state.selected = hit ? hit.id : null;
    renderQuickbar(); drawAll();
    if (hit) {
      drag = { type:'layer', id: hit.id, sx: p.x, sy: p.y, ox: hit.x, oy: hit.y, moved: false };
    } else if (state.photo) {
      // 空白处拖动 = 移动照片
      drag = { type:'photo', sx: p.x, sy: p.y, ox: state.photoX, oy: state.photoY, moved: false };
    }
    if (drag) { canvas.setPointerCapture(e.pointerId); canvas.classList.add('dragging'); }
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = pointerPos(e);

    if (headDrag) {
      const dx = (p.x - headDrag.sx)/SIZE, dy = (p.y - headDrag.sy)/SIZE;
      const b = headDrag.box, m = headDrag.mode;
      if (m === 'move') {
        state.headBox.cx = clamp(b.cx + dx, 0, 1);
        state.headBox.cy = clamp(b.cy + dy, 0, 1);
      } else {
        // 角点缩放：以对角为锚点
        let l = b.cx-b.w/2, r = b.cx+b.w/2, t = b.cy-b.h/2, bot = b.cy+b.h/2;
        if (m==='lt') { l = clamp(l+dx, 0, r-0.08); t = clamp(t+dy, 0, bot-0.08); }
        if (m==='rt') { r = clamp(r+dx, l+0.08, 1); t = clamp(t+dy, 0, bot-0.08); }
        if (m==='lb') { l = clamp(l+dx, 0, r-0.08); bot = clamp(bot+dy, t+0.08, 1); }
        if (m==='rb') { r = clamp(r+dx, l+0.08, 1); bot = clamp(bot+dy, t+0.08, 1); }
        state.headBox.cx=(l+r)/2; state.headBox.cy=(t+bot)/2;
        state.headBox.w=r-l; state.headBox.h=bot-t;
      }
      headDrag.moved = true;
      render();
      return;
    }

    if (!drag) return;
    if (drag.type === 'layer') {
      const l = state.layers.find(x => x.id === drag.id);
      if (!l) return;
      l.x = clamp(drag.ox + (p.x - drag.sx)/SIZE, 0, 1);
      l.y = clamp(drag.oy + (p.y - drag.sy)/SIZE, 0, 1);
    } else if (drag.type === 'photo') {
      state.photoX = clamp(drag.ox + (p.x - drag.sx)/SIZE, -0.6, 0.6);
      state.photoY = clamp(drag.oy + (p.y - drag.sy)/SIZE, -0.6, 0.6);
    }
    drag.moved = true;
    render();
  });
  function endDrag() {
    if (headDrag) { if (headDrag.moved) pushHistory(); headDrag = null; }
    if (drag) { if (drag.moved) pushHistory(); drag = null; }
    canvas.classList.remove('dragging');
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const l = selectedLayer();
    if (l) { l.scale = clamp(l.scale + (e.deltaY > 0 ? -0.02 : 0.02), 0.05, 1.5); }
    else if (state.photo && !locating) { state.photoScale = clamp(state.photoScale + (e.deltaY>0?-0.03:0.03), 0.5, 2.2); syncPhotoSliders(); }
    render();
  }, { passive: false });

  // 双指缩放旋转
  let pinch = null;
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2 && !locating) {
      const l = selectedLayer();
      if (!l) return;
      const [a, b] = e.touches;
      pinch = {
        dist: Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY),
        angle: Math.atan2(b.clientY-a.clientY, b.clientX-a.clientX),
        scale: l.scale, rot: l.rot || 0
      };
    }
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinch) {
      const l = selectedLayer(); if (!l) return;
      e.preventDefault();
      const [a, b] = e.touches;
      const dist = Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY);
      const angle = Math.atan2(b.clientY-a.clientY, b.clientX-a.clientX);
      l.scale = Math.max(0.05, Math.min(1.5, pinch.scale * dist / pinch.dist));
      l.rot = pinch.rot + (angle - pinch.angle) * 180/Math.PI;
      render();
    }
  }, { passive: false });
  canvas.addEventListener('touchend', () => { if (pinch) { pushHistory(); pinch = null; } });

  // ---------- 照片调整 / 智能适配 ----------
  function syncPhotoSliders() {
    const ss = $('#photoScaleRange'), rs = $('#photoRotRange');
    if (ss) { ss.value = Math.round(state.photoScale*100); $('#scaleVal').textContent = ss.value + '%'; }
    if (rs) { rs.value = Math.round(state.photoRot); $('#rotVal').textContent = rs.value + '°'; }
    const fb = $('#photoFlipBtn');
    if (fb) fb.setAttribute('aria-pressed', String(state.photoFlip));
  }

  // 把头饰图层从参考头部迁移到当前定位框
  function fitHeadwear() {
    const hats = state.layers.filter(l => l.type === 'image' && l.cat === 'hats');
    if (!hats.length) { toast('当前没有头饰图层，先添加一顶帽子'); return; }
    if (!state.photo) { toast('请先上传照片'); return; }
    const hb = state.headBox;
    const ratio = hb.w / REF_HEAD.w;
    const dx = hb.cx - REF_HEAD.cx;
    const dy = (hb.cy - hb.h/2) - (REF_HEAD.cy - REF_HEAD.h/2); // 以头顶对齐
    hats.forEach(l => {
      l.x = clamp(l.x + dx, 0.05, 0.95);
      l.y = clamp(l.y + dy, 0.02, 0.95);
      l.scale = clamp(l.scale * ratio, 0.05, 1.5);
    });
    locating = false;
    $('#applyFitBtn') && ($('#applyFitBtn').hidden = true);
    pushHistory(); render();
    toast('已把 ' + hats.length + ' 个头饰适配到脸部');
  }

  // 浏览器原生人脸检测（支持时用，失败降级到手动）
  async function autoDetectFace() {
    if (!state.photo) { toast('请先上传照片'); return; }
    const FaceDetector = window.FaceDetector;
    if (!FaceDetector) { startManualFit('当前浏览器不支持自动检测，请手动定位'); return; }
    try {
      const detector = new FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
      const faces = await detector.detect(state.photo);
      if (!faces || !faces.length) { startManualFit('没识别到人脸，请手动定位'); return; }
      const box = faces[0].boundingBox;
      const iw = state.photo.naturalWidth || state.photo.width;
      const ih = state.photo.naturalHeight || state.photo.height;
      // 原图坐标 → 画布坐标（含照片缩放/偏移/旋转/翻转）
      const cover = Math.max(SIZE/iw, SIZE/ih) * state.photoScale;
      const dw = iw*cover, dh = ih*cover;
      const ox = SIZE/2 + state.photoX*SIZE - dw/2;
      const oy = SIZE/2 + state.photoY*SIZE - dh/2;
      let fx = (box.x + box.width/2) * cover + ox;
      let fy = (box.y + box.height*0.42) * cover + oy; // 偏上，取头部
      // 逆照片旋转
      const rot = -(state.photoRot||0)*Math.PI/180;
      const dx = fx - SIZE/2, dy = fy - SIZE/2;
      fx = SIZE/2 + dx*Math.cos(rot) - dy*Math.sin(rot);
      fy = SIZE/2 + dx*Math.sin(rot) + dy*Math.cos(rot);
      if (state.photoFlip) fx = SIZE - fx;
      const fw = box.width*cover, fh = box.height*cover*1.35;
      state.headBox = {
        cx: clamp(fx/SIZE, 0, 1), cy: clamp(fy/SIZE, 0, 1),
        w: clamp(fw/SIZE*1.15, 0.12, 0.85), h: clamp(fh/SIZE, 0.12, 0.85)
      };
      locating = true;
      $('#applyFitBtn') && ($('#applyFitBtn').hidden = false);
      render();
      toast('已识别脸部，可微调定位框后应用');
    } catch (err) {
      startManualFit('自动检测失败，请手动定位');
    }
  }

  function startManualFit(msg) {
    if (!state.photo) { toast('请先上传照片'); return; }
    locating = true;
    $('#applyFitBtn') && ($('#applyFitBtn').hidden = false);
    const hint = $('#fitHint'); if (hint && msg) hint.textContent = msg + '：拖动框对准脸部、拖角点调大小。';
    render();
    if (msg) toast(msg);
  }

  function setPhotoFit(fit, notify) {
    const changed = state.photoFit !== fit;
    state.photoFit = fit;
    const fitRow = $('#photoFitRow');
    if (fitRow) fitRow.querySelectorAll('[data-fit]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.fit === fit)));
    if (changed && notify) toast('已切到完整留白，背景现在可见');
  }

  // ---------- 绑定面板交互 ----------
  function bindPanel() {
    const fitRow = $('#photoFitRow');
    function revealBackground() {
      if (state.photoFit === 'contain') return;
      setPhotoFit('contain', true);
    }

    panelBody.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => applyTemplate(b.dataset.tpl));
    panelBody.querySelectorAll('[data-item]').forEach(b => b.onclick = () => addItem(b.dataset.item));
    panelBody.querySelectorAll('[data-model]').forEach(b => b.onclick = () => setPhotoFromSrc(b.dataset.model, true));
    if ($('#panelUploadBtn')) $('#panelUploadBtn').onclick = () => $('#fileInput').click();

    const colorRow = $('#colorRow');
    let chosenColor = '#f4d06f';
    if (colorRow) colorRow.querySelectorAll('[data-color]').forEach(b => b.onclick = () => {
      colorRow.querySelectorAll('[data-color]').forEach(x => x.setAttribute('aria-pressed','false'));
      b.setAttribute('aria-pressed','true'); chosenColor = b.dataset.color;
    });
    if ($('#addTextBtn')) $('#addTextBtn').onclick = () => {
      const v = ($('#textInput').value || '').trim();
      if (!v) { toast('请输入文字'); return; }
      addText(v, chosenColor);
    };
    // 背景模式切换
    const bgModeRow = $('#bgModeRow');
    if (bgModeRow) bgModeRow.querySelectorAll('[data-bgmode]').forEach(b => b.onclick = () => {
      // 只切换面板显隐，不重建整个面板——避免滚动位置跳回顶部导致"点了没反应"
      revealBackground();
      state.bgMode = b.dataset.bgmode;
      bgModeRow.querySelectorAll('[data-bgmode]').forEach(x => x.setAttribute('aria-pressed','false'));
      b.setAttribute('aria-pressed','true');
      ['Solid','Gradient','Blur','Transparent'].forEach(n => {
        const p = document.getElementById('bgPanel' + n);
        if (p) p.hidden = (n.toLowerCase() !== state.bgMode);
      });
      pushHistory(); render();
    });
    const bgRow = $('#bgRow');
    if (bgRow) bgRow.querySelectorAll('[data-bg]').forEach(b => b.onclick = () => {
      revealBackground();
      state.bg = b.dataset.bg;
      bgRow.querySelectorAll('[data-bg]').forEach(x => x.setAttribute('aria-pressed','false'));
      b.setAttribute('aria-pressed','true'); pushHistory(); render();
    });
    const gradGrid = $('#bgGradGrid');
    if (gradGrid) gradGrid.querySelectorAll('[data-grad]').forEach(b => b.onclick = () => {
      revealBackground();
      state.bgGrad = Number(b.dataset.grad);
      gradGrid.querySelectorAll('[data-grad]').forEach(x => x.setAttribute('aria-pressed','false'));
      b.setAttribute('aria-pressed','true'); pushHistory(); render();
    });
    const blurRange = $('#bgBlurRange');
    if (blurRange) {
      blurRange.oninput = () => {
        revealBackground();
        state.bgBlur = Number(blurRange.value);
        $('#bgBlurVal').textContent = state.bgBlur + 'px';
        render();
      };
      blurRange.onchange = pushHistory;
    }
    const scaleRange = $('#photoScaleRange');
    if (scaleRange) scaleRange.oninput = () => {
      state.photoScale = scaleRange.value / 100;
      $('#scaleVal').textContent = scaleRange.value + '%';
      render();
    };
    if (scaleRange) scaleRange.onchange = pushHistory;

    const rotRange = $('#photoRotRange');
    if (rotRange) rotRange.oninput = () => {
      state.photoRot = Number(rotRange.value);
      $('#rotVal').textContent = rotRange.value + '°';
      render();
    };
    if (rotRange) rotRange.onchange = pushHistory;

    if (fitRow) fitRow.querySelectorAll('[data-fit]').forEach(b => b.onclick = () => {
      setPhotoFit(b.dataset.fit, false);
      pushHistory(); render();
      if (b.dataset.fit === 'cover') toast('铺满画布会盖住背景；点下方背景选项会自动切回完整留白');
    });
    if ($('#photoFlipBtn')) $('#photoFlipBtn').onclick = () => {
      state.photoFlip = !state.photoFlip;
      $('#photoFlipBtn').setAttribute('aria-pressed', String(state.photoFlip));
      pushHistory(); render();
    };
    if ($('#photoResetBtn')) $('#photoResetBtn').onclick = () => {
      state.photoScale = 1; state.photoX = 0; state.photoY = 0;
      state.photoRot = 0; state.photoFlip = false;
      syncPhotoSliders(); pushHistory(); render(); toast('照片已重置');
    };
    if ($('#autoFitBtn')) $('#autoFitBtn').onclick = autoDetectFace;
    if ($('#manualFitBtn')) $('#manualFitBtn').onclick = () => startManualFit('');
    if ($('#applyFitBtn')) $('#applyFitBtn').onclick = fitHeadwear;
  }

  // ---------- 照片 ----------
  function setPhoto(img, url, fromLocal) {
    state.photo = img; state.photoUrl = url;
    empty.style.display = 'none';
    if (fromLocal) { try { localStorage.setItem('avd-photo', url); } catch (_) {} }
    render();
  }
  function setPhotoFromSrc(src, store) {
    loadImg(src).then(im => { setPhoto(im, src, store); toast('已载入示例照片'); });
  }
  function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) { toast('请选择图片文件'); return; }
    const reader = new FileReader();
    reader.onload = e => {
      const im = new Image();
      im.onload = () => { setPhoto(im, e.target.result, true); toast('照片已载入（本地处理）'); };
      im.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  $('#fileInput').onchange = e => handleFile(e.target.files[0]);
  $('#uploadBtn').onclick = () => $('#fileInput').click();
  shell.addEventListener('dragover', e => { e.preventDefault(); shell.classList.add('is-dragover'); });
  shell.addEventListener('dragleave', () => shell.classList.remove('is-dragover'));
  shell.addEventListener('drop', e => {
    e.preventDefault(); shell.classList.remove('is-dragover');
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });

  // ---------- 顶部工具 ----------
  $('#undoBtn').onclick = () => { if (historyIdx > 0) { historyIdx--; restore(history[historyIdx]); } };
  $('#redoBtn').onclick = () => { if (historyIdx < history.length - 1) { historyIdx++; restore(history[historyIdx]); } };
  $('#compareBtn').onmousedown = () => { compareMode = true; render(); };
  $('#compareBtn').onmouseup = () => { compareMode = false; render(); };
  $('#compareBtn').onmouseleave = () => { if (compareMode) { compareMode = false; render(); } };
  $('#compareBtn').ontouchstart = () => { compareMode = true; render(); };
  $('#compareBtn').ontouchend = () => { compareMode = false; render(); };
  $('#clearBtn').onclick = () => { state.layers = []; state.selected = null; pushHistory(); renderQuickbar(); render(); toast('已清空装饰'); };

  // 快捷栏
  quickbar.onclick = e => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'zoom-out') mutateLayer(l => l.scale = Math.max(0.05, l.scale - 0.03));
    else if (act === 'zoom-in') mutateLayer(l => l.scale = Math.min(1.5, l.scale + 0.03));
    else if (act === 'rot-left') mutateLayer(l => l.rot = (l.rot||0) - 5);
    else if (act === 'rot-right') mutateLayer(l => l.rot = (l.rot||0) + 5);
    else if (act === 'flip') mutateLayer(l => l.flip = !l.flip);
    else if (act === 'up') mutateLayer(l => { const i = state.layers.indexOf(l); if (i < state.layers.length-1) { state.layers.splice(i,1); state.layers.push(l); } });
    else if (act === 'down') mutateLayer(l => { const i = state.layers.indexOf(l); if (i > 0) { state.layers.splice(i,1); state.layers.unshift(l); } });
    else if (act === 'delete') mutateLayer(l => { state.layers = state.layers.filter(x => x.id !== l.id); state.selected = null; renderQuickbar(); });
  };

  // 预览安全区
  document.querySelectorAll('.preview-slot').forEach(b => b.onclick = () => {
    guide = b.dataset.guide;
    document.querySelectorAll('.preview-slot').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    render();
  });

  // ---------- 面板 / 主题切换 ----------
  function setActiveTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.rail-tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
  }
  document.querySelectorAll('.rail-tab').forEach(b => b.onclick = () => setActiveTab(b.dataset.tab));
  document.querySelectorAll('.pack-pill').forEach(b => b.onclick = () => {
    mixPack = b.dataset.pack;
    document.querySelectorAll('.pack-pill').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    renderPanel();
    toast('已切换素材包：' + PACKS[mixPack].name);
  });

  // 移动端
  document.querySelectorAll('.mob-btn').forEach(b => b.onclick = () => {
    const mob = b.dataset.mob;
    if (mob === 'export') { openResult(); return; }
    setActiveTab(mob);
    $('#rightPanel').classList.add('open');
    $('#sheetBackdrop').classList.add('open');
  });
  $('#sheetClose').onclick = closeSheet;
  $('#sheetBackdrop').onclick = closeSheet;
  function closeSheet() { $('#rightPanel').classList.remove('open'); $('#sheetBackdrop').classList.remove('open'); }

  // ---------- 导出 ----------
  let exportSize = 1024;
  $('#exportSizeBtn').onclick = () => {
    exportSize = exportSize === 1024 ? 512 : 1024;
    $('#exportSizeBtn').textContent = exportSize;
  };
  // 按当前选中的头像形状裁切（圆形 / 圆角 / 方形）
  function clipToShape(x, size, shape) {
    if (shape === 'circle') {
      x.beginPath(); x.arc(size/2, size/2, size/2, 0, Math.PI*2); x.clip();
    } else if (shape === 'rounded') {
      roundRectPath(x, 0, 0, size, size, size * 0.22); x.clip();
    }
  }
  const SHAPE_LABEL = { circle: '圆形', rounded: '圆角', none: '方形' };

  function buildExportCanvas(size, shape) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d');
    x.save();
    clipToShape(x, size, shape);
    x.drawImage(canvas, 0, 0, SIZE, SIZE, 0, 0, size, size);
    x.restore();
    return c;
  }
  function openResult() {
    const rc = $('#resultCanvas');
    const rctx = rc.getContext('2d');
    rctx.clearRect(0, 0, rc.width, rc.height);
    const t = buildExportCanvas(rc.width, guide);
    rctx.drawImage(t, 0, 0);
    // 弹窗预览形状与导出保持一致
    rc.style.borderRadius = guide === 'circle' ? '50%' : (guide === 'rounded' ? '22%' : '0');
    $('#resultModal').classList.add('open');
  }
  $('#exportBtn').onclick = openResult;
  $('#closeModalBtn').onclick = () => $('#resultModal').classList.remove('open');
  $('#resultModal').onclick = e => { if (e.target === $('#resultModal')) $('#resultModal').classList.remove('open'); };
  function download(type) {
    const c = buildExportCanvas(exportSize, guide);
    let out = c;
    if (type === 'jpg') {
      // JPG 不支持透明，圆形/圆角外用背景色填底
      const bg = document.createElement('canvas'); bg.width = bg.height = exportSize;
      const bx = bg.getContext('2d');
      bx.fillStyle = state.bg; bx.fillRect(0, 0, exportSize, exportSize);
      bx.drawImage(c, 0, 0);
      out = bg;
    }
    const mime = type === 'png' ? 'image/png' : 'image/jpeg';
    const ext = type === 'png' ? 'png' : 'jpg';
    const a = document.createElement('a');
    a.download = `avatar-${theme}-${guide}-${exportSize}.${ext}`;
    a.href = out.toDataURL(mime, 0.92);
    a.click();
    toast('已导出 ' + exportSize + '×' + exportSize + ' 高清图（' + SHAPE_LABEL[guide] + '）');
  }
  $('#downloadBtn').onclick = () => download('png');
  $('#downloadJpgBtn').onclick = () => download('jpg');

  // ---------- 初始化 ----------
  function initTheme() {
    const pack = PACKS[theme];
    $('#studioTitle').textContent = pack.name + '头像装饰';
    document.querySelectorAll('#themePills [data-theme]').forEach(b => {
      if (b.dataset.theme === theme) b.setAttribute('aria-current','page');
    });
    document.querySelectorAll('.pack-pill').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pack === theme)));
    mixPack = theme;
  }

  function init() {
    initTheme();
    setActiveTab('templates');
    // 恢复预加载照片
    let preload = null;
    try { preload = localStorage.getItem('avd-preload-photo') || localStorage.getItem('avd-photo'); } catch (_) {}
    if (preload) {
      const im = new Image();
      im.onload = () => setPhoto(im, preload, false);
      im.src = preload;
    }
    // 默认套用第一个模板
    const first = PACKS[theme].templates[0];
    if (first) applyTemplate(first.id);
    pushHistory();
    updateHistoryBtns();
    render();
  }

  // 所有图片加载完成后再渲染一次，避免首帧缺图
  Promise.all(Object.values(PACKS).flatMap(p => p.items.map(i => loadImg(i.src).catch(()=>{})))).then(() => render());
  init();
})();
