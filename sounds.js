document.addEventListener('click', function(e) {
    const isButton = e.target.tagName === 'BUTTON' || 
                     e.target.tagName === 'A' || 
                     e.target.closest('button') || 
                     e.target.closest('a') || 
                     e.target.classList.contains('btn');

    if (isButton) {
        // مسار ملف الصوت داخل مجلد "صور"
        const audio = new Audio('صور/click.mp3'); 
        audio.volume = 0.3; 
        audio.play().catch(err => console.log("خطأ في تشغيل الصوت:", err));
    }
});
