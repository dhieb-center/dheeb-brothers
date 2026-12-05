document.addEventListener('click', function(e) {
    const isButton = e.target.tagName === 'BUTTON' || 
                     e.target.tagName === 'A' || 
                     e.target.closest('button') || 
                     e.target.closest('a') || 
                     e.target.classList.contains('btn');

    if (isButton) {
        // رابط صوت النقر المباشر (بدون تحميل)
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3'); 
        audio.volume = 0.3; 
        audio.play().catch(err => console.log("خطأ في تشغيل الصوت:", err));
    }
});
