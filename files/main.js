const { app, BrowserWindow, screen, ipcMain, Menu } = require('electron');
const path = require('path');

// 每只宠物用一个独立的小窗口，各自在屏幕底部左右溜达。
// 这样不依赖单个透明大窗口的宽度，彻底避免三只挤在一起。

const PET_W = 160;   // 每个小窗口的宽度（留足余量，宠物摇摆/翻转都不会被裁掉）
const PET_H = 170;   // 每个小窗口的高度
const BOTTOM_GAP = 10; // 距屏幕底边的间距（数值越大越往上）

// 三只宠物：用哪段 html、速度、起始位置（屏幕宽度比例）、初始方向
const DEFS = [
  { id: 'cat',   speed: 0.9, start: 0.12, dir: 1 },
  { id: 'duck',  speed: 1.3, start: 0.50, dir: -1 },
  { id: 'ghost', speed: 0.7, start: 0.85, dir: 1 },
];

let pets = [];   // { def, win, x, dir, dragging }
let bounds = null;
let timer = null;
let paused = false; // 全局暂停（双击任意宠物切换），方便截图时让它们站着不动

function createPets() {
  const display = screen.getPrimaryDisplay();
  // 用整屏 bounds（含 Dock 区域），让宠物能贴到屏幕真正的最底部
  const wa = display.bounds;
  bounds = wa;
  const groundY = wa.y + wa.height - PET_H - BOTTOM_GAP;
  const maxX = wa.x + wa.width - PET_W;

  pets = DEFS.map((def) => {
    const startX = Math.round(wa.x + (wa.width - PET_W) * def.start);
    const x = Math.max(wa.x, Math.min(maxX, startX));

    const win = new BrowserWindow({
      x,
      y: groundY,
      width: PET_W,
      height: PET_H,
      transparent: true,
      frame: false,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      skipTaskbar: true,
      hasShadow: false,
      alwaysOnTop: true,
      focusable: true,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        additionalArguments: ['--pet-id=' + def.id],
      },
    });

    win.setAlwaysOnTop(true, 'screen-saver');
    win.setVisibleOnAllWorkspaces(true, {
      visibleOnAllWorkspaces: true,
      skipTransformProcessType: true,
    });

    win.loadFile('pets.html');

    // 默认鼠标穿透，forward 让渲染层仍能收到 mousemove 判断是否压在宠物身上
    win.setIgnoreMouseEvents(true, { forward: true });

    return { def, win, x, dir: def.dir, dragging: false };
  });
}

// 主进程每帧推动每个小窗口的位置
function startWalking() {
  const groundY = bounds.y + bounds.height - PET_H - BOTTOM_GAP;
  const minX = bounds.x;
  const maxX = bounds.x + bounds.width - PET_W;

  timer = setInterval(() => {
    if (paused) return; // 暂停时站着不动
    for (const p of pets) {
      if (p.dragging || p.win.isDestroyed()) continue;
      p.x += p.dir * p.def.speed;
      if (p.x <= minX) { p.x = minX; p.dir = 1; p.win.webContents.send('face', 1); }
      else if (p.x >= maxX) { p.x = maxX; p.dir = -1; p.win.webContents.send('face', -1); }
      p.win.setBounds({ x: Math.round(p.x), y: groundY, width: PET_W, height: PET_H });
    }
  }, 16); // ~60fps
}

function petByWebContents(wc) {
  return pets.find((p) => !p.win.isDestroyed() && p.win.webContents.id === wc.id);
}

// —— 渲染层 -> 主进程 的消息 —— //

// 鼠标是否压在这只宠物身上：开/关该窗口的鼠标穿透
ipcMain.on('set-ignore-mouse', (e, ignore) => {
  const p = petByWebContents(e.sender);
  if (p && !p.win.isDestroyed()) p.win.setIgnoreMouseEvents(ignore, { forward: true });
});

// 开始拖拽
ipcMain.on('drag-start', (e) => {
  const p = petByWebContents(e.sender);
  if (p) p.dragging = true;
});

// 拖拽中：dx/dy 是鼠标相对按下点的位移
ipcMain.on('drag-move', (e, dx, dy) => {
  const p = petByWebContents(e.sender);
  if (!p || p.win.isDestroyed()) return;
  const groundY = bounds.y + bounds.height - PET_H - BOTTOM_GAP;
  const minX = bounds.x;
  const maxX = bounds.x + bounds.width - PET_W;
  p.x = Math.max(minX, Math.min(maxX, p.x + dx));
  // 上下也能稍微拖动，但落地后还是贴着底边
  p.win.setBounds({ x: Math.round(p.x), y: groundY, width: PET_W, height: PET_H });
});

// 结束拖拽
ipcMain.on('drag-end', (e) => {
  const p = petByWebContents(e.sender);
  if (p) p.dragging = false;
});

function setPaused(v) {
  paused = v;
  for (const p of pets) {
    if (!p.win.isDestroyed()) p.win.webContents.send('paused', paused);
  }
}

// 双击任意宠物：切换暂停（截图时让它们站着不动）
ipcMain.on('toggle-pause', () => setPaused(!paused));

// 右键菜单：暂停/继续 + 退出
ipcMain.on('show-menu', (e) => {
  const p = petByWebContents(e.sender);
  const menu = Menu.buildFromTemplate([
    { label: paused ? '继续走动' : '暂停走动（截图用）', click: () => setPaused(!paused) },
    { type: 'separator' },
    { label: '退出桌面宠物', click: () => app.quit() },
  ]);
  menu.popup({ window: p ? p.win : undefined });
});

// 开机自动启动：把自己注册成 macOS 登录项
// 只在打包后的 .app 里注册（dev 模式下注册的是 node_modules 里的 Electron，意义不大且名字难看）
function enableAutoLaunch() {
  if (!app.isPackaged) return;
  app.setLoginItemSettings({
    openAtLogin: true,
    openAsHidden: true,
  });
}

app.whenReady().then(() => {
  if (process.platform === 'darwin' && app.dock) app.dock.hide();
  enableAutoLaunch();
  createPets();
  startWalking();
});

app.on('window-all-closed', () => app.quit());
