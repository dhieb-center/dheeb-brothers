// ============================================================
// 🎄 entertainment.js v5 — Complete Professional Edition
// أضف قبل </body>: <script src="entertainment.js"></script>
// ============================================================
(function () {
    'use strict';
    if (window.__DHEEB_FUN_LOADED__) return;
    window.__DHEEB_FUN_LOADED__ = true;

    // ==================== الإعدادات ====================
    const CFG = {
        storageKey: 'dheeb_fun_v5',
        sessionKey: 'dheeb_music_session_v5',
        matchDismissKey: 'dheeb_matches_dismissed',
        emojiCdn: 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/',
        hlsCdns: [
            'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js',
            'https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.5.17/hls.min.js'
        ],
        snowCount: 200,
        sessionMaxAge: 30 * 60 * 1000,
        matchRefresh: 60000,
        newsRefresh: 120000
    };

    const state = {
        christmas: true,
        musicOn: false,
        lastRadio: null,
        lastTrack: null,
        matchesDismissed: false,
        newsDismissed: false
    };
    try { Object.assign(state, JSON.parse(localStorage.getItem(CFG.storageKey) || '{}')); } catch (e) {}
    const saveState = () => { try { localStorage.setItem(CFG.storageKey, JSON.stringify(state)); } catch (e) {} };

    // ==================== 🎨 CSS ====================
    const css = `
    /* إضاءة علوية مخفية */
    #dheebTopGlow {
        position: fixed; top: 0; left: 0; right: 0; height: 3px;
        background: linear-gradient(90deg, transparent 0%, rgba(201,164,92,0.85) 30%, rgba(255,215,0,1) 50%, rgba(201,164,92,0.85) 70%, transparent 100%);
        box-shadow: 0 0 18px rgba(255,215,0,0.75), 0 0 45px rgba(201,164,92,0.45);
        z-index: 9997; pointer-events: none;
        animation: dheebTopGlowBreathe 5s ease-in-out infinite;
    }
    @keyframes dheebTopGlowBreathe {
        0%,100% { opacity: 0.75; } 50% { opacity: 1; }
    }
    #dheebTopHalo {
        position: fixed; top: 0; left: 0; right: 0; height: 220px;
        background: linear-gradient(180deg, rgba(255,215,0,0.05) 0%, rgba(201,164,92,0.02) 40%, transparent 100%);
        z-index: 9996; pointer-events: none;
    }
    /* زوايا متوهجة */
    #dheebHiddenLights { position: fixed; inset: 0; pointer-events: none; z-index: 9983; overflow: hidden; }
    #dheebHiddenLights .corner {
        position: absolute; width: 340px; height: 340px; border-radius: 50%;
        background: radial-gradient(circle, rgba(255,215,0,0.10) 0%, rgba(201,164,92,0.05) 35%, transparent 70%);
        animation: dheebCornerPulse 7s ease-in-out infinite; will-change: opacity, transform;
    }
    #dheebHiddenLights .corner.tl { top: -170px; left: -170px; }
    #dheebHiddenLights .corner.tr { top: -170px; right: -170px; animation-delay: 2s; }
    #dheebHiddenLights .corner.bl { bottom: -170px; left: -170px; animation-delay: 4s; }
    #dheebHiddenLights .corner.br { bottom: -170px; right: -170px; animation-delay: 1s; }
    @keyframes dheebCornerPulse { 0%,100% { opacity: 0.35; transform: scale(0.92); } 50% { opacity: 1; transform: scale(1.06); } }

    /* كانفسات */
    #dheebFrameLightsCanvas, #dheebFogCanvas, #dheebSnowCanvas {
        position: fixed; inset: 0; pointer-events: none; width: 100%; height: 100%;
    }
    #dheebFogCanvas { z-index: 9985; }
    #dheebSnowCanvas { z-index: 9988; }
    #dheebFrameLightsCanvas { z-index: 9984; }
    #dheebFogVignette {
        position: fixed; left: 0; right: 0; bottom: 0; height: 45vh;
        background: linear-gradient(180deg, transparent 0%, rgba(200,215,235,0.04) 35%, rgba(190,210,235,0.08) 70%, rgba(180,200,225,0.14) 100%);
        pointer-events: none; z-index: 9983; filter: blur(30px);
        animation: dheebFogDrift 14s ease-in-out infinite alternate;
    }
    @keyframes dheebFogDrift { 0% { transform: translateX(-2%); } 100% { transform: translateX(2%); } }

    /* 🎅 بابا نويل SVG */
    #dheebSanta {
        position: fixed; bottom: -10px; left: 20px; width: 100px; height: 130px;
        z-index: 9989; pointer-events: none;
        transform: translateY(180px) scale(0.85); opacity: 0;
        transition: transform 0.9s cubic-bezier(0.34,1.56,0.64,1), opacity 0.5s;
        filter: drop-shadow(0 8px 18px rgba(0,0,0,0.45));
    }
    #dheebSanta.peek { transform: translateY(-8px) scale(1) rotate(-4deg); opacity: 1; }
    #dheebSanta svg { width: 100%; height: 100%; display: block; }
    #dheebSanta .santa-body { animation: santaBob 3.4s ease-in-out infinite; transform-origin: 50% 100%; }
    #dheebSanta .santa-head { animation: santaNod 2.8s ease-in-out infinite; transform-origin: 50% 100%; }
    @keyframes santaBob { 0%,100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-4px) rotate(2deg); } }
    @keyframes santaNod { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }

    /* أزرار FAB */
    #dheebFunFab {
        position: fixed; bottom: 22px; right: 22px; z-index: 9998;
        display: flex; flex-direction: column; gap: 14px;
        font-family: 'Cairo', sans-serif;
    }
    #dheebFunFab .fab {
        position: relative; width: 52px; height: 52px; border-radius: 50%;
        border: 1.5px solid rgba(201,164,92,0.6);
        background: linear-gradient(160deg, #2a0a10 0%, #4a1118 55%, #3a0d13 100%);
        color: #ead8ad; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 2px 8px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,255,255,0.15), inset 0 -2px 4px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,215,0,0.08);
        transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s;
        padding: 0;
    }
    #dheebFunFab .fab::after {
        content: ''; position: absolute; inset: -14px; border-radius: 50%;
        background: radial-gradient(circle, rgba(201,164,92,0.35) 0%, rgba(201,164,92,0.12) 45%, transparent 70%);
        z-index: -1; pointer-events: none;
        animation: dheebFabGlow 3s ease-in-out infinite;
    }
    @keyframes dheebFabGlow { 0%,100% { opacity: 0.5; transform: scale(0.94); } 50% { opacity: 1; transform: scale(1.06); } }
    #dheebFunFab .fab:hover {
        transform: translateY(-3px) scale(1.06);
        box-shadow: 0 2px 10px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.2), inset 0 -2px 4px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,215,0,0.4), 0 0 22px rgba(255,215,0,0.35);
    }
    #dheebFunFab .fab.active { background: linear-gradient(160deg, #c9a45c, #ead8ad); color: #4a1118; border-color: #fff3c4; }
    #dheebFunFab .fab.active::after { background: radial-gradient(circle, rgba(255,215,0,0.7) 0%, rgba(255,215,0,0.25) 45%, transparent 70%); }
    #dheebFunFab .fab img { width: 26px; height: 26px; pointer-events: none; }

    /* المشغل المصغر */
    #dheebMusicMini {
        position: fixed; bottom: 300px; right: 22px; z-index: 9997;
        background: rgba(26,8,12,0.92); border: 1px solid rgba(201,164,92,0.5);
        border-radius: 14px; padding: 8px 12px; color: #ead8ad;
        font-family: 'Cairo', sans-serif; font-size: 12px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.6), 0 0 20px rgba(201,164,92,0.2);
        display: none; align-items: center; gap: 10px; min-width: 200px; max-width: 240px;
        backdrop-filter: blur(8px);
    }
    #dheebMusicMini.show { display: flex; }
    #dheebMusicMini .eq { display: flex; gap: 2px; align-items: flex-end; height: 20px; }
    #dheebMusicMini .eq span { width: 3px; background: linear-gradient(180deg, #ffd700, #c9a45c); border-radius: 2px; animation: dheebEq 0.9s ease-in-out infinite; }
    #dheebMusicMini .eq span:nth-child(2) { animation-delay: 0.1s; }
    #dheebMusicMini .eq span:nth-child(3) { animation-delay: 0.2s; }
    #dheebMusicMini .eq span:nth-child(4) { animation-delay: 0.3s; }
    @keyframes dheebEq { 0%,100% { height: 35%; } 50% { height: 100%; } }
    #dheebMusicMini.paused .eq span { animation-play-state: paused; opacity: 0.3; }
    #dheebMusicMini .label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    #dheebMusicMini button { background: none; border: none; color: #ead8ad; cursor: pointer; font-size: 18px; padding: 0; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; }
    #dheebMusicMini button:hover { color: #ffd700; }

    /* النوافذ */
    .dheebPanel {
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) scale(0.94);
        width: 92%; max-width: 780px; max-height: 88vh;
        background: linear-gradient(160deg, #fdfaf3 0%, #f5eedb 100%);
        border: 2px solid #c9a45c; border-radius: 20px; padding: 20px;
        z-index: 10002; font-family: 'Cairo', sans-serif;
        box-shadow: 0 25px 70px rgba(0,0,0,0.75), 0 0 50px rgba(201,164,92,0.35);
        display: none; flex-direction: column; opacity: 0;
        transition: opacity 0.25s, transform 0.25s;
    }
    .dheebPanel.show { display: flex; opacity: 1; transform: translate(-50%,-50%) scale(1); }
    .dheebPanel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; padding-bottom: 12px; border-bottom: 2px solid rgba(201,164,92,0.4); }
    .dheebPanel-title { font-size: 20px; font-weight: 900; color: #4a1118; }
    .dheebPanel-close { width: 34px; height: 34px; border-radius: 50%; background: #c9302c; color: #fff; border: none; font-size: 20px; cursor: pointer; line-height: 1; }
    .dheebPanel-body { overflow-y: auto; flex: 1; padding-left: 4px; }
    .dheebPanel-body::-webkit-scrollbar { width: 6px; }
    .dheebPanel-body::-webkit-scrollbar-thumb { background: #c9a45c; border-radius: 10px; }

    /* الفيديو والقنوات */
    #dheebVideoPlayer { width: 100%; background: #000; border-radius: 12px; aspect-ratio: 16/9; margin-bottom: 12px; }
    #dheebVideoStatus { text-align: center; font-size: 12px; color: #4a1118; padding: 4px; min-height: 18px; font-weight: 600; }
    #dheebVideoStatus.error { color: #c9302c; }
    #dheebChannelList { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .dheebChBtn {
        background: #fff; border: 1.5px solid rgba(201,164,92,0.5);
        border-radius: 10px; padding: 12px 6px; cursor: pointer;
        font-family: inherit; font-weight: 700; font-size: 12px; color: #4a1118;
        transition: 0.2s; position: relative;
    }
    .dheebChBtn:hover { background: #4a1118; color: #ead8ad; transform: translateY(-2px); }
    .dheebChBtn.active { background: #4a1118; color: #ead8ad; }
    .dheebChBtn.active::after { content: '●'; position: absolute; top: 4px; left: 6px; color: #ff4444; animation: dheebLivePulse 1.2s infinite; }
    @keyframes dheebLivePulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }

    /* البحث الموسيقي */
    #dheebMusicSearch { width: 100%; padding: 12px 16px; border: 1.5px solid rgba(201,164,92,0.5); border-radius: 12px; font-family: inherit; font-size: 14px; margin-bottom: 12px; background: #fff; color: #4a1118; box-sizing: border-box; }
    #dheebMusicSearch:focus { outline: none; border-color: #c9a45c; box-shadow: 0 0 0 3px rgba(201,164,92,0.2); }
    .dheebTrack { display: flex; align-items: center; gap: 12px; padding: 8px 10px; margin-bottom: 6px; background: #fff; border: 1px solid rgba(201,164,92,0.25); border-radius: 10px; cursor: pointer; transition: 0.2s; }
    .dheebTrack:hover { background: #4a1118; color: #ead8ad; border-color: #c9a45c; }
    .dheebTrack.playing { background: #4a1118; color: #ead8ad; border-color: #c9a45c; }
    .dheebTrack img { width: 48px; height: 48px; border-radius: 8px; flex-shrink: 0; }
    .dheebTrack .info { flex: 1; min-width: 0; }
    .dheebTrack .title { font-weight: 700; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dheebTrack .artist { font-size: 11px; opacity: 0.7; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dheebTrack .playIcon { width: 32px; height: 32px; border-radius: 50%; background: rgba(201,164,92,0.2); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
    .dheebTabRow { display: flex; gap: 6px; margin-bottom: 12px; }
    .dheebTab { flex: 1; padding: 10px; border-radius: 10px; border: 1.5px solid rgba(201,164,92,0.4); background: #fff; color: #4a1118; font-family: inherit; font-weight: 700; font-size: 13px; cursor: pointer; transition: 0.2s; }
    .dheebTab.active { background: #4a1118; color: #ead8ad; border-color: #c9a45c; }
    .dheebRadioGrid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .dheebRadioBtn { background: #fff; border: 1.5px solid rgba(201,164,92,0.4); border-radius: 10px; padding: 12px; cursor: pointer; font-family: inherit; font-weight: 700; font-size: 13px; color: #4a1118; text-align: right; transition: 0.2s; }
    .dheebRadioBtn:hover, .dheebRadioBtn.active { background: #4a1118; color: #ead8ad; transform: translateY(-2px); }

    /* 📱 الريلز */
    #dheebReelsView { position: fixed; inset: 0; z-index: 10003; background: #000; display: none; flex-direction: column; }
    #dheebReelsView.show { display: flex; }
    #dheebReelsHeader { position: absolute; top: 0; left: 0; right: 0; padding: 14px 16px; z-index: 10005; display: flex; justify-content: space-between; align-items: center; background: linear-gradient(180deg, rgba(0,0,0,0.7) 0%, transparent 100%); pointer-events: none; }
    #dheebReelsTitle { color: #fff; font-family: 'Cairo', sans-serif; font-weight: 900; font-size: 16px; padding: 6px 14px; background: rgba(74,17,24,0.85); border-radius: 20px; border: 1px solid rgba(201,164,92,0.6); }
    #dheebReelsClose { width: 42px; height: 42px; border-radius: 50%; background: rgba(0,0,0,0.6); color: #fff; border: 1.5px solid rgba(201,164,92,0.5); font-size: 24px; cursor: pointer; pointer-events: auto; display: flex; align-items: center; justify-content: center; }
    #dheebReelsScroll { flex: 1; overflow-y: auto; scroll-snap-type: y mandatory; -webkit-overflow-scrolling: touch; scroll-behavior: smooth; }
    #dheebReelsScroll::-webkit-scrollbar { display: none; }
    .dheebReelSlide { height: 100vh; width: 100%; position: relative; scroll-snap-align: start; scroll-snap-stop: always; display: flex; align-items: center; justify-content: center; background: #000; overflow: hidden; }
    .dheebReelSlide video { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; }
    .dheebReelProgress { position: absolute; top: 0; left: 0; height: 3px; background: #ffd700; width: 0%; z-index: 10004; box-shadow: 0 0 8px rgba(255,215,0,0.8); transition: width 0.2s linear; }
    .dheebReelOverlay { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, transparent 0%, transparent 55%, rgba(0,0,0,0.7) 100%); }
    .dheebReelInfo { position: absolute; bottom: 90px; left: 16px; right: 70px; color: #fff; font-family: 'Cairo', sans-serif; pointer-events: none; }
    .dheebReelInfo .title { font-weight: 900; font-size: 15px; text-shadow: 0 2px 6px rgba(0,0,0,0.9); margin-bottom: 4px; }
    .dheebReelInfo .meta { font-size: 11px; opacity: 0.85; text-shadow: 0 2px 4px rgba(0,0,0,0.9); }
    .dheebReelActions { position: absolute; bottom: 90px; right: 12px; display: flex; flex-direction: column; gap: 18px; pointer-events: auto; z-index: 10004; }
    .dheebReelAction { display: flex; flex-direction: column; align-items: center; gap: 4px; color: #fff; cursor: pointer; background: none; border: none; font-family: inherit; }
    .dheebReelAction .icon { width: 42px; height: 42px; border-radius: 50%; background: rgba(0,0,0,0.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; font-size: 20px; border: 1px solid rgba(255,255,255,0.2); transition: transform 0.2s; }
    .dheebReelAction:hover .icon { transform: scale(1.1); }
    .dheebReelAction.liked .icon { background: #c9302c; border-color: #ff4444; }
    .dheebReelAction .count { font-size: 11px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.9); }
    #dheebReelsHint { position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%); color: #ead8ad; font-family: 'Cairo', sans-serif; font-size: 11px; padding: 6px 14px; background: rgba(74,17,24,0.85); border-radius: 20px; border: 1px solid rgba(201,164,92,0.6); z-index: 10006; animation: dheebHintBounce 1.6s ease-in-out infinite; pointer-events: none; white-space: nowrap; }
    @keyframes dheebHintBounce { 0%,100% { transform: translateX(-50%) translateY(0); } 50% { transform: translateX(-50%) translateY(-6px); } }
    #dheebReelsLoader { position: absolute; bottom: 40px; left: 50%; transform: translateX(-50%); color: #fff; font-size: 12px; font-family: 'Cairo', sans-serif; padding: 8px 16px; background: rgba(0,0,0,0.6); border-radius: 20px; display: none; z-index: 10006; }
    #dheebReelsLoader.show { display: block; }
    .dheebHeartFloat { position: absolute; font-size: 80px; color: #ff3040; pointer-events: none; animation: dheebHeartPop 0.9s ease-out forwards; z-index: 10007; }
    @keyframes dheebHeartPop {
        0% { opacity: 0; transform: translate(-50%, -50%) scale(0.3); }
        30% { opacity: 1; transform: translate(-50%, -50%) scale(1.2); }
        70% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(1.4) translateY(-30px); }
    }

    /* 🏆 نتائج المباريات */
    #dheebMatches {
        position: fixed; top: 14px; left: 50%; transform: translateX(-50%);
        z-index: 9995; max-width: 92%;
        background: linear-gradient(135deg, rgba(26,8,12,0.94), rgba(74,17,24,0.94));
        border: 1.5px solid rgba(201,164,92,0.6); border-radius: 14px;
        padding: 10px 14px; color: #ead8ad;
        font-family: 'Cairo', sans-serif; font-size: 12px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.7), 0 0 25px rgba(201,164,92,0.3);
        backdrop-filter: blur(10px);
        display: none; flex-direction: column; gap: 6px;
        animation: dheebMatchesSlide 0.5s cubic-bezier(0.34,1.56,0.64,1);
    }
    #dheebMatches.show { display: flex; }
    @keyframes dheebMatchesSlide { from { opacity: 0; transform: translateX(-50%) translateY(-30px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
    #dheebMatchesHeader { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding-bottom: 6px; border-bottom: 1px dashed rgba(201,164,92,0.4); }
    #dheebMatchesTitle { font-weight: 900; font-size: 12px; color: #ffd700; }
    #dheebMatchesDismiss { background: none; border: none; color: #ead8ad; cursor: pointer; font-size: 18px; padding: 0; width: 24px; height: 24px; line-height: 1; opacity: 0.7; }
    #dheebMatchesDismiss:hover { opacity: 1; color: #ffd700; }
    #dheebMatchesList { display: flex; flex-direction: column; gap: 6px; max-height: 140px; overflow-y: auto; }
    #dheebMatchesList::-webkit-scrollbar { width: 4px; }
    #dheebMatchesList::-webkit-scrollbar-thumb { background: rgba(201,164,92,0.5); border-radius: 4px; }
    .dheebMatch { display: flex; align-items: center; gap: 8px; padding: 6px 8px; background: rgba(0,0,0,0.3); border-radius: 8px; border: 1px solid rgba(201,164,92,0.2); }
    .dheebMatch .team { flex: 1; display: flex; align-items: center; gap: 6px; min-width: 0; }
    .dheebMatch .team.away { flex-direction: row-reverse; text-align: left; }
    .dheebMatch .badge { width: 22px; height: 22px; object-fit: contain; flex-shrink: 0; border-radius: 50%; background: rgba(255,255,255,0.1); }
    .dheebMatch .badge-fallback { width: 22px; height: 22px; border-radius: 50%; background: linear-gradient(135deg, #c9a45c, #ead8ad); display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 10px; color: #4a1118; flex-shrink: 0; }
    .dheebMatch .name { font-weight: 700; font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dheebMatch .score { font-weight: 900; font-size: 14px; color: #ffd700; padding: 0 4px; flex-shrink: 0; }
    .dheebMatch .score.live { color: #ff4444; }
    .dheebMatch .status { font-size: 9px; color: #ffd700; font-weight: 700; padding: 2px 6px; background: rgba(255,215,0,0.15); border-radius: 4px; flex-shrink: 0; }
    .dheebMatch .status.live { color: #ff4444; background: rgba(255,68,68,0.2); animation: dheebLivePulse 1.2s infinite; }

    /* 📰 شريط الأخبار */
    #dheebNewsBar {
        position: fixed; bottom: 0; left: 0; right: 0;
        z-index: 9994; height: 32px;
        background: linear-gradient(90deg, rgba(26,8,12,0.96), rgba(74,17,24,0.96), rgba(26,8,12,0.96));
        border-top: 1.5px solid rgba(201,164,92,0.5);
        display: none; align-items: center; gap: 8px;
        padding: 0 12px; color: #ead8ad;
        font-family: 'Cairo', sans-serif; font-size: 12px;
        box-shadow: 0 -5px 20px rgba(0,0,0,0.6);
    }
    #dheebNewsBar.show { display: flex; }
    #dheebNewsBar .tag { background: #c9302c; color: #fff; padding: 3px 8px; border-radius: 4px; font-weight: 900; font-size: 10px; flex-shrink: 0; }
    #dheebNewsBar .headline { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; }
    #dheebNewsBar .dismiss { background: none; border: none; color: #ead8ad; cursor: pointer; font-size: 16px; padding: 0; width: 22px; height: 22px; flex-shrink: 0; }
    #dheebNewsBar .dismiss:hover { color: #ffd700; }

    /* استجابة */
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
        #dheebMatches { top: 8px; font-size: 11px; padding: 8px 10px; max-width: 96%; }
        #dheebMatchesList { max-height: 100px; }
        .dheebMatch .name { font-size: 10px; }
        .dheebMatch .score { font-size: 12px; }
        #dheebNewsBar { font-size: 11px; height: 28px; }
    }
    `;
    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    // ==================== 🎨 بناء DOM الأساسي ====================
    const addEl = (tag, id, parent) => {
        const el = document.createElement(tag);
        if (id) el.id = id;
        (parent || document.body).appendChild(el);
        return el;
    };
    addEl('div', 'dheebTopHalo');
    addEl('div', 'dheebHiddenLights').innerHTML = '<div class="corner tl"></div><div class="corner tr"></div><div class="corner bl"></div><div class="corner br"></div>';
    addEl('div', 'dheebFogVignette');
    const frameLightsCanvas = addEl('canvas', 'dheebFrameLightsCanvas');
    const fogCanvas = addEl('canvas', 'dheebFogCanvas');
    const snowCanvas = addEl('canvas', 'dheebSnowCanvas');
    addEl('div', 'dheebTopGlow');

    // أزرار FAB
    const appleIcon = (slug) => `<img src="${CFG.emojiCdn}${slug}.png" alt="" draggable="false">`;
    const fab = addEl('div', 'dheebFunFab');
    fab.innerHTML = `
        <button class="fab" id="dheebTvBtn" title="قنوات عالمية">${appleIcon('1f4fa')}</button>
        <button class="fab" id="dheebMusicBtn" title="موسيقى">${appleIcon('1f3b5')}</button>
        <button class="fab" id="dheebReelsBtn" title="ريلز">${appleIcon('1f4f1')}</button>
        <button class="fab active" id="dheebChristmasBtn" title="أجواء الشتاء">${appleIcon('1f384')}</button>
    `;

    // المشغل المصغر
    const musicMini = addEl('div', 'dheebMusicMini');
    musicMini.innerHTML = `<div class="eq"><span></span><span></span><span></span><span></span></div>
        <span class="label" id="dheebMusicLabel">🎵</span>
        <button id="dheebMusicStop" title="إيقاف">⏸</button>`;

    // 🎅 بابا نويل SVG
    const santaEl = addEl('div', 'dheebSanta');
    santaEl.innerHTML = `<svg viewBox="0 0 140 180" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="70" cy="172" rx="42" ry="6" fill="rgba(0,0,0,0.25)"/>
      <g class="santa-body">
        <ellipse cx="52" cy="160" rx="14" ry="9" fill="#1a1a1a"/>
        <ellipse cx="88" cy="160" rx="14" ry="9" fill="#1a1a1a"/>
        <path d="M 30 115 Q 30 95 45 90 L 95 90 Q 110 95 110 115 L 108 150 Q 108 160 95 160 L 85 160 L 85 130 L 55 130 L 55 160 L 45 160 Q 32 160 32 150 Z" fill="#c0392b" stroke="#8b1e1a" stroke-width="2"/>
        <rect x="30" y="128" width="80" height="12" fill="#1a1a1a"/>
        <rect x="60" y="126" width="20" height="16" rx="2" fill="#f1c40f" stroke="#b8860b" stroke-width="1.5"/>
        <circle cx="70" cy="105" r="3" fill="#fff"/>
        <circle cx="70" cy="118" r="3" fill="#fff"/>
        <path d="M 30 105 Q 15 110 18 125" stroke="#c0392b" stroke-width="14" stroke-linecap="round" fill="none"/>
        <circle cx="18" cy="128" r="7" fill="#f5d0a9"/>
        <path d="M 110 105 Q 125 110 122 125" stroke="#c0392b" stroke-width="14" stroke-linecap="round" fill="none"/>
        <circle cx="122" cy="128" r="7" fill="#f5d0a9"/>
      </g>
      <g class="santa-head">
        <circle cx="70" cy="70" r="28" fill="#f5d0a9" stroke="#d4a373" stroke-width="2"/>
        <circle cx="55" cy="78" r="6" fill="#f1948a" opacity="0.6"/>
        <circle cx="85" cy="78" r="6" fill="#f1948a" opacity="0.6"/>
        <circle cx="60" cy="68" r="3.5" fill="#1a1a1a"/>
        <circle cx="80" cy="68" r="3.5" fill="#1a1a1a"/>
        <circle cx="61" cy="67" r="1" fill="#fff"/>
        <circle cx="81" cy="67" r="1" fill="#fff"/>
        <ellipse cx="70" cy="78" rx="4" ry="5" fill="#e74c3c"/>
        <path d="M 42 78 Q 40 105 55 118 Q 70 125 85 118 Q 100 105 98 78 Q 92 92 85 88 Q 78 95 70 88 Q 62 95 55 88 Q 48 92 42 78 Z" fill="#fff" stroke="#e0e0e0" stroke-width="1.5"/>
        <path d="M 58 84 Q 62 88 66 86 Q 70 90 74 86 Q 78 88 82 84" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <path d="M 42 46 Q 42 30 70 24 Q 98 30 98 46 Q 98 52 70 52 Q 42 52 42 46 Z" fill="#c0392b" stroke="#8b1e1a" stroke-width="2"/>
        <path d="M 40 48 Q 70 42 100 48 Q 100 54 70 54 Q 40 54 40 48 Z" fill="#fff" stroke="#e0e0e0" stroke-width="1.5"/>
        <path d="M 88 32 Q 100 18 108 22 Q 112 30 104 36 Q 96 38 88 32 Z" fill="#c0392b" stroke="#8b1e1a" stroke-width="1.5"/>
        <circle cx="108" cy="24" r="7" fill="#fff" stroke="#e0e0e0" stroke-width="1.5"/>
      </g>
    </svg>`;

    // 🏆 نتائج المباريات
    const matchesEl = addEl('div', 'dheebMatches');
    matchesEl.innerHTML = `
        <div id="dheebMatchesHeader">
            <div id="dheebMatchesTitle">⚽ مباريات اليوم</div>
            <button id="dheebMatchesDismiss" title="إخفاء">×</button>
        </div>
        <div id="dheebMatchesList"></div>
    `;
    document.getElementById('dheebMatchesDismiss').onclick = () => {
        state.matchesDismissed = true;
        saveState();
        matchesEl.classList.remove('show');
    };

    // 📰 شريط الأخبار
    const newsBar = addEl('div', 'dheebNewsBar');
    newsBar.innerHTML = `
        <span class="tag">📰 خبر</span>
        <span class="headline" id="dheebNewsHeadline">جاري تحميل الأخبار...</span>
        <button class="dismiss" title="إخفاء">×</button>
    `;
    newsBar.querySelector('.dismiss').onclick = () => {
        state.newsDismissed = true;
        saveState();
        newsBar.classList.remove('show');
    };

    // ==================== ❄️ الثلج الاحترافي (تكدس + التصاق) ====================
    const snowCtx = snowCanvas.getContext('2d');
    let snowParticles = [], snowSurfaces = [], snowActive = false, snowRaf = null, lastSurfaceScan = 0;
    const SURFACE_SCAN_INTERVAL = 700;

    function makeSnowflake(W, randomY) {
        const size = 1.2 + Math.random() * 2.6;
        const t = Math.random();
        return {
            x: Math.random() * W,
            y: randomY ? Math.random() * window.innerHeight : -20,
            r: size,
            speed: 0.45 + Math.random() * 0.85,
            drift: (Math.random() - 0.5) * 0.35,
            swayPhase: Math.random() * Math.PI * 2,
            swayAmp: 0.25 + Math.random() * 0.6,
            opacity: 0.55 + Math.random() * 0.45,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.035,
            type: t < 0.45 ? 'round' : t < 0.8 ? 'crystal' : 'soft',
            stuck: false, stuckAt: 0
        };
    }

    function drawSnowflake(ctx, f) {
        ctx.save(); ctx.globalAlpha = f.opacity; ctx.translate(f.x, f.y);
        if (f.type === 'crystal') {
            ctx.rotate(f.rot);
            ctx.strokeStyle = 'rgba(255,255,255,0.95)';
            ctx.lineWidth = Math.max(0.7, f.r * 0.22);
            ctx.lineCap = 'round';
            ctx.shadowColor = 'rgba(220,235,255,0.95)';
            ctx.shadowBlur = f.r * 2;
            const arm = f.r * 1.7;
            for (let i = 0; i < 6; i++) {
                ctx.rotate(Math.PI / 3);
                ctx.beginPath();
                ctx.moveTo(0, 0); ctx.lineTo(0, -arm);
                ctx.moveTo(0, -arm * 0.55); ctx.lineTo(arm * 0.3, -arm * 0.82);
                ctx.moveTo(0, -arm * 0.55); ctx.lineTo(-arm * 0.3, -arm * 0.82);
                ctx.stroke();
            }
        } else if (f.type === 'round') {
            ctx.fillStyle = 'rgba(255,255,255,0.95)';
            ctx.shadowColor = 'rgba(210,225,250,0.9)';
            ctx.shadowBlur = f.r * 2.2;
            ctx.beginPath(); ctx.arc(0, 0, f.r, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = f.opacity * 0.7;
            ctx.beginPath(); ctx.arc(-f.r * 0.3, -f.r * 0.3, f.r * 0.35, 0, Math.PI * 2); ctx.fill();
        } else {
            ctx.fillStyle = 'rgba(255,255,255,0.8)';
            ctx.shadowColor = 'rgba(220,235,255,1)';
            ctx.shadowBlur = f.r * 4;
            ctx.beginPath(); ctx.arc(0, 0, f.r * 0.85, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }

    function makeSurface(x, y, w, type) {
        const slots = Math.max(4, Math.ceil(w / 4));
        return {
            x: Math.round(x), y: Math.round(y), w: Math.round(w), type,
            piles: new Float32Array(slots),
            maxPile: type === 'button' ? 9 : 6,
            slideThreshold: type === 'button' ? 13 : 9,
            slotWidth: 4
        };
    }

    function scanSnowSurfaces() {
        const surfaces = [];
        const vh = window.innerHeight;
        // أزرار
        document.querySelectorAll('#dheebFunFab .fab, button, .btn, [class*="btn"]').forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.width < 18 || r.height < 18 || r.bottom < 0 || r.top > vh) return;
            surfaces.push(makeSurface(r.left, r.top, r.width, 'button'));
        });
        // زخارف
        const lineSel = 'hr, [class*="divider"], [class*="separator"], [class*="ornament"], [class*="line"], [class*="zakhrafa"], [class*="decorat"], [class*="frame"], [class*="border"], [role="separator"]';
        document.querySelectorAll(lineSel).forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.width < 40 || r.height > 70 || r.bottom < 0 || r.top > vh) return;
            const st = getComputedStyle(el);
            const hasBorder = parseFloat(st.borderTopWidth) > 0 || parseFloat(st.borderBottomWidth) > 0;
            if (hasBorder || el.tagName === 'HR' || r.height <= 6) {
                surfaces.push(makeSurface(r.left, r.top, r.width, 'line'));
            }
        });
        // SVG خطوط
        document.querySelectorAll('svg path, svg line').forEach(el => {
            try {
                const r = el.getBoundingClientRect();
                if (r.width < 40 || r.height > 8 || r.bottom < 0 || r.top > vh) return;
                surfaces.push(makeSurface(r.left, r.top, r.width, 'line'));
            } catch (e) {}
        });
        return surfaces;
    }

    function initSnow() {
        snowCanvas.width = window.innerWidth;
        snowCanvas.height = window.innerHeight;
        const count = window.innerWidth < 600 ? 100 : CFG.snowCount;
        snowParticles = [];
        for (let i = 0; i < count; i++) snowParticles.push(makeSnowflake(snowCanvas.width, true));
        snowSurfaces = scanSnowSurfaces();
        lastSurfaceScan = performance.now();
    }

    function drawSnow() {
        if (!snowActive) return;
        const ctx = snowCtx, W = snowCanvas.width, H = snowCanvas.height;
        ctx.clearRect(0, 0, W, H);
        const now = performance.now();
        if (now - lastSurfaceScan > SURFACE_SCAN_INTERVAL) {
            snowSurfaces = scanSnowSurfaces(); lastSurfaceScan = now;
        }
        const t = now * 0.001;

        // تساقط
        for (let i = 0; i < snowParticles.length; i++) {
            const p = snowParticles[i];
            if (p.stuck) {
                if (now - p.stuckAt > 180) { Object.assign(p, makeSnowflake(W, false)); p.stuck = false; }
                continue;
            }
            p.y += p.speed;
            p.x += p.drift + Math.sin(t * 1.3 + p.swayPhase) * p.swayAmp * 0.35;
            p.rot += p.rotSpeed;

            let landed = false;
            for (const s of snowSurfaces) {
                if (p.x < s.x - 2 || p.x > s.x + s.w + 2) continue;
                if (p.y + p.r < s.y || p.y - p.r > s.y + 5) continue;
                const slot = Math.floor((p.x - s.x) / s.slotWidth);
                if (slot >= 0 && slot < s.piles.length) {
                    if (s.piles[slot] < s.maxPile) {
                        s.piles[slot] += 0.6 + Math.random() * 0.4;
                        if (slot > 0) s.piles[slot - 1] += 0.18;
                        if (slot < s.piles.length - 1) s.piles[slot + 1] += 0.18;
                        if (slot > 1) s.piles[slot - 2] += 0.08;
                        if (slot < s.piles.length - 2) s.piles[slot + 2] += 0.08;
                        p.stuck = true; p.stuckAt = now; landed = true; break;
                    } else {
                        p.x += 0.7 + Math.random() * 0.4; p.y += 0.2;
                    }
                }
            }
            if (landed) continue;
            if (p.y > H + 12 || p.x > W + 12 || p.x < -12) Object.assign(p, makeSnowflake(W, false));
            drawSnowflake(ctx, p);
        }

        // رسم الكومات
        for (const s of snowSurfaces) {
            let maxH = 0;
            for (let i = 0; i < s.piles.length; i++) if (s.piles[i] > maxH) maxH = s.piles[i];
            if (maxH < 0.4) continue;

            ctx.save();
            ctx.shadowColor = 'rgba(180,200,240,0.55)';
            ctx.shadowBlur = 5; ctx.shadowOffsetY = 1;
            ctx.beginPath(); ctx.moveTo(s.x, s.y + 2);
            let prevX = s.x, prevY = s.y;
            for (let i = 0; i < s.piles.length; i++) {
                const x = s.x + i * s.slotWidth, y = s.y - s.piles[i];
                if (i === 0) ctx.lineTo(x, y);
                else {
                    const midX = (prevX + x) / 2, midY = (prevY + y) / 2;
                    ctx.quadraticCurveTo(prevX, prevY, midX, midY);
                }
                prevX = x; prevY = y;
            }
            ctx.lineTo(prevX, prevY);
            ctx.lineTo(s.x + s.w, s.y + 2);
            ctx.closePath();
            const grad = ctx.createLinearGradient(0, s.y - 14, 0, s.y + 3);
            grad.addColorStop(0, 'rgba(255,255,255,0.96)');
            grad.addColorStop(0.65, 'rgba(245,250,255,0.93)');
            grad.addColorStop(1, 'rgba(215,225,245,0.86)');
            ctx.fillStyle = grad; ctx.fill();
            ctx.restore();

            // انزلاق + ذوبان
            for (let i = 0; i < s.piles.length; i++) {
                if (s.piles[i] >= s.slideThreshold) {
                    s.piles[i] = Math.max(0, s.piles[i] - 4);
                    const nf = makeSnowflake(W, false);
                    nf.x = s.x + i * s.slotWidth; nf.y = s.y; nf.speed = 1.2;
                    snowParticles[Math.floor(Math.random() * snowParticles.length)] = nf;
                }
                if (s.piles[i] > 0) { s.piles[i] -= 0.006; if (s.piles[i] < 0) s.piles[i] = 0; }
            }
        }
        snowRaf = requestAnimationFrame(drawSnow);
    }
    function startSnow() { if (snowActive) return; snowActive = true; initSnow(); drawSnow(); }
    function stopSnow() { snowActive = false; if (snowRaf) cancelAnimationFrame(snowRaf); snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height); }

    // ==================== 🌫️ الضباب ====================
    const fogCtx = fogCanvas.getContext('2d');
    let fogActive = false, fogRaf = null, fogLayers = [];

    function initFog() {
        fogCanvas.width = window.innerWidth; fogCanvas.height = window.innerHeight;
        fogLayers = [];
        for (let i = 0; i < 6; i++) {
            fogLayers.push({
                x: Math.random() * fogCanvas.width,
                y: fogCanvas.height * (0.55 + Math.random() * 0.45),
                r: 180 + Math.random() * 260,
                vx: (Math.random() - 0.5) * 0.35, vy: -0.05 + Math.random() * 0.1,
                opacity: 0.05 + Math.random() * 0.08,
                phase: Math.random() * Math.PI * 2
            });
        }
    }
    function drawFog() {
        if (!fogActive) return;
        const ctx = fogCtx, W = fogCanvas.width, H = fogCanvas.height;
        ctx.clearRect(0, 0, W, H);
        const t = performance.now() * 0.0004;
        if (ctx.filter !== undefined) ctx.filter = 'blur(28px)';
        for (const f of fogLayers) {
            f.x += f.vx + Math.sin(t + f.phase) * 0.4; f.y += f.vy;
            if (f.x > W + f.r) f.x = -f.r;
            if (f.x < -f.r) f.x = W + f.r;
            if (f.y < H * 0.4) f.y = H * 0.5;
            if (f.y > H + f.r * 0.5) f.y = H * 0.9;
            const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
            grad.addColorStop(0, `rgba(210,225,245,${f.opacity})`);
            grad.addColorStop(0.4, `rgba(200,215,235,${f.opacity * 0.6})`);
            grad.addColorStop(1, 'rgba(190,205,225,0)');
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        }
        if (ctx.filter !== undefined) ctx.filter = 'none';
        fogRaf = requestAnimationFrame(drawFog);
    }
    function startFog() { if (fogActive) return; fogActive = true; initFog(); drawFog(); }
    function stopFog() { fogActive = false; if (fogRaf) cancelAnimationFrame(fogRaf); fogCtx.clearRect(0, 0, fogCanvas.width, fogCanvas.height); }

    // ==================== ✨ حبال إضاءة ذهبية بإطار الواجهة ====================
    const frameCtx = frameLightsCanvas.getContext('2d');
    let frameActive = false, frameRaf = null, frameLights = [];

    function initFrameLights() {
        frameLightsCanvas.width = window.innerWidth;
        frameLightsCanvas.height = window.innerHeight;
        frameLights = [];
        const W = frameLightsCanvas.width, H = frameLightsCanvas.height;
        const spacing = 42;
        // أعلى وأسفل
        for (let x = spacing / 2; x < W; x += spacing) {
            frameLights.push({ x, y: 10, side: 'top' });
            frameLights.push({ x, y: H - 10, side: 'bottom' });
        }
        // يسار ويمين (بين الزوايا)
        for (let y = spacing; y < H - spacing; y += spacing) {
            frameLights.push({ x: 10, y, side: 'left' });
            frameLights.push({ x: W - 10, y, side: 'right' });
        }
    }
    function drawFrameLights() {
        if (!frameActive) return;
        const ctx = frameCtx, W = frameLightsCanvas.width, H = frameLightsCanvas.height;
        ctx.clearRect(0, 0, W, H);
        const t = Date.now() * 0.001;

        for (const l of frameLights) {
            let phase;
            if (l.side === 'top') phase = l.x * 0.018;
            else if (l.side === 'bottom') phase = l.x * 0.018 + Math.PI;
            else if (l.side === 'left') phase = l.y * 0.018 + Math.PI * 0.5;
            else phase = l.y * 0.018 + Math.PI * 1.5;

            // توهج (تشغيل/إطفاء متتالي)
            const intensity = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 - phase), 2);

            // هالة خارجية
            const grad = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, 18);
            grad.addColorStop(0, `rgba(255, 220, 100, ${intensity})`);
            grad.addColorStop(0.35, `rgba(255, 200, 80, ${intensity * 0.55})`);
            grad.addColorStop(1, 'rgba(255, 200, 80, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.arc(l.x, l.y, 18, 0, Math.PI * 2); ctx.fill();

            // قلب اللمبة
            ctx.fillStyle = `rgba(255, 248, 220, ${0.4 + intensity * 0.6})`;
            ctx.beginPath(); ctx.arc(l.x, l.y, 3, 0, Math.PI * 2); ctx.fill();

            // نقطة لامعة
            ctx.fillStyle = `rgba(255, 255, 255, ${intensity * 0.8})`;
            ctx.beginPath(); ctx.arc(l.x - 0.7, l.y - 0.7, 1.2, 0, Math.PI * 2); ctx.fill();
        }
        frameRaf = requestAnimationFrame(drawFrameLights);
    }
    function startFrameLights() { if (frameActive) return; frameActive = true; initFrameLights(); drawFrameLights(); }
    function stopFrameLights() { frameActive = false; if (frameRaf) cancelAnimationFrame(frameRaf); frameCtx.clearRect(0, 0, frameLightsCanvas.width, frameLightsCanvas.height); }

    window.addEventListener('resize', () => {
        if (snowActive) initSnow();
        if (fogActive) initFog();
        if (frameActive) initFrameLights();
        lastSurfaceScan = 0;
    });

    // ==================== 🎵 الموسيقى (مع الاستمرارية) ====================
    const audio = new Audio();
    audio.preload = 'none';
    audio.crossOrigin = 'anonymous';
    let musicMode = 'none';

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
        if (musicMode === 'radio' && state.lastRadio) label.textContent = state.lastRadio.name;
        else if (musicMode === 'preview' && state.lastTrack) label.textContent = `${state.lastTrack.trackName} — ${state.lastTrack.artistName}`;
        else label.textContent = '🎵';
        const isPaused = audio.paused;
        musicMini.classList.toggle('paused', isPaused);
        btn.textContent = isPaused ? '▶' : '⏸';
        musicMini.classList.toggle('show', musicMode !== 'none');
        document.getElementById('dheebMusicBtn').classList.toggle('active', musicMode !== 'none' && !isPaused);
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
            if (data.mode === 'radio' && data.radio) {
                audio.src = data.radio.url; audio.load(); audio.play().catch(() => {});
            } else if (data.mode === 'preview' && data.track) {
                audio.src = data.track.previewUrl; audio.load();
                audio.addEventListener('loadedmetadata', () => {
                    try { audio.currentTime = data.currentTime || 0; } catch (e) {}
                    audio.play().catch(() => {});
                }, { once: true });
            }
            updateMiniPlayer();
        };
        document.addEventListener('click', handler, true);
        document.addEventListener('touchstart', handler, true);
        document.addEventListener('keydown', handler, true);
    }
    function restoreMusicSession() {
        const data = loadMusicSession();
        if (!data) return;
        if (data.paused) {
            if (data.mode === 'radio' && data.radio) { musicMode = 'radio'; state.lastRadio = data.radio; }
            else if (data.mode === 'preview' && data.track) { musicMode = 'preview'; state.lastTrack = data.track; }
            updateMiniPlayer();
            musicMini.classList.add('show', 'paused');
            return;
        }
        setTimeout(() => {
            if (data.mode === 'radio' && data.radio) {
                musicMode = 'radio'; state.lastRadio = data.radio;
                audio.src = data.radio.url; audio.load();
                audio.play().then(() => { state.musicOn = true; updateMiniPlayer(); }).catch(() => waitForFirstInteraction(data));
            } else if (data.mode === 'preview' && data.track) {
                musicMode = 'preview'; state.lastTrack = data.track;
                audio.src = data.track.previewUrl;
                audio.muted = data.muted || false;
                audio.volume = data.volume || 1;
                audio.load();
                audio.addEventListener('loadedmetadata', () => {
                    if (data.currentTime > 0 && data.currentTime < audio.duration - 0.5) {
                        try { audio.currentTime = data.currentTime; } catch (e) {}
                    }
                    audio.play().then(() => { state.musicOn = true; updateMiniPlayer(); }).catch(() => waitForFirstInteraction(data));
                }, { once: true });
            }
        }, 150);
    }
    setInterval(saveMusicSession, 800);
    window.addEventListener('beforeunload', saveMusicSession);
    window.addEventListener('pagehide', saveMusicSession);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveMusicSession(); });

    function updateMediaSession() {
        if (!('mediaSession' in navigator)) return;
        if (musicMode === 'preview' && state.lastTrack) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: state.lastTrack.trackName, artist: state.lastTrack.artistName,
                album: 'Dheeb Music',
                artwork: [{ src: state.lastTrack.artworkUrl, sizes: '100x100', type: 'image/jpeg' },
                          { src: state.lastTrack.artworkUrl, sizes: '200x200', type: 'image/jpeg' }]
            });
        } else if (musicMode === 'radio' && state.lastRadio) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: state.lastRadio.name, artist: 'Live Radio', album: state.lastRadio.genre
            });
        }
        navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
    }
    if ('mediaSession' in navigator) {
        try {
            navigator.mediaSession.setActionHandler('play', () => { audio.play().catch(() => {}); updateMiniPlayer(); });
            navigator.mediaSession.setActionHandler('pause', () => { audio.pause(); updateMiniPlayer(); });
            navigator.mediaSession.setActionHandler('stop', () => stopMusic());
        } catch (e) {}
    }

    function playRadio(station) {
        musicMode = 'radio'; state.lastRadio = station;
        audio.src = station.url; audio.load();
        audio.play().then(() => { state.musicOn = true; saveState(); updateMiniPlayer(); saveMusicSession(); }).catch(() => {});
    }
    function playPreview(track) {
        musicMode = 'preview';
        state.lastTrack = { trackName: track.trackName, artistName: track.artistName, previewUrl: track.previewUrl, artworkUrl: track.artworkUrl100 };
        audio.src = track.previewUrl; audio.load();
        audio.play().then(() => { state.musicOn = true; saveState(); updateMiniPlayer(); saveMusicSession(); }).catch(() => {});
    }
    function stopMusic() {
        audio.pause(); audio.src = ''; audio.load();
        musicMode = 'none'; state.musicOn = false; state.lastRadio = null; state.lastTrack = null;
        saveState(); updateMiniPlayer(); sessionStorage.removeItem(CFG.sessionKey);
    }
    function togglePause() {
        if (audio.paused) audio.play().catch(() => {}); else audio.pause();
        updateMiniPlayer(); saveMusicSession();
    }
    audio.addEventListener('playing', () => { updateMiniPlayer(); updateMediaSession(); });
    audio.addEventListener('pause', () => { updateMiniPlayer(); updateMediaSession(); });
    audio.addEventListener('ended', () => { if (musicMode === 'preview') audio.play().catch(() => {}); });
    audio.addEventListener('error', () => {
        if (musicMode === 'radio') setTimeout(() => { if (musicMode === 'radio' && audio.src) audio.play().catch(() => {}); }, 3000);
    });

    // ==================== 📺 القنوات (بدون الجزيرة) ====================
    const CHANNELS = [
        { name: 'NASA TV', urls: ['https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8'], cat: 'Science' },
        { name: 'Red Bull TV', urls: ['https://rbmn-live.akamaized.net/hls/live/590964/BoRB-AT/master.m3u8'], cat: 'Sports' },
        { name: 'DW English', urls: ['https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/index.m3u8'], cat: 'News' },
        { name: 'France 24 EN', urls: ['https://static.france24.com/live/F24_EN_LO_HLS/live_web.m3u8'], cat: 'News' },
        { name: 'TRT World', urls: ['https://tv-trtworld.medya.trt.com.tr/master.m3u8'], cat: 'News' },
        { name: 'Bloomberg TV', urls: ['https://bloomberg.com/media-manifest/streams/us.m3u8'], cat: 'Business' },
        { name: 'Euronews EN', urls: ['https://rakuten-euronews-1-eu.rakuten.wurl.tv/playlist.m3u8'], cat: 'News' },
        { name: 'NHK World', urls: ['https://master-uwl-nhkworld-1.uwl.nhkworld.co.jp/nhkworld-en.m3u8'], cat: 'Culture' },
        { name: 'Al Arabiya', urls: ['https://live.alarabiya.net/alarabiapublish/alarabiya.smil/playlist.m3u8'], cat: 'News' }
    ];

    let hlsInstance = null, hlsLoadingPromise = null;
    function loadHlsLibrary() {
        if (window.Hls) return Promise.resolve();
        if (hlsLoadingPromise) return hlsLoadingPromise;
        hlsLoadingPromise = new Promise((resolve, reject) => {
            let idx = 0;
            const tryNext = () => {
                if (idx >= CFG.hlsCdns.length) { hlsLoadingPromise = null; reject(new Error('HLS load failed')); return; }
                const s = document.createElement('script');
                s.src = CFG.hlsCdns[idx++];
                s.onload = () => resolve();
                s.onerror = tryNext;
                document.head.appendChild(s);
            };
            tryNext();
        });
        return hlsLoadingPromise;
    }

    async function playChannelWithFallback(ch) {
        const video = document.getElementById('dheebVideoPlayer');
        const status = document.getElementById('dheebVideoStatus');
        if (!video) return;

        if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
        video.pause(); video.removeAttribute('src'); video.load();

        status.textContent = `⏳ جاري تحميل ${ch.name}...`;
        status.classList.remove('error');

        try { await loadHlsLibrary(); }
        catch (e) { status.textContent = '❌ فشل تحميل مكتبة البث'; status.classList.add('error'); return; }

        for (const url of ch.urls) {
            try {
                if (window.Hls && window.Hls.isSupported()) {
                    hlsInstance = new window.Hls({
                        lowLatencyMode: true, maxBufferLength: 15, maxMaxBufferLength: 30,
                        enableWorker: true, backBufferLength: 30
                    });
                    hlsInstance.loadSource(url);
                    hlsInstance.attachMedia(video);
                    let success = false;
                    hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, () => {
                        success = true;
                        status.textContent = `✅ ${ch.name}`;
                        video.play().catch(() => { status.textContent = '🔇 اضغط على الفيديو للتشغيل'; });
                    });
                    hlsInstance.on(window.Hls.Events.ERROR, (evt, data) => {
                        if (!data.fatal) return;
                        if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
                            status.textContent = '⚠️ خطأ شبكة — إعادة محاولة...';
                            hlsInstance.startLoad();
                        } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                            status.textContent = '⚠️ خطأ وسائط — إصلاح...';
                            hlsInstance.recoverMediaError();
                        } else {
                            status.textContent = `❌ فشل البث — جاري تجربة رابط بديل...`;
                            status.classList.add('error');
                            hlsInstance.destroy(); hlsInstance = null;
                        }
                    });
                    // انتظار قصير لمعرفة إذا نجح
                    await new Promise(resolve => setTimeout(resolve, 2000));
                    if (success) return;
                } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = url;
                    await new Promise(resolve => {
                        video.addEventListener('loadedmetadata', () => {
                            status.textContent = `✅ ${ch.name}`;
                            video.play().catch(() => {});
                            resolve();
                        }, { once: true });
                        video.addEventListener('error', () => resolve(), { once: true });
                        setTimeout(resolve, 3000);
                    });
                    return;
                }
            } catch (e) { console.warn('channel try failed', url, e); }
        }
        status.textContent = '❌ فشلت كل الروابط. حاول مرة أخرى.';
        status.classList.add('error');
    }

    // ==================== 🪟 النوافذ ====================
    function createPanel(id, title, bodyHtml) {
        const p = document.createElement('div');
        p.id = id; p.className = 'dheebPanel';
        p.innerHTML = `<div class="dheebPanel-header"><div class="dheebPanel-title">${title}</div><button class="dheebPanel-close" aria-label="إغلاق">×</button></div><div class="dheebPanel-body">${bodyHtml}</div>`;
        p.querySelector('.dheebPanel-close').onclick = () => p.classList.remove('show');
        p.addEventListener('click', e => { if (e.target === p) p.classList.remove('show'); });
        document.body.appendChild(p);
        return p;
    }

    // 📺 القنوات
    const tvPanel = createPanel('dheebTvPanel', '📺 قنوات عالمية مباشرة',
        `<video id="dheebVideoPlayer" controls playsinline></video>
         <div id="dheebVideoStatus"></div>
         <div id="dheebChannelList"></div>`);
    CHANNELS.forEach(ch => {
        const b = document.createElement('button');
        b.className = 'dheebChBtn';
        b.innerHTML = `<div>${ch.name}</div><div style="font-size:10px;opacity:0.7;margin-top:2px;">${ch.cat}</div>`;
        b.onclick = () => {
            document.querySelectorAll('.dheebChBtn').forEach(x => x.classList.remove('active'));
            b.classList.add('active');
            playChannelWithFallback(ch);
        };
        document.getElementById('dheebChannelList').appendChild(b);
    });

    // 🎵 الموسيقى
    const musicPanel = createPanel('dheebMusicPanel', '🎵 الموسيقى والأغاني',
        `<div class="dheebTabRow">
            <button class="dheebTab active" data-tab="search">🔍 بحث الأغاني</button>
            <button class="dheebTab" data-tab="radio">📻 راديو مباشر</button>
         </div>
         <div id="dheebSearchPane">
            <input type="text" id="dheebMusicSearch" placeholder="ابحث عن مغني أو أغنية..." autocomplete="off">
            <div id="dheebSearchResults"></div>
         </div>
         <div id="dheebRadioPane" style="display:none;">
            <div class="dheebRadioGrid" id="dheebRadioList"></div>
         </div>`);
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
    document.querySelectorAll('.dheebTab').forEach(tab => {
        tab.onclick = () => {
            document.querySelectorAll('.dheebTab').forEach(x => x.classList.remove('active'));
            tab.classList.add('active');
            const which = tab.dataset.tab;
            document.getElementById('dheebSearchPane').style.display = which === 'search' ? '' : 'none';
            document.getElementById('dheebRadioPane').style.display = which === 'radio' ? '' : 'none';
        };
    });
    let searchTimeout = null;
    async function searchMusic(query) {
        const resultsBox = document.getElementById('dheebSearchResults');
        if (!query.trim()) { resultsBox.innerHTML = ''; return; }
        resultsBox.innerHTML = `<div style="text-align:center;padding:20px;color:#c9a45c;font-weight:700;">⏳ جاري البحث...</div>`;
        try {
            const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=25&entity=song`;
            const r = await fetch(url);
            const data = await r.json();
            renderSearchResults(data.results || []);
        } catch (e) {
            resultsBox.innerHTML = `<div style="text-align:center;padding:20px;color:#c9302c;">❌ فشل البحث</div>`;
        }
    }
    function escapeHtml(str) { const d = document.createElement('div'); d.textContent = str || ''; return d.innerHTML; }
    function renderSearchResults(results) {
        const box = document.getElementById('dheebSearchResults');
        if (!results.length) { box.innerHTML = `<div style="text-align:center;padding:20px;color:#888;">لا نتائج</div>`; return; }
        box.innerHTML = '';
        results.forEach(track => {
            if (!track.previewUrl) return;
            const div = document.createElement('div');
            div.className = 'dheebTrack';
            div.innerHTML = `<img src="${track.artworkUrl100}" alt="" loading="lazy">
                <div class="info"><div class="title">${escapeHtml(track.trackName)}</div><div class="artist">${escapeHtml(track.artistName)}</div></div>
                <div class="playIcon">▶</div>`;
            div.onclick = () => {
                document.querySelectorAll('.dheebTrack').forEach(x => x.classList.remove('playing'));
                div.classList.add('playing');
                playPreview(track);
            };
            box.appendChild(div);
        });
    }
    document.getElementById('dheebMusicSearch').addEventListener('input', e => {
        clearTimeout(searchTimeout);
        const val = e.target.value;
        searchTimeout = setTimeout(() => searchMusic(val), 500);
    });

    // ==================== 📱 الريلز اللانهائية (إنستغرام) ====================
    const REEL_POOL = [
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', title: '🐰 الأرنب الكبير', author: 'Blender' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', title: '🐘 حلم الفيلة', author: 'Blender' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', title: '🔥 أكبر النيران', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', title: '✈️ أكبر الهروب', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', title: '🎉 أكبر المرح', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', title: '🚗 أكبر القيادة', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', title: '💥 أكبر الانهيارات', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', title: '🗡️ سينتل', author: 'Blender' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4', title: '🚙 سوبارو', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', title: '🤖 دموع الفولاذ', author: 'Blender' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4', title: '🚘 فولكسفاغن', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4', title: '🏁 Bullrun', author: 'Google' },
        { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4', title: '💰 سيارة بألف', author: 'Google' }
    ];
    const MAX_REEL_SLIDES = 60;

    const reelsView = addEl('div', 'dheebReelsView');
    reelsView.innerHTML = `
        <div id="dheebReelsHeader">
            <div id="dheebReelsTitle">📱 ريلز</div>
            <button id="dheebReelsClose" aria-label="إغلاق">×</button>
        </div>
        <div id="dheebReelsScroll"></div>
        <div id="dheebReelsHint">↕ اسحب للتنقل</div>
        <div id="dheebReelsLoader">⏳ جاري تحميل المزيد...</div>
    `;
    const reelsScroll = document.getElementById('dheebReelsScroll');
    let reelSlideCount = 0, reelObserver = null, reelPoolIdx = 0;

    function buildReelSlide() {
        const reel = REEL_POOL[reelPoolIdx % REEL_POOL.length];
        reelPoolIdx++;
        const slide = document.createElement('div');
        slide.className = 'dheebReelSlide';

        const video = document.createElement('video');
        video.src = reel.url;
        video.loop = true;
        video.playsInline = true;
        video.muted = true;
        video.preload = 'metadata';
        video.setAttribute('webkit-playsinline', '');
        slide.appendChild(video);

        // شريط تقدم
        const progress = document.createElement('div');
        progress.className = 'dheebReelProgress';
        slide.appendChild(progress);
        video.addEventListener('timeupdate', () => {
            if (video.duration && !isNaN(video.duration)) {
                const pct = (video.currentTime / video.duration) * 100;
                progress.style.width = pct + '%';
            }
        });
        video.addEventListener('ended', () => { progress.style.width = '0%'; });

        const overlay = document.createElement('div');
        overlay.className = 'dheebReelOverlay';
        slide.appendChild(overlay);

        const info = document.createElement('div');
        info.className = 'dheebReelInfo';
        info.innerHTML = `<div class="title">${escapeHtml(reel.title)}</div>
            <div class="meta">by ${escapeHtml(reel.author)} · #${reelSlideCount + 1}</div>`;
        slide.appendChild(info);

        const actions = document.createElement('div');
        actions.className = 'dheebReelActions';
        const likeCount = Math.floor(Math.random() * 900) + 100;
        const commentCount = Math.floor(Math.random() * 80) + 5;
        actions.innerHTML = `
            <button class="dheebReelAction" data-action="like"><div class="icon">♥</div><div class="count">${likeCount}</div></button>
            <button class="dheebReelAction" data-action="comment"><div class="icon">💬</div><div class="count">${commentCount}</div></button>
            <button class="dheebReelAction" data-action="share"><div class="icon">↗</div><div class="count">Share</div></button>
            <button class="dheebReelAction" data-action="mute"><div class="icon">🔇</div><div class="count">صوت</div></button>
        `;
        slide.appendChild(actions);

        actions.querySelector('[data-action="like"]').addEventListener('click', function() {
            this.classList.toggle('liked');
            const c = this.querySelector('.count');
            let n = parseInt(c.textContent);
            c.textContent = this.classList.contains('liked') ? n + 1 : n - 1;
        });
        actions.querySelector('[data-action="comment"]').addEventListener('click', function() {
            const c = this.querySelector('.count');
            c.textContent = parseInt(c.textContent) + 1;
        });
        actions.querySelector('[data-action="share"]').addEventListener('click', async function() {
            if (navigator.share) { try { await navigator.share({ title: reel.title, url: reel.url }); } catch (e) {} }
            else { try { await navigator.clipboard.writeText(reel.url); this.querySelector('.count').textContent = '✓'; setTimeout(() => this.querySelector('.count').textContent = 'Share', 1500); } catch (e) {} }
        });
        actions.querySelector('[data-action="mute"]').addEventListener('click', function() {
            video.muted = !video.muted;
            this.querySelector('.icon').textContent = video.muted ? '🔇' : '🔊';
        });

        // double-tap to like
        let lastTap = 0;
        slide.addEventListener('click', e => {
            if (e.target.closest('.dheebReelActions')) return;
            const now = Date.now();
            if (now - lastTap < 300) {
                const likeBtn = actions.querySelector('[data-action="like"]');
                if (!likeBtn.classList.contains('liked')) likeBtn.click();
                // قلب طائر
                const heart = document.createElement('div');
                heart.className = 'dheebHeartFloat';
                heart.textContent = '❤️';
                const rect = slide.getBoundingClientRect();
                heart.style.left = (e.clientX - rect.left) + 'px';
                heart.style.top = (e.clientY - rect.top) + 'px';
                slide.appendChild(heart);
                setTimeout(() => heart.remove(), 900);
            } else {
                // نقرة واحدة: تشغيل/إيقاف
                if (video.paused) video.play().catch(() => {}); else video.pause();
            }
            lastTap = now;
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
                        // preload التالي
                        const next = entry.target.nextElementSibling;
                        if (next) {
                            const nv = next.querySelector('video');
                            if (nv) nv.preload = 'auto';
                        }
                    } else {
                        video.pause();
                    }
                });
            }, { threshold: 0.6, root: reelsScroll });
        }
        reelObserver.observe(slide);
    }

    function appendReelSlides(count) {
        for (let i = 0; i < count; i++) {
            if (reelSlideCount >= MAX_REEL_SLIDES) {
                const first = reelsScroll.firstElementChild;
                if (first) {
                    const v = first.querySelector('video');
                    if (v) v.pause();
                    if (reelObserver) reelObserver.unobserve(first);
                    const h = first.offsetHeight;
                    reelsScroll.removeChild(first);
                    reelsScroll.scrollTop -= h;
                    reelSlideCount--;
                }
            }
            const slide = buildReelSlide();
            setupReelObserver(slide);
        }
    }

    let scrollLoadTimeout = null;
    reelsScroll.addEventListener('scroll', () => {
        clearTimeout(scrollLoadTimeout);
        scrollLoadTimeout = setTimeout(() => {
            const remaining = reelsScroll.scrollHeight - reelsScroll.scrollTop - reelsScroll.clientHeight;
            if (remaining < 1200) {
                const loader = document.getElementById('dheebReelsLoader');
                loader.classList.add('show');
                setTimeout(() => { appendReelSlides(2); loader.classList.remove('show'); }, 200);
            }
        }, 100);
    });

    document.getElementById('dheebReelsClose').onclick = () => {
        reelsView.classList.remove('show');
        reelsScroll.querySelectorAll('video').forEach(v => v.pause());
        if (reelObserver) { reelObserver.disconnect(); reelObserver = null; }
    };

    function openReels() {
        reelsView.classList.add('show');
        reelsScroll.innerHTML = '';
        reelSlideCount = 0; reelPoolIdx = 0;
        if (reelObserver) { reelObserver.disconnect(); reelObserver = null; }
        appendReelSlides(3);
        setTimeout(() => {
            const firstVid = reelsScroll.querySelector('video');
            if (firstVid) { firstVid.preload = 'auto'; firstVid.play().catch(() => {}); }
        }, 200);
    }

    // ==================== 🏆 نتائج المباريات ====================
    const FALLBACK_MATCHES = [
        { home: 'ريال مدريد', away: 'برشلونة', homeScore: 2, awayScore: 1, status: 'LIVE', minute: 67, league: 'الدوري الإسباني' },
        { home: 'مانشستر سيتي', away: 'ليفربول', homeScore: 1, awayScore: 1, status: 'LIVE', minute: 34, league: 'الدوري الإنجليزي' },
        { home: 'بايرن ميونخ', away: 'دورتموند', homeScore: 3, awayScore: 0, status: 'FT', league: 'الدوري الألماني' },
        { home: 'باريس سان جيرمان', away: 'مارسيليا', homeScore: 2, awayScore: 2, status: 'FT', league: 'الدوري الفرنسي' }
    ];

    function renderMatches(matches) {
        const list = document.getElementById('dheebMatchesList');
        if (!list) return;
        list.innerHTML = '';
        matches.slice(0, 4).forEach(m => {
            const homeInitial = (m.home || '?').trim().charAt(0);
            const awayInitial = (m.away || '?').trim().charAt(0);
            const isLive = (m.status || '').toUpperCase().includes('LIVE') || m.minute;
            const div = document.createElement('div');
            div.className = 'dheebMatch';
            div.innerHTML = `
                <div class="team">
                    ${m.homeBadge ? `<img class="badge" src="${m.homeBadge}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">` : ''}
                    <div class="badge-fallback" style="${m.homeBadge ? 'display:none;' : ''}">${homeInitial}</div>
                    <span class="name">${escapeHtml(m.home || '')}</span>
                </div>
                <div class="score ${isLive ? 'live' : ''}">${m.homeScore ?? '-'} - ${m.awayScore ?? '-'}</div>
                <div class="team away">
                    ${m.awayBadge ? `<img class="badge" src="${m.awayBadge}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">` : ''}
                    <div class="badge-fallback" style="${m.awayBadge ? 'display:none;' : ''}">${awayInitial}</div>
                    <span class="name">${escapeHtml(m.away || '')}</span>
                </div>
                <div class="status ${isLive ? 'live' : ''}">${isLive ? (m.minute ? m.minute + "'" : 'LIVE') : (m.status || 'FT')}</div>
            `;
            list.appendChild(div);
        });
    }

    async function fetchMatches() {
        try {
            const today = new Date().toISOString().split('T')[0];
            const res = await fetch(`https://www.thesportsdb.com/api/v1/json/3/eventsday.php?d=${today}&s=Soccer`);
            const data = await res.json();
            if (data.events && data.events.length > 0) {
                return data.events.slice(0, 5).map(e => ({
                    home: e.strHomeTeam, away: e.strAwayTeam,
                    homeScore: e.intHomeScore, awayScore: e.intAwayScore,
                    homeBadge: e.strHomeTeamBadge, awayBadge: e.strAwayTeamBadge,
                    status: e.strStatus, minute: e.strProgress,
                    league: e.strLeague
                }));
            }
        } catch (e) { console.warn('matches fetch failed', e); }
        return FALLBACK_MATCHES;
    }

    async function loadAndShowMatches() {
        if (state.matchesDismissed) return;
        const matches = await fetchMatches();
        if (!matches.length) return;
        renderMatches(matches);
        matchesEl.classList.add('show');
    }
    loadAndShowMatches();
    setInterval(() => { if (!state.matchesDismissed) loadAndShowMatches(); }, CFG.matchRefresh);

    // ==================== 📰 شريط الأخبار ====================
    const FALLBACK_NEWS = [
        { title: '📰 آخر التطورات العالمية لحظة بلحظة' },
        { title: '⚽ نتائج المباريات مباشرة' },
        { title: '🌍 أخبار اقتصادية وتقنية حديثة' },
        { title: '🎬 أحدث الأفلام والمسلسلات' },
        { title: '🎵 جديد الأغاني والألبومات' }
    ];
    let newsList = [];
    let newsIdx = 0;

    async function fetchNews() {
        try {
            const url = 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent('https://feeds.bbci.co.uk/arabic/rss.xml');
            const res = await fetch(url);
            const data = await res.json();
            if (data.items && data.items.length > 0) {
                return data.items.slice(0, 8).map(item => ({ title: item.title, link: item.link }));
            }
        } catch (e) { console.warn('news fetch failed', e); }
        return FALLBACK_NEWS;
    }

    function rotateNews() {
        if (!newsList.length) return;
        newsIdx = (newsIdx + 1) % newsList.length;
        const el = document.getElementById('dheebNewsHeadline');
        if (el) el.textContent = newsList[newsIdx].title;
    }

    async function loadNews() {
        if (state.newsDismissed) return;
        newsList = await fetchNews();
        if (newsList.length) {
            newsBar.classList.add('show');
            const el = document.getElementById('dheebNewsHeadline');
            if (el) el.textContent = newsList[0].title;
        }
    }
    loadNews();
    setInterval(() => { if (!state.newsDismissed) loadNews(); }, CFG.newsRefresh);
    setInterval(rotateNews, 6000);

    // ==================== 🎅 بابا نويل ====================
    let santaTimer = null;
    function showSanta() {
        if (!state.christmas) return;
        santaEl.classList.add('peek');
        setTimeout(() => santaEl.classList.remove('peek'), 6000);
    }
    function scheduleSanta() {
        clearTimeout(santaTimer);
        santaTimer = setTimeout(() => { showSanta(); scheduleSanta(); }, 30000 + Math.random() * 20000);
    }
    setTimeout(() => { showSanta(); scheduleSanta(); }, 8000);

    // ==================== تطبيق/إلغاء الأجواء ====================
    function applyChristmas() {
        const btn = document.getElementById('dheebChristmasBtn');
        const els = [document.getElementById('dheebTopGlow'), document.getElementById('dheebTopHalo'),
                     document.getElementById('dheebHiddenLights'), document.getElementById('dheebFogVignette'),
                     frameLightsCanvas, fogCanvas, snowCanvas];
        if (state.christmas) {
            els.forEach(e => e && (e.style.display = ''));
            startSnow(); startFog(); startFrameLights();
            btn.classList.add('active');
        } else {
            els.forEach(e => e && (e.style.display = 'none'));
            stopSnow(); stopFog(); stopFrameLights();
            santaEl.classList.remove('peek');
            btn.classList.remove('active');
        }
    }

    // ==================== معالجات الأزرار ====================
    document.getElementById('dheebTvBtn').onclick = () => { tvPanel.classList.toggle('show'); musicPanel.classList.remove('show'); };
    document.getElementById('dheebMusicBtn').onclick = () => { musicPanel.classList.toggle('show'); tvPanel.classList.remove('show'); };
    document.getElementById('dheebMusicStop').onclick = togglePause;
    document.getElementById('dheebReelsBtn').onclick = openReels;
    document.getElementById('dheebChristmasBtn').onclick = () => {
        state.christmas = !state.christmas; saveState(); applyChristmas();
    };
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            tvPanel.classList.remove('show'); musicPanel.classList.remove('show');
            if (reelsView.classList.contains('show')) document.getElementById('dheebReelsClose').click();
        }
    });

    // مراقبة DOM للأسطح
    const snowMutationObs = new MutationObserver(() => { if (snowActive) lastSurfaceScan = 0; });
    snowMutationObs.observe(document.body, { childList: true, subtree: true });

    // ==================== الإقلاع ====================
    applyChristmas();
    restoreMusicSession();

    console.log('🎄 Dheeb Entertainment v5 — Complete Professional Edition loaded');
})();