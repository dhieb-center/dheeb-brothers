// ============================================================
// 🎄 entertainment.js v4 — Professional Edition
// أضف قبل </body>: <script src="entertainment.js"></script>
// ============================================================
(function () {
    'use strict';
    if (window.__DHEEB_FUN_LOADED__) return;
    window.__DHEEB_FUN_LOADED__ = true;

    // ==================== الإعدادات العامة ====================
    const CFG = {
        storageKey: 'dheeb_fun_v4',
        emojiCdn: 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/',
        hlsCdn: 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js',
        snowCount: 180,
        snowBaseSpeed: 0.75,
        fogLayers: 6,
        accentColors: ['#c9a45c', '#ead8ad', '#ffd700', '#4a1118']
    };

    // ==================== حالة التخزين ====================
    const state = {
        christmas: true,
        musicOn: false,
        lastRadio: null,
        lastTrack: null
    };
    try { Object.assign(state, JSON.parse(localStorage.getItem(CFG.storageKey) || '{}')); } catch (e) {}
    const saveState = () => { try { localStorage.setItem(CFG.storageKey, JSON.stringify(state)); } catch (e) {} };

    // ==================== 🎨 CSS (كله احترافي) ====================
    const css = `
    /* ====== الإضاءة المخفية العلوية ====== */
    #dheebTopGlow {
        position: fixed; top: 0; left: 0; right: 0; height: 3px;
        background: linear-gradient(90deg,
            transparent 0%, rgba(201,164,92,0) 8%,
            rgba(201,164,92,0.9) 30%, rgba(255,215,0,1) 50%,
            rgba(201,164,92,0.9) 70%, rgba(201,164,92,0) 92%, transparent 100%);
        box-shadow: 0 0 18px rgba(255,215,0,0.75), 0 0 45px rgba(201,164,92,0.45);
        z-index: 9997; pointer-events: none;
        animation: dheebTopGlowBreathe 5s ease-in-out infinite;
        will-change: opacity, box-shadow;
    }
    @keyframes dheebTopGlowBreathe {
        0%,100% { opacity: 0.75; box-shadow: 0 0 14px rgba(255,215,0,0.55), 0 0 32px rgba(201,164,92,0.3); }
        50%     { opacity: 1;    box-shadow: 0 0 24px rgba(255,215,0,0.9), 0 0 60px rgba(201,164,92,0.5); }
    }
    /* هالة عمودية ناعمة تحت الخط العلوي */
    #dheebTopHalo {
        position: fixed; top: 0; left: 0; right: 0; height: 220px;
        background: linear-gradient(180deg,
            rgba(255,215,0,0.05) 0%, rgba(201,164,92,0.02) 40%, transparent 100%);
        z-index: 9996; pointer-events: none;
    }

    /* ====== إضاءة مخفية تحت كل زر FAB ====== */
    #dheebFunFab .fab {
        position: relative;
        width: 52px; height: 52px; border-radius: 50%;
        border: 1.5px solid rgba(201,164,92,0.6);
        background: linear-gradient(160deg, #2a0a10 0%, #4a1118 55%, #3a0d13 100%);
        color: #ead8ad;
        cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        box-shadow:
            0 2px 8px rgba(0,0,0,0.5),
            inset 0 1px 2px rgba(255,255,255,0.15),
            inset 0 -2px 4px rgba(0,0,0,0.5);
        transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s;
        padding: 0; z-index: 1;
    }
    #dheebFunFab .fab::after {
        content: ''; position: absolute; inset: -14px;
        border-radius: 50%;
        background: radial-gradient(circle,
            rgba(201,164,92,0.35) 0%,
            rgba(201,164,92,0.12) 45%,
            transparent 70%);
        z-index: -1; pointer-events: none;
        animation: dheebFabGlow 3s ease-in-out infinite;
        will-change: opacity, transform;
    }
    @keyframes dheebFabGlow {
        0%,100% { opacity: 0.5; transform: scale(0.94); }
        50%     { opacity: 1;   transform: scale(1.06); }
    }
    #dheebFunFab .fab:hover { transform: translateY(-3px) scale(1.06); }
    #dheebFunFab .fab:hover::after { animation-duration: 1.6s; }
    #dheebFunFab .fab.active {
        background: linear-gradient(160deg, #c9a45c, #ead8ad);
        color: #4a1118;
        border-color: #fff3c4;
    }
    #dheebFunFab .fab.active::after {
        background: radial-gradient(circle,
            rgba(255,215,0,0.7) 0%,
            rgba(255,215,0,0.25) 45%,
            transparent 70%);
    }
    #dheebFunFab .fab img { width: 26px; height: 26px; pointer-events: none; }

    #dheebFunFab {
        position: fixed; bottom: 22px; right: 22px;
        z-index: 9998; display: flex; flex-direction: column; gap: 14px;
        font-family: 'Cairo', sans-serif;
    }

    /* ====== كانفس الضباب والثلج ====== */
    #dheebFogCanvas {
        position: fixed; inset: 0; pointer-events: none; z-index: 9985;
        width: 100%; height: 100%;
    }
    #dheebSnowCanvas {
        position: fixed; inset: 0; pointer-events: none; z-index: 9988;
        width: 100%; height: 100%;
    }

    /* ====== 🌫️ طبق الضباب الأرضي (CSS بلور إضافي) ====== */
    #dheebFogVignette {
        position: fixed; left: 0; right: 0; bottom: 0; height: 45vh;
        background: linear-gradient(180deg,
            transparent 0%,
            rgba(200,215,235,0.04) 35%,
            rgba(190,210,235,0.08) 70%,
            rgba(180,200,225,0.14) 100%);
        pointer-events: none; z-index: 9984;
        filter: blur(30px);
        animation: dheebFogDrift 14s ease-in-out infinite alternate;
        will-change: transform;
    }
    @keyframes dheebFogDrift {
        0%   { transform: translateX(-2%); }
        100% { transform: translateX(2%); }
    }

    /* ====== 🎅 بابا نويل الكرتوني ====== */
    #dheebSanta {
        position: fixed; bottom: -10px; left: 20px;
        width: 100px; height: 130px;
        z-index: 9989; pointer-events: none;
        transform: translateY(180px) scale(0.85);
        opacity: 0;
        transition: transform 0.9s cubic-bezier(0.34,1.56,0.64,1), opacity 0.5s;
        filter: drop-shadow(0 8px 18px rgba(0,0,0,0.45));
        will-change: transform, opacity;
    }
    #dheebSanta.peek {
        transform: translateY(-8px) scale(1) rotate(-4deg);
        opacity: 1;
    }
    #dheebSanta svg { width: 100%; height: 100%; display: block; }
    #dheebSanta .santa-body { animation: santaBob 3.4s ease-in-out infinite; transform-origin: 50% 100%; }
    #dheebSanta .santa-head { animation: santaNod 2.8s ease-in-out infinite; transform-origin: 50% 100%; }
    @keyframes santaBob { 0%,100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-4px) rotate(2deg); } }
    @keyframes santaNod { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }

    /* ====== 🎵 المشغل المصغر ====== */
    #dheebMusicMini {
        position: fixed; bottom: 300px; right: 22px;
        z-index: 9997;
        background: rgba(26,8,12,0.92);
        border: 1px solid rgba(201,164,92,0.5);
        border-radius: 14px;
        padding: 8px 12px; color: #ead8ad;
        font-family: 'Cairo', sans-serif; font-size: 12px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.6), 0 0 20px rgba(201,164,92,0.2);
        display: none; align-items: center; gap: 10px;
        min-width: 200px; max-width: 240px;
        backdrop-filter: blur(8px);
    }
    #dheebMusicMini.show { display: flex; }
    #dheebMusicMini .eq { display: flex; gap: 2px; align-items: flex-end; height: 20px; }
    #dheebMusicMini .eq span {
        width: 3px; background: linear-gradient(180deg, #ffd700, #c9a45c);
        border-radius: 2px; animation: dheebEq 0.9s ease-in-out infinite;
    }
    #dheebMusicMini .eq span:nth-child(2) { animation-delay: 0.1s; }
    #dheebMusicMini .eq span:nth-child(3) { animation-delay: 0.2s; }
    #dheebMusicMini .eq span:nth-child(4) { animation-delay: 0.3s; }
    @keyframes dheebEq { 0%,100% { height: 35%; } 50% { height: 100%; } }
    #dheebMusicMini.paused .eq span { animation-play-state: paused; opacity: 0.3; }
    #dheebMusicMini .label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    #dheebMusicMini button {
        background: none; border: none; color: #ead8ad; cursor: pointer;
        font-size: 18px; padding: 0; width: 24px; height: 24px;
        display: flex; align-items: center; justify-content: center;
    }
    #dheebMusicMini button:hover { color: #ffd700; }

    /* ====== النوافذ المنبثقة ====== */
    .dheebPanel {
        position: fixed; top: 50%; left: 50%;
        transform: translate(-50%, -50%) scale(0.94);
        width: 92%; max-width: 780px; max-height: 88vh;
        background: linear-gradient(160deg, #fdfaf3 0%, #f5eedb 100%);
        border: 2px solid #c9a45c; border-radius: 20px;
        padding: 20px; z-index: 10002;
        font-family: 'Cairo', sans-serif;
        box-shadow: 0 25px 70px rgba(0,0,0,0.75), 0 0 50px rgba(201,164,92,0.35);
        display: none; flex-direction: column;
        opacity: 0; transition: opacity 0.25s, transform 0.25s;
    }
    .dheebPanel.show { display: flex; opacity: 1; transform: translate(-50%,-50%) scale(1); }
    .dheebPanel-header {
        display: flex; justify-content: space-between; align-items: center;
        margin-bottom: 14px; padding-bottom: 12px;
        border-bottom: 2px solid rgba(201,164,92,0.4);
    }
    .dheebPanel-title { font-size: 20px; font-weight: 900; color: #4a1118; }
    .dheebPanel-close {
        width: 34px; height: 34px; border-radius: 50%;
        background: #c9302c; color: #fff; border: none;
        font-size: 20px; cursor: pointer; line-height: 1;
    }
    .dheebPanel-body { overflow-y: auto; flex: 1; padding-left: 4px; }
    .dheebPanel-body::-webkit-scrollbar { width: 6px; }
    .dheebPanel-body::-webkit-scrollbar-thumb { background: #c9a45c; border-radius: 10px; }

    /* ====== القنوات ====== */
    #dheebVideoPlayer {
        width: 100%; background: #000; border-radius: 12px;
        aspect-ratio: 16/9; margin-bottom: 12px;
    }
    #dheebVideoStatus {
        text-align: center; font-size: 12px; color: #4a1118;
        padding: 4px; min-height: 18px; font-weight: 600;
    }
    #dheebVideoStatus.error { color: #c9302c; }
    #dheebChannelList {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
    }
    .dheebChBtn {
        background: #fff; border: 1.5px solid rgba(201,164,92,0.5);
        border-radius: 10px; padding: 12px 6px;
        cursor: pointer; font-family: inherit;
        font-weight: 700; font-size: 12px; color: #4a1118;
        transition: 0.2s; position: relative;
    }
    .dheebChBtn:hover { background: #4a1118; color: #ead8ad; transform: translateY(-2px); }
    .dheebChBtn.active { background: #4a1118; color: #ead8ad; }
    .dheebChBtn.active::after {
        content: '●'; position: absolute; top: 4px; left: 6px;
        color: #ff4444; animation: dheebLivePulse 1.2s infinite;
    }
    @keyframes dheebLivePulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }

    /* ====== البحث الموسيقي ====== */
    #dheebMusicSearch {
        width: 100%; padding: 12px 16px;
        border: 1.5px solid rgba(201,164,92,0.5);
        border-radius: 12px; font-family: inherit; font-size: 14px;
        margin-bottom: 12px; background: #fff; color: #4a1118;
    }
    #dheebMusicSearch:focus {
        outline: none; border-color: #c9a45c;
        box-shadow: 0 0 0 3px rgba(201,164,92,0.2);
    }
    .dheebTrack {
        display: flex; align-items: center; gap: 12px;
        padding: 8px 10px; margin-bottom: 6px;
        background: #fff; border: 1px solid rgba(201,164,92,0.25);
        border-radius: 10px; cursor: pointer; transition: 0.2s;
    }
    .dheebTrack:hover { background: #4a1118; color: #ead8ad; border-color: #c9a45c; }
    .dheebTrack.playing { background: #4a1118; color: #ead8ad; border-color: #c9a45c; }
    .dheebTrack img { width: 48px; height: 48px; border-radius: 8px; flex-shrink: 0; }
    .dheebTrack .info { flex: 1; min-width: 0; }
    .dheebTrack .title {
        font-weight: 700; font-size: 13px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .dheebTrack .artist {
        font-size: 11px; opacity: 0.7;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .dheebTrack .playIcon {
        width: 32px; height: 32px; border-radius: 50%;
        background: rgba(201,164,92,0.2);
        display: flex; align-items: center; justify-content: center;
        font-size: 14px; flex-shrink: 0;
    }
    .dheebTabRow {
        display: flex; gap: 6px; margin-bottom: 12px;
    }
    .dheebTab {
        flex: 1; padding: 10px; border-radius: 10px;
        border: 1.5px solid rgba(201,164,92,0.4);
        background: #fff; color: #4a1118;
        font-family: inherit; font-weight: 700; font-size: 13px;
        cursor: pointer; transition: 0.2s;
    }
    .dheebTab.active { background: #4a1118; color: #ead8ad; border-color: #c9a45c; }
    .dheebRadioGrid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
    }
    .dheebRadioBtn {
        background: #fff; border: 1.5px solid rgba(201,164,92,0.4);
        border-radius: 10px; padding: 12px;
        cursor: pointer; font-family: inherit;
        font-weight: 700; font-size: 13px; color: #4a1118;
        text-align: right; transition: 0.2s;
    }
    .dheebRadioBtn:hover, .dheebRadioBtn.active {
        background: #4a1118; color: #ead8ad; transform: translateY(-2px);
    }

    /* ====== 📱 الريلز (شكل إنستغرام) ====== */
    #dheebReelsView {
        position: fixed; inset: 0; z-index: 10003;
        background: #000; display: none; flex-direction: column;
    }
    #dheebReelsView.show { display: flex; }
    #dheebReelsHeader {
        position: absolute; top: 0; left: 0; right: 0;
        padding: 14px 16px; z-index: 10005;
        display: flex; justify-content: space-between; align-items: center;
        background: linear-gradient(180deg, rgba(0,0,0,0.7) 0%, transparent 100%);
        pointer-events: none;
    }
    #dheebReelsTitle {
        color: #fff; font-family: 'Cairo', sans-serif; font-weight: 900;
        font-size: 16px; padding: 6px 14px;
        background: rgba(74,17,24,0.85);
        border-radius: 20px; border: 1px solid rgba(201,164,92,0.6);
    }
    #dheebReelsClose {
        width: 42px; height: 42px; border-radius: 50%;
        background: rgba(0,0,0,0.6); color: #fff;
        border: 1.5px solid rgba(201,164,92,0.5);
        font-size: 24px; cursor: pointer; pointer-events: auto;
        display: flex; align-items: center; justify-content: center;
    }
    #dheebReelsScroll {
        flex: 1; overflow-y: auto;
        scroll-snap-type: y mandatory;
        -webkit-overflow-scrolling: touch;
    }
    #dheebReelsScroll::-webkit-scrollbar { display: none; }
    .dheebReelSlide {
        height: 100vh; width: 100%; position: relative;
        scroll-snap-align: start; scroll-snap-stop: always;
        display: flex; align-items: center; justify-content: center;
        background: #000; overflow: hidden;
    }
    .dheebReelSlide video {
        max-width: 100%; max-height: 100%; width: auto; height: auto;
        object-fit: contain;
    }
    .dheebReelOverlay {
        position: absolute; inset: 0; pointer-events: none;
        background: linear-gradient(180deg,
            transparent 0%, transparent 60%,
            rgba(0,0,0,0.65) 100%);
    }
    .dheebReelInfo {
        position: absolute; bottom: 90px; left: 16px; right: 70px;
        color: #fff; font-family: 'Cairo', sans-serif;
        pointer-events: none;
    }
    .dheebReelInfo .title {
        font-weight: 900; font-size: 15px;
        text-shadow: 0 2px 6px rgba(0,0,0,0.9); margin-bottom: 4px;
    }
    .dheebReelInfo .meta {
        font-size: 11px; opacity: 0.85;
        text-shadow: 0 2px 4px rgba(0,0,0,0.9);
    }
    .dheebReelActions {
        position: absolute; bottom: 90px; right: 12px;
        display: flex; flex-direction: column; gap: 18px;
        pointer-events: auto; z-index: 10004;
    }
    .dheebReelAction {
        display: flex; flex-direction: column; align-items: center;
        gap: 4px; color: #fff; cursor: pointer;
        background: none; border: none; font-family: inherit;
    }
    .dheebReelAction .icon {
        width: 42px; height: 42px; border-radius: 50%;
        background: rgba(0,0,0,0.5); backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center;
        font-size: 20px; border: 1px solid rgba(255,255,255,0.2);
        transition: transform 0.2s;
    }
    .dheebReelAction:hover .icon { transform: scale(1.1); }
    .dheebReelAction.liked .icon { background: #c9302c; border-color: #ff4444; }
    .dheebReelAction .count { font-size: 11px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.9); }
    #dheebReelsHint {
        position: absolute; bottom: 14px; left: 50%;
        transform: translateX(-50%);
        color: #ead8ad; font-family: 'Cairo', sans-serif; font-size: 11px;
        padding: 6px 14px; background: rgba(74,17,24,0.85);
        border-radius: 20px; border: 1px solid rgba(201,164,92,0.6);
        z-index: 10006; animation: dheebHintBounce 1.6s ease-in-out infinite;
        pointer-events: none; white-space: nowrap;
    }
    @keyframes dheebHintBounce {
        0%,100% { transform: translateX(-50%) translateY(0); }
        50%     { transform: translateX(-50%) translateY(-6px); }
    }
    #dheebReelsLoader {
        position: absolute; bottom: 40px; left: 50%;
        transform: translateX(-50%);
        color: #fff; font-size: 12px; font-family: 'Cairo', sans-serif;
        padding: 8px 16px; background: rgba(0,0,0,0.6);
        border-radius: 20px; display: none; z-index: 10006;
    }
    #dheebReelsLoader.show { display: block; }

    /* ====== استجابة الموبايل ====== */
    @media (max-width: 640px) {
        #dheebFunFab { right: 14px; bottom: 14px; gap: 12px; }
        #dheebFunFab .fab { width: 46px; height: 46px; }
        #dheebFunFab .fab img { width: 22px; height: 22px; }
        #dheebMusicMini { bottom: 250px; right: 14px; min-width: 170px; }
        #dheebChannelList { grid-template-columns: repeat(2, 1fr); }
        #dheebSanta { width: 78px; height: 100px; left: 10px; }
        .dheebPanel { width: 96%; padding: 14px; max-height: 90vh; }
        .dheebRadioGrid { grid-template-columns: 1fr; }
        .dheebReelInfo { right: 60px; bottom: 70px; }
        .dheebReelActions { right: 8px; bottom: 70px; gap: 14px; }
        .dheebReelAction .icon { width: 38px; height: 38px; font-size: 18px; }
    }
    `;
    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    // ==================== 🎨 بناء DOM ====================
    const topGlow = document.createElement('div'); topGlow.id = 'dheebTopGlow';
    const topHalo = document.createElement('div'); topHalo.id = 'dheebTopHalo';
    const fogVignette = document.createElement('div'); fogVignette.id = 'dheebFogVignette';
    const fogCanvas = document.createElement('canvas'); fogCanvas.id = 'dheebFogCanvas';
    const snowCanvas = document.createElement('canvas'); snowCanvas.id = 'dheebSnowCanvas';
    [topHalo, fogVignette, fogCanvas, snowCanvas, topGlow].forEach(el => document.body.appendChild(el));

    // أزرار FAB
    const appleIcon = (slug) => `<img src="${CFG.emojiCdn}${slug}.png" alt="" draggable="false">`;
    const fab = document.createElement('div'); fab.id = 'dheebFunFab';
    fab.innerHTML = `
        <button class="fab" id="dheebTvBtn" title="📺 قنوات عالمية" aria-label="قنوات">
            ${appleIcon('1f4fa')}
        </button>
        <button class="fab" id="dheebMusicBtn" title="🎵 موسيقى" aria-label="موسيقى">
            ${appleIcon('1f3b5')}
        </button>
        <button class="fab" id="dheebReelsBtn" title="📱 ريلز" aria-label="ريلز">
            ${appleIcon('1f4f1')}
        </button>
        <button class="fab active" id="dheebChristmasBtn" title="🎄 أجواء الشتاء" aria-label="شتاء">
            ${appleIcon('1f384')}
        </button>
    `;
    document.body.appendChild(fab);

    // مشغل مصغر
    const musicMini = document.createElement('div'); musicMini.id = 'dheebMusicMini';
    musicMini.innerHTML = `
        <div class="eq">
            <span></span><span></span><span></span><span></span>
        </div>
        <span class="label" id="dheebMusicLabel">🎵</span>
        <button id="dheebMusicStop" title="إيقاف">⏸</button>
    `;
    document.body.appendChild(musicMini);

    // 🎅 بابا نويل SVG (كرتوني)
    const santaEl = document.createElement('div');
    santaEl.id = 'dheebSanta';
    santaEl.innerHTML = `
    <svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg">
      <!-- ظل أرضي -->
      <ellipse cx="70" cy="172" rx="42" ry="6" fill="rgba(0,0,0,0.25)"/>
      <!-- جسم -->
      <g class="santa-body">
        <!-- أرجل وحذاء -->
        <ellipse cx="52" cy="160" rx="14" ry="9" fill="#1a1a1a"/>
        <ellipse cx="88" cy="160" rx="14" ry="9" fill="#1a1a1a"/>
        <!-- بدلة -->
        <path d="M 30 115 Q 30 95 45 90 L 95 90 Q 110 95 110 115 L 108 150 Q 108 160 95 160 L 85 160 L 85 130 L 55 130 L 55 160 L 45 160 Q 32 160 32 150 Z" fill="#c0392b" stroke="#8b1e1a" stroke-width="2"/>
        <!-- حزام -->
        <rect x="30" y="128" width="80" height="12" fill="#1a1a1a"/>
        <rect x="60" y="126" width="20" height="16" rx="2" fill="#f1c40f" stroke="#b8860b" stroke-width="1.5"/>
        <!-- أزرار -->
        <circle cx="70" cy="105" r="3" fill="#fff"/>
        <circle cx="70" cy="118" r="3" fill="#fff"/>
        <!-- ذراع أيسر -->
        <path d="M 30 105 Q 15 110 18 125" stroke="#c0392b" stroke-width="14" stroke-linecap="round" fill="none"/>
        <circle cx="18" cy="128" r="7" fill="#f5d0a9"/>
        <!-- ذراع أيمن -->
        <path d="M 110 105 Q 125 110 122 125" stroke="#c0392b" stroke-width="14" stroke-linecap="round" fill="none"/>
        <circle cx="122" cy="128" r="7" fill="#f5d0a9"/>
        <!-- كفوف -->
        <circle cx="18" cy="128" r="7" fill="#f5d0a9"/>
        <circle cx="122" cy="128" r="7" fill="#f5d0a9"/>
      </g>
      <!-- رأس -->
      <g class="santa-head">
        <!-- وجه -->
        <circle cx="70" cy="70" r="28" fill="#f5d0a9" stroke="#d4a373" stroke-width="2"/>
        <!-- خدود وردية -->
        <circle cx="55" cy="78" r="6" fill="#f1948a" opacity="0.6"/>
        <circle cx="85" cy="78" r="6" fill="#f1948a" opacity="0.6"/>
        <!-- عيون -->
        <circle cx="60" cy="68" r="3.5" fill="#1a1a1a"/>
        <circle cx="80" cy="68" r="3.5" fill="#1a1a1a"/>
        <circle cx="61" cy="67" r="1" fill="#fff"/>
        <circle cx="81" cy="67" r="1" fill="#fff"/>
        <!-- أنف -->
        <ellipse cx="70" cy="78" rx="4" ry="5" fill="#e74c3c"/>
        <!-- لحية -->
        <path d="M 42 78 Q 40 105 55 118 Q 70 125 85 118 Q 100 105 98 78 Q 92 92 85 88 Q 78 95 70 88 Q 62 95 55 88 Q 48 92 42 78 Z" fill="#fff" stroke="#e0e0e0" stroke-width="1.5"/>
        <!-- شارب -->
        <path d="M 58 84 Q 62 88 66 86 Q 70 90 74 86 Q 78 88 82 84" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <path d="M 58 84 Q 62 88 66 86 Q 70 90 74 86 Q 78 88 82 84" fill="none" stroke="#e0e0e0" stroke-width="1" stroke-linecap="round"/>
        <!-- قبعة -->
        <path d="M 42 46 Q 42 30 70 24 Q 98 30 98 46 Q 98 52 70 52 Q 42 52 42 46 Z" fill="#c0392b" stroke="#8b1e1a" stroke-width="2"/>
        <!-- حافة القبعة البيضاء -->
        <path d="M 40 48 Q 70 42 100 48 Q 100 54 70 54 Q 40 54 40 48 Z" fill="#fff" stroke="#e0e0e0" stroke-width="1.5"/>
        <!-- طرف القبعة -->
        <path d="M 88 32 Q 100 18 108 22 Q 112 30 104 36 Q 96 38 88 32 Z" fill="#c0392b" stroke="#8b1e1a" stroke-width="1.5"/>
        <circle cx="108" cy="24" r="7" fill="#fff" stroke="#e0e0e0" stroke-width="1.5"/>
      </g>
    </svg>`;
    document.body.appendChild(santaEl);

    // ==================== ❄️ نظام الثلج (واقعي + التصاق) ====================
    const snowCtx = snowCanvas.getContext('2d');
    let snowParticles = [];
    let snowActive = false;
    let snowRaf = null;
    let stickZones = []; // مناطق الالتصاق (أزرار + رأس الصفحة)
    let lastStickUpdate = 0;

    function refreshStickZones() {
        const now = performance.now();
        if (now - lastStickUpdate < 500) return;
        lastStickUpdate = now;
        stickZones = [];
        // أزرار FAB
        document.querySelectorAll('#dheebFunFab .fab').forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.width > 0) stickZones.push({ x: r.left, y: r.top, w: r.width, h: r.height, type: 'button' });
        });
        // رأس الصفحة/الشعار إن وُجد
        document.querySelectorAll('header, nav, .logo, [class*="logo"]').forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.width > 50 && r.height > 20 && r.top < 200) {
                stickZones.push({ x: r.left, y: r.top, w: r.width, h: Math.min(r.height, 80), type: 'header' });
            }
        });
        // حافة أعلى الشاشة (رف افتراضي)
        stickZones.push({ x: 0, y: 0, w: snowCanvas.width, h: 4, type: 'shelf' });
    }

    function initSnow() {
        snowCanvas.width = window.innerWidth;
        snowCanvas.height = window.innerHeight;
        const w = snowCanvas.width;
        const count = w < 600 ? 90 : CFG.snowCount;
        snowParticles = [];
        for (let i = 0; i < count; i++) {
            const size = Math.random() * 3 + 0.8;
            snowParticles.push({
                x: Math.random() * w,
                y: Math.random() * snowCanvas.height,
                r: size,
                speed: (0.5 + Math.random() * 0.9) * CFG.snowBaseSpeed,
                drift: (Math.random() - 0.5) * 0.4,
                swayPhase: Math.random() * Math.PI * 2,
                swayAmp: 0.2 + Math.random() * 0.5,
                opacity: 0.5 + Math.random() * 0.5,
                stuck: false,
                stickBottomY: 0,
                stickSlideSpeed: 0.05 + Math.random() * 0.1,
                stuckLife: 0,
                reset: false
            });
        }
        refreshStickZones();
    }

    function drawSnow() {
        if (!snowActive) return;
        const ctx = snowCtx;
        const W = snowCanvas.width, H = snowCanvas.height;
        ctx.clearRect(0, 0, W, H);

        // تحديث مناطق الالتصاق بشكل دوري
        if (performance.now() - lastStickUpdate > 500) refreshStickZones();

        const t = performance.now() * 0.001;

        for (let i = 0; i < snowParticles.length; i++) {
            const p = snowParticles[i];

            if (p.stuck) {
                // ندقة ملتصقة تنزلق ببطء
                p.y += p.stickSlideSpeed;
                p.stuckLife += 1;
                if (p.y > p.stickBottomY + 12 || p.stuckLife > 400) {
                    // إعادة تعيين
                    p.stuck = false;
                    p.y = -10;
                    p.x = Math.random() * W;
                    p.stuckLife = 0;
                }
            } else {
                // سقوط طبيعي مع تمايل
                p.y += p.speed;
                p.x += p.drift + Math.sin(t * 1.5 + p.swayPhase) * p.swayAmp * 0.3;

                // فحص الالتصاق
                for (const z of stickZones) {
                    if (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y - 3 && p.y <= z.y + 3) {
                        // فرصة الالتصاق (90% للالتصاق، 10% يمر)
                        if (Math.random() < 0.9) {
                            p.stuck = true;
                            p.stickBottomY = z.y + z.h;
                            p.speed *= 0.5; // يحتفظ بسرعته للانزلاق
                            break;
                        }
                    }
                }

                // إعادة تعيين عند الخروج
                if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; p.stuck = false; p.stuckLife = 0; }
                if (p.x > W + 10) p.x = -10;
                if (p.x < -10) p.x = W + 10;
            }

            // رسم الندقة
            ctx.save();
            ctx.globalAlpha = p.opacity;
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = 'rgba(220,235,255,0.9)';
            ctx.shadowBlur = p.r * 2.5;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            // لمعة صغيرة
            ctx.globalAlpha = p.opacity * 0.7;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        snowRaf = requestAnimationFrame(drawSnow);
    }

    function startSnow() {
        if (snowActive) return;
        snowActive = true;
        initSnow();
        drawSnow();
    }
    function stopSnow() {
        snowActive = false;
        if (snowRaf) cancelAnimationFrame(snowRaf);
        snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    }

    // ==================== 🌫️ نظام الضباب ====================
    const fogCtx = fogCanvas.getContext('2d');
    let fogActive = false;
    let fogRaf = null;
    let fogLayers = [];

    function initFog() {
        fogCanvas.width = window.innerWidth;
        fogCanvas.height = window.innerHeight;
        const W = fogCanvas.width, H = fogCanvas.height;
        fogLayers = [];
        for (let i = 0; i < CFG.fogLayers; i++) {
            fogLayers.push({
                x: Math.random() * W,
                y: H * (0.55 + Math.random() * 0.45),
                r: 180 + Math.random() * 260,
                vx: (Math.random() - 0.5) * 0.35,
                vy: -0.05 + Math.random() * 0.1,
                opacity: 0.05 + Math.random() * 0.08,
                phase: Math.random() * Math.PI * 2
            });
        }
    }

    function drawFog() {
        if (!fogActive) return;
        const ctx = fogCtx;
        const W = fogCanvas.width, H = fogCanvas.height;
        ctx.clearRect(0, 0, W, H);
        const t = performance.now() * 0.0004;

        // تطبيق blur على الضباب لرسم واقعي (يدعمه معظم المتصفحات)
        if (ctx.filter !== undefined) ctx.filter = 'blur(28px)';

        for (const f of fogLayers) {
            f.x += f.vx + Math.sin(t + f.phase) * 0.4;
            f.y += f.vy;
            if (f.x > W + f.r) f.x = -f.r;
            if (f.x < -f.r) f.x = W + f.r;
            if (f.y < H * 0.4) { f.y = H * 0.5; }
            if (f.y > H + f.r * 0.5) f.y = H * 0.9;

            const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
            grad.addColorStop(0, `rgba(210,225,245,${f.opacity})`);
            grad.addColorStop(0.4, `rgba(200,215,235,${f.opacity * 0.6})`);
            grad.addColorStop(1, 'rgba(190,205,225,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
        }
        if (ctx.filter !== undefined) ctx.filter = 'none';

        fogRaf = requestAnimationFrame(drawFog);
    }

    function startFog() {
        if (fogActive) return;
        fogActive = true;
        initFog();
        drawFog();
    }
    function stopFog() {
        fogActive = false;
        if (fogRaf) cancelAnimationFrame(fogRaf);
        fogCtx.clearRect(0, 0, fogCanvas.width, fogCanvas.height);
    }

    window.addEventListener('resize', () => {
        if (snowActive) initSnow();
        if (fogActive) initFog();
        lastStickUpdate = 0; // refresh zones
    });

    // ==================== 🎵 نظام الموسيقى ====================
    const audio = new Audio();
    audio.preload = 'none';
    audio.crossOrigin = 'anonymous';
    let musicMode = 'none'; // 'radio' | 'preview' | 'none'

    const RADIO_STATIONS = [
        { name: '🎷 Groove Salad', url: 'https://ice1.somafm.com/groovesalad-128-mp3', genre: 'Chill' },
        { name: '🎸 Indie Pop', url: 'https://ice1.somafm.com/indiepop-128-mp3', genre: 'Indie' },
        { name: '🌙 Lush', url: 'https://ice1.somafm.com/lush-128-mp3', genre: 'Mellow' },
        { name: '🚀 Drone Zone', url: 'https://ice1.somafm.com/dronezone-128-mp3', genre: 'Ambient' },
        { name: '🤖 DEF CON', url: 'https://ice1.somafm.com/defcon-128-mp3', genre: 'Electronic' },
        { name: '💿 Fluid', url: 'https://ice1.somafm.com/fluid-128-mp3', genre: 'Hip-Hop' },
        { name: '🎹 Deep Space One', url: 'https://ice1.somafm.com/deepspaceone-128-mp3', genre: 'Space' },
        { name: '🎺 Secret Agent', url: 'https://ice1.somafm.com/secretagent-128-mp3', genre: 'Spy Jazz' }
    ];

    function updateMiniPlayer() {
        const label = document.getElementById('dheebMusicLabel');
        const btn = document.getElementById('dheebMusicStop');
        if (!label) return;
        if (musicMode === 'radio' && state.lastRadio) {
            label.textContent = state.lastRadio.name;
        } else if (musicMode === 'preview' && state.lastTrack) {
            label.textContent = `${state.lastTrack.trackName} — ${state.lastTrack.artistName}`;
        } else {
            label.textContent = '🎵';
        }
        const isPaused = audio.paused;
        musicMini.classList.toggle('paused', isPaused);
        btn.textContent = isPaused ? '▶' : '⏸';
        musicMini.classList.toggle('show', musicMode !== 'none');
        document.getElementById('dheebMusicBtn').classList.toggle('active', musicMode !== 'none' && !isPaused);
    }

    function playRadio(station) {
        musicMode = 'radio';
        state.lastRadio = station;
        audio.src = station.url;
        audio.load();
        audio.play().then(() => {
            state.musicOn = true;
            saveState();
            updateMiniPlayer();
        }).catch(err => console.warn('radio play failed', err));
    }

    function playPreview(track) {
        musicMode = 'preview';
        state.lastTrack = {
            trackName: track.trackName,
            artistName: track.artistName,
            previewUrl: track.previewUrl,
            artworkUrl: track.artworkUrl100
        };
        audio.src = track.previewUrl;
        audio.load();
        audio.play().then(() => {
            state.musicOn = true;
            saveState();
            updateMiniPlayer();
        }).catch(err => console.warn('preview play failed', err));
    }

    function stopMusic() {
        audio.pause();
        audio.src = '';
        audio.load();
        musicMode = 'none';
        state.musicOn = false;
        state.lastRadio = null;
        state.lastTrack = null;
        saveState();
        updateMiniPlayer();
    }

    function togglePause() {
        if (audio.paused) {
            audio.play().catch(() => {});
        } else {
            audio.pause();
        }
        updateMiniPlayer();
    }

    audio.addEventListener('playing', updateMiniPlayer);
    audio.addEventListener('pause', updateMiniPlayer);
    audio.addEventListener('ended', () => {
        if (musicMode === 'preview') {
            // إعادة تشغيل تلقائي (loop للمعاينة)
            audio.play().catch(() => {});
        }
    });
    audio.addEventListener('error', () => {
        console.warn('audio error for', audio.src);
        if (musicMode === 'radio') {
            // محاولة إعادة تشغيل الراديو بعد 3 ثوان
            setTimeout(() => { if (musicMode === 'radio' && audio.src) audio.play().catch(() => {}); }, 3000);
        }
    });

    // ==================== 📺 نظام القنوات ====================
    const CHANNELS = [
        { name: 'NASA TV', url: 'https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8', cat: 'Science' },
        { name: 'Red Bull TV', url: 'https://rbmn-live.akamaized.net/hls/live/590964/BoRB-AT/master.m3u8', cat: 'Sports' },
        { name: 'DW English', url: 'https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/index.m3u8', cat: 'News' },
        { name: 'France 24 EN', url: 'https://static.france24.com/live/F24_EN_LO_HLS/live_web.m3u8', cat: 'News' },
        { name: 'Al Jazeera EN', url: 'https://live-hls-web-aje.getaj.net/AJE/index.m3u8', cat: 'News' },
        { name: 'TRT World', url: 'https://tv-trtworld.medya.trt.com.tr/master.m3u8', cat: 'News' },
        { name: 'Bloomberg TV', url: 'https://bloomberg.com/media-manifest/streams/us.m3u8', cat: 'Business' },
        { name: 'Euronews EN', url: 'https://rakuten-euronews-1-eu.rakuten.wurl.tv/playlist.m3u8', cat: 'News' },
        { name: 'NHK World', url: 'https://master-uwl-nhkworld-1.uwl.nhkworld.co.jp/nhkworld-en.m3u8', cat: 'Culture' }
    ];

    let hlsInstance = null;
    let hlsLoadingPromise = null;

    function loadHlsLibrary() {
        if (window.Hls) return Promise.resolve();
        if (hlsLoadingPromise) return hlsLoadingPromise;
        hlsLoadingPromise = new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = CFG.hlsCdn;
            s.onload = () => resolve();
            s.onerror = () => { hlsLoadingPromise = null; reject(new Error('HLS load failed')); };
            document.head.appendChild(s);
        });
        return hlsLoadingPromise;
    }

    async function playChannel(ch) {
        const video = document.getElementById('dheebVideoPlayer');
        const status = document.getElementById('dheebVideoStatus');
        if (!video) return;

        if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
        video.pause();
        video.removeAttribute('src');
        video.load();

        status.textContent = `⏳ جاري تحميل ${ch.name}...`;
        status.classList.remove('error');

        try {
            await loadHlsLibrary();
        } catch (e) {
            status.textContent = '❌ فشل تحميل مكتبة البث';
            status.classList.add('error');
            return;
        }

        if (window.Hls && window.Hls.isSupported()) {
            hlsInstance = new window.Hls({
                lowLatencyMode: true,
                maxBufferLength: 15,
                maxMaxBufferLength: 30,
                enableWorker: true,
                backBufferLength: 30
            });
            hlsInstance.loadSource(ch.url);
            hlsInstance.attachMedia(video);
            hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, () => {
                status.textContent = `✅ ${ch.name}`;
                video.play().catch(() => {
                    status.textContent = `🔇 اضغط على الفيديو للتشغيل`;
                });
            });
            hlsInstance.on(window.Hls.Events.ERROR, (evt, data) => {
                if (data.fatal) {
                    switch (data.type) {
                        case window.Hls.ErrorTypes.NETWORK_ERROR:
                            status.textContent = `⚠️ خطأ شبكة — إعادة محاولة...`;
                            hlsInstance.startLoad();
                            break;
                        case window.Hls.ErrorTypes.MEDIA_ERROR:
                            status.textContent = `⚠️ خطأ وسائط — إصلاح...`;
                            hlsInstance.recoverMediaError();
                            break;
                        default:
                            status.textContent = `❌ فشل البث`;
                            status.classList.add('error');
                            hlsInstance.destroy();
                            hlsInstance = null;
                    }
                }
            });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            // Safari native HLS
            video.src = ch.url;
            video.addEventListener('loadedmetadata', () => {
                status.textContent = `✅ ${ch.name}`;
                video.play().catch(() => {});
            }, { once: true });
        } else {
            status.textContent = '❌ المتصفح لا يدعم البث المباشر';
            status.classList.add('error');
        }
    }

    // ==================== 🪟 بناء النوافذ ====================
    function createPanel(id, title, bodyHtml) {
        const p = document.createElement('div');
        p.id = id; p.className = 'dheebPanel';
        p.innerHTML = `
            <div class="dheebPanel-header">
                <div class="dheebPanel-title">${title}</div>
                <button class="dheebPanel-close" aria-label="إغلاق">×</button>
            </div>
            <div class="dheebPanel-body">${bodyHtml}</div>
        `;
        p.querySelector('.dheebPanel-close').onclick = () => p.classList.remove('show');
        p.addEventListener('click', e => { if (e.target === p) p.classList.remove('show'); });
        document.body.appendChild(p);
        return p;
    }

    // 📺 لوحة القنوات
    const tvPanel = createPanel('dheebTvPanel', '📺 قنوات عالمية مباشرة',
        `<video id="dheebVideoPlayer" controls playsinline></video>
         <div id="dheebVideoStatus"></div>
         <div id="dheebChannelList"></div>`
    );
    CHANNELS.forEach(ch => {
        const b = document.createElement('button');
        b.className = 'dheebChBtn';
        b.innerHTML = `<div>${ch.name}</div><div style="font-size:10px;opacity:0.7;margin-top:2px;">${ch.cat}</div>`;
        b.onclick = () => {
            document.querySelectorAll('.dheebChBtn').forEach(x => x.classList.remove('active'));
            b.classList.add('active');
            playChannel(ch);
        };
        document.getElementById('dheebChannelList').appendChild(b);
    });

    // 🎵 لوحة الموسيقى
    const musicPanel = createPanel('dheebMusicPanel', '🎵 الموسيقى والأغاني',
        `<div class="dheebTabRow">
            <button class="dheebTab active" data-tab="search">🔍 بحث الأغاني</button>
            <button class="dheebTab" data-tab="radio">📻 راديو مباشر</button>
         </div>
         <div id="dheebSearchPane">
            <input type="text" id="dheebMusicSearch" placeholder="ابحث عن مغني أو أغنية... (مثال: فيروز، Fairuz، Adele)" autocomplete="off">
            <div id="dheebSearchResults"></div>
         </div>
         <div id="dheebRadioPane" style="display:none;">
            <div class="dheebRadioGrid" id="dheebRadioList"></div>
         </div>`
    );

    // بناء قائمة الراديو
    RADIO_STATIONS.forEach(st => {
        const b = document.createElement('button');
        b.className = 'dheebRadioBtn';
        b.innerHTML = `<div>${st.name}</div><div style="font-size:10px;opacity:0.7;margin-top:2px;">${st.genre}</div>`;
        b.onclick = () => {
            document.querySelectorAll('.dheebRadioBtn').forEach(x => x.classList.remove('active'));
            b.classList.add('active');
            playRadio(st);
        };
        document.getElementById('dheebRadioList').appendChild(b);
    });

    // تبويبات
    document.querySelectorAll('.dheebTab').forEach(tab => {
        tab.onclick = () => {
            document.querySelectorAll('.dheebTab').forEach(x => x.classList.remove('active'));
            tab.classList.add('active');
            const which = tab.dataset.tab;
            document.getElementById('dheebSearchPane').style.display = which === 'search' ? '' : 'none';
            document.getElementById('dheebRadioPane').style.display = which === 'radio' ? '' : 'none';
        };
    });

    // بحث iTunes
    let searchTimeout = null;
    let currentResults = [];

    async function searchMusic(query) {
        const resultsBox = document.getElementById('dheebSearchResults');
        if (!query.trim()) {
            resultsBox.innerHTML = '';
            return;
        }
        resultsBox.innerHTML = `<div style="text-align:center;padding:20px;color:#c9a45c;font-weight:700;">⏳ جاري البحث...</div>`;
        try {
            const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=25&entity=song`;
            const r = await fetch(url);
            const data = await r.json();
            currentResults = data.results || [];
            renderSearchResults(currentResults);
        } catch (e) {
            resultsBox.innerHTML = `<div style="text-align:center;padding:20px;color:#c9302c;">❌ فشل البحث. تحقق من اتصالك.</div>`;
        }
    }

    function renderSearchResults(results) {
        const resultsBox = document.getElementById('dheebSearchResults');
        if (!results.length) {
            resultsBox.innerHTML = `<div style="text-align:center;padding:20px;color:#888;">لا نتائج</div>`;
            return;
        }
        resultsBox.innerHTML = '';
        results.forEach(track => {
            if (!track.previewUrl) return;
            const div = document.createElement('div');
            div.className = 'dheebTrack';
            div.innerHTML = `
                <img src="${track.artworkUrl100}" alt="" loading="lazy">
                <div class="info">
                    <div class="title">${escapeHtml(track.trackName)}</div>
                    <div class="artist">${escapeHtml(track.artistName)}</div>
                </div>
                <div class="playIcon">▶</div>
            `;
            div.onclick = () => {
                document.querySelectorAll('.dheebTrack').forEach(x => x.classList.remove('playing'));
                div.classList.add('playing');
                playPreview(track);
            };
            resultsBox.appendChild(div);
        });
    }

    function escapeHtml(str) {
        const d = document.createElement('div');
        d.textContent = str || '';
        return d.innerHTML;
    }

    document.getElementById('dheebMusicSearch').addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const val = e.target.value;
        searchTimeout = setTimeout(() => searchMusic(val), 500);
    });

    // ==================== 📱 نظام الريلز اللانهائي ====================
    const REEL_POOL = [
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', title: '🐰 الأرنب الكبير', author: 'Blender Foundation' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', title: '🐘 حلم الفيلة', author: 'Blender Foundation' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', title: '🔥 أكبر النيران', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', title: '✈️ أكبر الهروب', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', title: '🎉 أكبر المرح', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', title: '🚗 أكبر القيادة', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', title: '💥 أكبر الانهيارات', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', title: '🗡️ سينتل', author: 'Blender Foundation' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4', title: '🚙 سوبارو', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', title: '🤖 دموع الفولاذ', author: 'Blender Foundation' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4', title: '🚘 فولكسفاغن', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4', title: '🏁 Bullrun', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4', title: '💰 سيارة بألف', author: 'Google' }
    ];
    const MAX_REEL_SLIDES = 60;

    const reelsView = document.createElement('div');
    reelsView.id = 'dheebReelsView';
    reelsView.innerHTML = `
        <div id="dheebReelsHeader">
            <div id="dheebReelsTitle">📱 ريلز</div>
            <button id="dheebReelsClose" aria-label="إغلاق">×</button>
        </div>
        <div id="dheebReelsScroll"></div>
        <div id="dheebReelsHint">↕ اسحب للتنقل</div>
        <div id="dheebReelsLoader">⏳ جاري تحميل المزيد...</div>
    `;
    document.body.appendChild(reelsView);
    const reelsScroll = document.getElementById('dheebReelsScroll');

    let reelSlideCount = 0;
    let reelObserver = null;
    let reelPoolIdx = 0;

    function buildReelSlide() {
        const reel = REEL_POOL[reelPoolIdx % REEL_POOL.length];
        reelPoolIdx++;

        const slide = document.createElement('div');
        slide.className = 'dheebReelSlide';

        const video = document.createElement('video');
        video.src = reel.url;
        video.loop = true;
        video.playsInline = true;
        video.muted = true; // ← الحل لمشكلة autoplay
        video.preload = 'metadata';
        video.setAttribute('webkit-playsinline', '');
        slide.appendChild(video);

        const overlay = document.createElement('div');
        overlay.className = 'dheebReelOverlay';
        slide.appendChild(overlay);

        const info = document.createElement('div');
        info.className = 'dheebReelInfo';
        info.innerHTML = `
            <div class="title">${escapeHtml(reel.title)}</div>
            <div class="meta">by ${escapeHtml(reel.author)} · #${reelSlideCount + 1}</div>
        `;
        slide.appendChild(info);

        const actions = document.createElement('div');
        actions.className = 'dheebReelActions';
        const likeCount = Math.floor(Math.random() * 900) + 100;
        const commentCount = Math.floor(Math.random() * 80) + 5;
        actions.innerHTML = `
            <button class="dheebReelAction" data-action="like">
                <div class="icon">♥</div>
                <div class="count">${likeCount}</div>
            </button>
            <button class="dheebReelAction" data-action="comment">
                <div class="icon">💬</div>
                <div class="count">${commentCount}</div>
            </button>
            <button class="dheebReelAction" data-action="share">
                <div class="icon">↗</div>
                <div class="count">Share</div>
            </button>
            <button class="dheebReelAction" data-action="mute">
                <div class="icon">🔇</div>
                <div class="count">صوت</div>
            </button>
        `;
        slide.appendChild(actions);

        // أحداث الأزرار
        actions.querySelector('[data-action="like"]').addEventListener('click', function() {
            this.classList.toggle('liked');
            const countEl = this.querySelector('.count');
            let n = parseInt(countEl.textContent);
            countEl.textContent = this.classList.contains('liked') ? n + 1 : n - 1;
        });
        actions.querySelector('[data-action="comment"]').addEventListener('click', () => {
            // يمكن إضافة drawer للتعليقات لاحقاً
            const c = actions.querySelector('[data-action="comment"] .count');
            c.textContent = parseInt(c.textContent) + 1;
        });
        actions.querySelector('[data-action="share"]').addEventListener('click', async function() {
            if (navigator.share) {
                try { await navigator.share({ title: reel.title, url: reel.url }); } catch (e) {}
            } else {
                try { await navigator.clipboard.writeText(reel.url); alert('✅ تم نسخ الرابط'); } catch (e) {}
            }
        });
        actions.querySelector('[data-action="mute"]').addEventListener('click', function() {
            video.muted = !video.muted;
            this.querySelector('.icon').textContent = video.muted ? '🔇' : '🔊';
        });

        reelsScroll.appendChild(slide);
        reelSlideCount++;
        return slide;
    }

    function setupReelObserver(slide) {
        if (!reelObserver) {
            reelObserver = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    const video = entry.target.querySelector('video');
                    if (!video) return;
                    if (entry.isIntersecting) {
                        video.currentTime = 0;
                        video.play().catch(() => {});
                    } else {
                        video.pause();
                    }
                });
            }, { threshold: 0.6, root: reelsScroll });
        }
        reelObserver.observe(slide);
    }

    function appendReelSlides(count) {
        const scrollBottom = reelsScroll.scrollTop + reelsScroll.clientHeight;
        const nearBottom = (reelsScroll.scrollHeight - scrollBottom) < 1500;

        for (let i = 0; i < count; i++) {
            if (reelSlideCount >= MAX_REEL_SLIDES) {
                // إزالة القديمة من الأعلى (للحفاظ على الأداء)
                const first = reelsScroll.firstElementChild;
                if (first) {
                    const video = first.querySelector('video');
                    if (video) video.pause();
                    if (reelObserver) reelObserver.unobserve(first);
                    const removedHeight = first.offsetHeight;
                    reelsScroll.removeChild(first);
                    reelsScroll.scrollTop -= removedHeight;
                    reelSlideCount--;
                }
            }
            const slide = buildReelSlide();
            setupReelObserver(slide);
        }
    }

    // مراقبة التمرير للتحميل اللانهائي
    let scrollLoadTimeout = null;
    reelsScroll.addEventListener('scroll', () => {
        clearTimeout(scrollLoadTimeout);
        scrollLoadTimeout = setTimeout(() => {
            const remaining = reelsScroll.scrollHeight - reelsScroll.scrollTop - reelsScroll.clientHeight;
            if (remaining < 1200) {
                const loader = document.getElementById('dheebReelsLoader');
                loader.classList.add('show');
                setTimeout(() => {
                    appendReelSlides(2);
                    loader.classList.remove('show');
                }, 200);
            }
        }, 100);
    });

    // إغلاق الريلز
    document.getElementById('dheebReelsClose').onclick = () => {
        reelsView.classList.remove('show');
        reelsScroll.querySelectorAll('video').forEach(v => v.pause());
        if (reelObserver) { reelObserver.disconnect(); reelObserver = null; }
    };

    function openReels() {
        reelsView.classList.add('show');
        reelsScroll.innerHTML = '';
        reelSlideCount = 0;
        reelPoolIdx = 0;
        if (reelObserver) { reelObserver.disconnect(); reelObserver = null; }
        // ابدأ بـ 3 سلايدات
        appendReelSlides(3);
        // شغّل الأول
        setTimeout(() => {
            const firstVideo = reelsScroll.querySelector('video');
            if (firstVideo) firstVideo.play().catch(() => {});
        }, 200);
    }

    // ==================== 🎅 بابا نويل: ظهور دوري ====================
    let santaTimer = null;
    function scheduleSanta() {
        clearTimeout(santaTimer);
        santaTimer = setTimeout(() => {
            if (state.christmas) {
                santaEl.classList.add('peek');
                setTimeout(() => santaEl.classList.remove('peek'), 6000);
            }
            scheduleSanta();
        }, 30000 + Math.random() * 20000);
    }
    // ظهور أول بعد 8 ثوان
    setTimeout(() => {
        if (state.christmas) {
            santaEl.classList.add('peek');
            setTimeout(() => santaEl.classList.remove('peek'), 6000);
        }
        scheduleSanta();
    }, 8000);

    // ==================== تطبيق/إلغاء الأجواء ====================
    function applyChristmas() {
        const btn = document.getElementById('dheebChristmasBtn');
        if (state.christmas) {
            topGlow.style.display = '';
            topHalo.style.display = '';
            fogVignette.style.display = '';
            fogCanvas.style.display = '';
            snowCanvas.style.display = '';
            startSnow();
            startFog();
            btn.classList.add('active');
        } else {
            topGlow.style.display = 'none';
            topHalo.style.display = 'none';
            fogVignette.style.display = 'none';
            fogCanvas.style.display = 'none';
            snowCanvas.style.display = 'none';
            stopSnow();
            stopFog();
            santaEl.classList.remove('peek');
            btn.classList.remove('active');
        }
    }

    // ==================== 🖱️ معالجات الأزرار ====================
    document.getElementById('dheebTvBtn').onclick = () => {
        tvPanel.classList.toggle('show');
        musicPanel.classList.remove('show');
    };
    document.getElementById('dheebMusicBtn').onclick = () => {
        musicPanel.classList.toggle('show');
        tvPanel.classList.remove('show');
    };
    document.getElementById('dheebMusicStop').onclick = togglePause;
    document.getElementById('dheebReelsBtn').onclick = openReels;
    document.getElementById('dheebChristmasBtn').onclick = () => {
        state.christmas = !state.christmas;
        saveState();
        applyChristmas();
    };

    // إغلاق النوافذ بمفتاح ESC
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            tvPanel.classList.remove('show');
            musicPanel.classList.remove('show');
            if (reelsView.classList.contains('show')) {
                document.getElementById('dheebReelsClose').click();
            }
        }
    });

    // ==================== الإقلاع ====================
    applyChristmas();

    // استرجاع الموسيقى المحفوظة
    if (state.musicOn && state.lastRadio) {
        // نشغّل الراديو تلقائياً (قد يحتاج تفاعل مستخدم)
        const tryPlay = () => {
            if (!state.musicOn) return;
            audio.src = state.lastRadio.url;
            audio.load();
            audio.play().then(() => {
                musicMode = 'radio';
                updateMiniPlayer();
            }).catch(() => {
                // لم يبدأ — ننتظر أول تفاعل
                const onFirstClick = () => {
                    if (state.musicOn && !audio.src) {
                        audio.src = state.lastRadio.url;
                        audio.load();
                        audio.play().then(() => {
                            musicMode = 'radio';
                            updateMiniPlayer();
                        }).catch(() => {});
                    }
                    document.removeEventListener('click', onFirstClick, true);
                };
                document.addEventListener('click', onFirstClick, true);
            });
        };
        // نحاول فوراً
        setTimeout(tryPlay, 1000);
    }

    // تحديث stick zones بعد أي حركة أو تحميل
    const mutationObs = new MutationObserver(() => {
        if (snowActive) lastStickUpdate = 0;
    });
    mutationObs.observe(document.body, { childList: true, subtree: true });

    console.log('🎄 Dheeb Entertainment v4 — Professional Edition loaded');
})();