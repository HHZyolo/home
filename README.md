# 桌面小宠物 🐱🦆👻

一个用 [Electron](https://www.electronjs.org/) 做的 macOS 桌面萌宠小应用。三只小宠物——**猫团子 🐱 / 小黄鸭 🦆 / 小幽灵 👻**——会透明地待在你桌面的**最底部**，从左 / 中 / 右各自沿底边**左右来回溜达**，给你的桌面增添一点生气。

> 项目源码都在 [`files/`](files/) 目录里。

## ✨ 功能特点

- **自动溜达**：三只宠物沿屏幕底边左右来回走动，速度各不相同。
- **可拖动**：按住任意一只可以拖到别的位置。
- **点击互动**：点一下它会蹦起来并冒出爱心 💕。
- **鼠标穿透**：没压在宠物身上时，点击会穿透这层透明窗口，完全不影响你正常使用桌面和其他窗口。
- **跨工作区显示**：在所有桌面 / 全屏应用上都能看到它们。
- **暂停模式**：双击或右键可暂停走动，方便截图。
- **开机自启**（打包成 App 后）：自动注册为 macOS 登录项，悄悄在后台启动。

## 🚀 快速开始（macOS）

1. **安装 Node.js**（如果还没装）
   去 <https://nodejs.org> 下载 LTS 版，或用 Homebrew：
   ```bash
   brew install node
   ```
   验证：终端输入 `node -v` 能看到版本号即可。

2. **运行**
   ```bash
   cd files          # 进入源码目录
   npm install       # 第一次会下载 Electron，约 1～2 分钟
   npm start         # 启动！三只宠物就出现在桌面底部了
   ```

3. **退出**
   在任意一只宠物身上**点右键 → 退出桌面宠物**。

## 🎮 玩法

| 操作 | 效果 |
| --- | --- |
| 自动 | 三只宠物沿底边左右走，速度不一样 |
| 拖动 | 按住任意一只拖到别的位置 |
| 单击 | 蹦一下并冒出爱心 |
| 双击 / 右键 | 暂停 / 继续走动（截图用） |

## 🛠️ 自定义

改完重新 `npm start` 即可生效：

- **“地面”高度**：`files/main.js` 里的 `BOTTOM_GAP`、`PET_H`。
- **起始位置 / 速度 / 方向**：`files/main.js` 里的 `DEFS` 数组。
- **换长相**：`files/pets.html` 里三段 `<svg>` 就是三只宠物的画。

## 📦 打包成独立 App

想做成双击就能开、不用终端的 `.app`：

```bash
cd files
npm run build     # 产物在 files/dist/ 文件夹里
```

## 🧰 技术栈

- [Electron](https://www.electronjs.org/) — 桌面应用框架
- 透明无边框窗口 + 鼠标穿透（`setIgnoreMouseEvents`）
- SVG + CSS 动画绘制宠物
- [electron-packager](https://github.com/electron/electron-packager) — 打包

## 📁 项目结构

```
files/
├── main.js          # 主进程：创建窗口、控制走动、菜单、拖拽
├── preload.js       # 预加载脚本：渲染层与主进程的安全通信
├── pets.html        # 宠物的外观（SVG）与交互逻辑
└── package.json     # 依赖与启动 / 打包脚本
```

---

> 仅支持 macOS。`node_modules/` 与 `dist/` 为自动生成内容，未纳入版本管理，运行 `npm install` 即可恢复。
