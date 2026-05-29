const { contextBridge, ipcRenderer } = require('electron');

// 从启动参数里取出这个窗口是哪只宠物
const arg = process.argv.find((a) => a.startsWith('--pet-id='));
const petId = arg ? arg.split('=')[1] : 'cat';

contextBridge.exposeInMainWorld('pets', {
  petId,
  // true = 鼠标穿透窗口；false = 宠物可被点 / 拖
  setIgnore: (ignore) => ipcRenderer.send('set-ignore-mouse', ignore),
  // 拖拽
  dragStart: () => ipcRenderer.send('drag-start'),
  dragMove: (dx, dy) => ipcRenderer.send('drag-move', dx, dy),
  dragEnd: () => ipcRenderer.send('drag-end'),
  // 右键退出菜单
  showMenu: () => ipcRenderer.send('show-menu'),
  // 主进程通知“转向了”，让宠物朝向跟着翻
  onFace: (cb) => ipcRenderer.on('face', (_e, dir) => cb(dir)),
  // 双击切换暂停（截图用）
  togglePause: () => ipcRenderer.send('toggle-pause'),
  // 主进程通知暂停状态，渲染层据此停掉/恢复走路动画
  onPaused: (cb) => ipcRenderer.on('paused', (_e, v) => cb(v)),
});
