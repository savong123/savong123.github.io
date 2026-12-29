/*
 * 作品清单：想加新游戏 / 新页面时，只需要在 PROJECTS 数组里加一条记录。
 *
 * 字段说明：
 *   id       唯一标识（随便起，不重复就行）
 *   title    卡片标题
 *   desc     一句话简介
 *   category 分类键名，需在下面 CATEGORIES 里存在；想加新分类就在 CATEGORIES 里加一行
 *   url      页面地址，相对路径即可（结尾带 / 会打开该目录的 index.html）
 *   tags     小标签数组
 *   art      卡片顶部的小预览：填 '2048' 显示方块预览；不填则用首字占位，简单省事
 */
window.CATEGORIES = {
  all: "全部",
  game: "小游戏",
  tool: "小工具",
  page: "其他页面"
};

window.PROJECTS = [
  {
    id: "game-2048",
    title: "2048",
    desc: "滑动合并数字方块，目标合成 2048。支持键盘方向键、WASD、手机滑动和屏幕按钮，最高分会自动保存。",
    category: "game",
    url: "./games/2048/",
    tags: ["经典", "单机"],
    art: "2048"
  }

  // 以后想加新内容，照着下面这个例子取消注释、改成你自己的信息即可：
  // ,
  // {
  //   id: "my-snake",
  //   title: "贪吃蛇",
  //   desc: "经典贪吃蛇小游戏。",
  //   category: "game",
  //   url: "./games/snake/",
  //   tags: ["经典"],
  //   art: "蛇"
  // }
];
