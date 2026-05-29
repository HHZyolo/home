# 桌面小宠物 🐱🦆👻

三只小宠物（猫团子 / 小黄鸭 / 小幽灵）会透明地待在你 Mac 桌面的**最底部**，从左 / 中 / 右各自沿底边**左右来回溜达**。可以用鼠标拖动，点一下它会蹦起来冒爱心。

## 怎么跑起来（macOS）

1. **装 Node.js**（如果还没有）
   去 https://nodejs.org 下载 LTS 版安装；或用 Homebrew：`brew install node`。
   检查：终端里输入 `node -v`，能看到版本号就行。

2. **进到这个文件夹**
   把整个 `desktop-pets` 文件夹放到你喜欢的位置，然后在「终端 Terminal」里：
   ```bash
   cd ~/路径/desktop-pets        # 换成你实际的路径
   npm install                   # 第一次会下载 Electron，约 1～2 分钟
   npm start                     # 启动！三只宠物就出现在桌面底部了
   ```
   > 小技巧：在 Finder 里打开这个文件夹，把它拖进终端窗口，就能直接得到完整路径。

3. **退出宠物**
   在任意一只宠物身上**点右键 → 退出桌面宠物**。

## 玩法

- 它们会自动沿底边左右走，三只速度不一样。
- **拖**：按住任意一只可以拖到别的位置。
- **点一下**：它会蹦一下并冒出爱心。
- 没压在宠物身上时，鼠标会**穿透**这层透明窗口，不影响你点桌面和其他窗口。

## 想改成你喜欢的样子

都在源码里，改完重新 `npm start` 即可：

- **位置高低 / 这条“地面”多高**：`main.js` 里的 `STRIP_H`（默认 170）。
- **起始位置（左/中/右）**：`pets.html` 里 `layout()` 的 `0.10 / 0.50 / 0.90`（屏幕宽度比例）。
- **走多快**：`pets.html` 里 `defs` 的 `speed`。
- **换长相**：`pets.html` 里三段 `<svg>` 就是三只宠物的画。

## 想做成真正的 App（双击就能开，不用终端）

可以用 Electron Forge 打包成 `.app`：
```bash
npm install --save-dev @electron-forge/cli
npx electron-forge import
npm run make     # 产物在 out/ 文件夹里
```
（这一步可选，先用 `npm start` 玩就够了。）
