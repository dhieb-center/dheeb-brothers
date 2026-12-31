// ============================================================
// 🎄 entertainment.js v7 — Luxury Winter 3D + Persistent Music
// ============================================================
(function () {
    'use strict';
    if (window.__DHEEB_FUN_LOADED__) return;
    window.__DHEEB_FUN_LOADED__ = true;

    const CFG = {
        storageKey: 'dheeb_fun_v7',
        sessionKey: 'dheeb_music_session_v7',
        sessionMaxAge: 24 * 60 * 60 * 1000,
        particleDesktop: 75,
        particleMobile: 45,
        maxSlotsLine: 20,
        maxSlotsCircle: 12
    };

    const state = { christmas: true, musicOn: false, lastRadio: null, lastTrack: null, volume: 1, muted: false };
    try { Object.assign(state, JSON.parse(localStorage.getItem(CFG.storageKey) || '{}')); } catch (e) {}
    const saveState = () => { try { localStorage.setItem(CFG.storageKey, JSON.stringify(state)); } catch (e) {} };

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLowEnd = prefersReducedMotion || (navigator.hardwareConcurrency || 4) < 4;

    const css = `
    :root { --dheeb-gold: #d4af63; --dheeb-gold-bright: #f5e2b8; }
    #dheebWinterAura {
        position: fixed; inset: 0; pointer-events: none; z-index: 9981;
        background:
            radial-gradient(ellipse 85% 28% at 50% 0%, rgba(255,224,150,0.14) 0%, rgba(212,175,99,0.05) 45%, transparent 75%),
            radial-gradient(ellipse 70% 22% at 50% 100%, rgba(255,224,150,0.08) 0%, transparent 70%);
        transition: opacity 0.6s ease;
    }
    #dheebWinterTopLine {
        position: fixed; top: 0; left: 0; right: 0; height: 2px;
        background: linear-gradient(90deg, transparent 0%, rgba(212,175,99,0.45) 25%, rgba(255,235,185,0.95) 50%, rgba(212,175,99,0.45) 75%, transparent 100%);
        box-shadow: 0 0 14px rgba(255,224,150,0.55); z-index: 9982; pointer-events: none;
        animation: dheebGoldBreath 4.5s ease-in-out infinite;
    }
    @keyframes dheebGoldBreath { 0%,100% { opacity: 0.65; } 50% { opacity: 1; } }
    #dheebWinterCanvas { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 9985; }

    #dheebFunFab {
        position: fixed; bottom: calc(18px + env(safe-area-inset-bottom, 0px)); right: 16px;
        z-index: 9992; display: flex; flex-direction: column; gap: 12px;
        font-family: 'Cairo', system-ui, -apple-system, sans-serif;
        transition: bottom 0.35s cubic-bezier(0.34,1.56,0.64,1);
    }
    body.dheeb-has-dock #dheebFunFab { bottom: calc(96px + env(safe-area-inset-bottom, 0px)); }
    #dheebFunFab .fab {
        position: relative; width: 50px; height: 50px; border-radius: 50%;
        border: 1.5px solid rgba(212,175,99,0.55);
        background: linear-gradient(155deg, rgba(58,13,21,0.94), rgba(30,6,11,0.96));
        color: var(--dheeb-gold-bright); cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 6px 20px rgba(0,0,0,0.55), inset 0 1px 1px rgba(255,255,255,0.18), 0 0 18px rgba(212,175,99,0.14);
        transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s, background 0.3s;
        padding: 0; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
    }
    #dheebFunFab .fab:hover { transform: translateY(-3px) scale(1.06); box-shadow: 0 8px 24px rgba(0,0,0,0.65), 0 0 22px rgba(212,175,99,0.4); }
    #dheebFunFab .fab.active { background: linear-gradient(155deg, #e2be73, #b5893d); color: #320910; border-color: #fff3cf; box-shadow: 0 6px 22px rgba(0,0,0,0.5), 0 0 24px rgba(245,226,184,0.55); }
    #dheebFunFab .fab svg { width: 23px; height: 23px; pointer-events: none; display: block; }

    #dheebMusicDock {
        position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom, 0px));
        margin: 0 auto; max-width: 520px; z-index: 9996;
        background: linear-gradient(145deg, rgba(42,10,16,0.94), rgba(24,5,9,0.97));
        border: 1.5px solid rgba(212,175,99,0.55); border-radius: 16px; padding: 10px 12px 12px;
        color: var(--dheeb-gold-bright); font-family: 'Cairo', system-ui, -apple-system, sans-serif;
        box-shadow: 0 12px 38px rgba(0,0,0,0.72), 0 0 24px rgba(212,175,99,0.22);
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        display: none; flex-direction: column; gap: 8px;
        transform: translateY(120%); opacity: 0;
        transition: transform 0.38s cubic-bezier(0.34,1.56,0.64,1), opacity 0.28s ease;
        direction: rtl; overflow: hidden;
    }
    #dheebMusicDock.show { display: flex; transform: translateY(0); opacity: 1; }
    #dheebMusicDock .dock-row { display: flex; align-items: center; gap: 10px; min-width: 0; }
    #dheebMusicDock .dock-art {
        width: 44px; height: 44px; border-radius: 10px; flex-shrink: 0;
        background: linear-gradient(135deg, #5a1620, #2c070d); border: 1px solid rgba(212,175,99,0.45);
        overflow: hidden; display: flex; align-items: center; justify-content: center; cursor: pointer; position: relative;
    }
    #dheebMusicDock .dock-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
    #dheebMusicDock .dock-eq { display: flex; align-items: flex-end; gap: 2.5px; height: 18px; }
    #dheebMusicDock .dock-eq span { width: 3px; border-radius: 2px; background: linear-gradient(180deg, #ffe7ad, #c9a45c); animation: dheebDockEq 0.85s ease-in-out infinite; }
    #dheebMusicDock .dock-eq span:nth-child(1) { height: 45%; animation-delay: 0s; }
    #dheebMusicDock .dock-eq span:nth-child(2) { height: 85%; animation-delay: 0.15s; }
    #dheebMusicDock .dock-eq span:nth-child(3) { height: 60%; animation-delay: 0.3s; }
    #dheebMusicDock .dock-eq span:nth-child(4) { height: 95%; animation-delay: 0.45s; }
    @keyframes dheebDockEq { 0%,100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }
    #dheebMusicDock.paused .dock-eq span { animation-play-state: paused; opacity: 0.35; }
    #dheebMusicDock .dock-meta { flex: 1; min-width: 0; cursor: pointer; }
    #dheebMusicDock .dock-title { font-size: 13px; font-weight: 800; color: #fff6dd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.3; }
    #dheebMusicDock .dock-sub { font-size: 11px; color: rgba(235,215,170,0.78); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.3; }
    #dheebMusicDock .dock-controls { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    #dheebMusicDock .dock-btn {
        width: 36px; height: 36px; border-radius: 50%;
        border: 1px solid rgba(212,175,99,0.4); background: rgba(212,175,99,0.12);
        color: #fff3cf; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        transition: 0.2s; padding: 0;
    }
    #dheebMusicDock .dock-btn:hover { background: rgba(212,175,99,0.28); transform: scale(1.06); }
    #dheebMusicDock .dock-btn.play { width: 40px; height: 40px; background: linear-gradient(145deg, #e3bf74, #b88c3e); color: #320910; border-color: #fff3cf; font-weight: 900; }
    #dheebMusicDock .dock-progress-wrap { width: 100%; height: 14px; display: flex; align-items: center; cursor: pointer; touch-action: none; }
    #dheebMusicDock .dock-progress-track { width: 100%; height: 4px; border-radius: 99px; background: rgba(255,255,255,0.12); overflow: hidden; position: relative; }
    #dheebMusicDock .dock-progress-fill { height: 100%; width: 0%; border-radius: 99px; background: linear-gradient(90deg, #c9a45c, #ffe9b0); box-shadow: 0 0 10px rgba(255,225,150,0.6); transition: width 0.15s linear; }
    #dheebMusicDock.radio-mode .dock-progress-wrap { display: none; }

    .dheebPanel {
        position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%) scale(0.95);
        width: 92%; max-width: 520px; max-height: 84vh;
        background: linear-gradient(160deg, #fdfaf2 0%, #f4ecd8 100%);
        border: 2px solid #c9a45c; border-radius: 20px; padding: 16px;
        z-index: 10002; font-family: 'Cairo', system-ui, -apple-system, sans-serif;
        box-shadow: 0 25px 70px rgba(0,0,0,0.78), 0 0 42px rgba(201,164,92,0.32);
        display: none; flex-direction: column; opacity: 0;
        transition: opacity 0.22s ease, transform 0.22s ease; direction: rtl;
    }
    .dheebPanel.show { display: flex; opacity: 1; transform: translate(-50%,-50%) scale(1); }
    .dheebPanel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1.5px solid rgba(201,164,92,0.38); }
    .dheebPanel-title { font-size: 18px; font-weight: 900; color: #4a1118; }
    .dheebPanel-close { width: 34px; height: 34px; border-radius: 50%; background: #b52b27; color: #fff; border: none; font-size: 20px; cursor: pointer; line-height: 1; display: flex; align-items: center; justify-content: center; }
    .dheebPanel-body { overflow-y: auto; flex: 1; padding-left: 2px; }
    .dheebPanel-body::-webkit-scrollbar { width: 5px; }
    .dheebPanel-body::-webkit-scrollbar-thumb { background: #c9a45c; border-radius: 10px; }
    .dheebTabRow { display: flex; gap: 8px; margin-bottom: 12px; }
    .dheebTab { flex: 1; padding: 10px; border-radius: 12px; border: 1.5px solid rgba(201,164,92,0.45); background: #fff; color: #4a1118; font-family: inherit; font-weight: 800; font-size: 13px; cursor: pointer; transition: 0.2s; }
    .dheebTab.active { background: #4a1118; color: #f5e2b8; border-color: #c9a45c; }
    #dheebMusicSearch { width: 100%; padding: 11px 14px; border: 1.5px solid rgba(201,164,92,0.5); border-radius: 12px; font-family: inherit; font-size: 13px; margin-bottom: 12px; background: #fff; color: #4a1118; box-sizing: border-box; }
    #dheebMusicSearch:focus { outline: none; border-color: #c9a45c; box-shadow: 0 0 0 3px rgba(201,164,92,0.2); }
    .dheebTrack { display: flex; align-items: center; gap: 10px; padding: 8px 10px; margin-bottom: 6px; background: #fff; border: 1px solid rgba(201,164,92,0.28); border-radius: 12px; cursor: pointer; transition: 0.2s; }
    .dheebTrack:hover, .dheebTrack.playing { background: #4a1118; color: #f5e2b8; border-color: #c9a45c; }
    .dheebTrack img { width: 46px; height: 46px; border-radius: 9px; flex-shrink: 0; object-fit: cover; }
    .dheebTrack .info { flex: 1; min-width: 0; }
    .dheebTrack .title { font-weight: 800; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dheebTrack .artist { font-size: 11px; opacity: 0.72; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dheebTrack .playIcon { width: 30px; height: 30px; border-radius: 50%; background: rgba(201,164,92,0.22); display: flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0; }
    .dheebRadioGrid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .dheebRadioBtn { background: #fff; border: 1.5px solid rgba(201,164,92,0.4); border-radius: 12px; padding: 11px; cursor: pointer; font-family: inherit; font-weight: 800; font-size: 12px; color: #4a1118; text-align: right; transition: 0.2s; }
    .dheebRadioBtn:hover, .dheebRadioBtn.active { background: #4a1118; color: #f5e2b8; border-color: #c9a45c; }
    @media (max-width: 520px) {
        #dheebFunFab .fab { width: 46px; height: 46px; }
        #dheebFunFab .fab svg { width: 21px; height: 21px; }
        .dheebRadioGrid { grid-template-columns: 1fr; }
        .dheebPanel { width: 95%; padding: 14px; }
    }`;
    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    const addEl = (tag, id, parent) => { const el = document.createElement(tag); if (id) el.id = id; (parent || document.body).appendChild(el); return el; };
    addEl('div', 'dheebWinterAura');
    addEl('div', 'dheebWinterTopLine');
    const winterCanvas = addEl('canvas', 'dheebWinterCanvas');

    const svgMusic = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
    const svgWinter = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="4.93" y1="6.93" x2="19.07" y2="17.07"/><line x1="19.07" y1="6.93" x2="4.93" y2="17.07"/><line x1="2" y1="12" x2="22" y2="12"/><polyline points="10 4 12 6 14 4"/><polyline points="10 20 12 18 14 20"/><polyline points="4 10 6 12 4 14"/><polyline points="20 10 18 12 20 14"/></svg>`;

    const fab = addEl('div', 'dheebFunFab');
    fab.innerHTML = `<button class="fab" id="dheebMusicBtn" title="الموسيقى والراديو" aria-label="الموسيقى">${svgMusic}</button><button class="fab active" id="dheebChristmasBtn" title="وضع الشتاء" aria-label="وضع الشتاء">${svgWinter}</button>`;

    const musicDock = addEl('div', 'dheebMusicDock');
    musicDock.innerHTML = `<div class="dock-row">
        <div class="dock-art" id="dheebDockArt"><div class="dock-eq"><span></span><span></span><span></span><span></span></div></div>
        <div class="dock-meta" id="dheebDockMeta"><div class="dock-title" id="dheebDockTitle">🎵 الموسيقى</div><div class="dock-sub" id="dheebDockSub">اضغط للاستماع</div></div>
        <div class="dock-controls">
            <button class="dock-btn" id="dheebDockMute" title="كتم الصوت">🔊</button>
            <button class="dock-btn play" id="dheebDockPlay" title="تشغيل / إيقاف">▶</button>
            <button class="dock-btn" id="dheebDockClose" title="إيقاف وإغلاق">✕</button>
        </div>
    </div><div class="dock-progress-wrap" id="dheebDockProgressWrap"><div class="dock-progress-track"><div class="dock-progress-fill" id="dheebDockProgress"></div></div></div>`;

    const musicPanel = addEl('div', 'dheebMusicPanel');
    musicPanel.className = 'dheebPanel';
    musicPanel.innerHTML = `<div class="dheebPanel-header"><div class="dheebPanel-title">🎵 الموسيقى والراديو</div><button class="dheebPanel-close" aria-label="إغلاق">×</button></div>
    <div class="dheebPanel-body">
        <div class="dheebTabRow"><button class="dheebTab active" data-tab="radio">📻 راديو مباشر</button><button class="dheebTab" data-tab="search">🔍 بحث الأغاني</button></div>
        <div id="dheebRadioPane"><div class="dheebRadioGrid" id="dheebRadioList"></div></div>
        <div id="dheebSearchPane" style="display:none;"><input type="text" id="dheebMusicSearch" placeholder="ابحث عن مغني أو أغنية..." autocomplete="off"><div id="dheebSearchResults"></div></div>
    </div>`;
    musicPanel.querySelector('.dheebPanel-close').onclick = () => musicPanel.classList.remove('show');
    musicPanel.addEventListener('click', e => { if (e.target === musicPanel) musicPanel.classList.remove('show'); });

    // ==================== ❄️ محرك الشتاء 3D ====================
    const ctx = winterCanvas.getContext('2d', { alpha: true });
    let canvasW = 0, canvasH = 0, dpr = 1, winterActive = false, winterRaf = null;
    let particles = [], surfaces = [], scrollX = 0, scrollY = 0, lastScan = 0, scanInterval = null, resizeTimer = null;

    function createSprite(size, drawFn) { const c = document.createElement('canvas'); c.width = size; c.height = size; drawFn(c.getContext('2d'), size); return c; }

    const SPRITES = {
        softSnow: createSprite(32, (g, s) => {
            const r = s / 2;
            const grad = g.createRadialGradient(r, r, 0, r, r, r);
            grad.addColorStop(0, 'rgba(255,252,245,1)');
            grad.addColorStop(0.45, 'rgba(255,245,225,0.65)');
            grad.addColorStop(1, 'rgba(255,240,210,0)');
            g.fillStyle = grad; g.beginPath(); g.arc(r, r, r, 0, Math.PI * 2); g.fill();
        }),
        crystal: createSprite(48, (g, s) => {
            const c = s / 2, arm = s * 0.36; g.translate(c, c);
            g.strokeStyle = 'rgba(255,252,245,0.96)'; g.lineWidth = 2.1; g.lineCap = 'round';
            g.shadowColor = 'rgba(255,230,175,0.85)'; g.shadowBlur = 6;
            for (let i = 0; i < 6; i++) {
                g.rotate(Math.PI / 3);
                g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -arm);
                g.moveTo(0, -arm * 0.55); g.lineTo(arm * 0.26, -arm * 0.78);
                g.moveTo(0, -arm * 0.55); g.lineTo(-arm * 0.26, -arm * 0.78);
                g.stroke();
            }
            g.beginPath(); g.arc(0, 0, 2.2, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
        }),
        goldBokeh: createSprite(64, (g, s) => {
            const r = s / 2;
            const grad = g.createRadialGradient(r, r, 0, r, r, r);
            grad.addColorStop(0, 'rgba(255,232,175,0.75)');
            grad.addColorStop(0.45, 'rgba(222,182,105,0.32)');
            grad.addColorStop(1, 'rgba(212,175,99,0)');
            g.fillStyle = grad; g.beginPath(); g.arc(r, r, r, 0, Math.PI * 2); g.fill();
        }),
        star: createSprite(32, (g, s) => {
            const c = s / 2; g.translate(c, c);
            g.fillStyle = 'rgba(255,244,205,0.95)'; g.shadowColor = 'rgba(255,215,130,0.9)'; g.shadowBlur = 8;
            g.beginPath();
            for (let i = 0; i < 8; i++) {
                const r = i % 2 === 0 ? 10 : 2.6, a = (i * Math.PI) / 4;
                const x = Math.cos(a) * r, y = Math.sin(a) * r;
                if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
            }
            g.closePath(); g.fill();
        })
    };

    function makeParticle(randomY) {
        const rnd = Math.random();
        let type, size, speed, swayAmp, opacity;
        if (rnd < 0.52) { type = 'soft'; size = 2 + Math.random() * 3; speed = 0.35 + Math.random() * 0.55; swayAmp = 8 + Math.random() * 10; opacity = 0.5 + Math.random() * 0.45; }
        else if (rnd < 0.86) { type = 'crystal'; size = 9 + Math.random() * 11; speed = 0.65 + Math.random() * 0.8; swayAmp = 10 + Math.random() * 15; opacity = 0.65 + Math.random() * 0.35; }
        else if (rnd < 0.96) { type = 'bokeh'; size = 20 + Math.random() * 26; speed = 0.25 + Math.random() * 0.4; swayAmp = 8 + Math.random() * 12; opacity = 0.18 + Math.random() * 0.22; }
        else { type = 'star'; size = 7 + Math.random() * 6; speed = 0.18 + Math.random() * 0.25; swayAmp = 4 + Math.random() * 6; opacity = 0.6 + Math.random() * 0.4; }
        return {
            type, size, speed, swayAmp,
            x: Math.random() * canvasW, y: randomY ? Math.random() * canvasH : -20,
            swayPhase: Math.random() * Math.PI * 2, swayFreq: 0.4 + Math.random() * 0.7,
            rot: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.015,
            opacity, twinklePhase: Math.random() * Math.PI * 2
        };
    }

    function initParticles() {
        const count = canvasW < 600 ? CFG.particleMobile : CFG.particleDesktop;
        particles = [];
        for (let i = 0; i < count; i++) particles.push(makeParticle(true));
    }

    const SURFACE_SPECS = [
        { sel: '.btn', type: 'line' },
        { sel: '.btn-admin', type: 'line' },
        { sel: '.pwa-install-btn', type: 'line' },
        { sel: '.offer-card', type: 'line' },
        { sel: '.tweet-card', type: 'line' },
        { sel: '.add-offer-btn', type: 'line' },
        { sel: '.btn-submit, .btn-cancel', type: 'line' },
        { sel: '.login-choice-btn, .login-choice-cancel', type: 'line' },
        { sel: '.verified-congrats-btn', type: 'line' },
        { sel: '.luxury-admin-card', type: 'line' },
        { sel: '.exchange-rate-btn', type: 'circle' },
        { sel: '.luxury-contact-btn', type: 'circle' },
        { sel: '.logo-container', type: 'circle' }
    ];
    const surfaceMap = new WeakMap();

    function collectSurfaces() {
        const next = [], sx = window.scrollX, sy = window.scrollY;
        for (const spec of SURFACE_SPECS) {
            let els;
            try { els = document.querySelectorAll(spec.sel); } catch (e) { continue; }
            els.forEach(el => {
                const r = el.getBoundingClientRect();
                if (r.width < 32 || r.height < 8) return;
                if (r.width > window.innerWidth * 1.5) return;
                let s = surfaceMap.get(el);
                if (!s) { s = { el, type: spec.type, docX: 0, docY: 0, w: 0, h: 0, cx: 0, cy: 0, r: 0, piles: null, maxPile: 6, slotW: 0 }; surfaceMap.set(el, s); }
                s.type = spec.type;
                s.docX = r.left + sx; s.docY = r.top + sy; s.w = r.width; s.h = r.height;
                if (spec.type === 'circle') {
                    s.cx = r.left + sx + r.width / 2; s.cy = r.top + sy + r.height / 2;
                    s.r = Math.min(r.width, r.height) / 2;
                    if (!s.piles || s.piles.length !== CFG.maxSlotsCircle) s.piles = new Float32Array(CFG.maxSlotsCircle);
                    s.maxPile = Math.min(6, s.r * 0.3);
                } else {
                    const desired = Math.min(CFG.maxSlotsLine, Math.max(6, Math.ceil(r.width / 6)));
                    if (!s.piles || s.piles.length !== desired) {
                        const oldP = s.piles, newP = new Float32Array(desired);
                        if (oldP) for (let i = 0; i < desired; i++) newP[i] = oldP[Math.floor((i / desired) * oldP.length)] * 0.4;
                        s.piles = newP;
                    }
                    s.slotW = r.width / s.piles.length;
                    s.maxPile = Math.min(7, Math.max(3, r.height * 0.22));
                }
                next.push(s);
            });
        }
        surfaces = next;
    }

    function deposit(s, slot, amount) {
        let v = s.piles[slot] + amount;
        if (v > s.maxPile) {
            const ex = v - s.maxPile; v = s.maxPile;
            const spill = ex * 0.4;
            if (slot > 0) s.piles[slot - 1] = Math.min(s.maxPile + 2, s.piles[slot - 1] + spill);
            if (slot < s.piles.length - 1) s.piles[slot + 1] = Math.min(s.maxPile + 2, s.piles[slot + 1] + spill);
        }
        s.piles[slot] = v;
    }

    const HALF_ARC = 65 * Math.PI / 180;

    function drawLinePile(c, s) {
        const left = s.docX - scrollX, top = s.docY - scrollY, w = s.w, bottom = top + s.h;
        if (bottom < -30 || top > canvasH + 30) return;
        if (left + w < -30 || left > canvasW + 30) return;
        const n = s.piles.length;
        let maxH = 0;
        for (let i = 0; i < n; i++) if (s.piles[i] > maxH) maxH = s.piles[i];
        if (maxH < 0.35) return;
        const slotW = s.slotW, alpha = Math.min(1, maxH / 0.7);

        // ظل
        c.save(); c.globalAlpha = 0.32 * alpha; c.fillStyle = 'rgb(20,12,22)';
        c.beginPath(); c.moveTo(left, top + 6);
        for (let i = 0; i < n; i++) {
            const cx = left + i * slotW + slotW / 2, cy = top - s.piles[i] + 3;
            if (i === 0) c.lineTo(cx, cy);
            else { const px = left + (i - 1) * slotW + slotW / 2, py = top - s.piles[i - 1] + 3; c.quadraticCurveTo(px, py, (px + cx) / 2, (py + cy) / 2); }
        }
        c.lineTo(left + w, top + 6); c.closePath(); c.fill(); c.restore();

        // جسم
        c.save(); c.globalAlpha = alpha;
        const grad = c.createLinearGradient(0, top - maxH - 1, 0, top + 3);
        grad.addColorStop(0, 'rgba(255,255,255,0.99)');
        grad.addColorStop(0.4, 'rgba(250,253,255,0.97)');
        grad.addColorStop(0.75, 'rgba(232,240,252,0.94)');
        grad.addColorStop(1, 'rgba(200,216,240,0.9)');
        c.fillStyle = grad;
        c.beginPath(); c.moveTo(left, top + 3);
        for (let i = 0; i < n; i++) {
            const cx = left + i * slotW + slotW / 2, cy = top - s.piles[i];
            if (i === 0) c.lineTo(cx, cy);
            else { const px = left + (i - 1) * slotW + slotW / 2, py = top - s.piles[i - 1]; c.quadraticCurveTo(px, py, (px + cx) / 2, (py + cy) / 2); }
        }
        c.lineTo(left + w, top + 3); c.closePath(); c.fill(); c.restore();

        // لمعة
        c.save(); c.globalAlpha = 0.92 * alpha; c.strokeStyle = 'rgba(255,255,255,0.98)'; c.lineWidth = 1.1; c.lineCap = 'round';
        c.beginPath();
        for (let i = 0; i < n; i++) {
            const cx = left + i * slotW + slotW / 2, cy = top - s.piles[i] + 0.5;
            if (i === 0) c.moveTo(cx, cy);
            else { const px = left + (i - 1) * slotW + slotW / 2, py = top - s.piles[i - 1] + 0.5; c.quadraticCurveTo(px, py, (px + cx) / 2, (py + cy) / 2); }
        }
        c.stroke(); c.restore();
    }

    function drawCirclePile(c, s) {
        const cx = s.cx - scrollX, cy = s.cy - scrollY, r = s.r;
        if (cy + r + 30 < -30 || cy - r - 30 > canvasH + 30) return;
        if (cx + r + 30 < -30 || cx - r - 30 > canvasW + 30) return;
        const n = s.piles.length;
        let maxH = 0;
        for (let i = 0; i < n; i++) if (s.piles[i] > maxH) maxH = s.piles[i];
        if (maxH < 0.35) return;
        const alpha = Math.min(1, maxH / 0.7);
        const step = (2 * HALF_ARC) / (n - 1);
        const inner = new Array(n), outer = new Array(n);
        for (let i = 0; i < n; i++) {
            const θ = -HALF_ARC + i * step, sinT = Math.sin(θ), cosT = Math.cos(θ);
            inner[i] = { x: cx + r * sinT, y: cy - r * cosT };
            const h = s.piles[i];
            outer[i] = { x: cx + (r + h) * sinT, y: cy - (r + h) * cosT };
        }
        // ظل
        c.save(); c.globalAlpha = 0.32 * alpha; c.fillStyle = 'rgb(20,12,22)';
        c.beginPath(); c.moveTo(inner[0].x, inner[0].y + 4);
        for (let i = 1; i < n; i++) { const p0 = inner[i - 1], p1 = inner[i]; c.quadraticCurveTo(p0.x, p0.y + 4, (p0.x + p1.x) / 2, (p0.y + p1.y + 4) / 2); }
        c.lineTo(inner[n - 1].x, inner[n - 1].y + 4);
        for (let i = n - 1; i >= 0; i--) c.lineTo(outer[i].x, outer[i].y + 4);
        c.closePath(); c.fill(); c.restore();
        // جسم
        c.save(); c.globalAlpha = alpha;
        const grad = c.createRadialGradient(cx, cy, r * 0.85, cx, cy, r + maxH + 8);
        grad.addColorStop(0, 'rgba(255,255,255,0.98)');
        grad.addColorStop(0.55, 'rgba(250,253,255,0.96)');
        grad.addColorStop(1, 'rgba(210,225,245,0.88)');
        c.fillStyle = grad;
        c.beginPath(); c.moveTo(outer[0].x, outer[0].y);
        for (let i = 1; i < n; i++) { const p0 = outer[i - 1], p1 = outer[i]; c.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2); }
        c.lineTo(outer[n - 1].x, outer[n - 1].y);
        for (let i = n - 1; i >= 0; i--) c.lineTo(inner[i].x, inner[i].y);
        c.closePath(); c.fill(); c.restore();
        // لمعة
        c.save(); c.globalAlpha = 0.92 * alpha; c.strokeStyle = 'rgba(255,255,255,0.98)'; c.lineWidth = 1.1; c.lineCap = 'round';
        c.beginPath(); c.moveTo(outer[0].x, outer[0].y);
        for (let i = 1; i < n; i++) { const p0 = outer[i - 1], p1 = outer[i]; c.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2); }
        c.stroke(); c.restore();
    }

    function renderWinter(now) {
        if (!winterActive) return;
        const t = now * 0.001;
        scrollX = window.scrollX || window.pageXOffset || 0;
        scrollY = window.scrollY || window.pageYOffset || 0;
        ctx.clearRect(0, 0, canvasW, canvasH);

        // الأسطح المرئية
        const viewTop = scrollY - 40, viewBottom = scrollY + canvasH + 40;
        const visible = [];
        for (let i = 0; i < surfaces.length; i++) {
            const s = surfaces[i];
            if (s.docY + 50 < viewTop || s.docY - 20 > viewBottom) continue;
            if (s.docX + s.w + 40 < scrollX - 20 || s.docX - 40 > scrollX + canvasW + 20) continue;
            visible.push(s);
        }

        // الجزيئات
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.y += p.speed;
            p.x += Math.sin(t * p.swayFreq + p.swayPhase) * 0.35;
            p.rot += p.rotSpeed;

            // تصادم
            const pdx = p.x + scrollX, pdy = p.y + scrollY;
            let hit = false;
            for (let j = 0; j < visible.length && !hit; j++) {
                const s = visible[j];
                if (s.type === 'circle') {
                    const ddx = pdx - s.cx, ddy = pdy - s.cy, dist = Math.sqrt(ddx * ddx + ddy * ddy);
                    if (dist > s.r - 4 && dist < s.r + 10 && ddy < 0) {
                        const θ = Math.atan2(ddx, -ddy);
                        if (Math.abs(θ) < HALF_ARC) {
                            const slotF = (θ + HALF_ARC) / (2 * HALF_ARC);
                            const slot = Math.min(s.piles.length - 1, Math.max(0, Math.floor(slotF * s.piles.length)));
                            deposit(s, slot, 0.55 + Math.random() * 0.35);
                            hit = true;
                        }
                    }
                } else {
                    if (pdx >= s.docX && pdx <= s.docX + s.w) {
                        const localY = pdy - s.docY;
                        if (localY > -3 && localY < 6) {
                            const slot = Math.min(s.piles.length - 1, Math.max(0, Math.floor(((pdx - s.docX) / s.w) * s.piles.length)));
                            deposit(s, slot, 0.55 + Math.random() * 0.35);
                            hit = true;
                        }
                    }
                }
            }

            if (hit) {
                const np = makeParticle(false);
                np.x = Math.random() * canvasW;
                particles[i] = np;
                continue;
            }

            if (p.y > canvasH + 30) {
                const np = makeParticle(false);
                np.x = Math.random() * canvasW;
                particles[i] = np;
                continue;
            }
            if (p.x < -30) p.x = canvasW + 30;
            else if (p.x > canvasW + 30) p.x = -30;

            const twinkle = (p.type === 'star' || p.type === 'bokeh') ? 0.65 + 0.35 * Math.sin(t * 2 + p.twinklePhase) : 1;
            ctx.save(); ctx.globalAlpha = p.opacity * twinkle; ctx.translate(p.x, p.y);
            if (p.type === 'crystal' || p.type === 'star') ctx.rotate(p.rot);
            const spr = p.type === 'soft' ? SPRITES.softSnow : p.type === 'crystal' ? SPRITES.crystal : p.type === 'bokeh' ? SPRITES.goldBokeh : SPRITES.star;
            ctx.drawImage(spr, -p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
        }

        // الكومات
        for (let i = 0; i < visible.length; i++) {
            const s = visible[i];
            if (s.type === 'circle') drawCirclePile(ctx, s); else drawLinePile(ctx, s);
            // ذوبان بطيء
            for (let k = 0; k < s.piles.length; k++) if (s.piles[k] > 0) { s.piles[k] -= 0.004; if (s.piles[k] < 0) s.piles[k] = 0; }
        }

        winterRaf = requestAnimationFrame(renderWinter);
    }

    function startWinter() {
        if (winterActive) return;
        winterActive = true;
        canvasW = window.innerWidth; canvasH = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        winterCanvas.width = Math.floor(canvasW * dpr);
        winterCanvas.height = Math.floor(canvasH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        initParticles();
        collectSurfaces();
        lastScan = performance.now();
        scanInterval = setInterval(() => { collectSurfaces(); lastScan = performance.now(); }, 5000);
        winterRaf = requestAnimationFrame(renderWinter);
    }

    function stopWinter() {
        winterActive = false;
        if (winterRaf) cancelAnimationFrame(winterRaf);
        if (scanInterval) clearInterval(scanInterval);
        winterRaf = null; scanInterval = null;
        ctx.clearRect(0, 0, canvasW, canvasH);
        particles = []; surfaces = [];
    }

    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (!winterActive) return;
            canvasW = window.innerWidth; canvasH = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            winterCanvas.width = Math.floor(canvasW * dpr);
            winterCanvas.height = Math.floor(canvasH * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            initParticles(); collectSurfaces();
        }, 200);
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (winterRaf) cancelAnimationFrame(winterRaf);
            winterRaf = null;
        } else if (winterActive && !winterRaf) {
            winterRaf = requestAnimationFrame(renderWinter);
        }
    });

    // ==================== 🎵 الموسيقى ====================
    const audio = new Audio();
    audio.preload = 'none';
    audio.volume = state.volume;
    audio.muted = state.muted;
    let musicMode = 'none';

    const RADIO_STATIONS = [
        { name: '🎷 Groove Salad', url: 'https://ice1.somafm.com/groovesalad-128-mp3', genre: 'Chill' },
        { name: '🎸 Indie Pop', url: 'https://ice1.somafm.com/indiepop-128-mp3', genre: 'Indie' },
        { name: '🌙 Lush', url: 'https://ice1.somafm.com/lush-128-mp3', genre: 'Mellow' },
        { name: '🚀 Drone Zone', url: 'https://ice1.somafm.com/dronezone-128-mp3', genre: 'Ambient' },
        { name: '🤖 DEF CON', url: 'https://ice1.somafm.com/defcon-128-mp3', genre: 'Electronic' },
        { name: '🎹 Deep Space One', url: 'https://ice1.somafm.com/deepspaceone-128-mp3', genre: 'Space' },
        { name: '🎺 Secret Agent', url: 'https://ice1.somafm.com/secretagent-128-mp3', genre: 'Spy Jazz' },
        { name: '🌊 Fluid', url: 'https://ice1.somafm.com/fluid-128-mp3', genre: 'Hip-Hop' }
    ];

    const dockTitle = document.getElementById('dheebDockTitle');
    const dockSub = document.getElementById('dheebDockSub');
    const dockArt = document.getElementById('dheebDockArt');
    const dockPlay = document.getElementById('dheebDockPlay');
    const dockProgress = document.getElementById('dheebDockProgress');
    const dockProgressWrap = document.getElementById('dheebDockProgressWrap');
    const dockMute = document.getElementById('dheebDockMute');

    function updateDockUI() {
        const active = musicMode !== 'none';
        musicDock.classList.toggle('show', active);
        document.body.classList.toggle('dheeb-has-dock', active);
        document.getElementById('dheebMusicBtn').classList.toggle('active', active && !audio.paused);
        if (!active) return;

        const paused = audio.paused;
        musicDock.classList.toggle('paused', paused);
        musicDock.classList.toggle('radio-mode', musicMode === 'radio');
        dockPlay.textContent = paused ? '▶' : '⏸';
        dockMute.textContent = audio.muted ? '🔇' : '🔊';

        if (musicMode === 'preview' && state.lastTrack) {
            dockTitle.textContent = state.lastTrack.trackName || 'أغنية';
            dockSub.textContent = state.lastTrack.artistName || '';
            if (state.lastTrack.artworkUrl100) dockArt.innerHTML = `<img src="${state.lastTrack.artworkUrl100}" alt="">`;
        } else if (musicMode === 'radio' && state.lastRadio) {
            dockTitle.textContent = state.lastRadio.name;
            dockSub.textContent = `🔴 بث مباشر · ${state.lastRadio.genre || 'راديو'}`;
            dockArt.innerHTML = `<div class="dock-eq"><span></span><span></span><span></span><span></span></div>`;
        }
        document.querySelectorAll('.dheebTrack').forEach(el => {
            el.classList.toggle('playing', musicMode === 'preview' && state.lastTrack && el.dataset.id === state.lastTrack.trackId);
        });
    }

    function updateProgress() {
        if (musicMode !== 'preview') { dockProgress.style.width = '0%'; return; }
        if (audio.duration && !isNaN(audio.duration)) {
            const pct = (audio.currentTime / audio.duration) * 100;
            dockProgress.style.width = Math.min(100, Math.max(0, pct)) + '%';
        }
    }

    function saveMusicSession() {
        try {
            if (musicMode === 'none') { sessionStorage.removeItem(CFG.sessionKey); return; }
            sessionStorage.setItem(CFG.sessionKey, JSON.stringify({
                mode: musicMode, paused: audio.paused,
                currentTime: musicMode === 'preview' ? audio.currentTime : 0,
                radio: musicMode === 'radio' ? state.lastRadio : null,
                track: musicMode === 'preview' ? state.lastTrack : null,
                timestamp: Date.now(), muted: audio.muted, volume: audio.volume
            }));
        } catch (e) {}
    }
    setInterval(saveMusicSession, 1500);
    window.addEventListener('pagehide', saveMusicSession);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveMusicSession(); });

    function loadMusicSession() {
        try {
            const raw = sessionStorage.getItem(CFG.sessionKey);
            if (!raw) return null;
            const data = JSON.parse(raw);
            if (Date.now() - data.timestamp > CFG.sessionMaxAge) { sessionStorage.removeItem(CFG.sessionKey); return null; }
            return data;
        } catch (e) { return null; }
    }

    function waitForFirstInteraction(data) {
        const handler = () => {
            document.removeEventListener('click', handler, true);
            document.removeEventListener('touchstart', handler, true);
            document.removeEventListener('keydown', handler, true);
            if (data.mode === 'radio' && data.radio) { audio.src = data.radio.url; audio.load(); audio.play().catch(() => {}); }
            else if (data.mode === 'preview' && data.track) {
                audio.src = data.track.previewUrl; audio.load();
                audio.addEventListener('loadedmetadata', () => { try { if (data.currentTime > 0) audio.currentTime = data.currentTime; } catch (e) {} audio.play().catch(() => {}); }, { once: true });
            }
            updateDockUI();
        };
        document.addEventListener('click', handler, true);
        document.addEventListener('touchstart', handler, true);
        document.addEventListener('keydown', handler, true);
    }

    function restoreMusicSession() {
        const data = loadMusicSession();
        if (!data || data.mode === 'none') return;
        if (data.mode === 'radio' && data.radio) { musicMode = 'radio'; state.lastRadio = data.radio; }
        else if (data.mode === 'preview' && data.track) { musicMode = 'preview'; state.lastTrack = data.track; }
        audio.volume = data.volume ?? state.volume ?? 1;
        audio.muted = data.muted ?? state.muted ?? false;
        updateDockUI();
        if (data.paused) { audio.src = musicMode === 'radio' ? state.lastRadio.url : state.lastTrack.previewUrl; audio.load(); return; }
        setTimeout(() => {
            if (musicMode === 'radio') {
                audio.src = state.lastRadio.url; audio.load();
                audio.play().then(() => { state.musicOn = true; updateDockUI(); }).catch(() => waitForFirstInteraction(data));
            } else {
                audio.src = state.lastTrack.previewUrl; audio.load();
                audio.addEventListener('loadedmetadata', () => {
                    try { if (data.currentTime > 0 && data.currentTime < audio.duration - 1) audio.currentTime = data.currentTime; } catch (e) {}
                    audio.play().then(() => { state.musicOn = true; updateDockUI(); }).catch(() => waitForFirstInteraction(data));
                }, { once: true });
            }
        }, 100);
    }

    function updateMediaSession() {
        if (!('mediaSession' in navigator)) return;
        if (musicMode === 'preview' && state.lastTrack) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: state.lastTrack.trackName || '', artist: state.lastTrack.artistName || '',
                album: 'Dheeb Music',
                artwork: state.lastTrack.artworkUrl100 ? [{ src: state.lastTrack.artworkUrl100, sizes: '100x100', type: 'image/jpeg' }] : []
            });
        } else if (musicMode === 'radio' && state.lastRadio) {
            navigator.mediaSession.metadata = new MediaMetadata({ title: state.lastRadio.name, artist: 'بث راديو مباشر', album: state.lastRadio.genre || '' });
        }
        try { navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing'; } catch (e) {}
    }
    if ('mediaSession' in navigator) {
        try {
            navigator.mediaSession.setActionHandler('play', () => { audio.play().catch(() => {}); updateDockUI(); });
            navigator.mediaSession.setActionHandler('pause', () => { audio.pause(); updateDockUI(); });
            navigator.mediaSession.setActionHandler('stop', stopMusic);
        } catch (e) {}
    }

    function playRadio(station) {
        musicMode = 'radio'; state.lastRadio = station; state.musicOn = true;
        audio.src = station.url; audio.load();
        audio.play().then(() => { saveState(); updateDockUI(); saveMusicSession(); }).catch(() => {});
    }
    function playPreview(track) {
        musicMode = 'preview';
        state.lastTrack = { trackId: track.trackId, trackName: track.trackName, artistName: track.artistName, previewUrl: track.previewUrl, artworkUrl100: track.artworkUrl100 };
        state.musicOn = true; audio.src = track.previewUrl; audio.load();
        audio.play().then(() => { saveState(); updateDockUI(); saveMusicSession(); }).catch(() => {});
    }
    function stopMusic() {
        audio.pause(); audio.removeAttribute('src'); audio.load();
        musicMode = 'none'; state.musicOn = false; state.lastRadio = null; state.lastTrack = null;
        saveState(); sessionStorage.removeItem(CFG.sessionKey); updateDockUI();
    }
    function togglePause() {
        if (musicMode === 'none') return;
        if (audio.paused) audio.play().catch(() => {}); else audio.pause();
        updateDockUI(); saveMusicSession();
    }
    audio.addEventListener('playing', () => { updateDockUI(); updateMediaSession(); });
    audio.addEventListener('pause', () => { updateDockUI(); updateMediaSession(); });
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', () => { if (musicMode === 'preview') { audio.currentTime = 0; audio.play().catch(() => {}); } });
    audio.addEventListener('error', () => { if (musicMode === 'radio') setTimeout(() => { if (musicMode === 'radio' && audio.src) audio.play().catch(() => {}); }, 3000); });

    document.getElementById('dheebDockPlay').onclick = togglePause;
    document.getElementById('dheebDockClose').onclick = stopMusic;
    document.getElementById('dheebDockMute').onclick = () => { audio.muted = !audio.muted; state.muted = audio.muted; saveState(); updateDockUI(); };
    document.getElementById('dheebDockMeta').onclick = () => musicPanel.classList.add('show');
    document.getElementById('dheebDockArt').onclick = () => musicPanel.classList.add('show');

    let seeking = false;
    function seekFromEvent(e) {
        if (musicMode !== 'preview' || !audio.duration || isNaN(audio.duration)) return;
        const rect = dockProgressWrap.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const ratio = 1 - (clientX - rect.left) / rect.width;
        const clamped = Math.min(1, Math.max(0, ratio));
        audio.currentTime = clamped * audio.duration;
        dockProgress.style.width = (clamped * 100) + '%';
    }
    dockProgressWrap.addEventListener('pointerdown', e => { seeking = true; dockProgressWrap.setPointerCapture?.(e.pointerId); seekFromEvent(e); });
    dockProgressWrap.addEventListener('pointermove', e => { if (seeking) seekFromEvent(e); });
    dockProgressWrap.addEventListener('pointerup', () => { seeking = false; });
    dockProgressWrap.addEventListener('pointercancel', () => { seeking = false; });

    // ==================== 📻 راديو + 🔍 بحث ====================
    const radioListEl = document.getElementById('dheebRadioList');
    RADIO_STATIONS.forEach(st => {
        const b = document.createElement('button');
        b.className = 'dheebRadioBtn';
        b.innerHTML = `<div>${st.name}</div><div style="font-size:10px;opacity:0.7;margin-top:2px;">${st.genre}</div>`;
        b.onclick = () => { document.querySelectorAll('.dheebRadioBtn').forEach(x => x.classList.remove('active')); b.classList.add('active'); playRadio(st); };
        radioListEl.appendChild(b);
    });
    document.querySelectorAll('.dheebTab').forEach(tab => {
        tab.onclick = () => {
            document.querySelectorAll('.dheebTab').forEach(x => x.classList.remove('active'));
            tab.classList.add('active');
            const which = tab.dataset.tab;
            document.getElementById('dheebRadioPane').style.display = which === 'radio' ? '' : 'none';
            document.getElementById('dheebSearchPane').style.display = which === 'search' ? '' : 'none';
        };
    });

    function escapeHtml(str) { const d = document.createElement('div'); d.textContent = str || ''; return d.innerHTML; }

    let searchTimeout = null; const searchCache = {};
    async function searchMusic(query) {
        const box = document.getElementById('dheebSearchResults');
        const q = query.trim();
        if (!q) { box.innerHTML = ''; return; }
        if (searchCache[q]) { renderSearchResults(searchCache[q]); return; }
        box.innerHTML = `<div style="text-align:center;padding:20px;color:#c9a45c;font-weight:800;">⏳ جاري البحث...</div>`;
        try {
            const r = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&limit=25&entity=song`);
            const data = await r.json();
            const results = data.results || [];
            searchCache[q] = results;
            renderSearchResults(results);
        } catch (e) { box.innerHTML = `<div style="text-align:center;padding:20px;color:#b52b27;font-weight:700;">❌ فشل البحث</div>`; }
    }
    function renderSearchResults(results) {
        const box = document.getElementById('dheebSearchResults');
        const playable = results.filter(t => t.previewUrl);
        if (!playable.length) { box.innerHTML = `<div style="text-align:center;padding:20px;color:#888;">لا توجد نتائج</div>`; return; }
        box.innerHTML = '';
        playable.forEach(track => {
            const div = document.createElement('div');
            div.className = 'dheebTrack'; div.dataset.id = track.trackId;
            div.innerHTML = `<img src="${track.artworkUrl100}" alt="" loading="lazy"><div class="info"><div class="title">${escapeHtml(track.trackName)}</div><div class="artist">${escapeHtml(track.artistName)}</div></div><div class="playIcon">▶</div>`;
            div.onclick = () => { playPreview(track); musicPanel.classList.remove('show'); };
            box.appendChild(div);
        });
    }
    document.getElementById('dheebMusicSearch').addEventListener('input', e => {
        clearTimeout(searchTimeout);
        const val = e.target.value;
        searchTimeout = setTimeout(() => searchMusic(val), 450);
    });

    // ==================== تطبيق وضع الشتاء ====================
    function applyChristmas() {
        const btn = document.getElementById('dheebChristmasBtn');
        const aura = document.getElementById('dheebWinterAura');
        const line = document.getElementById('dheebWinterTopLine');
        if (state.christmas) {
            aura.style.display = ''; line.style.display = ''; winterCanvas.style.display = '';
            btn.classList.add('active'); startWinter();
        } else {
            aura.style.display = 'none'; line.style.display = 'none'; winterCanvas.style.display = 'none';
            btn.classList.remove('active'); stopWinter();
        }
    }

    document.getElementById('dheebMusicBtn').onclick = () => musicPanel.classList.toggle('show');
    document.getElementById('dheebChristmasBtn').onclick = () => { state.christmas = !state.christmas; saveState(); applyChristmas(); };
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && musicPanel.classList.contains('show')) musicPanel.classList.remove('show'); });

    // إقلاع
    applyChristmas();
    updateDockUI();
    restoreMusicSession();

    console.log('🎄 Dheeb Entertainment v7 — Luxury Winter 3D + Persistent Music loaded');
})();