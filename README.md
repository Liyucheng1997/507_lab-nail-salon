# 蔻丹 · 美甲沙龙

3D 美甲模拟游戏。玩家是美甲师，听客人说心事，修形、上色、彩绘、镶饰、照灯，最后看成片和客人的反应。

**在线玩：https://liyucheng1997.github.io/507_lab-nail-salon/**

**离线玩：双击 `蔻丹-双击开始.html`**（单文件，断网也能玩，建议 Chrome 或 Edge）。

## 操作

| 操作 | 作用 |
|---|---|
| 左键按住 | 锉甲、刷甲油、画画、放饰品 |
| 画图案时往外拖 | 放大并转向 |
| 拖动已放好的饰品 | 挪位置，丢到甲面外就拿掉 |
| 滚轮 | 调笔触或饰品大小 |
| 右键拖动 | 转动视角（成片界面左键即可） |
| 1–5 | 切换手指 |
| Ctrl+Z | 撤销 |
| 照做其余四指 | 把当前这一根的这一步复制给另外四根 |

进度和作品集存在浏览器本地；换浏览器或清缓存会丢失，喜欢的照片请点「存到电脑」。

## 开发

- 推送到 `main` 会自动构建并更新在线版（`.github/workflows/pages.yml`）。
- `npm install` 后 `npm run dev`（端口 5507）；`npm run build` 重新生成双击版。
- `src/scene` 手、甲片、灯光与后期；`src/art` 彩绘引擎；`src/game` 客人、评审、界面、声音。
- 加客人：改 `src/game/clients.js`；加图案：在 `src/art/paint.js` 的 `MOTIFS` / `PATTERNS` 里加一项。
- 改过文案要重跑 `python tools/build_fonts.py`（需要 fonttools、brotli），否则新字会用系统字体显示。
- `tools/bake_hand.py` 重新雕刻手模（需要 numpy、scipy）。
- 试玩测试：`node tests/shot.mjs http://localhost:5507/ <截图前缀> <tests/play.mjs 的绝对路径>`，另有 `more.mjs`、`judge.mjs`、`mobile.mjs`。

## 第三方素材

许可证原文见 [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)。手部低模来自 WebXR Input Profiles（MIT），字体为思源宋体与霞鹜文楷（SIL OFL），渲染用 three.js（MIT）。其余模型、纹样、立绘、音乐音效均由本项目代码生成。
