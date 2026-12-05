document.addEventListener('click', function(e) {
    const isButton = e.target.tagName === 'BUTTON' || 
                     e.target.tagName === 'A' || 
                     e.target.closest('button') || 
                     e.target.closest('a') || 
                     e.target.classList.contains('btn');

    if (isButton) {
        try {
            // إنشاء صوت "نقرة" برمجياً (بدون إنترنت وبدون ملفات)
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            const audioCtx = new AudioContext();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(800, audioCtx.currentTime); 
            oscillator.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.1); 
            
            gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1); 
            
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.1);
        } catch (err) {
            console.log("المتصفح منع الصوت");
        }
    }
});
