//每一个页面的数据保存在同文件夹下 op.js 的op对象里
var count = window.op ? window.op.steps : 0; //总点击次数
var pagename = window.op ? window.op.nextpage : "w1.1.html";
var page_type = window.op ? window.op.type : 1; //场景类型：0为自动跳转，1为分支选择，2为结局决定
var click = 0; //当前点击次数
var preloadedBigImages = {};

// 预加载立绘图片
function preloadBigImages() {
    if (!window.op || !window.op.big) return;
    
    for (var i = 0; i < window.op.big.length; i++) {
        var imgPath = window.op.big[i];
        if (imgPath && imgPath !== "../bigpos/none.png" && !preloadedBigImages[imgPath]) {
            var img = new Image();
            img.onload = function() {
                preloadedBigImages[imgPath] = true;
            };
            img.src = imgPath;
        }
    }
}

//显示对话函数
function next_text() {
    $("#texts").hide();
    $("#name").hide();
    if (window.op.texts[click] == "none") {
        $("#dialog, #text-box").hide();
    } else {
        $("#dialog, #text-box").show();
    }

    if (window.op.name[click] != "旁白") {
        document.getElementById("name").innerHTML = window.op.name[click];
    } else {
        document.getElementById("name").innerHTML = "<br>";
    }
    document.getElementById("texts").innerHTML = window.op.texts[click];
    $("#texts").fadeIn();
    $("#name").fadeIn();
    return;
}

//显示大立绘
function next_big() {
    if (Object.keys(preloadedBigImages).length === 0) {
        preloadBigImages();
    }
    
    if (click == 0) {
        if (window.op.big[click] != "none") {
            if (preloadedBigImages[window.op.big[click]]) {
                document.getElementById("right").src = window.op.big[click];
            } else {
                document.getElementById("right").src = window.op.big[click];
            }
            $("#right").show();
        }
    } else {
        if (window.op.big[click] != window.op.big[click - 1]) {
            if (window.op.big[click] == "none") {
                document.getElementById("right").src = "../bigpos/none.png";
            } else {
                if (preloadedBigImages[window.op.big[click]]) {
                    document.getElementById("right").src = window.op.big[click];
                } else {
                    document.getElementById("right").src = window.op.big[click];
                }
            }
            $("#right").show();
        }
    }
}

// 全局存档点定义（供所有页面使用）
window.presetStorySavePoints = [
    { id: 1, name: "车厢", storyBackground: "../images/车厢.jpg" },
    { id: 2, name: "月台", storyBackground: "../images/月台、封面.jpg" },
    { id: 3, name: "洗手台", storyBackground: "../images/洗手间.jpg" },
    { id: 4, name: "车窗", storyBackground: "../images/车窗日景.jpg" },
    { id: 5, name: "车窗夜景", storyBackground: "../images/车窗夜景.jpg" },
    { id: 6, name: "小桌", storyBackground: "../images/小桌日景.jpg" },
    { id: 7, name: "村落", storyBackground: "../images/村落.jpg" },
    { id: 8, name: "忘川", storyBackground: "../images/忘川.jpg" },
    { id: 9, name: "土路", storyBackground: "../images/土路.jpg" },
    { id: 10, name: "乌乡", storyBackground: "../images/乌乡街景.jpg" },
    { id: 11, name: "房间", storyBackground: "../images/房间日景.jpg" },
    { id: 12, name: "房间夜景", storyBackground: "../images/房间夜景.jpg" },
    { id: 13, name: "小卖部", storyBackground: "../images/小卖部.jpg" },
    { id: 14, name: "忘川夜景", storyBackground: "../images/忘川夜景.jpg" },
    { id: 15, name: "她的房间", storyBackground: "../images/她的房间.jpg" },
    { id: 16, name: "忘川岸边", storyBackground: "../images/忘川岸边.jpg" }
];

// 全局自动存档函数（添加防递归保护）
window.autoSaveStoryGame = function(slotId) {
    // 防止递归调用的保护机制
    if (window.isSavingInProgress) {
        console.warn("检测到存档递归调用，已跳过");
        return;
    }
    
    try {
        window.isSavingInProgress = true; // 标记存档开始
        
        const savePoint = window.presetStorySavePoints.find(p => p.id === slotId);
        if (!savePoint) {
            console.warn("自动存档失败：无此预设存档点（ID:", slotId, "）");
            return;
        }
        
        const currentClick = click;
        const currentFavor = window.getFavor ? window.getFavor() : 0;
        
        const saveData = {
            timestamp: new Date().toISOString(),
            clickCount: currentClick,
            favor: currentFavor,
            location: savePoint.name
        };
        
        const saveKey = `storySave-${slotId}`;
        localStorage.setItem(saveKey, JSON.stringify(saveData));
        console.log(`✅ 情景存档记录已写入：${savePoint.name}（ID: ${slotId}）`);
        
        // 仅在非递归调用时更新UI，使用setTimeout打破同步递归
        if (window.location.pathname.includes('archive/load.html') && window.generateStorySaveSlots) {
            setTimeout(() => window.generateStorySaveSlots(), 0);
        }
    } catch (error) {
        console.error("❌ 自动存档失败:", error);
    } finally {
        // 确保无论成功失败都清除标记
        window.isSavingInProgress = false;
    }
};

// 路径比较工具函数（全局暴露）
window.arePathsEqual = function(path1, path2) {
    if (!path1 || !path2) return false;
    const normalize = (path) => {
        return decodeURIComponent(path).replace(/\/+$/, '').replace(/\\/g, '/');
    };
    return normalize(path1) === normalize(path2);
};

// 路径标准化工具（全局暴露）
window.normalizePath = function(path) {
    if (!path) return "";
    const tempLink = document.createElement('a');
    tempLink.href = path;
    const pathParts = tempLink.pathname.split('/').filter(part => part);
    const imagesIndex = pathParts.indexOf('images');
    return imagesIndex !== -1 ? pathParts.slice(imagesIndex).join('/') : path;
};

//切换背景图片（自动点亮情景存档）
var num = 0;
function changeBackground() {
    var currentBg = window.op.background[click];
    var storedBg = window.localStorage.WCHbackgroundIMG;
    
    const normalizedCurrentBg = window.normalizePath(currentBg);
    if (!normalizedCurrentBg) return;
    
    if (currentBg && currentBg !== "none" && normalizedCurrentBg !== window.normalizePath(storedBg)) {
        const backgroundImage1 = $("#1");
        const backgroundImage2 = $("#2");
        if (num === 0) {
            backgroundImage2.css("background-image", `url('${currentBg}')`);
            backgroundImage1.animate({ opacity: 0 }, 1000);
            backgroundImage2.animate({ opacity: 1 }, 1000);
            num = 1;
        } else {
            backgroundImage1.css("background-image", `url('${currentBg}')`);
            backgroundImage2.animate({ opacity: 0 }, 1000);
            backgroundImage1.animate({ opacity: 1 }, 1000);
            num = 0;
        }
        
        window.localStorage.WCHbackgroundIMG = currentBg;
        
        const matchedSavePoint = window.presetStorySavePoints.find(p => {
            return window.normalizePath(p.storyBackground) === normalizedCurrentBg;
        });
        
        if (matchedSavePoint && window.autoSaveStoryGame) {
            console.log(`🔍 匹配到情景存档点：${matchedSavePoint.name}（ID: ${matchedSavePoint.id}）`);
            window.autoSaveStoryGame(matchedSavePoint.id);
        } else {
            console.warn(`⚠️ 未匹配到情景存档点：${normalizedCurrentBg}`);
        }
    } else {
        $("#1").css("opacity", num === 0 ? 1 : 0);
        $("#2").css("opacity", num === 1 ? 1 : 0);
    }
}

// 全局存档恢复函数（添加防递归保护）
window.checkAndLoadPendingSave = function() {
    // 防止重复执行
    if (window.isLoadingInProgress) return;
    window.isLoadingInProgress = true;
    
    const waitForPatchInit = setInterval(() => {
        // 检查patch.js中的必要函数是否已加载
        if (window.getFavor && window.addFavor) {
            clearInterval(waitForPatchInit);

            // 恢复情景存档
            const pendingStoryLoad = localStorage.getItem('pendingStoryLoad');
            if (pendingStoryLoad) {
                try {
                    const loadData = JSON.parse(pendingStoryLoad);
                    click = loadData.clickCount;
                    window.localStorage.nowclick = click;

                    if (loadData.favor !== undefined) {
                        localStorage.setItem('favor', loadData.favor);
                        // 使用setTimeout避免同步更新导致的递归
                        setTimeout(() => {
                            window.favor = loadData.favor;
                        }, 0);
                    }

                    if (window.showNotification) {
                        window.showNotification(`已从情景存档恢复进度`);
                    }
                } catch (error) {
                    console.error("恢复情景存档失败:", error);
                } finally {
                    localStorage.removeItem('pendingStoryLoad');
                }
            }

            // 恢复自由存档
            const pendingFreeLoad = localStorage.getItem('pendingFreeLoad');
            if (pendingFreeLoad) {
                try {
                    const loadData = JSON.parse(pendingFreeLoad);
                    click = loadData.clickCount;
                    window.localStorage.nowclick = click;

                    if (loadData.favor !== undefined) {
                        localStorage.setItem('favor', loadData.favor);
                        // 使用setTimeout避免同步更新导致的递归
                        setTimeout(() => {
                            window.favor = loadData.favor;
                        }, 0);
                    }

                    if (window.showNotification) {
                        window.showNotification(`已从自由存档恢复进度: ${loadData.name}`);
                    }
                } catch (error) {
                    console.error("恢复自由存档失败:", error);
                } finally {
                    localStorage.removeItem('pendingFreeLoad');
                }
            }
        }
        // 无论成功失败，都标记加载完成
        window.isLoadingInProgress = false;
    }, 50);
};

// 预加载页面
var preloadedPages = {};
function preloadPage(url) {
    if (!preloadedPages[url]) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = url;
        link.as = 'document';
        document.head.appendChild(link);
        preloadedPages[url] = true;
    }
}
function preloadNextPages() {
    const currentPath = window.location.pathname;
    if (currentPath.includes('w1.0')) {
        preloadPage('w1.1.html');
    } else if (currentPath.includes('w1.1')) {
        preloadPage('w1.2.html');
        preloadPage('w1.3.html');
    }
}
$(window).on('load', function() {
    setTimeout(preloadNextPages, 500);
});

// 背景音乐切换
function bgmchange() {
    var nowbgm = window.op.bgm[click];
    if (nowbgm != window.localStorage.nowbgm && nowbgm != "none") {
        window.localStorage.nowbgm = nowbgm;
    }
}

// 总控函数
function next_move(ending) {
    if (click < count) {
        next_text();
        next_big();
        changeBackground();
        click++;
        window.localStorage.nowclick = click;
        
        // 新增：剧情推进时强制更新位置信息
        const currentLocation = getCurrentLocation();
        const currentStoryPointId = getCurrentStoryPointId();
        localStorage.setItem('currentLocation', currentLocation);
        localStorage.setItem('storyPointId', currentStoryPointId.toString());
    } else {
        window.localStorage.nowclick = 0;
        switch (page_type) {
            case 0: // 自动跳转
                window.redirectToNewPage(pagename);
                break;
            case 1: // 分支选择框出现
                $("#selection_box").fadeIn();
                if ($("#tips").length) $("#tips").fadeIn();
                break;
        }
        // 跳转前再次确认位置信息
        const currentLocation = getCurrentLocation();
        const currentStoryPointId = getCurrentStoryPointId();
        localStorage.setItem('currentLocation', currentLocation);
        localStorage.setItem('storyPointId', currentStoryPointId.toString());
    }
}


function goto(apage) {
  // 使用页面过渡效果
  if (typeof PageTransitions !== 'undefined' && typeof PageTransitions.navigateTo === 'function') {
    PageTransitions.navigateTo(apage);
  } else {
    // 备用方案：直接跳转
    window.location.href = apage;
  }
}

// 跳过功能
function skip() {
    click = count - 1;
    const skipElement = document.getElementById('skip');
    if (skipElement) {
        skipElement.classList.toggle('active');
    }
    var moveElement = document.getElementById('move');
    if (moveElement) {
        moveElement.click();
    }
}

// 获取当前时间
function getCurrentDateTime() {
    var currentDate = new Date();

    var year = currentDate.getFullYear();
    var month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
    var day = currentDate.getDate().toString().padStart(2, "0");
    var hours = currentDate.getHours().toString().padStart(2, "0");
    var minutes = currentDate.getMinutes().toString().padStart(2, "0");

    var dateTimeString =
        year + "/" + month + "/" + day + " " + hours + ":" + minutes;

    return dateTimeString;
}

// 从存档加载游戏状态
function loadFromSaveData(saveData) {
    if (!saveData) return;
    
    if (saveData.clickCount !== undefined) {
        click = saveData.clickCount;
        window.localStorage.nowclick = click;
    }
    
    if (saveData.background) {
        window.localStorage.WCHbackgroundIMG = saveData.background;
        document.getElementById("1").style.backgroundImage = `url('${saveData.background}')`;
        document.getElementById("2").style.backgroundImage = `url('${saveData.background}')`;
        document.getElementById("2").style.opacity = 0;
    }
    
    if (saveData.flags) {
        window.localStorage.WCHflags = JSON.stringify(saveData.flags);
    }
    
    next_move();
}

// 保存函数（兼容旧系统）
function Save(situation) {
    // 防止递归保存
    if (window.isSavingInProgress) {
        console.warn("检测到保存递归调用，已跳过");
        return;
    }
    
    try {
        window.isSavingInProgress = true;
        var currentDateTime = getCurrentDateTime();
        var backgroundIMG = window.localStorage.WCHbackgroundIMG;
        var nowclick = window.localStorage.nowclick;
        var gameUrl = window.location.href;
        
        var storyPointId = getCurrentStoryPointId();
        var location = getCurrentLocation();
        var flags = JSON.parse(window.localStorage.WCHflags || "{}");
        
        var saveData = {
            id: situation.toString(),
            name: `自动存档 #${situation}`,
            timestamp: new Date().toISOString(),
            location: location,
            storyPointId: storyPointId,
            background: backgroundIMG,
            gameUrl: gameUrl,
            clickCount: parseInt(nowclick || 0),
            flags: flags
        };
        
        localStorage.setItem(`freeSave-${situation}`, JSON.stringify(saveData));
        
        var index = window.localStorage.userid;
        if (index != -1 && index !== undefined) {
            var array = JSON.parse(window.localStorage.userArr || "[]");
            if (!array[index]) array[index] = {WCHGameName: [], WCHGameAddress: [], WCHTime: [], WCHback: [], WCHclick: []};
            
            array[index].WCHGameName[situation] = `自动存档 #${situation}`;
            array[index].WCHGameAddress[situation] = gameUrl;
            array[index].WCHTime[situation] = currentDateTime;
            array[index].WCHback[situation] = backgroundIMG;
            array[index].WCHclick[situation] = nowclick;
            window.localStorage.userArr = JSON.stringify(array);
        }
        
        if (window.showNotification) {
            window.showNotification(`保存成功: ${saveData.name}`);
        }
    } catch (error) {
        console.error("保存失败:", error);
        alert("保存失败");
    } finally {
        window.isSavingInProgress = false;
    }
}

// 获取当前剧情点ID
function getCurrentStoryPointId() {
    try {
        const path = window.location.pathname;
        // 增强正则匹配，支持更多URL格式（如w2.1.html、/w3.0.html等）
        const match = path.match(/w(\d+)\.\d+/);
        if (match && match[1]) {
            const id = parseInt(match[1], 10);
            // 验证ID有效性（1-16之间）
            if (id >= 1 && id <= 16) {
                // 同步到localStorage，确保存档时能读到
                localStorage.setItem('storyPointId', id.toString());
                return id;
            }
        }
        // 解析失败时尝试从localStorage读取
        const storedId = localStorage.getItem('storyPointId');
        if (storedId) {
            const id = parseInt(storedId, 10);
            if (id >= 1 && id <= 16) return id;
        }
        // 最终 fallback
        return 1;
    } catch (error) {
        console.error("获取剧情点ID失败:", error);
        return 1; // 确保返回有效数字
    }
}

// 获取当前位置名称
function getCurrentLocation() {
    try {
        const storyPointId = getCurrentStoryPointId();
        // 1. 优先从预设列表匹配
        const savePoint = window.presetStorySavePoints.find(p => p.id === storyPointId);
        if (savePoint) {
            // 同步到localStorage，确保存档时能读到
            localStorage.setItem('currentLocation', savePoint.name);
            return savePoint.name;
        }
        
        // 2. 预设列表匹配失败时，从localStorage读取历史值
        const storedLocation = localStorage.getItem('currentLocation');
        if (storedLocation && storedLocation !== "未知位置") {
            return storedLocation;
        }
        
        // 3. 最终fallback
        return "未知位置";
    } catch (error) {
        console.error("获取位置名称失败:", error);
        return "未知位置";
    }
}

// 旧加载函数（兼容用）
function Load(situation) {
    var index = window.localStorage.userid;
    if (index == -1 || index == undefined) {
        alert("未能确定当前用户状态，加载失败");
        return;
    }

    var array = JSON.parse(window.localStorage.userArr);
    var WCHGameAddress = array[index].WCHGameAddress[situation];

    if (WCHGameAddress != 0) {
        window.localStorage.nowclick = array[index].WCHclick[situation];
        window.location.href = WCHGameAddress;
    } else {
        alert("找不到游戏地址");
    }
}

// 返回主页（全局函数，供按钮调用）
window.Return = function() {
    window.redirectToNewPage("../../menu/menu.html");
}

// 统一页面跳转函数（全局暴露，可靠版本）
window.redirectToNewPage = function(nextpage, saveProgress = true) {
    // 1. 参数验证
    if (!nextpage || typeof nextpage !== 'string') {
        console.error('跳转失败：目标路径无效或为空', nextpage);
        alert('跳转路径错误');
        return false;
    }

    try {
        // 2. 跳转前保存进度（默认开启）
        if (saveProgress && !window.isSavingInProgress) {
            try {
                const currentStoryPoint = getCurrentStoryPointId();
                if (currentStoryPoint && window.autoSaveStoryGame) {
                    window.autoSaveStoryGame(currentStoryPoint);
                    console.log(`跳转前已自动保存剧情点: ${currentStoryPoint}`);
                }
            } catch (saveError) {
                console.warn('跳转前保存进度失败，但仍继续跳转:', saveError);
            }
        }

        // 3. 路径处理（解决相对路径问题）
        const resolvePath = (relativePath) => {
            const tempLink = document.createElement('a');
            tempLink.href = relativePath;
            return tempLink.href; // 返回绝对路径，避免层级问题
        };
        const resolvedNextPage = resolvePath(nextpage);
        
        // 4. 添加来源参数（用于存档页面返回）
        const urlObj = new URL(resolvedNextPage);
        urlObj.searchParams.set('referrer', encodeURIComponent(window.location.href));
        const finalUrl = urlObj.toString();

        // 5. 执行跳转（多层降级）
        console.log(`准备跳转到: ${finalUrl}`);
        // 方案1：使用页面过渡
        if (window.PageTransitions && typeof window.PageTransitions.navigateTo === 'function') {
            try {
                window.PageTransitions.navigateTo(finalUrl);
                return true;
            } catch (transitionError) {
                console.warn('过渡动画失败，用备用方案:', transitionError);
            }
        }
        // 方案2：直接跳转
        window.location.href = finalUrl;
        return true;

    } catch (error) {
        // 6. 终极备用方案
        console.error('跳转过程严重错误:', error);
        try {
            console.log('尝试终极备用跳转（无参数）');
            window.location.href = nextpage;
            return true;
        } catch (finalError) {
            console.error('所有跳转方案失败:', finalError);
            alert('页面跳转失败，请手动刷新或检查路径');
            return false;
        }
    }
};

// 验证跳转函数挂载
if (typeof window.redirectToNewPage === 'function') {
    console.log('redirectToNewPage 函数已全局挂载');
} else {
    console.error('redirectToNewPage 挂载失败，紧急备用定义');
    window.redirectToNewPage = function(nextpage) {
        window.location.href = nextpage;
    };
}

// 自动点击功能（全局函数）
var autoClickInterval;
var autoClickEnabled = false;
window.startAutoClick = function() {
    if (autoClickEnabled) {
        clearInterval(autoClickInterval);
        autoClickEnabled = false;
        const autoBtn = document.getElementById("op_auto");
        if (autoBtn) autoBtn.style.color = "";
    } else {
        autoClickInterval = setInterval(function () {
            const moveElement = document.getElementById("move");
            if (moveElement) moveElement.click();
        }, 2000);
        autoClickEnabled = true;
        const autoBtn = document.getElementById("op_auto");
        if (autoBtn) autoBtn.style.color = "#c0d4e7";
    }
}

    // 绑定所有按钮事件（确保函数全局可用）
    function bindAllButtons() {
        // 首页按钮（依赖control.js的Return和redirectToNewPage）
        const returnBtn = document.getElementById('op_return');
        if (returnBtn) {
            returnBtn.addEventListener('click', function() {
                console.log('首页按钮点击');
                if (window.Return) {
                    window.Return(); // control.js中定义的Return函数
                } else if (window.redirectToNewPage) {
                    window.redirectToNewPage('../../menu/menu.html');
                } else {
                    alert('跳转函数不可用，尝试直接跳转');
                    window.location.href = '../../menu/menu.html';
                }
            });
        }

        // 读档按钮（跳转至存档页面）
        const loadBtn = document.getElementById('op_load');
        if (loadBtn) {
            loadBtn.addEventListener('click', function() {
                console.log('读档按钮点击');
                if (window.redirectToNewPage) {
                    window.redirectToNewPage('../../archive/load.html');
                } else {
                    alert('跳转函数不可用，尝试直接跳转');
                    window.location.href = '../../archive/load.html';
                }
            });
        }

        // 存档按钮（跳转至存档页面）
        const saveBtn = document.getElementById('op_save');
        if (saveBtn) {
            saveBtn.addEventListener('click', function() {
                console.log('存档按钮点击');
                if (window.redirectToNewPage) {
                    window.redirectToNewPage('../../archive/load.html');
                } else {
                    alert('跳转函数不可用，尝试直接跳转');
                    window.location.href = '../../archive/load.html';
                }
            });
        }

        // 自动播放按钮（依赖control.js的startAutoClick）
        const autoBtn = document.getElementById('op_auto');
        if (autoBtn) {
            autoBtn.addEventListener('click', function() {
                console.log('自动按钮点击');
                if (window.startAutoClick) {
                    window.startAutoClick();
                } else {
                    alert('自动播放函数不可用');
                }
            });
        }

        // 设置按钮（暂用跳过面板占位）
        const settingsBtn = document.getElementById('op_settings');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', function() {
                console.log('设置按钮点击');
                const skipElement = document.getElementById('skip');
                if (skipElement) {
                    skipElement.classList.toggle('active');
                } else {
                    alert('设置功能开发中');
                }
            });
        }

        console.log('所有按钮事件绑定完成');
    }


// 音量控制（兼容旧代码）
function CV() {
    var volumeElem = document.getElementById("volume");
    if (!volumeElem) return;
    var value1 = volumeElem.value;
    var percent = value1 / 100;
    window.localStorage.nowvolume = percent;
}

// 预加载立绘（页面就绪后）
$(document).ready(function() {
    setTimeout(preloadBigImages, 100);
});
