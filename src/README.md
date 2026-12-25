# 《拯救梵高》单人版 · 源码架构说明

本目录保存 **《拯救梵高》单人版** 的完整可读、可编辑模块化源码。根目录的离线直玩单页 [`../index.html`](../index.html) 由 [`../scripts/build.mjs`](../scripts/build.mjs) 直接从此目录确定性构建，并经 SHA-256 字节级一致性验证。

## 目录划分

- `index.template.html`：完整 HTML DOM 骨架与模块注入占位符
- `styles/`：界面样式与内嵌字体分离存放，确保业务样式在 GitHub 可直接阅读
- `styles/01-reset-and-shell.css`
- `styles/02-intro-actions.css`
- `styles/03-gallery-and-hud.css`
- `styles/04-acts-and-atelier.css`
- `styles/fonts-windsoft.css`
- `styles/05-landscape-safe-area.css`
- `styles/fonts-display.css`
- `styles/06-douyin-panel.css`
- `vendor/three.r160.min.js`：Three.js r160 与 DeviceOrientationControls 运行时
- `assets/soundbank.js`：内嵌 Ogg Vorbis 音效数据（从核心逻辑剥离，避免单行大字符串影响阅读）
- `douyin-bridge.js`：抖音互动空间开放能力桥接与低版本降级提示

## 核心游戏逻辑模块（`src/game/`）

| 模块文件 | 行数 | 职责说明 |
| --- | ---: | --- |
| `game/01-scene-and-wheat-world.js` | 935 | Three.js 渲染器/相机/场景、GLSL 天空与麦田着色器、地形起伏与丝柏树 |
| `game/02-runners-and-pickups.js` | 916 | 孩子 3D 骨骼角色、光点/旋风/线索信件道具与跑酷物理状态 |
| `game/03-acts-river-bedroom-starry.js` | 1535 | 《罗讷河上的星夜》《阿尔勒的卧室》《星月夜》三幕 3D 场景、水波与金色星涡 |
| `game/04-chapters-and-hud.js` | 748 | 四幕章节数据、星级与收集进度、手札绘标与动态引导提示 |
| `game/05-score-and-gallery-stage.js` | 1147 | 背景乐与音效播放引擎（注入 assets/soundbank.js）及 3D 画廊主展厅舞台 |
| `game/06-gallery-walk-and-boat.js` | 635 | 画廊目录切换、风声调制、展厅漫步控制与河畔折纸船场景 |
| `game/07-album-prologue.js` | 535 | 序章开场镜头编排、画册转场与章节切换逻辑 |
| `game/08-motion-controls.js` | 196 | 横屏重力感应（DeviceOrientation）授权、校准与灵敏度控制 |
| `game/09-puzzle-and-letter.js` | 947 | 撕裂画片物理拼合引擎与文森特未寄之信 3D 拾信剧情 |
| `game/10-atelier-and-epilogue.js` | 622 | 亲手触控修画画架（蓝铅笔/草帽/画背）与《明天》终章 WebGL 演出 |
| `game/11-runtime-and-loop.js` | 288 | WebAudio 初始化、触控/键鼠输入分发、主循环 tick/draw 与暂停恢复 |

## 从源码重建与校验

```bash
# 校验当前 src/ 构建结果与根目录 index.html 是否 100% 字节一致
npm run verify

# 修改 src/ 源码后重新生成根目录离线单页 index.html
npm run build
```
