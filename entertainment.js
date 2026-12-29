// ============================================================
// 🎄 entertainment.js - النسخة النهائية
// أضف قبل </body> في كل صفحة: <script src="entertainment.js"></script>
// ============================================================
(function () {
    'use strict';
    if (window.__DHEEB_FUN_LOADED__) return;
    window.__DHEEB_FUN_LOADED__ = true;

    // ==================== Apple Emoji Global Replacer ====================
    const APPLE_EMOJI_CDN = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/';
    const EMOJI_REGEX = /(\p{Emoji_Presentation}|\p{Extended_Pictographic})/gu;

    function replaceEmojisInNode(node) {
        if (node.nodeType === 3) { // TEXT_NODE
            const txt = node.textContent;
            if (!txt || !EMOJI_REGEX.test(txt)) return;
            EMOJI_REGEX.lastIndex = 0;
            const frag = document.createDocumentFragment();
            let last = 0, m;
            while ((m = EMOJI_REGEX.exec(txt)) !== null) {
                if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
                const cp = Array.from(m[0]).map(c => c.codePointAt(0).toString(16)).join('-');
                const img = document.createElement('img');
                img.src = APPLE_EMOJI_CDN + cp + '.png';
                img.alt = m[0];
                img.className = 'dheeb-apple-emoji';
                img.onerror = function () { this.style.display = 'none'; };
                img.style.cssText = 'width:1.15em;height:1.15em;vertical-align:middle;display:inline-block;margin:0 1px;';
                frag.appendChild(img);
                last = m.index + m[0].length;
            }
            if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
            if (frag.childNodes.length > 1) node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
            const tag = node.tagName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IMG' || tag === 'INPUT' || tag === 'TEXTAREA') return;
            if (node.classList && node.classList.contains('dheeb-apple-emoji')) return;
            for (let i = node.childNodes.length - 1; i >= 0; i--) replaceEmojisInNode(node.childNodes[i]);
        }
    }
    function startAppleEmojiWatcher() {
        replaceEmojisInNode(document.body);
        const obs = new MutationObserver(ms => {
            ms.forEach(m => {
                if (m.type === 'childList') m.addedNodes.forEach(n => replaceEmojisInNode(n));
                else if (m.type === 'characterData') replaceEmojisInNode(m.target);
            });
        });
        obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startAppleEmojiWatcher);
    else startAppleEmojiWatcher();

    // ==================== الإعدادات ====================
    const STORAGE_KEY = 'dheeb_fun_v3';
    let settings = { christmas: true, music: false, playlistIndex: 0 };
    try { Object.assign(settings, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')); } catch (e) {}
    const saveSettings = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (e) {} };

    // ==================== قوائم الموسيقى ====================
    const MUSIC_PLAYLISTS = [
        { name: '🎵 فيروز وأغانيها', urls: ['https://stream.zeno.fm/xkhnk4vee18uv', 'https://stream.zeno.fm/0r0xa792kwzuv'] },
        { name: '🎼 موسيقى هادئة', urls: ['https://live.radioart.com/fMusic_for_moms.mp3', 'https://live.radioart.com/fLounge.mp3'] },
        { name: '🎤 طرب عربي', urls: ['https://stream.zeno.fm/8w2w3y4wt4zuv', 'https://stream.zenolive.com/eh1by5b3q3quv'] },
        { name: '🎧 راديو عربي عام', urls: ['https://stream.zeno.fm/h3u4vp2k4f8uv', 'https://stream.zeno.fm/0r0xa792kwzuv'] }
    ];

    // ==================== قنوات ترفيهية/وثائقية (بدون سياسة) ====================
    const CHANNELS = [
        { name: 'Nat Geo Abu Dhabi', url: 'http://admdn2.cdn.mangomolo.com/nagtv/smil:nagtv.stream.smil/playlist.m3u8' },
        { name: 'Nat Geo Wild', url: 'https://nhkwlive-ojp.akamaized.net/hls/live/2003459/nhkwlive-ojp-en/index_1M.m3u8' },
        { name: 'NASA TV', url: 'https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8' },
        { name: 'Red Bull TV', url: 'https://rbmn-live.akamaized.net/hls/live/590964/BoRB-AT/master.m3u8' },
        { name: 'Bloomberg TV', url: 'https://bloomberg.com/media-manifest/streams/us.m3u8' },
        { name: 'DW Documentary', url: 'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/index.m3u8' },
        { name: 'France 24 English', url: 'https://static.france24.com/live/F24_EN_LO_HLS/live_web.m3u8' },
        { name: 'TRT Documentary', url: 'https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8' },
        { name: 'Cartoon Network', url: 'http://212.5.144.156:8080/cartoon/index.m3u8' }
    ];

    // ==================== ريلزات (فيديوهات للتصفح العمودي) ====================
    // استبدل الروابط بأي فيديو MP4 أو YouTube Shorts تريدها
    const REELS = [
        { type: 'mp4', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', title: '🎬 فيديو تجريبي' },
        { type: 'mp4', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', title: '🔥 مشاهد ممتعة' },
        { type: 'mp4', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', title: '✈️ مغامرات' },
        { type: 'mp4', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', title: '🚗 سرعة' },
        { type: 'mp4', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', title: '🐘 خيال' }
    ];

    // ==================== CSS ====================
    const css = `
        #dheebLights { position: fixed; top: 0; left: 0; right: 0; height: 75px; pointer-events: none; z-index: 9990; overflow: hidden; }
        #dheebLights .wire {
            position: absolute; top: 0; left: -5%; right: -5%; height: 38px;
            background: linear-gradient(180deg, #2a1a08 0%, #1a0f03 25%, #333 55%, #1a0f03 85%, #0a0501 100%);
            border-radius: 0 0 50% 50% / 0 0 100% 100%;
            box-shadow: 0 4px 10px rgba(0,0,0,0.6), 0 2px 4px rgba(0,0,0,0.4), inset 0 3px 6px rgba(255,200,100,0.15), inset 0 -3px 6px rgba(0,0,0,0.7);
        }
        #dheebLights .bulb {
            position: absolute; top: 26px; width: 16px; height: 24px;
            border-radius: 50% 50% 50% 50% / 30% 30% 70% 70%;
            background: radial-gradient(ellipse at 35% 20%, #ffffff 0%, #fff8e7 8%, var(--bc) 28%, var(--bc) 55%, color-mix(in srgb, var(--bc) 60%, #000) 85%, #000 100%);
            box-shadow:
                0 0 8px var(--bc),
                0 0 16px var(--bc),
                0 0 28px var(--bc),
                0 0 42px var(--bc),
                inset 0 0 6px rgba(255,255,255,0.9),
                inset 0 -4px 8px rgba(0,0,0,0.3),
                0 6px 8px rgba(0,0,0,0.35);
            animation: dheebBulbPulse 1.8s ease-in-out infinite;
            transform-origin: top center;
            filter: drop-shadow(0 0 6px var(--bc));
            border: 1px solid rgba(255,255,255,0.15);
        }
        #dheebLights .bulb::before {
            content: ''; position: absolute; top: -8px; left: 50%; transform: translateX(-50%);
            width: 8px; height: 10px;
            background: linear-gradient(180deg, #666 0%, #333 40%, #111 100%);
            border-radius: 2px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.3);
            z-index: 2;
        }
        @keyframes dheebBulbPulse {
            0%, 100% { opacity: 0.55; transform: scale(0.94) rotate(-1deg); filter: drop-shadow(0 0 4px var(--bc)); }
            50% { opacity: 1; transform: scale(1.08) rotate(1deg); filter: drop-shadow(0 0 12px var(--bc)); }
        }
        #dheebLights .bell { position: absolute; top: 42px; font-size: 34px; animation: dheebBellSwing 2.8s ease-in-out infinite; transform-origin: top center; filter: drop-shadow(0 6px 8px rgba(0,0,0,0.5)); }
        @keyframes dheebBellSwing { 0%, 100% { transform: rotate(-12deg); } 50% { transform: rotate(12deg); } }

        #dheebSnow { position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 9989; }

        #dheebStars { position: fixed; inset: 0; pointer-events: none; z-index: 9987; }
        #dheebStars .star { position: absolute; width: 5px; height: 5px; background: radial-gradient(circle, #fff 0%, rgba(255,255,255,0) 70%); border-radius: 50%; animation: dheebStarTwinkle 3s ease-in-out infinite; }
        @keyframes dheebStarTwinkle { 0%, 100% { opacity: 0; transform: scale(0.4); } 50% { opacity: 1; transform: scale(1.3); } }

        #dheebSanta { position: fixed; bottom: 0; left: 15px; font-size: 75px; z-index: 9988; pointer-events: none; transform: translateY(100px) rotate(-20deg); opacity: 0; transition: all 0.9s cubic-bezier(0.34, 1.56, 0.64, 1); filter: drop-shadow(0 6px 12px rgba(0,0,0,0.5)); user-select: none; }
        #dheebSanta.peek { transform: translateY(10px) rotate(0deg); opacity: 1; }

        .dheeb-sparkle { position: fixed; width: 12px; height: 12px; border-radius: 50%; pointer-events: none; z-index: 9986; background: radial-gradient(circle, #fff 0%, #ffd700 45%, rgba(255,215,0,0) 80%); animation: dheebSparkleFade 1s ease-out forwards; }
        @keyframes dheebSparkleFade { 0% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(0.2) translateY(-40px); } }

        #dheebFunFab { position: fixed; bottom: 20px; right: 20px; z-index: 9998; display: flex; flex-direction: column; gap: 8px; font-family: 'Cairo', sans-serif; }
        #dheebFunFab .fab { width: 54px; height: 54px; border-radius: 50%; border: 2px solid #c9a45c; background: linear-gradient(135deg, #4a1118, #7a1b26); color: #ead8ad; font-size: 22px; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 5px 15px rgba(0,0,0,0.4), 0 0 12px rgba(201,164,92,0.3); transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); padding: 0; }
        #dheebFunFab .fab:hover { transform: scale(1.12) translateY(-3px); }
        #dheebFunFab .fab.active { background: linear-gradient(135deg, #c9a45c, #ead8ad); color: #4a1118; animation: dheebFabGlow 1.5s ease-in-out infinite; }
        @keyframes dheebFabGlow { 0%, 100% { box-shadow: 0 0 15px rgba(201,164,92,0.7), 0 5px 15px rgba(0,0,0,0.4); } 50% { box-shadow: 0 0 28px rgba(201,164,92,1), 0 5px 15px rgba(0,0,0,0.4); } }
        #dheebFunFab .fab.small { width: 48px; height: 48px; font-size: 20px; }
        #dheebFunFab .fab img { width: 28px; height: 28px; }

        #dheebMusicMini { position: fixed; bottom: 130px; right: 20px; z-index: 9997; background: rgba(74,17,24,0.96); border: 2px solid #c9a45c; border-radius: 15px; padding: 8px 14px; color: #ead8ad; font-family: 'Cairo', sans-serif; font-size: 12px; box-shadow: 0 5px 20px rgba(0,0,0,0.5); display: none; align-items: center; gap: 10px; min-width: 190px; }
        #dheebMusicMini.show { display: flex; }
        #dheebMusicMini .equalizer { display: flex; gap: 3px; align-items: flex-end; height: 22px; }
        #dheebMusicMini .bar { width: 4px; background: #c9a45c; border-radius: 2px; animation: dheebEq 0.8s ease-in-out infinite; }
        #dheebMusicMini .bar:nth-child(2) { animation-delay: 0.1s; }
        #dheebMusicMini .bar:nth-child(3) { animation-delay: 0.2s; }
        #dheebMusicMini .bar:nth-child(4) { animation-delay: 0.3s; }
        #dheebMusicMini .bar:nth-child(5) { animation-delay: 0.4s; }
        @keyframes dheebEq { 0%, 100% { height: 40%; } 50% { height: 100%; } }
        #dheebMusicMini.paused .bar { animation-play-state: paused; opacity: 0.3; }
        #dheebMusicStop { background: none; border: none; color: #ead8ad; font-size: 20px; cursor: pointer; padding: 0; }

        .dheebPanel { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) scale(0.9); width: 92%; max-width: 760px; max-height: 88vh; background: linear-gradient(145deg, #fcf9f2, #f5efdf); border: 3px solid #c9a45c; border-radius: 22px; padding: 20px; z-index: 10002; font-family: 'Cairo', sans-serif; box-shadow: 0 25px 70px rgba(0,0,0,0.8), 0 0 40px rgba(201,164,92,0.4); display: none; flex-direction: column; opacity: 0; transition: opacity 0.25s, transform 0.25s; }
        .dheebPanel.show { display: flex; opacity: 1; transform: translate(-50%, -50%) scale(1); }
        .dheebPanel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px dashed #c9a45c; }
        .dheebPanel-title { font-size: 20px; font-weight: 900; color: #4a1118; }
        .dheebPanel-close { width: 35px; height: 35px; border-radius: 50%; background: #dc3545; color: #fff; border: none; font-size: 20px; cursor: pointer; }
        .dheebPanel-body { overflow-y: auto; flex: 1; padding-left: 5px; }
        .dheebPanel-body::-webkit-scrollbar { width: 6px; }
        .dheebPanel-body::-webkit-scrollbar-thumb { background: #c9a45c; border-radius: 10px; }

        #dheebVideoPlayer { width: 100%; background: #000; border-radius: 12px; aspect-ratio: 16/9; margin-bottom: 12px; }
        .dheebChannelList { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
        .dheebChannelBtn { background: #fff; border: 1.5px solid #c9a45c; border-radius: 10px; padding: 10px 6px; cursor: pointer; font-family: 'Cairo', sans-serif; font-weight: 700; font-size: 12px; color: #4a1118; transition: 0.2s; }
        .dheebChannelBtn:hover, .dheebChannelBtn.active { background: #4a1118; color: #ead8ad; transform: translateY(-2px); }

        .dheebPlaylistBtn { display: flex; align-items: center; gap: 12px; width: 100%; background: #fff; border: 1.5px solid #c9a45c; border-radius: 12px; padding: 14px; margin-bottom: 10px; cursor: pointer; font-family: 'Cairo', sans-serif; font-weight: 700; font-size: 14px; color: #4a1118; transition: 0.2s; text-align: right; }
        .dheebPlaylistBtn:hover, .dheebPlaylistBtn.active { background: #4a1118; color: #ead8ad; transform: translateY(-2px); }
        .dheebPlaylistBtn .pl-icon { font-size: 24px; }

        /* 📱 Reels - Full Screen Vertical Scroll */
        #dheebReelsView { position: fixed; inset: 0; z-index: 10003; background: #000; display: none; flex-direction: column; }
        #dheebReelsView.show { display: flex; }
        #dheebReelsClose { position: absolute; top: 15px; right: 15px; width: 45px; height: 45px; border-radius: 50%; background: rgba(0,0,0,0.7); color: #fff; border: 2px solid #c9a45c; font-size: 24px; cursor: pointer; z-index: 10005; display: flex; align-items: center; justify-content: center; }
        #dheebReelsTitle { position: absolute; top: 20px; left: 15px; color: #ead8ad; font-family: 'Cairo', sans-serif; font-weight: 900; font-size: 16px; z-index: 10005; text-shadow: 0 2px 4px rgba(0,0,0,0.9); padding: 6px 12px; background: rgba(74,17,24,0.8); border-radius: 20px; border: 1.5px solid #c9a45c; }
        #dheebReelsScroll { flex: 1; overflow-y: auto; scroll-snap-type: y mandatory; }
        #dheebReelsScroll::-webkit-scrollbar { display: none; }
        .dheebReelSlide { height: 100vh; width: 100%; position: relative; scroll-snap-align: start; scroll-snap-stop: always; display: flex; align-items: center; justify-content: center; background: #000; }
        .dheebReelSlide video { max-width: 100%; max-height: 100%; width: auto; height: auto; }
        .dheebReelInfo { position: absolute; bottom: 40px; left: 20px; right: 20px; color: #fff; font-family: 'Cairo', sans-serif; font-weight: 900; font-size: 16px; text-shadow: 0 2px 6px rgba(0,0,0,0.9); padding: 12px; background: linear-gradient(180deg, transparent, rgba(0,0,0,0.6)); border-radius: 10px; }
        .dheebReelCounter { position: absolute; top: 50%; transform: translateY(-50%); color: #ead8ad; font-family: 'Cairo', sans-serif; font-size: 12px; z-index: 10005; padding: 5px 10px; background: rgba(0,0,0,0.6); border-radius: 20px; }
        .dheebReelCounter.left { left: 10px; }
        .dheebReelCounter.right { right: 10px; }
        .dheebReelHint { position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%); color: #ead8ad; font-family: 'Cairo', sans-serif; font-size: 11px; padding: 6px 12px; background: rgba(74,17,24,0.8); border-radius: 20px; border: 1px solid #c9a45c; z-index: 10006; animation: dheebHintBounce 1.5s ease-in-out infinite; }
        @keyframes dheebHintBounce { 0%, 100% { transform: translateX(-50%) translateY(0); } 50% { transform: translateX(-50%) translateY(-5px); } }

        @media (max-width: 600px) {
            #dheebFunFab .fab { width: 46px; height: 46px; }
            #dheebFunFab .fab.small { width: 42px; height: 42px; }
            .dheebChannelList { grid-template-columns: repeat(2, 1fr); }
            .dheebPanel { width: 96%; padding: 15px; }
            #dheebSanta { font-size: 60px; left: 10px; }
            #dheebLights .bulb { width: 14px; height: 20px; }
            #dheebLights { height: 65px; }
        }
    `;
    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    // ==================== بناء العناصر ====================
    const lightsEl = document.createElement('div'); lightsEl.id = 'dheebLights'; document.body.appendChild(lightsEl);
    const snowCanvas = document.createElement('canvas'); snowCanvas.id = 'dheebSnow'; document.body.appendChild(snowCanvas);
    const starsEl = document.createElement('div'); starsEl.id = 'dheebStars';
    for (let i = 0; i < 30; i++) {
        const s = document.createElement('div'); s.className = 'star';
        s.style.left = Math.random() * 100 + '%';
        s.style.top = Math.random() * 100 + '%';
        s.style.animationDelay = (Math.random() * 3) + 's';
        s.style.animationDuration = (2 + Math.random() * 3) + 's';
        starsEl.appendChild(s);
    }
    document.body.appendChild(starsEl);
    const santaEl = document.createElement('div'); santaEl.id = 'dheebSanta'; santaEl.textContent = '🎅'; document.body.appendChild(santaEl);

    // أزرار Apple Emoji
    const appleIcon = (name) => {
        const map = { tv: '1f4fa', music: '1f3b5', reels: '1f4f1', christmas: '1f384' };
        return `<img src="${APPLE_EMOJI_CDN}${map[name]}.png" alt="">`;
    };
    const fab = document.createElement('div'); fab.id = 'dheebFunFab';
    fab.innerHTML = `
        <button class="fab small" id="dheebTvBtn" title="📺 قنوات عالمية">${appleIcon('tv')}</button>
        <button class="fab small" id="dheebMusicBtn" title="🎵 موسيقى">${appleIcon('music')}</button>
        <button class="fab small" id="dheebReelsBtn" title="📱 فيديوهات للتصفح">${appleIcon('reels')}</button>
        <button class="fab" id="dheebChristmasBtn" title="🎄 زينة الكريسماس">${appleIcon('christmas')}</button>
    `;
    document.body.appendChild(fab);

    const musicMini = document.createElement('div'); musicMini.id = 'dheebMusicMini';
    musicMini.innerHTML = `
        <div class="equalizer"><span class="bar"></span><span class="bar"></span><span class="bar"></span><span class="bar"></span><span class="bar"></span></div>
        <span id="dheebMusicLabel" style="flex:1;text-align:center;">🎵</span>
        <button id="dheebMusicStop" title="إيقاف">⏸</button>
    `;
    document.body.appendChild(musicMini);

    // ==================== ❄️ الثلج الهندسي + الدائري ====================
    const snowCtx = snowCanvas.getContext('2d');
    let snowParticles = [], snowActive = false, snowRafId = null;

    function initSnow() {
        snowCanvas.width = window.innerWidth;
        snowCanvas.height = window.innerHeight;
        const count = window.innerWidth < 600 ? 35 : 70;
        snowParticles = [];
        for (let i = 0; i < count; i++) {
            const isHex = i % 4 === 0; // 25% ندف هندسية
            snowParticles.push({
                x: Math.random() * snowCanvas.width,
                y: Math.random() * snowCanvas.height,
                r: isHex ? (Math.random() * 4 + 4) : (Math.random() * 2.5 + 1),
                speed: Math.random() * 0.9 + 0.5,
                drift: Math.random() * 0.4 - 0.2,
                opacity: Math.random() * 0.4 + 0.4,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.03,
                isHex
            });
        }
    }

    function drawHexFlake(ctx, x, y, size, rotation, opacity) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.globalAlpha = opacity;
        ctx.strokeStyle = '#ffffff';
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1, size * 0.14);
        ctx.shadowColor = 'rgba(255,255,255,0.7)';
        ctx.shadowBlur = size * 0.6;
        for (let i = 0; i < 6; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -size);
            // فرعين صغيرين
            ctx.moveTo(0, -size * 0.55);
            ctx.lineTo(-size * 0.28, -size * 0.78);
            ctx.moveTo(0, -size * 0.55);
            ctx.lineTo(size * 0.28, -size * 0.78);
            ctx.moveTo(0, -size * 0.3);
            ctx.lineTo(-size * 0.18, -size * 0.45);
            ctx.moveTo(0, -size * 0.3);
            ctx.lineTo(size * 0.18, -size * 0.45);
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawSnow() {
        if (!snowActive) return;
        snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
        snowParticles.forEach(p => {
            if (p.isHex) {
                drawHexFlake(snowCtx, p.x, p.y, p.r, p.rotation, p.opacity);
                p.rotation += p.rotationSpeed;
            } else {
                snowCtx.globalAlpha = p.opacity;
                snowCtx.fillStyle = '#ffffff';
                snowCtx.shadowColor = 'rgba(255,255,255,0.5)';
                snowCtx.shadowBlur = p.r * 2;
                snowCtx.beginPath();
                snowCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                snowCtx.fill();
            }
            p.y += p.speed;
            p.x += p.drift;
            if (p.y > snowCanvas.height + 10) { p.y = -10; p.x = Math.random() * snowCanvas.width; }
            if (p.x > snowCanvas.width + 10) p.x = -10;
            if (p.x < -10) p.x = snowCanvas.width + 10;
        });
        snowCtx.globalAlpha = 1;
        snowCtx.shadowBlur = 0;
        snowRafId = requestAnimationFrame(drawSnow);
    }

    function startSnow() { if (snowActive) return; snowActive = true; initSnow(); drawSnow(); }
    function stopSnow() { snowActive = false; if (snowRafId) cancelAnimationFrame(snowRafId); snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height); }
    window.addEventListener('resize', () => { if (snowActive) initSnow(); });

    // ==================== 💡 الأضواء 3D ====================
    function buildLights() {
        lightsEl.innerHTML = '<div class="wire"></div>';
        const colors = ['#ff1744', '#00e676', '#ffea00', '#2979ff', '#ff4081', '#ff6d00', '#00e5ff', '#ff9100'];
        const bulbCount = Math.max(10, Math.floor(window.innerWidth / 55));
        for (let i = 0; i < bulbCount; i++) {
            const bulb = document.createElement('div');
            bulb.className = 'bulb';
            bulb.style.setProperty('--bc', colors[i % colors.length]);
            bulb.style.left = (i / bulbCount * 100) + '%';
            bulb.style.animationDelay = (i * 0.13) + 's';
            lightsEl.appendChild(bulb);
        }
        const bellL = document.createElement('div'); bellL.className = 'bell'; bellL.textContent = '🔔'; bellL.style.left = '2%'; lightsEl.appendChild(bellL);
        const bellR = document.createElement('div'); bellR.className = 'bell'; bellR.textContent = '🔔'; bellR.style.right = '2%'; bellR.style.animationDelay = '0.7s'; lightsEl.appendChild(bellR);
    }
    window.addEventListener('resize', () => { if (lightsEl.style.display !== 'none') buildLights(); });

    // ==================== 🎅 بابا نويل ====================
    setInterval(() => { if (settings.christmas) { santaEl.classList.add('peek'); setTimeout(() => santaEl.classList.remove('peek'), 5500); } }, 45000);
    setTimeout(() => { if (settings.christmas) { santaEl.classList.add('peek'); setTimeout(() => santaEl.classList.remove('peek'), 5500); } }, 8000);

    // ==================== ✨ بريق ====================
    let lastSparkle = 0;
    document.addEventListener('mousemove', e => {
        if (!settings.christmas) return;
        const now = Date.now();
        if (now - lastSparkle < 130) return;
        lastSparkle = now;
        const sp = document.createElement('div');
        sp.className = 'dheeb-sparkle';
        sp.style.left = (e.clientX - 6) + 'px';
        sp.style.top = (e.clientY - 6) + 'px';
        document.body.appendChild(sp);
        setTimeout(() => sp.remove(), 1000);
    });

    // ==================== 🎵 الموسيقى ====================
    const audio = new Audio();
    audio.preload = 'none';
    audio.crossOrigin = 'anonymous';
    let musicPlaying = false;
    let currentUrlIndex = 0;

    audio.addEventListener('error', () => {
        const pl = MUSIC_PLAYLISTS[settings.playlistIndex];
        if (!pl) return;
        currentUrlIndex = (currentUrlIndex + 1) % pl.urls.length;
        if (currentUrlIndex !== 0 || pl.urls.length > 1) {
            audio.src = pl.urls[currentUrlIndex];
            audio.load();
            if (musicPlaying) audio.play().catch(() => {});
        }
    });

    function startMusic() {
        const pl = MUSIC_PLAYLISTS[settings.playlistIndex];
        if (!pl) return;
        currentUrlIndex = 0;
        audio.src = pl.urls[0];
        document.getElementById('dheebMusicLabel').textContent = pl.name;
        audio.play().then(() => {
            musicPlaying = true;
            musicMini.classList.add('show');
            musicMini.classList.remove('paused');
            document.getElementById('dheebMusicBtn').classList.add('active');
        }).catch(() => {});
    }
    function stopMusic() {
        audio.pause();
        musicPlaying = false;
        musicMini.classList.remove('show');
        document.getElementById('dheebMusicBtn').classList.remove('active');
    }

    // ==================== 📺 IPTV ====================
    let hlsLoaded = false, hlsInstance = null;
    function ensureHls() {
        if (hlsLoaded || window.Hls) { hlsLoaded = true; return; }
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
        s.onload = () => { hlsLoaded = true; };
        document.head.appendChild(s);
    }
    function playChannel(ch) {
        const v = document.getElementById('dheebVideoPlayer');
        if (!v) return;
        if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
        if (window.Hls && window.Hls.isSupported()) {
            hlsInstance = new window.Hls({ lowLatencyMode: true, maxBufferLength: 10 });
            hlsInstance.loadSource(ch.url);
            hlsInstance.attachMedia(v);
            hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, () => v.play().catch(() => {}));
            hlsInstance.on(window.Hls.Events.ERROR, (e, d) => { if (d.fatal) console.warn('HLS error', d); });
        } else if (v.canPlayType('application/vnd.apple.mpegurl')) {
            v.src = ch.url; v.play().catch(() => {});
        }
    }

    // ==================== 🪟 النوافذ ====================
    function createPanel(id, title, bodyHtml) {
        const p = document.createElement('div');
        p.id = id; p.className = 'dheebPanel';
        p.innerHTML = `<div class="dheebPanel-header"><div class="dheebPanel-title">${title}</div><button class="dheebPanel-close">×</button></div><div class="dheebPanel-body">${bodyHtml}</div>`;
        p.querySelector('.dheebPanel-close').onclick = () => p.classList.remove('show');
        p.addEventListener('click', e => { if (e.target === p) p.classList.remove('show'); });
        document.body.appendChild(p);
        return p;
    }

    // 📺 لوحة القنوات
    const tvPanel = createPanel('dheebTvPanel', '📺 قنوات ترفيهية وعالمية', `<video id="dheebVideoPlayer" controls playsinline></video><div class="dheebChannelList" id="dheebChannelList"></div>`);
    CHANNELS.forEach(ch => {
        const b = document.createElement('button');
        b.className = 'dheebChannelBtn'; b.textContent = ch.name;
        b.onclick = () => {
            document.querySelectorAll('.dheebChannelBtn').forEach(x => x.classList.remove('active'));
            b.classList.add('active');
            ensureHls();
            setTimeout(() => playChannel(ch), 300);
        };
        document.getElementById('dheebChannelList').appendChild(b);
    });

    // 🎵 لوحة اختيار الموسيقى
    const musicPanel = createPanel('dheebMusicPanel', '🎵 اختر قائمة الموسيقى', `<div id="dheebPlaylistBox"></div>`);
    MUSIC_PLAYLISTS.forEach((pl, idx) => {
        const b = document.createElement('button');
        b.className = 'dheebPlaylistBtn' + (idx === settings.playlistIndex ? ' active' : '');
        b.innerHTML = `<span class="pl-icon">${pl.name.split(' ')[0]}</span><span>${pl.name.split(' ').slice(1).join(' ')}</span>`;
        b.onclick = () => {
            settings.playlistIndex = idx;
            saveSettings();
            document.querySelectorAll('.dheebPlaylistBtn').forEach(x => x.classList.remove('active'));
            b.classList.add('active');
            if (musicPlaying) stopMusic();
            setTimeout(() => startMusic(), 100);
            setTimeout(() => musicPanel.classList.remove('show'), 400);
        };
        document.getElementById('dheebPlaylistBox').appendChild(b);
    });

    // 📱 Reels Viewer
    const reelsView = document.createElement('div');
    reelsView.id = 'dheebReelsView';
    reelsView.innerHTML = `
        <div id="dheebReelsTitle">📱 فيديوهات للتصفح</div>
        <button id="dheebReelsClose">×</button>
        <div id="dheebReelsScroll"></div>
        <div class="dheebReelHint">↕ اسحب للأعلى/الأسفل للتنقل</div>
    `;
    document.body.appendChild(reelsView);
    const reelsScroll = document.getElementById('dheebReelsScroll');

    function buildReels() {
        reelsScroll.innerHTML = '';
        REELS.forEach((reel, idx) => {
            const slide = document.createElement('div');
            slide.className = 'dheebReelSlide';
            let videoEl;
            if (reel.type === 'mp4') {
                videoEl = document.createElement('video');
                videoEl.src = reel.url;
                videoEl.loop = true;
                videoEl.playsInline = true;
                videoEl.muted = false;
                videoEl.preload = 'metadata';
                videoEl.style.cssText = 'width:100%;height:100%;object-fit:contain;background:#000;';
            } else if (reel.type === 'youtube') {
                videoEl = document.createElement('iframe');
                videoEl.src = `https://www.youtube.com/embed/${reel.url}?autoplay=0&loop=1&playlist=${reel.url}&controls=1`;
                videoEl.allow = 'autoplay; encrypted-media; fullscreen';
                videoEl.style.cssText = 'width:100%;height:100%;border:none;background:#000;';
            }
            slide.appendChild(videoEl);
            const info = document.createElement('div');
            info.className = 'dheebReelInfo';
            info.innerHTML = `<div>${reel.title || ('فيديو #' + (idx + 1))}</div><div style="font-size:11px;opacity:0.8;margin-top:4px;">${idx + 1} / ${REELS.length}</div>`;
            slide.appendChild(info);
            reelsScroll.appendChild(slide);
        });
    }
    buildReels();

    // تشغيل/إيقاف تلقائي عند التمرير
    let reelObserver;
    function startReelsAutoPlay() {
        const videos = reelsScroll.querySelectorAll('video');
        if (reelObserver) reelObserver.disconnect();
        reelObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const v = entry.target;
                if (entry.isIntersecting) {
                    v.currentTime = 0;
                    v.play().catch(() => {});
                } else {
                    v.pause();
                }
            });
        }, { threshold: 0.6 });
        videos.forEach(v => reelObserver.observe(v));
    }

    document.getElementById('dheebReelsClose').onclick = () => {
        reelsView.classList.remove('show');
        reelsScroll.querySelectorAll('video').forEach(v => v.pause());
    };

    // ==================== المعالجات ====================
    document.getElementById('dheebTvBtn').onclick = () => {
        tvPanel.classList.toggle('show');
        musicPanel.classList.remove('show');
    };
    document.getElementById('dheebMusicBtn').onclick = () => {
        if (musicPlaying) {
            musicPanel.classList.toggle('show');
            tvPanel.classList.remove('show');
        } else {
            startMusic();
        }
    };
    document.getElementById('dheebMusicStop').onclick = () => {
        if (musicPlaying) stopMusic(); else startMusic();
    };
    document.getElementById('dheebReelsBtn').onclick = () => {
        reelsView.classList.add('show');
        reelsScroll.scrollTop = 0;
        setTimeout(startReelsAutoPlay, 100);
    };
    document.getElementById('dheebChristmasBtn').onclick = () => {
        settings.christmas = !settings.christmas;
        applyChristmas();
        saveSettings();
    };

    // ==================== تطبيق الكريسماس ====================
    function applyChristmas() {
        const btn = document.getElementById('dheebChristmasBtn');
        if (settings.christmas) {
            lightsEl.style.display = '';
            snowCanvas.style.display = '';
            starsEl.style.display = '';
            buildLights();
            startSnow();
            btn.classList.add('active');
        } else {
            lightsEl.style.display = 'none';
            snowCanvas.style.display = 'none';
            starsEl.style.display = 'none';
            santaEl.classList.remove('peek');
            stopSnow();
            btn.classList.remove('active');
        }
    }
    applyChristmas();

    // ==================== تشغيل تلقائي للموسيقى ====================
    if (settings.music) {
        startMusic();
        if (!musicPlaying) {
            const prompt = document.createElement('div');
            prompt.id = 'dheebMusicPrompt';
            prompt.textContent = '🎵 اضغط هنا لتشغيل الموسيقى';
            prompt.style.cssText = 'position:fixed;bottom:200px;right:20px;background:linear-gradient(135deg,#4a1118,#7a1b26);color:#ead8ad;border:2px solid #c9a45c;border-radius:15px;padding:10px 14px;font-family:Cairo,sans-serif;font-size:12px;font-weight:700;z-index:9996;cursor:pointer;box-shadow:0 5px 20px rgba(0,0,0,0.5);';
            prompt.onclick = () => { startMusic(); prompt.remove(); };
            document.body.appendChild(prompt);
            const auto = () => { if (!musicPlaying) startMusic(); if (prompt.parentNode) prompt.remove(); document.removeEventListener('click', auto); };
            document.addEventListener('click', auto);
            setTimeout(() => { if (prompt.parentNode) prompt.remove(); document.removeEventListener('click', auto); }, 15000);
        }
    }

    console.log('🎄 Dheeb Entertainment v3 loaded - Apple emojis + 3D lights + Reels + Playlists');
})();