
const introVideo = document.getElementById('intro-video');
const topText = document.getElementById('top-text');
const centerText = document.getElementById('center-text');
const introCard = document.querySelector('.intro-container');
const starsBg = document.getElementById('stars-bg');

let firstPlay = true;

// 视频播放逻辑
introVideo.muted = false;
introVideo.play();

// 循环播放后静音
introVideo.addEventListener('ended', () => {
    introVideo.loop = true;
    introVideo.muted = true;
});

// 点击屏幕触发过渡
document.body.addEventListener('click', () => {
    // 防止重复点击
    if(introCard.style.display === 'flex') return;

    // 隐藏开场文字
    topText.style.display = 'none';
    centerText.style.display = 'none';

    // 视频淡出并变星光
    introVideo.style.transition = 'opacity 2s';
    introVideo.style.opacity = 0;

    // 显示星光背景
    starsBg.style.display = 'block';
    createStars(); // JS 创建星光

    // 显示个人介绍卡片
    introCard.style.display = 'flex';
    setTimeout(() => { introCard.style.opacity = 1; }, 500);
});

// 星光生成函数
function createStars() {
    const starCount = 150;
    for(let i=0; i<starCount; i++){
        const star = document.createElement('div');
        star.style.position = 'absolute';
        star.style.width = `${Math.random()*3+1}px`;
        star.style.height = `${Math.random()*3+1}px`;
        star.style.background = 'white';
        star.style.borderRadius = '50%';
        star.style.top = `${Math.random()*100}%`;
        star.style.left = `${Math.random()*100}%`;
        star.style.opacity = Math.random();
        star.style.animation = `twinkle ${Math.random()*2+1}s infinite alternate`;
        starsBg.appendChild(star);
    }
}

// 星光闪烁动画
const style = document.createElement('style');
style.innerHTML = `
@keyframes twinkle {
    0% { opacity: 0.1; }
    100% { opacity: 1; }
}`;
document.head.appendChild(style);


