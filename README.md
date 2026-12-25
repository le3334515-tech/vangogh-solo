# 拯救梵高 · 单人版（Saving Van Gogh — Solo）

> **浏览器在线直玩（GitHub Pages）**：https://le3334515-tech.github.io/vangogh-solo/  
> **模块化源码目录**：[`src/`](./src/README.md)（支持 `npm run build` 字节级重建 `index.html`）  
> **抖音互动空间正式上线 ID**：`tt48013ebcd6769bc121`

![拯救梵高 3D 画廊主画面](showcase/cover.jpg)

## 作品简介

灵感源自文森特·梵高笔下麦浪、星涡与灯影里「看得见的风」：  
画廊里，一个十岁的孩子捡到文森特写给弟弟提奥的未寄之信。横握手机，走入四幅传世名画的 **Three.js 3D 流动世界**，乘风拾取速写、信页、草图与画片，拼回四幅画并亲手触控修画，替他找回那一夜的回音。

| ACT 01 · 《麦田与丝柏》 | ACT 02 · 《罗讷河上的星夜》 |
| :---: | :---: |
| ![麦田与丝柏](showcase/wheat.jpg) | ![罗讷河上的星夜](showcase/river.jpg) |
| **ACT 03 · 《阿尔勒的卧室》** | **ACT 04 · 《星月夜》** |
| ![阿尔勒的卧室](showcase/bedroom.jpg) | ![星月夜](showcase/starry.jpg) |

## 四幕入画与隐藏终章

| 幕次 | 名画场景 | 跑酷收集与动作 | 拼画后亲手互动 |
| --- | --- | --- | --- |
| **ACT 01** | 《麦田与丝柏》 | 拾取发光速写，借白色旋风起飞 | 用蓝铅笔亲手画风 |
| **ACT 02** | 《罗讷河上的星夜》 | 收下信页，对准青色浪头跃起 | 亲手折出纸船放河 |
| **ACT 03** | 《阿尔勒的卧室》 | 收下草图，沿纸桥踩青色弹跳垫 | 把草帽放到藤椅上 |
| **ACT 04** | 《星月夜》 | 拾取画片，按住上升/松开下降穿越金色星涡 | 翻到画背寻找隐秘回音 |
| **终章 & 隐藏** | 《那一夜》 / 《明天》 | 集齐四条故事线索通关主线；四画全修且满 **12 星** 解锁隐藏终章《明天》 | 送画、对话与尾声 |

## 操作与试玩指南

1. **序幕与画廊**：横屏打开点击「捡起脚边的信」（可点「译文」阅读中文），选择「去画廊，帮帮他」进入主线。
2. **画中跑酷**：角色自动前进，左右拖动转向（可在画廊开启**重力感应**），轻触跳跃，长按滑翔；迷路时可点击「静听」寻向。
3. **拼画与修画**：每幕抵达终点后拖动或点选相邻画片完成拼画，再执行对应触控互动动作解锁故事线索。

## 抖音扫码真机体验

<img src="showcase/qr-douyin.png" alt="拯救梵高单人版抖音线上码" width="160" />

## 源码结构与可复现构建

所有源码已从单页产物中按功能清晰拆分为可读模块，GitHub 网页端可直接高亮阅览每一行代码；根目录 `index.html` 可通过零依赖脚本 100% 字节级复现（SHA-256 一致）：

```text
vangogh-solo/
├── index.html                  # 生产离线单页（0 外部网络请求，可由 npm run build 重建）
├── package.json                # npm run build / npm run verify
├── scripts/
│   └── build.mjs               # 零依赖确定性构建与 SHA-256 校验脚本
├── src/                        # 完整可读模块化源码（详见 src/README.md）
│   ├── index.template.html     # HTML 骨架
│   ├── styles/                 # 6 个业务样式 + 2 个独立隔离的嵌入式字体 CSS
│   ├── vendor/three.r160.min.js
│   ├── assets/soundbank.js     # 独立隔离的内嵌 Ogg 音效库
│   ├── game/                   # 11 个按功能拆分的原生 JS 源码模块（01~11）
│   └── douyin-bridge.js        # 抖音互动空间开放能力桥接
├── media/                      # 6 张本地 WebP 画作纹理
└── OFL.txt                     # SIL Open Font License 1.1
```

```bash
npm run verify   # 在仓库根目录执行：校验 src/ 重建产物与 index.html 字节级完全一致
npm run build    # 修改 src/ 后重新打包离线单页 index.html
```

---

[原作品集](https://github.com/Candy-985/games) · [源码架构说明](./src/README.md) · [切换到双人同屏版 →](https://le3334515-tech.github.io/vangogh-duo/)
