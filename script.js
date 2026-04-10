// ==================== 入场动画 ====================
const cover = document.getElementById('entryCover');
const enterBtn = document.getElementById('enterBtn');
const main = document.getElementById('mainContainer');

function enterSite() {
    cover.classList.add('hide');
    main.classList.add('show');
    startMusic();
    setTimeout(() => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth' 
        });
    }, 100);
}

if (enterBtn) {
    enterBtn.addEventListener('click', enterSite);
}
if (cover) {
    cover.addEventListener('click', (e) => {
        if (e.target === enterBtn || (enterBtn && enterBtn.contains(e.target))) return;
        enterSite();
    });
}

// ==================== 音乐播放控制 ====================
const bgMusic = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicBtn');
let musicStarted = false;
let musicPlaying = false;

/// 初始化音乐设置
function initMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0.3;
    bgMusic.loop = true;
}

// 开始播放音乐（由点击 Enter 按钮触发）
function startMusic() {
    if (!bgMusic) return;
    
    if (musicStarted) return;
    
    const playPromise = bgMusic.play();
    
    if (playPromise !== undefined) {
        playPromise.then(() => {
            musicStarted = true;
            musicPlaying = true;
            if (musicBtn) musicBtn.classList.add('playing');
            console.log('🎵 音乐开始播放');
        }).catch(error => {
            console.log('音乐自动播放被阻止，需要用户交互:', error);
            setTimeout(() => {
                bgMusic.play().then(() => {
                    musicStarted = true;
                    musicPlaying = true;
                    if (musicBtn) musicBtn.classList.add('playing');
                }).catch(e => console.log('再次尝试播放失败'));
            }, 100);
        });
    }
}

// 切换播放/暂停（手动控制）
function toggleMusic() {
    if (!bgMusic) return;
    
    if (!musicStarted) {
        bgMusic.play().then(() => {
            musicStarted = true;
            musicPlaying = true;
            if (musicBtn) musicBtn.classList.add('playing');
        }).catch(e => console.log('播放失败'));
        return;
    }
    
    if (musicPlaying) {
        bgMusic.pause();
        musicPlaying = false;
        if (musicBtn) musicBtn.classList.remove('playing');
    } else {
        bgMusic.play().then(() => {
            musicPlaying = true;
            if (musicBtn) musicBtn.classList.add('playing');
        }).catch(e => console.log('播放失败'));
    }
}

// 绑定音乐按钮事件
function initMusicControl() {
    if (musicBtn) {
        musicBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMusic();
        });
    }
    
    // 页面可见性变化时保持播放状态
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && musicStarted && musicPlaying) {
            bgMusic.play().catch(e => console.log('恢复播放失败'));
        }
    });
}

// ==================== 视图切换 ====================
const navBtns = document.querySelectorAll('.nav-btn');
const views = {
    gallery: document.getElementById('galleryView'),
    story: document.getElementById('storyView'),
    pending: document.getElementById('pendingView')
};

function switchView(viewId) {
    Object.values(views).forEach(view => {
        if (view) view.classList.remove('active');
    });
    if (views[viewId]) views[viewId].classList.add('active');
    
    navBtns.forEach(btn => {
        if (btn.dataset.view === viewId) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    window.scrollTo({
        top: 0,
        behavior: 'smooth' 
    });
}

navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const viewId = btn.dataset.view;
        if (viewId && views[viewId]) {
            switchView(viewId);
        }
    });
});

// ==================== 四季照片数据配置 ====================
const seasonsData = {
    winter: {
        name: '冬 · 时而悦',
        cover: 'images/winter/cover.jpg',
        bgColor: '#1a2233',
        photos: ['images/winter/1.jpg', 'images/winter/2.jpg', 'images/winter/3.jpg', 'images/winter/4.jpg']
    },
    spring: {
        name: '春 · 去春天过春天',
        cover: 'images/spring/cover.jpg',
        bgColor: '#343b2f',
        photos: ['images/spring/1.jpg', 'images/spring/2.jpg', 'images/spring/3.jpg','images/spring/4.jpg']
    },
    summer: {
        name: '夏 · 夏至已至',
        cover: 'images/summer/cover.jpg',
        bgColor: '#1b2924',
        photos: ['images/summer/1.jpg', 'images/summer/2.jpg', 'images/summer/3.jpg','images/summer/4.jpg']
    },
    autumn: {
        name: '秋 · 雨会停',
        cover: 'images/autumn/cover.jpg',
        bgColor: '#301e16',
        photos: ['images/autumn/1.jpg', 'images/autumn/2.jpg', 'images/autumn/3.jpg', 'images/autumn/4.jpg']
    }
};

// ==================== 电影胶片自动滚动播放器 ====================
let currentLightbox = null;
let autoPlayInterval = null;
let isPlaying = true;
let indicatorTimeout = null;

function stopAutoPlay() {
    if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
        autoPlayInterval = null;
    }
}

function startAutoPlay(updateImageFn, interval = 2500) {
    stopAutoPlay();
    autoPlayInterval = setInterval(() => updateImageFn('next'), interval);
}

function showPlayIndicator(lightbox, isPlayState) {
    const indicator = lightbox.querySelector('.play-indicator');
    if (!indicator) return;
    const span = indicator.querySelector('span');
    if (span) {
        span.innerHTML = isPlayState ? '⏸' : '▶';
    }
    indicator.classList.add('show');
    if (indicatorTimeout) clearTimeout(indicatorTimeout);
    indicatorTimeout = setTimeout(() => indicator.classList.remove('show'), 600);
}

function buildFilmLightbox(seasonKey) {
    const season = seasonsData[seasonKey];
    if (!season) {
        console.warn(`暂未找到季节 "${seasonKey}" 的存档数据，记得及时更新哦`);
        return;
    }
    
    if (currentLightbox) {
        stopAutoPlay();
        currentLightbox.remove();
        currentLightbox = null;
    }
    
    const photos = season.photos;
    const bgColor = season.bgColor || '#0a0a0a';
    let currentIndex = 0;
    
    function preloadImages() {
        photos.forEach(src => {
            const img = new Image();
            img.src = src;
        });
    }
    preloadImages();

    const lightbox = document.createElement('div');
    lightbox.className = 'film-lightbox';
    lightbox.style.background = bgColor;
    lightbox.innerHTML = `
        <div class="film-container">
            <div class="film-strip">
                <div class="film-screen" id="filmScreen">
                    <img src="${photos[0]}" alt="${season.name}" id="filmImage">
                    <div class="play-indicator"><span>⏸</span></div>
                </div>
            </div>
            <div class="film-caption">${season.name} </div>
            <button class="close-film">✕</button>
        </div>
    `;
    document.body.appendChild(lightbox);
    currentLightbox = lightbox;
    
    const filmImage = lightbox.querySelector('#filmImage');
    const filmScreen = lightbox.querySelector('#filmScreen');
    const closeBtn = lightbox.querySelector('.close-film');
    
    function autoUpdate(direction) {
        if (direction === 'next') {
            if (currentIndex + 1 >= photos.length) {
                stopAutoPlay();
                isPlaying = false;
                showPlayIndicator(lightbox, false);
                return;
            }

            isTransitioning = true;

             filmImage.style.opacity = '0';
            
            setTimeout(() => {
                currentIndex = (currentIndex + 1) % photos.length;
                filmImage.src = photos[currentIndex];
                
                // 淡入
                const onLoad = () => {
                    filmImage.style.opacity = '1';
                    filmImage.removeEventListener('load', onLoad);
                    setTimeout(() => {
                        isTransitioning = false;
                    }, 100);
                };
                
                filmImage.addEventListener('load', onLoad);
                
                if (filmImage.complete) {
                    onLoad();
                }
            }, 200);
        }
    }
    
    function togglePlayPause() {
        if (isPlaying) {
            stopAutoPlay();
            isPlaying = false;
            showPlayIndicator(lightbox, false);
        } else {
            // 如果当前已经是最后一张，从头开始
            if (currentIndex + 1 >= photos.length) {
                currentIndex = -1;
                autoUpdate('next');
            }
            startAutoPlay(autoUpdate, 3500);
            isPlaying = true;
            showPlayIndicator(lightbox, true);
        }
    }
    
    function onScreenClick(e) {
        e.stopPropagation();
        togglePlayPause();
    }
    
    function closeLightbox() {
        stopAutoPlay();
        isPlaying = true;
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(() => {
            if (currentLightbox === lightbox) {
                lightbox.remove();
                currentLightbox = null;
            }
        }, 300);
    }
    
    const keyHandler = (e) => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
    };
    
    filmScreen.addEventListener('click', onScreenClick);
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    filmImage.style.opacity = '1';

    startAutoPlay(autoUpdate, 3500);
    isPlaying = true;
    
    document.body.style.overflow = 'hidden';
    setTimeout(() => lightbox.classList.add('active'), 10);
    window.addEventListener('keydown', keyHandler);
    
    const cleanup = () => {
        window.removeEventListener('keydown', keyHandler);
        if (indicatorTimeout) clearTimeout(indicatorTimeout);
    };
    lightbox.addEventListener('transitionend', (e) => {
        if (e.propertyName === 'opacity' && !lightbox.classList.contains('active')) cleanup();
    });
}

// ==================== 初始化画廊 ====================
function initGallery() {
    const galleryGrid = document.getElementById('galleryGrid');
    if (!galleryGrid) return;
    
    const photoCards = galleryGrid.querySelectorAll('.photo-card');
    photoCards.forEach(card => {
        const newCard = card.cloneNode(true);
        card.parentNode.replaceChild(newCard, card);
        
        newCard.addEventListener('click', (e) => {
            e.stopPropagation();
            const season = newCard.dataset.season;
            if (season && seasonsData[season]) {
                buildFilmLightbox(season);
            } else {
                console.warn(`暂找到季节 "${season}" 的存档数据，记得及时更新哦`);
            }
        });
    });
    
    console.log('%c✨ 纪念册已加载完毕', 'color: #c2a575; font-size: 12px;');
}

// ==================== 便签留言板系统 ====================
let groupsData = [];
let nextGroupId = 13;  
let nextNoteId = 25;   

const noteColors = {
    lion: { bg: '#faf7f0', border: '#c2a575' },
    cat: { bg: '#f0f4f5', border: '#8ba5b5' },
    kitten: { bg: '#f9f3f7', border: '#b8a99a' }
};

const POSITION_GRID = [
    // 第一行 (y: 5-15)
    { x: 0, y: 35, rotate: 10 },       // 组1: 左上
    { x: 35, y: 5, rotate: 3 },       // 组2: 中上偏左
    { x: 65, y: 10, rotate: -4 },     // 组3: 中上偏右
    { x: 88, y: 5, rotate: 5 },       // 组4: 右上
    
    // 第二行 (y: 30-45)
    { x: 10, y: 85, rotate: 4 },       // 组5: 左中
    { x: 45, y: 50, rotate: 5 },     // 组6: 正中
    { x: 78, y: 38, rotate: 3 },      // 组7: 右中
    
    // 第三行 (y: 55-70)
    { x: 3, y: 58, rotate: -5 },      // 组8: 左下偏上
    { x: 28, y: 65, rotate: 2 },      // 组9: 中下偏左
    { x: 58, y: 60, rotate: -3 },     // 组10: 中下偏右
    { x: 82, y: 68, rotate: 4 },      // 组11: 右下偏上
    
    // 第四行 (y: 80-90) - 备用位置
    { x: 15, y: 82, rotate: -4 },    // 备用1
    { x: 50, y: 85, rotate: 1 },     // 备用2
    { x: 75, y: 88, rotate: -6 },     // 备用3
    { x: 92, y: 82, rotate: 3 },      // 备用4
    { x: 40, y: 75, rotate: 5 },     // 备用5
    { x: 60, y: 78, rotate: -2 },     // 备用6
];

const DEFAULT_GROUPS = [
    { 
        groupId: 1,
        notes: [
            { id: 1, role: 'cat', text: '“你会希望我许什么愿望”', order: 1, isDefault: true },
            { id: 2, role: 'lion', text: '“许愿你无忧无虑”', order: 2, isDefault: true }
        ],
        position: { x: 5, y: 8, rotate: -6 }
    },
    { 
        groupId: 2,
        notes: [
            { id: 3, role: 'lion', text: '“买了两双雨靴 到了一起去玩水”', order: 1, isDefault: true },
            { id: 4, role: 'cat', text: '“小猪佩奇踩水”', order: 2, isDefault: true }
        ],
        position: { x: 35, y: 5, rotate: 3 }
    },
    { 
        groupId: 3,
        notes: [
            { id: 5, role: 'lion', text: '“我是你的阿贝贝吗”', order: 1, isDefault: true },
            { id: 6, role: 'cat', text: '“不知道什么是阿贝贝 只是心情很放松 感到很安全”', order: 2, isDefault: true }
        ],
        position: { x: 65, y: 10, rotate: -4 }
    },
    { 
        groupId: 4,
        notes: [
            { id: 7, role: 'kitten', text: '🍊🍴', order: 1, isDefault: true },
            { id: 8, role: 'kitten', text: '˵^•𖥦•^˵', order: 2, isDefault: true }
        ],
        position: { x: 88, y: 5, rotate: 5 }
    },
    { 
        groupId: 5,
        notes: [
            { id: 9, role: 'lion', text: '“三七喜欢闻我 你也喜欢闻我 你是猫么”', order: 1, isDefault: true },
            { id: 10, role: 'cat', text: '“你有你的味道 好闻 很安心”', order: 2, isDefault: true }
        ],
        position: { x: 8, y: 40, rotate: 4 }
    },
    { 
        groupId: 6,
        notes: [
            { id: 11, role: 'cat', text: '🍛中午一起吃 | 12:20-13:20', order: 1, isDefault: true }
        ],
        position: { x: 45, y: 40, rotate: -2 }
    },
    { 
        groupId: 7,
        notes: [
            { id: 12, role: 'cat', text: '“#@%！ $&*”', order: 1, isDefault: true },
            { id: 13, role: 'lion', text: '“可爱”', order: 2, isDefault: true }
        ],
        position: { x: 50, y: 70, rotate: 10 }
    },
    { 
        groupId: 8,
        notes: [
            { id: 14, role: 'cat', text: '“你不忙吗”', order: 1, isDefault: true },
            { id: 15, role: 'lion', text: '“你需要我的时候 都不忙”', order: 2, isDefault: true }
        ],
        position: { x: 3, y: 80, rotate: -5 }
    },
    { 
        groupId: 9,
        notes: [
            { id: 16, role: 'lion', text: '“祝你疯狂 祝你乖张 祝你灵魂永远昂扬向上”', order: 1, isDefault: true }
        ],
        position: { x: 28, y: 50, rotate: 2 }
    },
    { 
        groupId: 10,
        notes: [
            { id: 17, role: 'lion', text: '“先是你再是猫”', order: 1, isDefault: true },
            { id: 18, role: 'cat', text: '“笨蛋”', order: 2, isDefault: true },
            { id: 19, role: 'lion', text: '“我情愿当你的笨蛋”', order: 3, isDefault: true }
        ],
        position: { x: 60, y: 60, rotate: -3 }
    },
    { 
        groupId: 11,
        notes: [
            { id: 20, role: 'cat', text: '“返屋企食饭”', order: 1, isDefault: true },
            { id: 21, role: 'lion', text: '“听不懂”', order: 2, isDefault: true },
            { id: 22, role: 'cat', text: '“bb我等你回家”', order: 3, isDefault: true }
        ],
        position: { x: 85, y: 55, rotate: 10 }
    },
    { 
        groupId: 12,
        notes: [
            { id: 23, role: 'kitten', text: '📿💕', order: 1, isDefault: true },
            { id: 24, role: 'kitten', text: '🪚🎵❓', order: 2, isDefault: true },
        ],
        position: { x: 30, y: 70, rotate: 10 }
    }
];

let userGroups = [];
let occupiedPositions = new Set();

function loadGroupsFromStorage() {
    const saved = localStorage.getItem('historia_groups');
    if (saved) {
        try {
            userGroups = JSON.parse(saved);
            if (userGroups.length > 0) {
                const maxGroupId = Math.max(...userGroups.map(g => g.groupId), 11);
                nextGroupId = maxGroupId + 1;
            }
        } catch(e) {
            userGroups = [];
        }
    }
    
    const allGroups = [...DEFAULT_GROUPS, ...userGroups];
    
    let maxNoteId = 24;
    allGroups.forEach(group => {
        group.notes.forEach(note => {
            if (note.id > maxNoteId) maxNoteId = note.id;
        });
    });
    nextNoteId = maxNoteId + 1;
    
    groupsData = allGroups;
    updateOccupiedPositions();
    saveGroupsToStorage();
}

function updateOccupiedPositions() {
    occupiedPositions.clear();
    groupsData.forEach(group => {
        if (group.position) {
            const index = findPositionIndex(group.position);
            if (index !== -1) {
                occupiedPositions.add(index);
            }
        }
    });
}

function findPositionIndex(pos) {
    for (let i = 0; i < POSITION_GRID.length; i++) {
        const grid = POSITION_GRID[i];
        if (Math.abs(grid.x - pos.x) < 5 && Math.abs(grid.y - pos.y) < 5) {
            return i;
        }
    }
    return -1;
}

function saveGroupsToStorage() {
    localStorage.setItem('historia_groups', JSON.stringify(userGroups));
}

function getEmptyPosition() {
    for (let i = 0; i < POSITION_GRID.length; i++) {
        if (!occupiedPositions.has(i)) {
            occupiedPositions.add(i);
            return POSITION_GRID[i];
        }
    }
    const side = Math.floor(Math.random() * 4);
    let x, y;
    switch(side) {
        case 0: x = Math.random() * 90 + 5; y = Math.random() * 15 + 5; break; // 顶部
        case 1: x = Math.random() * 90 + 5; y = Math.random() * 15 + 80; break; // 底部
        case 2: x = Math.random() * 15 + 5; y = Math.random() * 80 + 10; break; // 左侧
        case 3: x = Math.random() * 15 + 80; y = Math.random() * 80 + 10; break; // 右侧
    }
    return {
        x: Math.max(3, Math.min(92, x)),
        y: Math.max(3, Math.min(90, y)),
        rotate: Math.floor(Math.random() * 12) - 6
    };
}

function applyGroupPosition(groupContainer, pos) {
    groupContainer.style.position = 'absolute';
    groupContainer.style.left = pos.x + '%';
    groupContainer.style.top = pos.y + '%';
    groupContainer.style.transform = `rotate(${pos.rotate}deg)`;
    groupContainer.style.transformOrigin = 'top left';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function enableEditMode(card, noteId, groupId) {
    const group = groupsData.find(g => g.groupId === groupId);
    if (!group) return;
    const note = group.notes.find(n => n.id === noteId);
    if (!note || note.isDefault) return;
    if (card.classList.contains('editing')) return;
    
    card.classList.add('editing');
    const contentDiv = card.querySelector('.note-content');
    const originalActions = contentDiv.querySelector('.note-actions');
    const originalTextP = contentDiv.querySelector('.note-text');
    
    originalTextP.style.display = 'none';
    if (originalActions) originalActions.style.display = 'none';
    
    const editDiv = document.createElement('div');
    editDiv.className = 'edit-container';
    editDiv.innerHTML = `
        <textarea class="edit-textarea" rows="3">${escapeHtml(note.text)}</textarea>
        <div class="edit-actions">
            <button class="edit-save">保存</button>
            <button class="edit-cancel">取消</button>
        </div>
    `;
    contentDiv.appendChild(editDiv);
    
    const textarea = editDiv.querySelector('.edit-textarea');
    textarea.focus();
    
    editDiv.querySelector('.edit-save').addEventListener('click', () => {
        const newText = textarea.value.trim();
        if (newText) {
            note.text = newText;
            const userGroupIndex = userGroups.findIndex(g => g.groupId === groupId);
            if (userGroupIndex !== -1) {
                userGroups[userGroupIndex] = group;
                saveGroupsToStorage();
            }
            renderNotes();
        }
    });
    editDiv.querySelector('.edit-cancel').addEventListener('click', () => renderNotes());
}

function deleteNoteById(noteId, groupId) {
    const groupIndex = groupsData.findIndex(g => g.groupId === groupId);
    if (groupIndex === -1) return;
    
    const group = groupsData[groupIndex];
    const note = group.notes.find(n => n.id === noteId);
    if (note && note.isDefault) return;
    
    group.notes = group.notes.filter(n => n.id !== noteId);
    group.notes.forEach((n, idx) => { n.order = idx + 1; });
    
    if (group.notes.length === 0) {
        const posIndex = findPositionIndex(group.position);
        if (posIndex !== -1) occupiedPositions.delete(posIndex);
        groupsData.splice(groupIndex, 1);
        const userGroupIndex = userGroups.findIndex(g => g.groupId === groupId);
        if (userGroupIndex !== -1) userGroups.splice(userGroupIndex, 1);
    } else {
        const userGroupIndex = userGroups.findIndex(g => g.groupId === groupId);
        if (userGroupIndex !== -1) userGroups[userGroupIndex] = group;
    }
    
    saveGroupsToStorage();
    renderNotes();
}

function createNoteCard(note, groupId, isDefault = false, noteIndex, totalNotes) {
    const card = document.createElement('div');
    card.className = 'note-card';
    card.dataset.id = note.id;
    card.dataset.groupId = groupId;
    
    const color = noteColors[note.role] || noteColors.lion;
    card.style.backgroundColor = color.bg;
    card.style.border = `1px solid ${color.border}`;
    
    const offsetX = noteIndex * 30;
    const offsetY = noteIndex * 22;
    card.style.left = `${offsetX}px`;
    card.style.top = `${offsetY}px`;
    card.style.zIndex = 10 + noteIndex;
    
    const cardRotate = (noteIndex % 2 === 0 ? 1 : -1) * (noteIndex * 0.5);
    card.style.transform = `rotate(${cardRotate}deg)`;
    
    const shadowIntensity = Math.min(0.08 + noteIndex * 0.04, 0.25);
    card.style.boxShadow = `${3 + noteIndex * 1.5}px ${3 + noteIndex * 1.5}px ${10 + noteIndex * 3}px rgba(0,0,0,${shadowIntensity})`;
    
    let speakerText = '';
    let speakerClass = '';
    if (note.role === 'lion') {
        speakerText = '🦁 C：';
        speakerClass = 'lion';
    } else if (note.role === 'cat') {
        speakerText = '🐱 Z：';
        speakerClass = 'cat';
    } else {
        speakerText = '🐾 37：';
        speakerClass = 'kitten';
    }
    
    const actionsHtml = isDefault ? '' : `
        <div class="note-actions">
            <button class="note-edit">🪄 缝缝补补</button>
            <button class="note-delete">🔹撤回</button>
        </div>
    `;
    
    card.innerHTML = `
        <div class="note-content">
            <p class="note-speaker ${speakerClass}">${speakerText}</p>
            <p class="note-text">${escapeHtml(note.text)}</p>
            ${actionsHtml}
        </div>
    `;
    
    if (!isDefault) {
        const editBtn = card.querySelector('.note-edit');
        const deleteBtn = card.querySelector('.note-delete');
        if (editBtn) {
            editBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                enableEditMode(card, note.id, groupId);
            });
        }
        if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteNoteById(note.id, groupId);
            });
        }
    }
    
    return card;
}

function renderNotes() {
    const board = document.getElementById('notesBoard');
    if (!board) return;
    
    if (groupsData.length === 0) {
        board.innerHTML = '<div class="empty-notes">✨ 对他说点什么呢 ✨</div>';
        return;
    }
    
    board.innerHTML = '';
    
    groupsData.forEach((group, globalIndex) => {
        const groupContainer = document.createElement('div');
        groupContainer.className = 'note-group';
        groupContainer.dataset.groupId = group.groupId;
        
        if (group.position) {
            applyGroupPosition(groupContainer, group.position);
        } else {
            const pos = getEmptyPosition();
            group.position = pos;
            applyGroupPosition(groupContainer, pos);
        }
        
        const baseZIndex = 200 + globalIndex * 5;  // 从 200 开始，每个分组增加 5
        groupContainer.style.zIndex = baseZIndex;
        groupContainer.dataset.originalZIndex = baseZIndex;
        
        // 鼠标悬停时提升到最高层
        groupContainer.addEventListener('mouseenter', () => {
            groupContainer.style.zIndex = 10000;
        });

        groupContainer.addEventListener('mouseleave', () => {
            const originalZ = parseInt(groupContainer.dataset.originalZIndex);
            groupContainer.style.zIndex = originalZ;
        });

        const pin = document.createElement('div');
        pin.className = 'group-pin';
        pin.style.left = '-6px';
        pin.style.top = '-6px';
        pin.style.zIndex = 50;
        groupContainer.appendChild(pin);
        
        const sortedNotes = [...group.notes].sort((a, b) => a.order - b.order);
        
        const notesStack = document.createElement('div');
        notesStack.className = 'notes-stack';
        notesStack.style.position = 'relative';
        notesStack.style.width = '180px';
        notesStack.style.height = '100px';
        
        sortedNotes.forEach((note, idx) => {
            const noteCard = createNoteCard(note, group.groupId, note.isDefault === true, idx, sortedNotes.length);
            notesStack.appendChild(noteCard);
        });
        
        const maxOffsetX = (sortedNotes.length - 1) * 30;
        const maxOffsetY = (sortedNotes.length - 1) * 22;
        notesStack.style.width = `${180 + maxOffsetX + 30}px`;
        notesStack.style.height = `${100 + maxOffsetY + 30}px`;
        
        groupContainer.appendChild(notesStack);

        board.appendChild(groupContainer);
    });
}

function addNote(role, text) {
    if (!text.trim()) {
        alert('直率出击，勇敢表白~');
        return;
    }
    if (text.length > 200) {
        alert('写不完的话就当面讲给听他吧');
        return;
    }
    
    const newGroup = {
        groupId: nextGroupId++,
        notes: [],
        position: getEmptyPosition()
    };
    const newNote = {
        id: nextNoteId++,
        role: role,
        text: text.trim(),
        order: 1,
        isDefault: false
    };
    newGroup.notes.push(newNote);
    groupsData.push(newGroup);
    userGroups.push(newGroup);
    
    saveGroupsToStorage();
    renderNotes();
}

function createNewGroup(role, text) {
    addNote(role, text, null);
}

// ==================== 初始化待定页面 ====================
function initPendingPage() {
    const formFloat = document.getElementById('noteFormFloat');
    const formToggle = document.getElementById('noteFormToggle');
    
    if (formToggle && formFloat) {
        formToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            formFloat.classList.toggle('open');
        });
        document.addEventListener('click', (e) => {
            if (formFloat && !formFloat.contains(e.target) && formFloat.classList.contains('open')) {
                formFloat.classList.remove('open');
            }
        });
    }
    
    const roleBtns = document.querySelectorAll('.role-btn');
    const addBtn = document.getElementById('addNoteBtn');
    const noteInput = document.getElementById('noteInput');
    let currentRole = 'lion';
    
    if (roleBtns.length) {
        roleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                roleBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentRole = btn.dataset.role;
            });
        });
    }
    
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            const text = noteInput ? noteInput.value.trim() : '';
            if (text) {
                createNewGroup(currentRole, text);
                if (noteInput) noteInput.value = '';
            } else {
                alert('直率出击，勇敢表白~');
            }
        });
    }
    
    if (noteInput) {
        noteInput.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                if (addBtn) addBtn.click();
            }
        });
    }
    
    loadGroupsFromStorage();
    renderNotes();
}

// ==================== 右下角家族徽章 ====================
function initFamilyCrest() {
    const familyCrest = document.getElementById('familyCrest');
    if (familyCrest) {
        familyCrest.addEventListener('click', (e) => {
            e.stopPropagation();
            console.log('%c不管三七二十一 · 幸福降临成真咪🦁🐱', 'color: #c2a575; font-size: 14px;');
        });
    }
}

// ==================== 刷新便签位置 ====================
function refreshNotesPosition() {
    if (window.innerWidth > 700) {
        const containers = document.querySelectorAll('#notesBoard .note-group');
        containers.forEach(container => {
            const groupId = parseInt(container.dataset.groupId);
            const group = groupsData.find(g => g.groupId === groupId);
            if (group && group.position) {
                applyGroupPosition(container, group.position);
            }
        });
    }
}

const observer = new MutationObserver(() => {
    const pendingView = document.getElementById('pendingView');
    if (pendingView && pendingView.classList.contains('active')) {
        setTimeout(() => refreshNotesPosition(), 100);
    }
});
observer.observe(document.getElementById('mainContainer'), { attributes: true, attributeFilter: ['class'] });

window.addEventListener('resize', () => {
    const pendingView = document.getElementById('pendingView');
    if (pendingView && pendingView.classList.contains('active')) refreshNotesPosition();
});

// ==================== 页面加载完成 ====================
document.addEventListener('DOMContentLoaded', () => {
    initGallery();
    initPendingPage();
    initFamilyCrest();
    initMusic();          
    initMusicControl();   
    console.log('%c🎬 Für immer · 档案记录加载完毕', 'color: #c2a575; font-size: 12px;');
});