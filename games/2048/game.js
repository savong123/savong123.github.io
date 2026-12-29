(function () {
  "use strict";

  var SIZE = 4;
  var STORAGE_KEY = "savong123-2048-best";

  var boardEl = document.getElementById("board");
  var scoreEl = document.getElementById("score");
  var bestEl = document.getElementById("best");
  var overlay = document.getElementById("overlay");
  var overlayTitle = document.getElementById("overlay-title");
  var overlayDesc = document.getElementById("overlay-desc");
  var continueBtn = document.getElementById("overlay-continue");
  var undoBtn = document.getElementById("undo-btn");

  var grid = [];        // grid[r][c] = 数字，0 表示空
  var mergedFlags = []; // 本次移动刚合成的格子，用来做弹出动画
  var score = 0;
  var best = loadBest();
  var history = [];     // 悔棋栈
  var wonShown = false; // 达到 2048 是否已提示过（玩家可选继续挑战）
  var touchStart = null;

  function loadBest() {
    try {
      return parseInt(window.localStorage.getItem(STORAGE_KEY), 10) || 0;
    } catch (e) {
      return 0;
    }
  }

  function saveBest() {
    if (score > best) best = score;
    try {
      window.localStorage.setItem(STORAGE_KEY, String(best));
    } catch (e) { /* 隐私模式下忽略存储失败 */ }
  }

  function emptyGrid() {
    var g = [];
    for (var r = 0; r < SIZE; r++) g.push([0, 0, 0, 0]);
    return g;
  }

  function cloneGrid(g) {
    return g.map(function (row) { return row.slice(); });
  }

  function cellsAvailable(g) {
    var list = [];
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        if (g[r][c] === 0) list.push({ r: r, c: c });
      }
    }
    return list;
  }

  function addRandomTile(g, recordFlag) {
    var cells = cellsAvailable(g);
    if (!cells.length) return null;
    var pick = cells[Math.floor(Math.random() * cells.length)];
    g[pick.r][pick.c] = Math.random() < 0.9 ? 2 : 4;
    if (recordFlag) mergedFlags.push(pick.r + "," + pick.c);
    return pick;
  }

  function newGame() {
    grid = emptyGrid();
    score = 0;
    history = [];
    wonShown = false;
    mergedFlags = [];
    addRandomTile(grid, true);
    addRandomTile(grid, true);
    saveBest();
    hideOverlay();
    render();
  }

  // 把一行/一列往一个方向压紧并合并，返回新数组和本次得分
  function collapseLine(line) {
    var vals = line.filter(function (v) { return v !== 0; });
    var out = [];
    var gained = 0;
    for (var i = 0; i < vals.length; i++) {
      if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
        var merged = vals[i] * 2;
        out.push(merged);
        gained += merged;
        i++; // 跳过被合并的下一个
      } else {
        out.push(vals[i]);
      }
    }
    while (out.length < SIZE) out.push(0);
    return { line: out, gained: gained };
  }

  // 取某一方向上的第 index 条线（统一转换成「从远到目标方向」的顺序）
  function getLine(g, dir, index) {
    var line = [];
    for (var i = 0; i < SIZE; i++) {
      if (dir === "left") line.push(g[index][i]);
      else if (dir === "right") line.push(g[index][SIZE - 1 - i]);
      else if (dir === "up") line.push(g[i][index]);
      else line.push(g[SIZE - 1 - i][index]); // down
    }
    return line;
  }

  function setLine(g, flags, dir, index, line, changedIndices) {
    for (var i = 0; i < SIZE; i++) {
      var r, c;
      if (dir === "left") { r = index; c = i; }
      else if (dir === "right") { r = index; c = SIZE - 1 - i; }
      else if (dir === "up") { r = i; c = index; }
      else { r = SIZE - 1 - i; c = index; }
      g[r][c] = line[i];
      if (changedIndices.indexOf(i) !== -1) flags.push(r + "," + c);
    }
  }

  function move(dir) {
    if (!overlay.hidden && continueBtn.hidden) return; // 已结束，不再响应移动

    var snapshot = { grid: cloneGrid(grid), score: score };
    var next = cloneGrid(grid);
    var flags = [];
    var gained = 0;
    var moved = false;

    for (var index = 0; index < SIZE; index++) {
      var oldLine = getLine(grid, dir, index);
      var res = collapseLine(oldLine);
      if (res.line.join(",") !== oldLine.join(",")) moved = true;
      gained += res.gained;

      var compacted = oldLine.filter(function (v) { return v !== 0; });
      var mergesAt = computeMergeSlots(compacted);
      setLine(next, flags, dir, index, res.line, mergesAt);
    }

    if (!moved) return;

    history.push(snapshot);
    if (history.length > 50) history.shift();

    grid = next;
    score += gained;
    mergedFlags = flags;
    saveBest();
    addRandomTile(grid, false);
    render();

    if (!wonShown && hasValue(grid, 2048)) {
      wonShown = true;
      showOverlay("你合成了 2048！", "当前得分 " + score + "，可以继续挑战更高分", true);
    } else if (!movesAvailable(grid)) {
      showOverlay("游戏结束", "本局得分 " + score, false);
    }
  }

  function computeMergeSlots(vals) {
    var slots = [];
    var slot = 0;
    for (var i = 0; i < vals.length; i++) {
      if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
        slots.push(slot);
        i++;
      }
      slot++;
    }
    return slots;
  }

  function hasValue(g, target) {
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        if (g[r][c] === target) return true;
      }
    }
    return false;
  }

  function movesAvailable(g) {
    if (cellsAvailable(g).length) return true;
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        if (c + 1 < SIZE && g[r][c] === g[r][c + 1]) return true;
        if (r + 1 < SIZE && g[r][c] === g[r + 1][c]) return true;
      }
    }
    return false;
  }

  function undo() {
    var prev = history.pop();
    if (!prev) return;
    grid = prev.grid;
    score = prev.score;
    mergedFlags = [];
    hideOverlay();
    render();
  }

  function showOverlay(title, desc, canContinue) {
    overlayTitle.textContent = title;
    overlayDesc.textContent = desc;
    continueBtn.hidden = !canContinue;
    overlay.hidden = false;
  }

  function hideOverlay() {
    overlay.hidden = true;
  }

  function render() {
    boardEl.innerHTML = "";
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        var v = grid[r][c];
        var div = document.createElement("div");
        div.className = v === 0 ? "tile empty" : "tile";
        if (v > 2048) div.className += " super";
        if (v !== 0) {
          div.setAttribute("data-v", String(v));
          div.textContent = String(v);
        }
        if (mergedFlags.indexOf(r + "," + c) !== -1) div.className += " pop";
        boardEl.appendChild(div);
      }
    }
    scoreEl.textContent = String(score);
    bestEl.textContent = String(best);
    undoBtn.disabled = history.length === 0;
  }

  // 键盘：方向键 / WASD
  var keyMap = {
    ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
    w: "up", s: "down", a: "left", d: "right",
    W: "up", S: "down", A: "left", D: "right"
  };

  document.addEventListener("keydown", function (e) {
    var dir = keyMap[e.key];
    if (!dir) return;
    e.preventDefault();
    if (!overlay.hidden && continueBtn.hidden && dir) {
      newGame();
      return;
    }
    move(dir);
  });

  // 触屏滑动
  boardEl.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) return;
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });

  boardEl.addEventListener("touchmove", function (e) {
    e.preventDefault();
  }, { passive: false });

  boardEl.addEventListener("touchend", function (e) {
    if (!touchStart) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - touchStart.x;
    var dy = t.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? "right" : "left");
    else move(dy > 0 ? "down" : "up");
  });

  // 鼠标拖动也可玩（桌面端方便测试）
  var mouseStart = null;
  boardEl.addEventListener("mousedown", function (e) {
    mouseStart = { x: e.clientX, y: e.clientY };
  });
  boardEl.addEventListener("mouseup", function (e) {
    if (!mouseStart) return;
    var dx = e.clientX - mouseStart.x;
    var dy = e.clientY - mouseStart.y;
    mouseStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? "right" : "left");
    else move(dy > 0 ? "down" : "up");
  });

  // 屏幕方向按钮
  Array.prototype.forEach.call(document.querySelectorAll("[data-dir]"), function (btn) {
    btn.addEventListener("click", function () {
      if (!overlay.hidden && continueBtn.hidden) newGame();
      move(btn.getAttribute("data-dir"));
      boardEl.focus({ preventScroll: true });
    });
  });

  document.getElementById("new-btn").addEventListener("click", newGame);
  document.getElementById("overlay-restart").addEventListener("click", newGame);
  undoBtn.addEventListener("click", function () { undo(); boardEl.focus({ preventScroll: true }); });
  continueBtn.addEventListener("click", function () {
    hideOverlay();
    boardEl.focus({ preventScroll: true });
  });

  newGame();
})();
