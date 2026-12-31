// ============================================================
// 🎄 entertainment.js v6 — Luxury Winter + Global Music Dock
// أضف قبل </body>: <script src="entertainment.js"></script>
// ============================================================
(function () {
    'use strict';
    if (window.__DHEEB_FUN_LOADED__) return;
    window.__DHEEB_FUN_LOADED__ = true;

    // ==================== الإعدادات ====================
    const CFG = {
        storageKey: 'dheeb_fun_v6',
        sessionKey: 'dheeb_music_session_v6',
        sessionMaxAge: 24 * 60 * 60 * 1000
    };

    const state = {
        christmas: true,
        musicOn: false,
        lastRadio: null,
        lastTrack: null,
        volume: 1,
        muted: false
    };

    try { Object.assign(state, JSON.parse(localStorage.getItem(CFG.storageKey) || '{}')); } catch (e) {}
    const saveState = () => {
        try { localStorage.setItem(CFG.storageKey, JSON.stringify(state)); } catch (e) {}
    };

    // ==================== 🎨 CSS ====================
    const css = `
    :root {
        --dheeb-burgundy: #4a1118;
        --dheeb-burgundy-dark: #26070c;
        --dheeb-gold: #d4af63;
        --dheeb-gold-bright: #f5e2b8;
        --dheeb-gold-soft: rgba(212, 175, 99, 0.35);
    }

    /* توهج شتوي فاخر علوي وسفلي */
    #dheebWinterAura {
        position: fixed; inset: 0; pointer-events: none; z-index: 9981;
        background:
            radial-gradient(ellipse 85% 28% at 50% 0%, rgba(255, 224, 150, 0.14) 0%, rgba(212, 175, 99, 0.05) 45%, transparent 75%),
            radial-gradient(ellipse 70% 22% at 50% 100%, rgba(255, 224, 150, 0.08) 0%, transparent 70%);
        transition: opacity 0.6s ease;
    }

    /* خط ذهبي علوي ناعم */
    #dheebWinterTopLine {
        position: fixed; top: 0; left: 0; right: 0; height: 2px;
        background: linear-gradient(90deg, transparent 0%, rgba(212,175,99,0.45) 25%, rgba(255,235,185,0.95) 50%, rgba(212,175,99,0.45) 75%, transparent 100%);
        box-shadow: 0 0 14px rgba(255, 224, 150, 0.55);
        z-index: 9982; pointer-events: none;
        animation: dheebGoldBreath 4.5s ease-in-out infinite;
    }
    @keyframes dheebGoldBreath {
        0%, 100% { opacity: 0.65; }
        50% { opacity: 1; }
    }

    /* كانفس الثلج والبوكيه */
    #dheebWinterCanvas {
        position: fixed; inset: 0; width: 100%; height: 100%;
        pointer-events: none; z-index: 9985;
    }

    /* أزرار FAB أنيقة */
    #dheebFunFab {
        position: fixed; bottom: calc(18px + env(safe-area-inset-bottom, 0px)); right: 16px;
        z-index: 9992; display: flex; flex-direction: column; gap: 12px;
        font-family: 'Cairo', system-ui, -apple-system, sans-serif;
        transition: bottom 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    body.dheeb-has-dock #dheebFunFab {
        bottom: calc(96px + env(safe-area-inset-bottom, 0px));
    }
    #dheebFunFab .fab {
        position: relative; width: 50px; height: 50px; border-radius: 50%;
        border: 1.5px solid rgba(212, 175, 99, 0.55);
        background: linear-gradient(155deg, rgba(58, 13, 21, 0.94), rgba(30, 6, 11, 0.96));
        color: var(--dheeb-gold-bright); cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.55), inset 0 1px 1px rgba(255, 255, 255, 0.18), 0 0 18px rgba(212, 175, 99, 0.14);
        transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s, background 0.3s;
        padding: 0; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
    }
    #dheebFunFab .fab:hover {
        transform: translateY(-3px) scale(1.06);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65), 0 0 22px rgba(212, 175, 99, 0.4);
    }
    #dheebFunFab .fab.active {
        background: linear-gradient(155deg, #e2be73, #b5893d);
        color: #320910; border-color: #fff3cf;
        box-shadow: 0 6px 22px rgba(0, 0, 0, 0.5), 0 0 24px rgba(245, 226, 184, 0.55);
    }
    #dheebFunFab .fab svg {
        width: 23px; height: 23px; pointer-events: none; display: block;
    }

    /* 🌍 مشغل الموسيقى العائم الدائم */
    #dheebMusicDock {
        position: fixed;
        left: 12px; right: 12px;
        bottom: calc(12px + env(safe-area-inset-bottom, 0px));
        margin: 0 auto;
        max-width: 520px;
        z-index: 9996;
        background: linear-gradient(145deg, rgba(42, 10, 16, 0.94), rgba(24, 5, 9, 0.97));
        border: 1.5px solid rgba(212, 175, 99, 0.55);
        border-radius: 16px;
        padding: 10px 12px 12px;
        color: var(--dheeb-gold-bright);
        font-family: 'Cairo', system-ui, -apple-system, sans-serif;
        box-shadow: 0 12px 38px rgba(0, 0, 0, 0.72), 0 0 24px rgba(212, 175, 99, 0.22);
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        display: none; flex-direction: column; gap: 8px;
        transform: translateY(120%); opacity: 0;
        transition: transform 0.38s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.28s ease;
        direction: rtl;
        overflow: hidden;
    }
    #dheebMusicDock.show {
        display: flex;
        transform: translateY(0);
        opacity: 1;
    }
    #dheebMusicDock .dock-row {
        display: flex; align-items: center; gap: 10px; min-width: 0;
    }
    #dheebMusicDock .dock-art {
        width: 44px; height: 44px; border-radius: 10px; flex-shrink: 0;
        background: linear-gradient(135deg, #5a1620, #2c070d);
        border: 1px solid rgba(212, 175, 99, 0.45);
        overflow: hidden; display: flex; align-items: center; justify-content: center;
        cursor: pointer; position: relative;
    }
    #dheebMusicDock .dock-art img {
        width: 100%; height: 100%; object-fit: cover; display: block;
    }
    #dheebMusicDock .dock-eq {
        display: flex; align-items: flex-end; gap: 2.5px; height: 18px;
    }
    #dheebMusicDock .dock-eq span {
        width: 3px; border-radius: 2px;
        background: linear-gradient(180deg, #ffe7ad, #c9a45c);
        animation: dheebDockEq 0.85s ease-in-out infinite;
    }
    #dheebMusicDock .dock-eq span:nth-child(1) { height: 45%; animation-delay: 0s; }
    #dheebMusicDock .dock-eq span:nth-child(2) { height: 85%; animation-delay: 0.15s; }
    #dheebMusicDock .dock-eq span:nth-child(3) { height: 60%; animation-delay: 0.3s; }
    #dheebMusicDock .dock-eq span:nth-child(4) { height: 95%; animation-delay: 0.45s; }
    @keyframes dheebDockEq {
        0%, 100% { transform: scaleY(0.35); }
        50% { transform: scaleY(1); }
    }
    #dheebMusicDock.paused .dock-eq span {
        animation-play-state: paused; opacity: 0.35;
    }
    #dheebMusicDock .dock-meta {
        flex: 1; min-width: 0; cursor: pointer;
    }
    #dheebMusicDock .dock-title {
        font-size: 13px; font-weight: 800; color: #fff6dd;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        line-height: 1.3;
    }
    #dheebMusicDock .dock-sub {
        font-size: 11px; color: rgba(235, 215, 170, 0.78);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        line-height: 1.3;
    }
    #dheebMusicDock .dock-controls {
        display: flex; align-items: center; gap: 6px; flex-shrink: 0;
    }
    #dheebMusicDock .dock-btn {
        width: 36px; height: 36px; border-radius: 50%;
        border: 1px solid rgba(212, 175, 99, 0.4);
        background: rgba(212, 175, 99, 0.12);
        color: #fff3cf; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        transition: 0.2s; padding: 0;
    }
    #dheebMusicDock .dock-btn:hover {
        background: rgba(212, 175, 99, 0.28);
        transform: scale(1.06);
    }
    #dheebMusicDock .dock-btn.play {
        width: 40px; height: 40px;
        background: linear-gradient(145deg, #e3bf74, #b88c3e);
        color: #320910; border-color: #fff3cf;
        font-weight: 900;
    }
    #dheebMusicDock .dock-btn svg {
        width: 17px; height: 17px; display: block;
    }
    #dheebMusicDock .dock-progress-wrap {
        width: 100%; height: 14px; display: flex; align-items: center;
        cursor: pointer; touch-action: none;
    }
    #dheebMusicDock .dock-progress-track {
        width: 100%; height: 4px; border-radius: 99px;
        background: rgba(255, 255, 255, 0.12); overflow: hidden; position: relative;
    }
    #dheebMusicDock .dock-progress-fill {
        height: 100%; width: 0%; border-radius: 99px;
        background: linear-gradient(90deg, #c9a45c, #ffe9b0);
        box-shadow: 0 0 10px rgba(255, 225, 150, 0.6);
        transition: width 0.15s linear;
    }
    #dheebMusicDock.radio-mode .dock-progress-wrap {
        display: none;
    }

    /* 🪟 نافذة الموسيقى */
    .dheebPanel {
        position: fixed; top: 50%; left: 50%;
        transform: translate(-50%, -50%) scale(0.95);
        width: 92%; max-width: 520px; max-height: 84vh;
        background: linear-gradient(160deg, #fdfaf2 0%, #f4ecd8 100%);
        border: 2px solid #c9a45c; border-radius: 20px; padding: 16px;
        z-index: 10002; font-family: 'Cairo', system-ui, -apple-system, sans-serif;
        box-shadow: 0 25px 70px rgba(0, 0, 0, 0.78), 0 0 42px rgba(201, 164, 92, 0.32);
        display: none; flex-direction: column; opacity: 0;
        transition: opacity 0.22s ease, transform 0.22s ease;
        direction: rtl;
    }
    .dheebPanel.show {
        display: flex; opacity: 1; transform: translate(-50%, -50%) scale(1);
    }
    .dheebPanel-header {
        display: flex; justify-content: space-between; align-items: center;
        margin-bottom: 12px; padding-bottom: 10px;
        border-bottom: 1.5px solid rgba(201, 164, 92, 0.38);
    }
    .dheebPanel-title {
        font-size: 18px; font-weight: 900; color: #4a1118;
    }
    .dheebPanel-close {
        width: 34px; height: 34px; border-radius: 50%;
        background: #b52b27; color: #fff; border: none;
        font-size: 20px; cursor: pointer; line-height: 1;
        display: flex; align-items: center; justify-content: center;
    }
    .dheebPanel-body {
        overflow-y: auto; flex: 1; padding-left: 2px;
    }
    .dheebPanel-body::-webkit-scrollbar { width: 5px; }
    .dheebPanel-body::-webkit-scrollbar-thumb {
        background: #c9a45c; border-radius: 10px;
    }

    .dheebTabRow { display: flex; gap: 8px; margin-bottom: 12px; }
    .dheebTab {
        flex: 1; padding: 10px; border-radius: 12px;
        border: 1.5px solid rgba(201, 164, 92, 0.45);
        background: #fff; color: #4a1118;
        font-family: inherit; font-weight: 800; font-size: 13px;
        cursor: pointer; transition: 0.2s;
    }
    .dheebTab.active {
        background: #4a1118; color: #f5e2b8; border-color: #c9a45c;
    }
    #dheebMusicSearch {
        width: 100%; padding: 11px 14px;
        border: 1.5px solid rgba(201, 164, 92, 0.5);
        border-radius: 12px; font-family: inherit; font-size: 13px;
        margin-bottom: 12px; background: #fff; color: #4a1118;
        box-sizing: border-box;
    }
    #dheebMusicSearch:focus {
        outline: none; border-color: #c9a45c;
        box-shadow: 0 0 0 3px rgba(201, 164, 92, 0.2);
    }
    .dheebTrack {
        display: flex; align-items: center; gap: 10px;
        padding: 8px 10px; margin-bottom: 6px;
        background: #fff; border: 1px solid rgba(201, 164, 92, 0.28);
        border-radius: 12px; cursor: pointer; transition: 0.2s;
    }
    .dheebTrack:hover, .dheebTrack.playing {
        background: #4a1118; color: #f5e2b8; border-color: #c9a45c;
    }
    .dheebTrack img {
        width: 46px; height: 46px; border-radius: 9px; flex-shrink: 0; object-fit: cover;
    }
    .dheebTrack .info { flex: 1; min-width: 0; }
    .dheebTrack .title {
        font-weight: 800; font-size: 13px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .dheebTrack .artist {
        font-size: 11px; opacity: 0.72;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .dheebTrack .playIcon {
        width: 30px; height: 30px; border-radius: 50%;
        background: rgba(201, 164, 92, 0.22);
        display: flex; align-items: center; justify-content: center;
        font-size: 12px; flex-shrink: 0;
    }

    .dheebRadioGrid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
    }
    .dheebRadioBtn {
        background: #fff; border: 1.5px solid rgba(201, 164, 92, 0.4);
        border-radius: 12px; padding: 11px;
        cursor: pointer; font-family: inherit; font-weight: 800;
        font-size: 12px; color: #4a1118; text-align: right; transition: 0.2s;
    }
    .dheebRadioBtn:hover, .dheebRadioBtn.active {
        background: #4a1118; color: #f5e2b8; border-color: #c9a45c;
    }

    @media (max-width: 520px) {
        #dheebFunFab .fab { width: 46px; height: 46px; }
        #dheebFunFab .fab svg { width: 21px; height: 21px; }
        .dheebRadioGrid { grid-template-columns: 1fr; }
        .dheebPanel { width: 95%; padding: 14px; }
    }
    `;
    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    // ==================== 🎨 بناء DOM ====================
    const addEl = (tag, id, parent) => {
        const el = document.createElement(tag);
        if (id) el.id = id;
        (parent || document.body).appendChild(el);
        return el;
    };

    addEl('div', 'dheebWinterAura');
    addEl('div', 'dheebWinterTopLine');
    const winterCanvas = addEl('canvas', 'dheebWinterCanvas');

    // أزرار FAB (الموسيقى + الشتاء فقط)
    const svgMusic = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
    const svgWinter = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="4.93" y1="6.93" x2="19.07" y2="17.07"/><line x1="19.07" y1="6.93" x2="4.93" y2="17.07"/><line x1="2" y1="12" x2="22" y2="12"/><polyline points="10 4 12 6 14 4"/><polyline points="10 20 12 18 14 20"/><polyline points="4 10 6 12 4 14"/><polyline points="20 10 18 12 20 14"/></svg>`;

    const fab = addEl('div', 'dheebFunFab');
    fab.innerHTML = `
        <button class="fab" id="dheebMusicBtn" title="الموسيقى والراديو" aria-label="الموسيقى">${svgMusic}</button>
        <button class="fab active" id="dheebChristmasBtn" title="وضع الشتاء والكريسماس" aria-label="وضع الشتاء">${svgWinter}</button>
    `;

    // 🌍 المشغل العائم الدائم
    const musicDock = addEl('div', 'dheebMusicDock');
    musicDock.innerHTML = `
        <div class="dock-row">
            <div class="dock-art" id="dheebDockArt" title="فتح مكتبة الموسيقى">
                <div class="dock-eq"><span></span><span></span><span></span><span></span></div>
            </div>
            <div class="dock-meta" id="dheebDockMeta" title="فتح مكتبة الموسيقى">
                <div class="dock-title" id="dheebDockTitle">🎵 الموسيقى</div>
                <div class="dock-sub" id="dheebDockSub">اضغط للاستماع</div>
            </div>
            <div class="dock-controls">
                <button class="dock-btn" id="dheebDockMute" title="كتم الصوت">🔊</button>
                <button class="dock-btn play" id="dheebDockPlay" title="تشغيل / إيقاف">▶</button>
                <button class="dock-btn" id="dheebDockClose" title="إيقاف وإغلاق">✕</button>
            </div>
        </div>
        <div class="dock-progress-wrap" id="dheebDockProgressWrap">
            <div class="dock-progress-track">
                <div class="dock-progress-fill" id="dheebDockProgress"></div>
            </div>
        </div>
    `;

    // 🪟 نافذة الموسيقى
    const musicPanel = addEl('div', 'dheebMusicPanel');
    musicPanel.className = 'dheebPanel';
    musicPanel.innerHTML = `
        <div class="dheebPanel-header">
            <div class="dheebPanel-title">🎵 الموسيقى والراديو</div>
            <button class="dheebPanel-close" aria-label="إغلاق">×</button>
        </div>
        <div class="dheebPanel-body">
            <div class="dheebTabRow">
                <button class="dheebTab active" data-tab="radio">📻 راديو مباشر</button>
                <button class="dheebTab" data-tab="search">🔍 بحث الأغاني</button>
            </div>
            <div id="dheebRadioPane">
                <div class="dheebRadioGrid" id="dheebRadioList"></div>
            </div>
            <div id="dheebSearchPane" style="display:none;">
                <input type="text" id="dheebMusicSearch" placeholder="ابحث عن مغني أو أغنية..." autocomplete="off">
                <div id="dheebSearchResults"></div>
            </div>
        </div>
    `;
    musicPanel.querySelector('.dheebPanel-close').onclick = () => musicPanel.classList.remove('show');
    musicPanel.addEventListener('click', e => { if (e.target === musicPanel) musicPanel.classList.remove('show'); });

    // ==================== ❄️ محرك الشتاء الفاخر (Sprites 60FPS) ====================
    const ctx = winterCanvas.getContext('2d', { alpha: true });
    let particles = [];
    let winterActive = false;
    let winterRaf = null;
    let canvasW = 0, canvasH = 0, dpr = 1;

    // إنشاء Sprites مسبقاً (أداء عالٍ بدون رسم معقد)
    function createSprite(size, drawFn) {
        const c = document.createElement('canvas');
        c.width = size; c.height = size;
        const g = c.getContext('2d');
        drawFn(g, size);
        return c;
    }

    const SPRITES = {
        softSnow: createSprite(32, (g, s) => {
            const r = s / 2;
            const grad = g.createRadialGradient(r, r, 0, r, r, r);
            grad.addColorStop(0, 'rgba(255, 252, 245, 1)');
            grad.addColorStop(0.45, 'rgba(255, 245, 225, 0.65)');
            grad.addColorStop(1, 'rgba(255, 240, 210, 0)');
            g.fillStyle = grad;
            g.beginPath(); g.arc(r, r, r, 0, Math.PI * 2); g.fill();
        }),
        crystal: createSprite(48, (g, s) => {
            const c = s / 2, arm = s * 0.36;
            g.translate(c, c);
            g.strokeStyle = 'rgba(255, 252, 245, 0.96)';
            g.lineWidth = 2.1;
            g.lineCap = 'round';
            g.shadowColor = 'rgba(255, 230, 175, 0.85)';
            g.shadowBlur = 6;
            for (let i = 0; i < 6; i++) {
                g.rotate(Math.PI / 3);
                g.beginPath();
                g.moveTo(0, 0); g.lineTo(0, -arm);
                g.moveTo(0, -arm * 0.55); g.lineTo(arm * 0.26, -arm * 0.78);
                g.moveTo(0, -arm * 0.55); g.lineTo(-arm * 0.26, -arm * 0.78);
                g.stroke();
            }
            g.beginPath(); g.arc(0, 0, 2.2, 0, Math.PI * 2);
            g.fillStyle = '#fff'; g.fill();
        }),
        goldBokeh: createSprite(64, (g, s) => {
            const r = s / 2;
            const grad = g.createRadialGradient(r, r, 0, r, r, r);
            grad.addColorStop(0, 'rgba(255, 232, 175, 0.75)');
            grad.addColorStop(0.45, 'rgba(222, 182, 105, 0.32)');
            grad.addColorStop(1, 'rgba(212, 175, 99, 0)');
            g.fillStyle = grad;
            g.beginPath(); g.arc(r, r, r, 0, Math.PI * 2); g.fill();
        }),
        star: createSprite(32, (g, s) => {
            const c = s / 2;
            g.translate(c, c);
            g.fillStyle = 'rgba(255, 244, 205, 0.95)';
            g.shadowColor = 'rgba(255, 215, 130, 0.9)';
            g.shadowBlur = 8;
            g.beginPath();
            for (let i = 0; i < 8; i++) {
                const r = i % 2 === 0 ? 10 : 2.6;
                const a = (i * Math.PI) / 4;
                const x = Math.cos(a) * r, y = Math.sin(a) * r;
                if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
            }
            g.closePath(); g.fill();
        })
    };

    function initWinterParticles() {
        canvasW = window.innerWidth;
        canvasH = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        winterCanvas.width = Math.floor(canvasW * dpr);
        winterCanvas.height = Math.floor(canvasH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const isMobile = canvasW < 600;
        const count = isMobile ? 68 : 115;
        particles = [];

        for (let i = 0; i < count; i++) {
            const rnd = Math.random();
            let type, size, speed, swayAmp, opacity;
            if (rnd < 0.48) {
                // ثلج بعيد ناعم
                type = 'soft';
                size = 2.2 + Math.random() * 3.2;
                speed = 0.35 + Math.random() * 0.55;
                swayAmp = 8 + Math.random() * 12;
                opacity = 0.45 + Math.random() * 0.45;
            } else if (rnd < 0.82) {
                // بلورات ثلجية متوسطة
                type = 'crystal';
                size = 10 + Math.random() * 12;
                speed = 0.65 + Math.random() * 0.85;
                swayAmp = 12 + Math.random() * 18;
                opacity = 0.65 + Math.random() * 0.35;
            } else if (rnd < 0.94) {
                // بوكيه ذهبي دافئ
                type = 'bokeh';
                size = 22 + Math.random() * 30;
                speed = 0.25 + Math.random() * 0.4;
                swayAmp = 10 + Math.random() * 15;
                opacity = 0.18 + Math.random() * 0.25;
            } else {
                // نجوم ذهبية متلألئة
                type = 'star';
                size = 8 + Math.random() * 8;
                speed = 0.18 + Math.random() * 0.28;
                swayAmp = 5 + Math.random() * 8;
                opacity = 0.55 + Math.random() * 0.45;
            }

            particles.push({
                type,
                x: Math.random() * canvasW,
                y: Math.random() * canvasH,
                size,
                speed,
                swayAmp,
                swaySpeed: 0.5 + Math.random() * 0.9,
                phase: Math.random() * Math.PI * 2,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.015,
                opacity,
                twinklePhase: Math.random() * Math.PI * 2
            });
        }
    }

    function renderWinter(now) {
        if (!winterActive) return;
        const t = now * 0.001;
        ctx.clearRect(0, 0, canvasW, canvasH);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.y += p.speed;
            p.x += Math.sin(t * p.swaySpeed + p.phase) * 0.22;
            p.rot += p.rotSpeed;

            if (p.y > canvasH + 40) {
                p.y = -40;
                p.x = Math.random() * canvasW;
            }
            if (p.x < -40) p.x = canvasW + 40;
            else if (p.x > canvasW + 40) p.x = -40;

            const twinkle = p.type === 'star' || p.type === 'bokeh'
                ? 0.65 + 0.35 * Math.sin(t * 2 + p.twinklePhase)
                : 1;

            ctx.save();
            ctx.globalAlpha = p.opacity * twinkle;
            ctx.translate(p.x, p.y);
            if (p.type === 'crystal' || p.type === 'star') ctx.rotate(p.rot);

            let spr;
            if (p.type === 'soft') spr = SPRITES.softSnow;
            else if (p.type === 'crystal') spr = SPRITES.crystal;
            else if (p.type === 'bokeh') spr = SPRITES.goldBokeh;
            else spr = SPRITES.star;

            ctx.drawImage(spr, -p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
        }

        winterRaf = requestAnimationFrame(renderWinter);
    }

    function startWinter() {
        if (winterActive) return;
        winterActive = true;
        initWinterParticles();
        winterRaf = requestAnimationFrame(renderWinter);
    }

    function stopWinter() {
        winterActive = false;
        if (winterRaf) cancelAnimationFrame(winterRaf);
        winterRaf = null;
        ctx.clearRect(0, 0, canvasW, canvasH);
        particles = [];
    }

    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (winterActive) initWinterParticles();
        }, 150);
    });

    // ==================== 🎵 الموسيقى الدائمة ====================
    const audio = new Audio();
    audio.preload = 'none';
    audio.volume = state.volume;
    audio.muted = state.muted;

    let musicMode = 'none'; // 'radio' | 'preview' | 'none'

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
            if (state.lastTrack.artworkUrl100) {
                dockArt.innerHTML = `<img src="${state.lastTrack.artworkUrl100}" alt="">`;
            }
        } else if (musicMode === 'radio' && state.lastRadio) {
            dockTitle.textContent = state.lastRadio.name;
            dockSub.textContent = `🔴 بث مباشر · ${state.lastRadio.genre || 'راديو'}`;
            dockArt.innerHTML = `<div class="dock-eq"><span></span><span></span><span></span><span></span></div>`;
        }

        document.querySelectorAll('.dheebTrack').forEach(el => {
            el.classList.toggle('playing',
                musicMode === 'preview' && state.lastTrack && el.dataset.id === state.lastTrack.trackId);
        });
    }

    function updateProgress() {
        if (musicMode !== 'preview') {
            dockProgress.style.width = '0%';
            return;
        }
        if (audio.duration && !isNaN(audio.duration)) {
            const pct = (audio.currentTime / audio.duration) * 100;
            dockProgress.style.width = Math.min(100, Math.max(0, pct)) + '%';
        }
    }

    // حفظ الجلسة
    function saveMusicSession() {
        try {
            if (musicMode === 'none') {
                sessionStorage.removeItem(CFG.sessionKey);
                return;
            }
            sessionStorage.setItem(CFG.sessionKey, JSON.stringify({
                mode: musicMode,
                paused: audio.paused,
                currentTime: musicMode === 'preview' ? audio.currentTime : 0,
                radio: musicMode === 'radio' ? state.lastRadio : null,
                track: musicMode === 'preview' ? state.lastTrack : null,
                timestamp: Date.now(),
                muted: audio.muted,
                volume: audio.volume
            }));
        } catch (e) {}
    }
    setInterval(saveMusicSession, 1500);
    window.addEventListener('pagehide', saveMusicSession);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') saveMusicSession();
    });

    function loadMusicSession() {
        try {
            const raw = sessionStorage.getItem(CFG.sessionKey);
            if (!raw) return null;
            const data = JSON.parse(raw);
            if (Date.now() - data.timestamp > CFG.sessionMaxAge) {
                sessionStorage.removeItem(CFG.sessionKey);
                return null;
            }
            return data;
        } catch (e) { return null; }
    }

    function waitForFirstInteraction(data) {
        const handler = () => {
            document.removeEventListener('click', handler, true);
            document.removeEventListener('touchstart', handler, true);
            document.removeEventListener('keydown', handler, true);
            if (data.mode === 'radio' && data.radio) {
                audio.src = data.radio.url;
                audio.load();
                audio.play().catch(() => {});
            } else if (data.mode === 'preview' && data.track) {
                audio.src = data.track.previewUrl;
                audio.load();
                audio.addEventListener('loadedmetadata', () => {
                    try { if (data.currentTime > 0) audio.currentTime = data.currentTime; } catch (e) {}
                    audio.play().catch(() => {});
                }, { once: true });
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

        if (data.mode === 'radio' && data.radio) {
            musicMode = 'radio';
            state.lastRadio = data.radio;
        } else if (data.mode === 'preview' && data.track) {
            musicMode = 'preview';
            state.lastTrack = data.track;
        }

        audio.volume = data.volume ?? state.volume ?? 1;
        audio.muted = data.muted ?? state.muted ?? false;

        if (data.paused) {
            audio.src = musicMode === 'radio' ? state.lastRadio.url : state.lastTrack.previewUrl;
            audio.load();
            updateDockUI();
            return;
        }

        setTimeout(() => {
            if (musicMode === 'radio') {
                audio.src = state.lastRadio.url;
                audio.load();
                audio.play().then(() => {
                    state.musicOn = true;
                    updateDockUI();
                }).catch(() => waitForFirstInteraction(data));
            } else {
                audio.src = state.lastTrack.previewUrl;
                audio.load();
                audio.addEventListener('loadedmetadata', () => {
                    try {
                        if (data.currentTime > 0 && data.currentTime < audio.duration - 1) {
                            audio.currentTime = data.currentTime;
                        }
                    } catch (e) {}
                    audio.play().then(() => {
                        state.musicOn = true;
                        updateDockUI();
                    }).catch(() => waitForFirstInteraction(data));
                }, { once: true });
            }
        }, 120);
    }

    // MediaSession API
    function updateMediaSession() {
        if (!('mediaSession' in navigator)) return;
        if (musicMode === 'preview' && state.lastTrack) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: state.lastTrack.trackName || '',
                artist: state.lastTrack.artistName || '',
                album: 'Dheeb Music',
                artwork: state.lastTrack.artworkUrl100 ? [
                    { src: state.lastTrack.artworkUrl100, sizes: '100x100', type: 'image/jpeg' }
                ] : []
            });
        } else if (musicMode === 'radio' && state.lastRadio) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: state.lastRadio.name,
                artist: 'بث راديو مباشر',
                album: state.lastRadio.genre || ''
            });
        }
        try {
            navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
        } catch (e) {}
    }

    if ('mediaSession' in navigator) {
        try {
            navigator.mediaSession.setActionHandler('play', () => {
                audio.play().catch(() => {});
                updateDockUI();
            });
            navigator.mediaSession.setActionHandler('pause', () => {
                audio.pause();
                updateDockUI();
            });
            navigator.mediaSession.setActionHandler('stop', stopMusic);
        } catch (e) {}
    }

    function playRadio(station) {
        musicMode = 'radio';
        state.lastRadio = station;
        state.musicOn = true;
        audio.src = station.url;
        audio.load();
        audio.play().then(() => {
            saveState();
            updateDockUI();
            saveMusicSession();
        }).catch(() => {});
    }

    function playPreview(track) {
        musicMode = 'preview';
        state.lastTrack = {
            trackId: track.trackId,
            trackName: track.trackName,
            artistName: track.artistName,
            previewUrl: track.previewUrl,
            artworkUrl100: track.artworkUrl100
        };
        state.musicOn = true;
        audio.src = track.previewUrl;
        audio.load();
        audio.play().then(() => {
            saveState();
            updateDockUI();
            saveMusicSession();
        }).catch(() => {});
    }

    function stopMusic() {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        musicMode = 'none';
        state.musicOn = false;
        state.lastRadio = null;
        state.lastTrack = null;
        saveState();
        sessionStorage.removeItem(CFG.sessionKey);
        updateDockUI();
    }

    function togglePause() {
        if (musicMode === 'none') return;
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
        updateDockUI();
        saveMusicSession();
    }

    audio.addEventListener('playing', () => { updateDockUI(); updateMediaSession(); });
    audio.addEventListener('pause', () => { updateDockUI(); updateMediaSession(); });
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', () => {
        if (musicMode === 'preview') {
            audio.currentTime = 0;
            audio.play().catch(() => {});
        }
    });
    audio.addEventListener('error', () => {
        if (musicMode === 'radio') {
            setTimeout(() => {
                if (musicMode === 'radio' && audio.src) audio.play().catch(() => {});
            }, 3000);
        }
    });

    // أزرار الشريط العائم
    document.getElementById('dheebDockPlay').onclick = togglePause;
    document.getElementById('dheebDockClose').onclick = stopMusic;
    document.getElementById('dheebDockMute').onclick = () => {
        audio.muted = !audio.muted;
        state.muted = audio.muted;
        saveState();
        updateDockUI();
    };
    document.getElementById('dheebDockMeta').onclick = () => musicPanel.classList.add('show');
    document.getElementById('dheebDockArt').onclick = () => musicPanel.classList.add('show');

    // شريط التقدم القابل للنقر/السحب
    let seeking = false;
    function seekFromEvent(e) {
        if (musicMode !== 'preview' || !audio.duration || isNaN(audio.duration)) return;
        const rect = dockProgressWrap.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        // RTL: أقصى اليسار = النهاية، أقصى اليمين = البداية
        const ratio = 1 - (clientX - rect.left) / rect.width;
        const clamped = Math.min(1, Math.max(0, ratio));
        audio.currentTime = clamped * audio.duration;
        dockProgress.style.width = (clamped * 100) + '%';
    }
    dockProgressWrap.addEventListener('pointerdown', e => {
        seeking = true;
        dockProgressWrap.setPointerCapture?.(e.pointerId);
        seekFromEvent(e);
    });
    dockProgressWrap.addEventListener('pointermove', e => {
        if (seeking) seekFromEvent(e);
    });
    dockProgressWrap.addEventListener('pointerup', () => { seeking = false; });
    dockProgressWrap.addEventListener('pointercancel', () => { seeking = false; });

    // ==================== 📻 الراديو + 🔍 البحث ====================
    const radioListEl = document.getElementById('dheebRadioList');
    RADIO_STATIONS.forEach(st => {
        const b = document.createElement('button');
        b.className = 'dheebRadioBtn';
        b.innerHTML = `<div>${st.name}</div><div style="font-size:10px;opacity:0.7;margin-top:2px;">${st.genre}</div>`;
        b.onclick = () => {
            document.querySelectorAll('.dheebRadioBtn').forEach(x => x.classList.remove('active'));
            b.classList.add('active');
            playRadio(st);
        };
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

    function escapeHtml(str) {
        const d = document.createElement('div');
        d.textContent = str || '';
        return d.innerHTML;
    }

    let searchTimeout = null;
    let searchCache = {};

    async function searchMusic(query) {
        const resultsBox = document.getElementById('dheebSearchResults');
        const q = query.trim();
        if (!q) { resultsBox.innerHTML = ''; return; }

        if (searchCache[q]) {
            renderSearchResults(searchCache[q]);
            return;
        }

        resultsBox.innerHTML = `<div style="text-align:center;padding:20px;color:#c9a45c;font-weight:800;">⏳ جاري البحث...</div>`;
        try {
            const url = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&limit=25&entity=song`;
            const r = await fetch(url);
            const data = await r.json();
            const results = data.results || [];
            searchCache[q] = results;
            renderSearchResults(results);
        } catch (e) {
            resultsBox.innerHTML = `<div style="text-align:center;padding:20px;color:#b52b27;font-weight:700;">❌ فشل البحث، تحقق من الاتصال</div>`;
        }
    }

    function renderSearchResults(results) {
        const box = document.getElementById('dheebSearchResults');
        const playable = results.filter(t => t.previewUrl);
        if (!playable.length) {
            box.innerHTML = `<div style="text-align:center;padding:20px;color:#888;">لا توجد نتائج</div>`;
            return;
        }
        box.innerHTML = '';
        playable.forEach(track => {
            const div = document.createElement('div');
            div.className = 'dheebTrack';
            div.dataset.id = track.trackId;
            div.innerHTML = `
                <img src="${track.artworkUrl100}" alt="" loading="lazy">
                <div class="info">
                    <div class="title">${escapeHtml(track.trackName)}</div>
                    <div class="artist">${escapeHtml(track.artistName)}</div>
                </div>
                <div class="playIcon">▶</div>
            `;
            div.onclick = () => {
                playPreview(track);
                musicPanel.classList.remove('show');
            };
            box.appendChild(div);
        });
    }

    document.getElementById('dheebMusicSearch').addEventListener('input', e => {
        clearTimeout(searchTimeout);
        const val = e.target.value;
        searchTimeout = setTimeout(() => searchMusic(val), 450);
    });

    // ==================== 🎄 تطبيق وضع الشتاء ====================
    function applyChristmas() {
        const btn = document.getElementById('dheebChristmasBtn');
        const aura = document.getElementById('dheebWinterAura');
        const line = document.getElementById('dheebWinterTopLine');

        if (state.christmas) {
            aura.style.display = '';
            line.style.display = '';
            winterCanvas.style.display = '';
            btn.classList.add('active');
            startWinter();
        } else {
            aura.style.display = 'none';
            line.style.display = 'none';
            winterCanvas.style.display = 'none';
            btn.classList.remove('active');
            stopWinter();
        }
    }

    // ==================== معالجات الأزرار ====================
    document.getElementById('dheebMusicBtn').onclick = () => {
        musicPanel.classList.toggle('show');
    };

    document.getElementById('dheebChristmasBtn').onclick = () => {
        state.christmas = !state.christmas;
        saveState();
        applyChristmas();
    };

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && musicPanel.classList.contains('show')) {
            musicPanel.classList.remove('show');
        }
    });

    // ==================== الإقلاع ====================
    applyChristmas();
    updateDockUI();
    restoreMusicSession();

    console.log('🎄 Dheeb Entertainment v6 — Luxury Winter & Persistent Music loaded');
})();