// ============================================================
// 🎄 entertainment.js - إضافات التسلية والكريسماس السينمائية
// يعمل على كل الصفحات بمجرد إضافته:
// <script src="entertainment.js"></script> قبل </body>
// ============================================================

(function () {
    'use strict';
    if (window.__DHEEB_FUN_LOADED__) return;
    window.__DHEEB_FUN_LOADED__ = true;

    // ==================== الإعدادات ====================
    const STORAGE_KEY = 'dheeb_fun_v1';
    let settings = {
        christmas: true,
        music: false,
        musicUrl: 'https://stream.zeno.fm/8w2w3y4wt4zuv',
        musicLabel: '🎵 راديو عربي'
    };
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        settings = Object.assign({}, settings, saved);
    } catch (e) {}
    const saveSettings = () => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (e) {}
    };

    // ==================== CSS ====================
    const css = `
        /* 🎄 حبال الأضواء */
        #dheebLights {
            position: fixed; top: 0; left: 0; right: 0; height: 60px;
            pointer-events: none; z-index: 9990; overflow: hidden;
        }
        #dheebLights .wire {
            position: absolute; top: 0; left: -5%; right: -5%; height: 30px;
            background: linear-gradient(180deg, transparent, #1a1a1a 50%, #333 70%, transparent);
            border-radius: 0 0 50% 50% / 0 0 100% 100%;
            box-shadow: 0 3px 8px rgba(0,0,0,0.4);
        }
        #dheebLights .bulb {
            position: absolute; top: 22px; width: 13px; height: 20px;
            border-radius: 50% 50% 50% 50% / 30% 30% 70% 70%;
            animation: dheebBulbPulse 1.8s ease-in-out infinite;
            box-shadow: 0 0 12px currentColor, 0 0 25px currentColor, inset 0 0 4px rgba(255,255,255,0.6);
            transform-origin: top center;
        }
        #dheebLights .bulb::before {
            content: ''; position: absolute; top: -5px; left: 50%; transform: translateX(-50%);
            width: 5px; height: 7px; background: #333; border-radius: 2px;
        }
        @keyframes dheebBulbPulse {
            0%, 100% { opacity: 0.4; transform: scale(0.94) rotate(0deg); }
            50% { opacity: 1; transform: scale(1.08) rotate(1deg); }
        }
        #dheebLights .bell {
            position: absolute; top: 38px;
            font-size: 30px;
            animation: dheebBellSwing 2.5s ease-in-out infinite;
            transform-origin: top center;
            filter: drop-shadow(0 3px 5px rgba(0,0,0,0.4));
        }
        @keyframes dheebBellSwing {
            0%, 100% { transform: rotate(-10deg); }
            50% { transform: rotate(10deg); }
        }

        /* ❄️ الثلج */
        #dheebSnow {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            pointer-events: none; z-index: 9989;
        }

        /* ⭐ النجوم المتلألئة */
        #dheebStars {
            position: fixed; inset: 0; pointer-events: none; z-index: 9987;
        }
        #dheebStars .star {
            position: absolute; width: 4px; height: 4px;
            background: radial-gradient(circle, #fff 0%, rgba(255,255,255,0) 70%);
            border-radius: 50%;
            animation: dheebStarTwinkle 3s ease-in-out infinite;
        }
        @keyframes dheebStarTwinkle {
            0%, 100% { opacity: 0; transform: scale(0.4); }
            50% { opacity: 1; transform: scale(1.2); }
        }

        /* 🎅 بابا نويل يطل أحياناً */
        #dheebSanta {
            position: fixed; bottom: 0; left: 15px;
            font-size: 65px; z-index: 9988;
            pointer-events: none;
            display: none;
            transform: translateY(90px) rotate(-15deg);
            opacity: 0;
            transition: all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
            filter: drop-shadow(0 5px 10px rgba(0,0,0,0.5));
            user-select: none;
        }
        #dheebSanta.peek {
            transform: translateY(10px) rotate(0deg);
            opacity: 1;
        }

        /* ✨ بريق عند تحريك الماوس */
        .dheeb-sparkle {
            position: fixed; width: 8px; height: 8px;
            border-radius: 50%; pointer-events: none; z-index: 9986;
            background: radial-gradient(circle, #fff 0%, #ffd700 40%, rgba(255,215,0,0) 75%);
            animation: dheebSparkleFade 1s ease-out forwards;
        }
        @keyframes dheebSparkleFade {
            0% { opacity: 1; transform: scale(1); }
            100% { opacity: 0; transform: scale(0.2) translateY(-30px); }
        }

        /* 🎛️ الأزرار العائمة */
        #dheebFunFab {
            position: fixed; bottom: 20px; right: 20px; z-index: 9998;
            display: flex; flex-direction: column; gap: 8px;
            font-family: 'Cairo', 'Tajawal', sans-serif;
        }
        #dheebFunFab .fab {
            width: 50px; height: 50px; border-radius: 50%;
            border: 2px solid #c9a45c;
            background: linear-gradient(135deg, #4a1118, #7a1b26);
            color: #ead8ad; font-size: 22px; cursor: pointer;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 5px 15px rgba(0,0,0,0.4), 0 0 12px rgba(201,164,92,0.3);
            transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        #dheebFunFab .fab:hover { transform: scale(1.12) translateY(-3px); }
        #dheebFunFab .fab.active {
            background: linear-gradient(135deg, #c9a45c, #ead8ad);
            color: #4a1118;
            animation: dheebFabGlow 1.5s ease-in-out infinite;
        }
        @keyframes dheebFabGlow {
            0%, 100% { box-shadow: 0 0 15px rgba(201,164,92,0.7), 0 5px 15px rgba(0,0,0,0.4); }
            50% { box-shadow: 0 0 28px rgba(201,164,92,1), 0 5px 15px rgba(0,0,0,0.4); }
        }
        #dheebFunFab .fab.small { width: 44px; height: 44px; font-size: 19px; }

        /* 🎵 شريط الموسيقى المصغر */
        #dheebMusicMini {
            position: fixed; bottom: 130px; right: 20px; z-index: 9997;
            background: rgba(74,17,24,0.96);
            border: 2px solid #c9a45c; border-radius: 15px;
            padding: 8px 12px; color: #ead8ad;
            font-family: 'Cairo', sans-serif; font-size: 12px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.5);
            display: none; align-items: center; gap: 10px; min-width: 180px;
        }
        #dheebMusicMini.show { display: flex; }
        #dheebMusicMini .equalizer { display: flex; gap: 2px; align-items: flex-end; height: 20px; }
        #dheebMusicMini .bar {
            width: 3px; background: #c9a45c; border-radius: 1px;
            animation: dheebEq 0.8s ease-in-out infinite;
        }
        #dheebMusicMini .bar:nth-child(1) { animation-delay: 0s; }
        #dheebMusicMini .bar:nth-child(2) { animation-delay: 0.1s; }
        #dheebMusicMini .bar:nth-child(3) { animation-delay: 0.2s; }
        #dheebMusicMini .bar:nth-child(4) { animation-delay: 0.3s; }
        #dheebMusicMini .bar:nth-child(5) { animation-delay: 0.4s; }
        @keyframes dheebEq {
            0%, 100% { height: 40%; } 50% { height: 100%; }
        }
        #dheebMusicMini.paused .bar { animation-play-state: paused; opacity: 0.3; }
        #dheebMusicStop {
            background: none; border: none; color: #ead8ad;
            font-size: 18px; cursor: pointer; padding: 0;
        }

        /* 🪟 النوافذ المنبثقة */
        .dheebPanel {
            position: fixed; top: 50%; left: 50%;
            transform: translate(-50%, -50%) scale(0.9);
            width: 92%; max-width: 700px; max-height: 82vh;
            background: linear-gradient(145deg, #fcf9f2, #f5efdf);
            border: 3px solid #c9a45c; border-radius: 22px;
            padding: 20px; z-index: 10002;
            font-family: 'Cairo', sans-serif;
            box-shadow: 0 25px 70px rgba(0,0,0,0.8), 0 0 40px rgba(201,164,92,0.4);
            display: none; flex-direction: column;
            opacity: 0; transition: opacity 0.25s, transform 0.25s;
        }
        .dheebPanel.show {
            display: flex; opacity: 1;
            transform: translate(-50%, -50%) scale(1);
        }
        .dheebPanel-header {
            display: flex; justify-content: space-between; align-items: center;
            margin-bottom: 15px; padding-bottom: 10px;
            border-bottom: 2px dashed #c9a45c;
        }
        .dheebPanel-title {
            font-family: 'Cairo', sans-serif;
            font-size: 20px; font-weight: 900; color: #4a1118;
        }
        .dheebPanel-close {
            width: 35px; height: 35px; border-radius: 50%;
            background: #dc3545; color: #fff; border: none;
            font-size: 20px; cursor: pointer;
        }
        .dheebPanel-body { overflow-y: auto; flex: 1; padding-left: 5px; }
        .dheebPanel-body::-webkit-scrollbar { width: 6px; }
        .dheebPanel-body::-webkit-scrollbar-thumb { background: #c9a45c; border-radius: 10px; }

        #dheebVideoPlayer {
            width: 100%; background: #000; border-radius: 12px;
            aspect-ratio: 16/9; margin-bottom: 12px;
        }
        .dheebChannelList {
            display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
        }
        .dheebChannelBtn {
            background: #fff; border: 1.5px solid #c9a45c;
            border-radius: 10px; padding: 10px 6px;
            cursor: pointer; font-family: 'Cairo', sans-serif;
            font-weight: 700; font-size: 12px; color: #4a1118;
            transition: 0.2s;
        }
        .dheebChannelBtn:hover, .dheebChannelBtn.active {
            background: #4a1118; color: #ead8ad;
            transform: translateY(-2px);
        }

        .dheebMatch {
            background: #fff; border: 1.5px solid #c9a45c;
            border-radius: 12px; padding: 12px; margin-bottom: 10px;
            display: flex; justify-content: space-between; align-items: center; gap: 10px;
        }
        .dheebMatch-team {
            flex: 1; text-align: center; font-weight: 700;
            color: #4a1118; font-size: 13px;
        }
        .dheebMatch-score {
            background: #4a1118; color: #ead8ad;
            padding: 6px 14px; border-radius: 20px;
            font-weight: 900; font-size: 15px; min-width: 55px; text-align: center;
        }

        #dheebMusicPrompt {
            position: fixed; bottom: 200px; right: 20px;
            background: linear-gradient(135deg, #4a1118, #7a1b26);
            color: #ead8ad; border: 2px solid #c9a45c;
            border-radius: 15px; padding: 10px 14px;
            font-family: 'Cairo', sans-serif; font-size: 12px; font-weight: 700;
            z-index: 9996; cursor: pointer;
            box-shadow: 0 5px 20px rgba(0,0,0,0.5);
            animation: dheebPromptBounce 2s ease-in-out infinite;
        }
        @keyframes dheebPromptBounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-5px); }
        }

        @media (max-width: 600px) {
            #dheebFunFab .fab { width: 44px; height: 44px; font-size: 20px; }
            #dheebFunFab .fab.small { width: 38px; height: 38px; font-size: 16px; }
            .dheebChannelList { grid-template-columns: repeat(2, 1fr); }
            .dheebPanel { width: 95%; padding: 15px; }
            #dheebSanta { font-size: 55px; left: 10px; }
        }
    `;
    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    // ==================== بناء العناصر ====================
    const lightsEl = document.createElement('div');
    lightsEl.id = 'dheebLights';
    document.body.appendChild(lightsEl);

    const snowCanvas = document.createElement('canvas');
    snowCanvas.id = 'dheebSnow';
    document.body.appendChild(snowCanvas);

    const starsEl = document.createElement('div');
    starsEl.id = 'dheebStars';
    for (let i = 0; i < 20; i++) {
        const s = document.createElement('div');
        s.className = 'star';
        s.style.left = Math.random() * 100 + '%';
        s.style.top = Math.random() * 100 + '%';
        s.style.animationDelay = (Math.random() * 3) + 's';
        s.style.animationDuration = (2 + Math.random() * 3) + 's';
        starsEl.appendChild(s);
    }
    document.body.appendChild(starsEl);

    const santaEl = document.createElement('div');
    santaEl.id = 'dheebSanta';
    santaEl.textContent = '🎅';
    document.body.appendChild(santaEl);

    const fab = document.createElement('div');
    fab.id = 'dheebFunFab';
    fab.innerHTML = `
        <button class="fab small" id="dheebTvBtn" title="📺 قنوات مباشرة">📺</button>
        <button class="fab small" id="dheebMatchBtn" title="⚽ نتائج المباريات">⚽</button>
        <button class="fab small" id="dheebMusicBtn" title="🎵 موسيقى">🎵</button>
        <button class="fab" id="dheebChristmasBtn" title="🎄 زينة الكريسماس">🎄</button>
    `;
    document.body.appendChild(fab);

    const musicMini = document.createElement('div');
    musicMini.id = 'dheebMusicMini';
    musicMini.innerHTML = `
        <div class="equalizer">
            <span class="bar"></span><span class="bar"></span><span class="bar"></span><span class="bar"></span><span class="bar"></span>
        </div>
        <span id="dheebMusicLabel" style="flex:1;text-align:center;">${settings.musicLabel}</span>
        <button id="dheebMusicStop" title="إيقاف">⏸</button>
    `;
    document.body.appendChild(musicMini);

    // ==================== الثلج ====================
    const snowCtx = snowCanvas.getContext('2d');
    let snowParticles = [];
    let snowActive = false;
    let snowRafId = null;

    function initSnow() {
        snowCanvas.width = window.innerWidth;
        snowCanvas.height = window.innerHeight;
        const count = window.innerWidth < 600 ? 40 : 80;
        snowParticles = [];
        for (let i = 0; i < count; i++) {
            snowParticles.push({
                x: Math.random() * snowCanvas.width,
                y: Math.random() * snowCanvas.height,
                r: Math.random() * 2.5 + 1,
                speed: Math.random() * 1 + 0.5,
                drift: Math.random() * 0.5 - 0.25,
                opacity: Math.random() * 0.5 + 0.3
            });
        }
    }
    function drawSnow() {
        if (!snowActive) return;
        snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
        snowCtx.fillStyle = '#fff';
        snowParticles.forEach(p => {
            snowCtx.globalAlpha = p.opacity;
            snowCtx.beginPath();
            snowCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            snowCtx.fill();
            p.y += p.speed;
            p.x += p.drift;
            if (p.y > snowCanvas.height) { p.y = -5; p.x = Math.random() * snowCanvas.width; }
            if (p.x > snowCanvas.width) p.x = 0;
            if (p.x < 0) p.x = snowCanvas.width;
        });
        snowCtx.globalAlpha = 1;
        snowRafId = requestAnimationFrame(drawSnow);
    }
    function startSnow() {
        if (snowActive) return;
        snowActive = true;
        initSnow();
        drawSnow();
    }
    function stopSnow() {
        snowActive = false;
        if (snowRafId) cancelAnimationFrame(snowRafId);
        snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    }
    window.addEventListener('resize', () => { if (snowActive) initSnow(); });

    // ==================== الأضواء + الأجراس ====================
    function buildLights() {
        lightsEl.innerHTML = '<div class="wire"></div>';
        const colors = ['#ff3b3b', '#3bff3b', '#ffd700', '#3b8bff', '#ff3bff', '#ff8c00'];
        const bulbCount = Math.max(8, Math.floor(window.innerWidth / 65));
        for (let i = 0; i < bulbCount; i++) {
            const bulb = document.createElement('div');
            bulb.className = 'bulb';
            const color = colors[i % colors.length];
            bulb.style.background = `radial-gradient(circle at 40% 30%, #fff 0%, ${color} 35%, ${color} 70%, rgba(0,0,0,0.4) 100%)`;
            bulb.style.color = color;
            bulb.style.left = (i / bulbCount * 100) + '%';
            bulb.style.animationDelay = (i * 0.15) + 's';
            lightsEl.appendChild(bulb);
        }
        // 🔔 أجراس على الطرفين
        const bellLeft = document.createElement('div');
        bellLeft.className = 'bell';
        bellLeft.textContent = '🔔';
        bellLeft.style.left = '3%';
        lightsEl.appendChild(bellLeft);

        const bellRight = document.createElement('div');
        bellRight.className = 'bell';
        bellRight.textContent = '🔔';
        bellRight.style.right = '3%';
        bellRight.style.animationDelay = '0.6s';
        lightsEl.appendChild(bellRight);
    }
    window.addEventListener('resize', () => {
        if (lightsEl.style.display !== 'none') buildLights();
    });

    // ==================== بابا نويل يطل أحياناً ====================
    setInterval(() => {
        if (!settings.christmas) return;
        santaEl.classList.add('peek');
        setTimeout(() => santaEl.classList.remove('peek'), 5500);
    }, 45000);
    setTimeout(() => {
        if (settings.christmas) {
            santaEl.classList.add('peek');
            setTimeout(() => santaEl.classList.remove('peek'), 5500);
        }
    }, 8000);

    // ==================== ✨ بريق عند تحريك الماوس ====================
    let lastSparkleTime = 0;
    document.addEventListener('mousemove', (e) => {
        if (!settings.christmas) return;
        const now = Date.now();
        if (now - lastSparkleTime < 120) return;
        lastSparkleTime = now;
        const sparkle = document.createElement('div');
        sparkle.className = 'dheeb-sparkle';
        sparkle.style.left = (e.clientX - 4) + 'px';
        sparkle.style.top = (e.clientY - 4) + 'px';
        document.body.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 1000);
    });

    // ==================== الموسيقى ====================
    const audio = new Audio();
    audio.preload = 'none';
    audio.crossOrigin = 'anonymous';
    let musicPlaying = false;

    audio.addEventListener('error', () => {
        const fallbacks = [
            'https://stream.zenolive.com/eh1by5b3q3quv',
            'https://stream.zeno.fm/0r0xa792kwzuv',
            'https://stream.zeno.fm/h3u4vp2k4f8uv'
        ];
        for (const fb of fallbacks) {
            if (audio.src !== fb) {
                audio.src = fb;
                audio.load();
                if (musicPlaying) audio.play().catch(() => {});
                return;
            }
        }
    });

    function startMusic() {
        if (!audio.src) audio.src = settings.musicUrl;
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

    // ==================== IPTV ====================
    const CHANNELS = [
        { name: 'الجزيرة', url: 'https://live-hls-web-aja.getaj.net/AJA/index.m3u8' },
        { name: 'الجزيرة مباشر', url: 'https://live-hls-web-ajm.getaj.net/AJM/index.m3u8' },
        { name: 'العربية', url: 'https://live.alarabiya.net/alarabiapublish/alarabiya.smil/playlist.m3u8' },
        { name: 'سكاي نيوز عربية', url: 'https://stream.skynewsarabia.com/hls/sna.m3u8' },
        { name: 'الحرة', url: 'https://mbn-tv-live.akamaized.net/hls/live/2015431/alhurra/master.m3u8' },
        { name: 'فرانس 24 عربي', url: 'https://static.france24.com/live/F24_AR_HI_HLS/live_web.m3u8' },
        { name: 'DW عربية', url: 'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/index.m3u8' },
        { name: 'BBC عربي', url: 'https://vs-cmaf-pushbarcelona.live.bbc.co.uk/bbc_arabic_tv/bbc_arabic_tv.isml/.m3u8' },
        { name: 'RT عربي', url: 'https://rt-arb.rttv.com/live/rtarab/playlist.m3u8' }
    ];
    let hlsLoaded = false;
    let hlsInstance = null;

    function ensureHls() {
        if (hlsLoaded || window.Hls) { hlsLoaded = true; return; }
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
        s.onload = () => { hlsLoaded = true; };
        document.head.appendChild(s);
    }

    function playChannel(channel) {
        const video = document.getElementById('dheebVideoPlayer');
        if (!video) return;
        if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
        if (window.Hls && window.Hls.isSupported()) {
            hlsInstance = new window.Hls({ lowLatencyMode: true, maxBufferLength: 10 });
            hlsInstance.loadSource(channel.url);
            hlsInstance.attachMedia(video);
            hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, () => {
                video.play().catch(() => {});
            });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = channel.url;
            video.play().catch(() => {});
        }
    }

    // ==================== النوافذ ====================
    function createPanel(id, title, bodyHtml) {
        const panel = document.createElement('div');
        panel.id = id;
        panel.className = 'dheebPanel';
        panel.innerHTML = `
            <div class="dheebPanel-header">
                <div class="dheebPanel-title">${title}</div>
                <button class="dheebPanel-close">×</button>
            </div>
            <div class="dheebPanel-body">${bodyHtml}</div>
        `;
        panel.querySelector('.dheebPanel-close').onclick = () => panel.classList.remove('show');
        panel.addEventListener('click', e => { if (e.target === panel) panel.classList.remove('show'); });
        document.body.appendChild(panel);
        return panel;
    }

    const tvPanel = createPanel('dheebTvPanel', '📺 قنوات مباشرة', `
        <video id="dheebVideoPlayer" controls playsinline></video>
        <div class="dheebChannelList" id="dheebChannelList"></div>
    `);
    CHANNELS.forEach(ch => {
        const btn = document.createElement('button');
        btn.className = 'dheebChannelBtn';
        btn.textContent = ch.name;
        btn.onclick = () => {
            document.querySelectorAll('.dheebChannelBtn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            ensureHls();
            setTimeout(() => playChannel(ch), 300);
        };
        document.getElementById('dheebChannelList').appendChild(btn);
    });

    const matchPanel = createPanel('dheebMatchesPanel', '⚽ مباريات اليوم', `
        <div id="dheebMatchesBody"></div>
    `);

    async function loadMatches() {
        const body = document.getElementById('dheebMatchesBody');
        body.innerHTML = '<div style="text-align:center; padding:20px; color:#777;">⏳ جاري التحميل...</div>';
        try {
            const today = new Date().toISOString().slice(0, 10);
            const r = await fetch(`https://www.thesportsdb.com/api/v1/json/3/eventsday.php?d=${today}&s=Soccer`);
            const data = await r.json();
            if (!data.events || !data.events.length) {
                body.innerHTML = '<div style="text-align:center; padding:20px; color:#777;">لا توجد مباريات اليوم</div>';
                return;
            }
            body.innerHTML = '';
            data.events.slice(0, 15).forEach(ev => {
                const div = document.createElement('div');
                div.className = 'dheebMatch';
                div.innerHTML = `
                    <div class="dheebMatch-team">${ev.strHomeTeam || '—'}</div>
                    <div class="dheebMatch-score">${ev.intHomeScore || '-'} - ${ev.intAwayScore || '-'}</div>
                    <div class="dheebMatch-team">${ev.strAwayTeam || '—'}</div>
                `;
                body.appendChild(div);
            });
        } catch (e) {
            body.innerHTML = `<div style="text-align:center; padding:20px; color:#dc3545;">تعذّر التحميل</div>`;
        }
    }

    // ==================== المعالجات ====================
    document.getElementById('dheebTvBtn').onclick = () => {
        tvPanel.classList.toggle('show');
        matchPanel.classList.remove('show');
    };
    document.getElementById('dheebMatchBtn').onclick = () => {
        matchPanel.classList.toggle('show');
        tvPanel.classList.remove('show');
        if (matchPanel.classList.contains('show')) loadMatches();
    };
    document.getElementById('dheebMusicBtn').onclick = () => {
        if (musicPlaying) stopMusic(); else startMusic();
    };
    document.getElementById('dheebMusicStop').onclick = () => {
        if (musicPlaying) stopMusic(); else startMusic();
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

    // ==================== محاولة التشغيل التلقائي للموسيقى ====================
    if (settings.music) {
        startMusic();
        if (!musicPlaying) {
            const prompt = document.createElement('div');
            prompt.id = 'dheebMusicPrompt';
            prompt.textContent = '🎵 اضغط هنا لتشغيل الموسيقى';
            prompt.onclick = () => {
                startMusic();
                prompt.remove();
                document.removeEventListener('click', autoStart);
            };
            document.body.appendChild(prompt);

            const autoStart = () => {
                if (!musicPlaying) startMusic();
                if (prompt.parentNode) prompt.remove();
                document.removeEventListener('click', autoStart);
            };
            document.addEventListener('click', autoStart);
            setTimeout(() => {
                if (prompt.parentNode) prompt.remove();
                document.removeEventListener('click', autoStart);
            }, 15000);
        }
    }

    console.log('🎄 Dheeb Entertainment loaded successfully!');
})();