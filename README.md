# savong123.github.io

个人静态小站，托管在 GitHub Pages 上。纯 HTML / CSS / 原生 JS，**不需要 Node、不需要打包**，改完文件 push 上去就自动发布。

线上地址：<https://savong123.github.io/>

## 目录结构

```
.
├── index.html            # 首页（自动读取清单渲染作品卡片）
├── assets/
│   ├── site.css          # 首页样式
│   ├── projects.js       # ★ 作品清单 + 分类定义（加新东西主要改这里）
│   └── site.js           # 首页渲染逻辑（一般不用动）
├── games/
│   └── 2048/             # 一个游戏 = 一个独立文件夹
│       ├── index.html
│       ├── game.css
│       └── game.js
├── .nojekyll             # 告诉 GitHub Pages 不要用 Jekyll 处理
└── README.md
```

## 怎么加新东西（重点）

### 加一个新游戏 / 新页面（两步）

1. 新建一个文件夹，放一个 `index.html`。建议用英文小写目录名，例如：
   - `games/snake/index.html`（新游戏）
   - `pages/about/index.html`（介绍页，或随便什么名字）

2. 打开 `assets/projects.js`，在 `window.PROJECTS` 数组里加一条记录（注意上一条末尾要补逗号）：

   ```js
   {
     id: "snake",
     title: "贪吃蛇",
     desc: "一句话介绍这个游戏。",
     category: "game",          // 对应 CATEGORIES 里的键：game / tool / page
     url: "./games/snake/",
     tags: ["经典"],
     art: "蛇"                  // 卡片左上角小图标字；不填就用标题第一个字
   }
   ```

首页的卡片、分类筛选按钮都会自动更新。

### 加一个新的分类

在 `assets/projects.js` 的 `window.CATEGORIES` 里加一行即可：

```js
window.CATEGORIES = {
  all: "全部",
  game: "小游戏",
  tool: "小工具",
  page: "其他页面",
  music: "音乐相关"   // 新增
};
```

之后在作品记录里写 `category: "music"` 就行。

### 加一整页长文 / 博客

不需要任何框架，直接新建 `posts/第一篇/index.html`，从 `../../index.html` 链回首页，再按上面的方式在清单里登记一条 `category: "page"` 的记录即可。想写作更方便时，也可以后续再引入 Astro / VitePress，把构建结果放到 `docs/` 目录发布。

## 发布 / 更新怎么生效

- 仓库 `Settings → Pages` 已设为：`Deploy from a branch`，分支 `main`，目录 `/ (root)`。
- 直接修改仓库根目录的文件（或 `git push` 到 `main`），GitHub Pages 会在约 1 分钟内自动更新 `https://savong123.github.io/`。
- 如果页面没变化，强刷浏览器（`Ctrl+F5` / `Cmd+Shift+R`）。
