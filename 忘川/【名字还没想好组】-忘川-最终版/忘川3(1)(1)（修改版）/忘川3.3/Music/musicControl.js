//忘川背景音乐系统
const MUSIC_LIST = [
    "../../Music/musics/japanese-piano-cherry-blossom-love-319298.mp3",
    "../../Music/musics/sea-traditional-japanese-song-178353.mp3",
    "../../Music/musics/romantic-wedding-background-music-357203.mp3",
    "../../Music/musics/hopeful-love-romantic-music-331446.mp3",
    "../../Music/musics/japanese-jazz-2-385180.mp3",
    "../../Music/musics/love-romantic-hopeful-music-333017.mp3",
    "../../Music/musics/love-romantic-hopeful-music-397247.mp3"
];

let bgm = new Audio();
bgm.loop = false;
bgm.autoplay = false;

let isPlaying = false;
let currentIndex = -1;


function saveBGMState() {
    localStorage.setItem('bgm_index', currentIndex);
    localStorage.setItem('bgm_time', bgm.currentTime);
    localStorage.setItem('bgm_isPlaying', isPlaying ? '1' : '0');
}


function getRandomMusic() {
    return Math.floor(Math.random() * MUSIC_LIST.length);
}

function restoreState() {
    const savedIndex = localStorage.getItem('bgm_index');
    const savedTime = localStorage.getItem('bgm_time');
    const savedPlaying = localStorage.getItem("bgm_isPlaying");

    if (savedIndex !== null) {
        currentIndex = parseInt(savedIndex);
        bgm.src = MUSIC_LIST[currentIndex];

        if (savedTime !== null) {
            bgm.currentTime = parseFloat(savedTime);
        }
        if (savedPlaying === "1") {
           
            bgm.play().then(() => {
                isPlaying = true;
            }).catch(err => {
                console.log("恢复播放失败:", err);
            });
        }
    } else {
    
        currentIndex = getRandomMusic();
        bgm.src = MUSIC_LIST[currentIndex];
        isPlaying = true;
    }
}


function tryResumePlay() {
    bgm.play().then(() => {
        isPlaying = true;
    }).catch(err => {
        console.log("恢复播放失败，可能需要用户操作:", err);
    });
}


function playGameMusic() {
    if (!isPlaying) {
        currentIndex = getRandomMusic();
        bgm.src = MUSIC_LIST[currentIndex];
        bgm.play().then(() => {
            isPlaying = true;
        }).catch(err => {
            console.log("播放失败:", err);
        });
    } else {
        bgm.play();
    }
}

function pauseGameMusic() {
    bgm.pause();
    isPlaying = false;
    saveBGMState();
}

function stopGameMusic() {
    bgm.pause();
    bgm.currentTime = 0;
    isPlaying = false;
    saveBGMState();
}


bgm.addEventListener("ended", () => {
    currentIndex = getRandomMusic();
    bgm.src = MUSIC_LIST[currentIndex];
    bgm.play();
});


window.addEventListener("beforeunload", saveBGMState);

window.playGameMusic = playGameMusic;
window.pauseGameMusic = pauseGameMusic;
window.stopGameMusic = stopGameMusic;
window.tryResumePlay = tryResumePlay;

restoreState();


function delayedRedirect(url, delay = 50, preAction = null) {
    if (typeof preAction === "function") preAction();
    setTimeout(() => {
        window.location.href = url;
    }, delay);
}

function playRandomMusic() {
    currentIndex = getRandomMusic();
    bgm.src = MUSIC_LIST[currentIndex];
    bgm.play().catch(err => {
        console.log("播放失败，可能需要用户交互:", err);
    });
}

window.playRandomMusic = playRandomMusic;