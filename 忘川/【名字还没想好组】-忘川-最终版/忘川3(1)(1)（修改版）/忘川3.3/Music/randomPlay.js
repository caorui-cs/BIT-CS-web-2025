
        document.addEventListener('click', function playOnFirstClick() {
            
            window.playGameMusic();

            document.removeEventListener('click', playOnFirstClick);
        }, { once: true }); 