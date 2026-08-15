// 全局状态管理
window.gameState = {
    favor: 0,          // 好感度
    flags: {},         // 剧情标记
    isUpdating: false  // 防止递归更新的标记
};

// 初始化函数
function init() {
    try {
        // 从localStorage加载好感度，确保是数字类型
        const storedFavor = localStorage.getItem("favor");
        window.gameState.favor = storedFavor ? parseInt(storedFavor, 10) : 0;
        
        // 加载剧情标记
        const storedFlags = localStorage.getItem('WCHflags');
        window.gameState.flags = storedFlags ? JSON.parse(storedFlags) : {};
        
        console.log("初始化完成，当前好感度:", window.gameState.favor);
    } catch (error) {
        console.error("初始化失败，使用默认值:", error);
        window.gameState.favor = 0;
        window.gameState.flags = {};
    }
}

// 立即执行初始化
init();

// 修复好感度更新函数（防止递归触发存档）
function addFavor(num) {
    try {
        // 确保num是数字
        const addNum = typeof num === 'number' ? num : parseInt(num, 10) || 0;
        
        // 更新内存状态
        window.gameState.favor += addNum;
        
        // 持久化到localStorage
        localStorage.setItem("favor", window.gameState.favor.toString());
        
        console.log("好感度更新:", window.gameState.favor);
    } catch (error) {
        console.error("更新好感度失败:", error);
    }
}

// 确保getFavor函数全局可用
window.getFavor = function() {
    try {
        // 直接返回状态值，避免递归调用
        return window.gameState.favor;
    } catch (error) {
        console.error("获取好感度失败，返回0:", error);
        return 0;
    }
};

// 剧情标记管理
window.setFlag = function(flagName, value) {
    try {
        if (window.gameState.flags[flagName] === value) return;
        
        window.gameState.flags[flagName] = value;
        localStorage.setItem('WCHflags', JSON.stringify(window.gameState.flags));
        
        // 延迟触发存档
        setTimeout(() => {
            if (window.currentStoryPointId && window.autoSaveStoryGame) {
                window.autoSaveStoryGame(window.currentStoryPointId);
            }
        }, 0);
    } catch (error) {
        console.error("设置剧情标记失败:", error);
    }
};

window.getFlag = function(flagName, defaultValue = false) {
    try {
        return window.gameState.flags[flagName] !== undefined 
            ? window.gameState.flags[flagName] 
            : defaultValue;
    } catch (error) {
        console.error("获取剧情标记失败，返回默认值:", error);
        return defaultValue;
    }
};

// 通知显示函数
window.showNotification = function(message) {
    try {
        // 简单的通知实现（可根据UI调整）
        const notification = document.createElement('div');
        notification.style.position = 'fixed';
        notification.style.bottom = '20px';
        notification.style.left = '50%';
        notification.style.transform = 'translateX(-50%)';
        notification.style.padding = '8px 16px';
        notification.style.backgroundColor = 'rgba(0,0,0,0.7)';
        notification.style.color = 'white';
        notification.style.borderRadius = '4px';
        notification.style.zIndex = '1000';
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // 3秒后自动移除
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.3s';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    } catch (error) {
        console.error("显示通知失败:", error);
    }
};

// 初始化补丁完成提示
console.log("patch.js 加载完成，getFavor函数已初始化");
    