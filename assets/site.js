(function () {
  "use strict";

  var categories = window.CATEGORIES || { all: "全部" };
  var projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
  var currentFilter = "all";

  var grid = document.getElementById("project-grid");
  var filtersEl = document.getElementById("filters");
  var emptyEl = document.getElementById("empty-state");
  var yearEl = document.getElementById("year");

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function makeTag(text) {
    var span = document.createElement("span");
    span.className = "tag";
    span.textContent = "#" + text;
    return span;
  }

  function buildArt(item) {
    var art = document.createElement("div");
    art.className = "card-art";

    if (item.art === "2048") {
      var board = document.createElement("div");
      board.className = "mini-board";
      board.setAttribute("aria-hidden", "true");
      [["2", "t0"], ["0", "t2"], ["2", "t8"], ["4", "t16"]].forEach(function (pair) {
        var cell = document.createElement("div");
        cell.className = "mini-tile " + pair[1];
        cell.textContent = pair[0];
        board.appendChild(cell);
      });
      art.appendChild(board);
    } else {
      var label = document.createElement("span");
      label.className = "mini-tile";
      label.style.cssText = "width:48px;height:48px;border-radius:12px;font-size:20px;";
      label.setAttribute("aria-hidden", "true");
      label.textContent = item.art || (item.title || "?").slice(0, 1);
      art.appendChild(label);
    }
    return art;
  }

  function renderFilters() {
    if (!filtersEl) return;
    filtersEl.innerHTML = "";
    Object.keys(categories).forEach(function (key) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.textContent = categories[key];
      btn.setAttribute("aria-pressed", key === currentFilter ? "true" : "false");
      btn.addEventListener("click", function () {
        currentFilter = key;
        renderFilters();
        renderGrid();
      });
      filtersEl.appendChild(btn);
    });
  }

  function renderGrid() {
    if (!grid) return;
    grid.innerHTML = "";

    var list = projects.filter(function (item) {
      return currentFilter === "all" || item.category === currentFilter;
    });

    if (emptyEl) emptyEl.hidden = list.length !== 0;

    list.forEach(function (item) {
      var a = document.createElement("a");
      a.className = "card";
      a.href = item.url;
      a.setAttribute("aria-label", item.title + "：" + (item.desc || ""));

      a.appendChild(buildArt(item));

      var body = document.createElement("div");
      body.className = "card-body";

      var meta = document.createElement("div");
      meta.className = "card-meta";
      var cat = document.createElement("span");
      cat.textContent = categories[item.category] || "其他";
      meta.appendChild(cat);
      if (item.tags && item.tags[0]) meta.appendChild(makeTag(item.tags[0]));

      var h3 = document.createElement("h3");
      h3.textContent = item.title;

      var p = document.createElement("p");
      p.textContent = item.desc || "";

      var cta = document.createElement("span");
      cta.className = "card-cta";
      cta.textContent = "打开 →";

      body.appendChild(meta);
      body.appendChild(h3);
      body.appendChild(p);
      body.appendChild(cta);

      a.appendChild(body);
      grid.appendChild(a);
    });
  }

  renderFilters();
  renderGrid();
})();
