/* 彰銀 薪轉留存營運台：原生 SVG 圖表（S6，無外部套件） */
(function () {
  'use strict';

  var C = {
    red: '#C82B24',
    gray: '#8A94A3',
    ink: '#18202C',
    muted: '#5F6B7D',
    grid: '#E3E8EF',
    base: '#CDD5DF',
    ok: '#12805C'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }
  function pct(v, d) { return (v * 100).toFixed(d == null ? 0 : d) + '%'; }

  /* ---------- tooltip ---------- */
  function tip() { return document.getElementById('chart-tip'); }
  function showTip(html, x, y) {
    var t = tip();
    if (!t) return;
    t.innerHTML = html;
    t.hidden = false;
    var w = t.offsetWidth, h = t.offsetHeight;
    var left = x + 14, top = y - h - 10;
    if (left + w > window.innerWidth - 8) left = x - w - 14;
    if (top < 8) top = y + 16;
    t.style.left = left + 'px';
    t.style.top = top + 'px';
  }
  function hideTip() { var t = tip(); if (t) t.hidden = true; }

  /* 每個帶 data-tip 的元素：滑過顯示 tooltip */
  function bindTips(root) {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('[data-tip]'), function (el) {
      el.addEventListener('mousemove', function (e) { showTip(el.getAttribute('data-tip'), e.clientX, e.clientY); });
      el.addEventListener('mouseleave', hideTip);
    });
  }

  /* ---------- 發薪日後 30 天資金留存曲線 ---------- */
  function retentionCurve(curve) {
    var W = 760, H = 300, L = 44, R = 92, T = 16, B = 34;
    var pw = W - L - R, ph = H - T - B;
    var days = curve.days;
    var maxX = days[days.length - 1];
    var x = function (d) { return L + (d / maxX) * pw; };
    var y = function (v) { return T + (1 - v) * ph; };
    var out = [];
    out.push('<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="發薪日後 30 天資金留存曲線：參加者與未參加者比較">');
    [0, .25, .5, .75, 1].forEach(function (v) {
      out.push('<line class="' + (v === 0 ? 'ax-base' : 'ax-l') + '" x1="' + L + '" x2="' + (L + pw) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>');
      out.push('<text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + pct(v) + '</text>');
    });
    [0, 3, 7, 14, 21, 30].forEach(function (d) {
      out.push('<text x="' + x(d) + '" y="' + (H - 12) + '" text-anchor="middle">' + (d === 0 ? '入帳日' : '第 ' + d + ' 天') + '</text>');
    });
    // 72 小時標記
    out.push('<line x1="' + x(3) + '" x2="' + x(3) + '" y1="' + T + '" y2="' + (T + ph) + '" stroke="' + C.ink + '" stroke-dasharray="3 3" stroke-width="1"/>');
    out.push('<text x="' + (x(3) + 6) + '" y="' + (T + 12) + '" style="fill:' + C.ink + ';font-weight:600">72 小時</text>');

    function path(arr) {
      return arr.map(function (v, i) { return (i ? 'L' : 'M') + x(days[i]).toFixed(1) + ' ' + y(v).toFixed(1); }).join(' ');
    }
    out.push('<path d="' + path(curve.non_participants) + '" fill="none" stroke="' + C.gray + '" stroke-width="2" stroke-linejoin="round"/>');
    out.push('<path d="' + path(curve.participants) + '" fill="none" stroke="' + C.red + '" stroke-width="2" stroke-linejoin="round"/>');

    var p3 = curve.participants[3], n3 = curve.non_participants[3];
    out.push('<circle cx="' + x(3) + '" cy="' + y(p3) + '" r="4.5" fill="' + C.red + '" stroke="#fff" stroke-width="2"/>');
    out.push('<circle cx="' + x(3) + '" cy="' + y(n3) + '" r="4.5" fill="' + C.gray + '" stroke="#fff" stroke-width="2"/>');
    out.push('<text x="' + (x(3) + 8) + '" y="' + (y(p3) - 10) + '" text-anchor="start" style="fill:' + C.ink + ';font-weight:700;font-size:13px">' + pct(p3) + '</text>');
    out.push('<text x="' + (x(3) + 8) + '" y="' + (y(n3) + 20) + '" text-anchor="start" style="fill:' + C.ink + ';font-weight:700;font-size:13px">' + pct(n3) + '</text>');

    var pe = curve.participants[curve.participants.length - 1], ne = curve.non_participants[curve.non_participants.length - 1];
    out.push('<text x="' + (L + pw + 8) + '" y="' + (y(pe) + 4) + '" style="fill:' + C.ink + '">參加 ' + pct(pe) + '</text>');
    out.push('<text x="' + (L + pw + 8) + '" y="' + (y(ne) + 4) + '" style="fill:' + C.ink + '">未參加 ' + pct(ne) + '</text>');

    // hover 層
    out.push('<line class="cx-line" x1="0" x2="0" y1="' + T + '" y2="' + (T + ph) + '" stroke="' + C.muted + '" stroke-width="1" visibility="hidden"/>');
    out.push('<circle class="cx-p" r="4" fill="' + C.red + '" stroke="#fff" stroke-width="2" visibility="hidden"/>');
    out.push('<circle class="cx-n" r="4" fill="' + C.gray + '" stroke="#fff" stroke-width="2" visibility="hidden"/>');
    out.push('<rect class="cx-hit" x="' + L + '" y="' + T + '" width="' + pw + '" height="' + ph + '" fill="transparent"/>');
    out.push('</svg>');
    return { svg: out.join(''), geom: { W: W, L: L, pw: pw, maxX: maxX, x: x, y: y } };
  }

  function bindRetentionCurve(svg, curve, geom) {
    if (!svg) return;
    var hit = svg.querySelector('.cx-hit');
    var line = svg.querySelector('.cx-line');
    var cp = svg.querySelector('.cx-p');
    var cn = svg.querySelector('.cx-n');
    function hide() {
      [line, cp, cn].forEach(function (el) { el.setAttribute('visibility', 'hidden'); });
      hideTip();
    }
    hit.addEventListener('mousemove', function (e) {
      var box = svg.getBoundingClientRect();
      var sx = (e.clientX - box.left) * (geom.W / box.width);
      var d = Math.round(((sx - geom.L) / geom.pw) * geom.maxX);
      d = Math.max(0, Math.min(geom.maxX, d));
      var px = geom.x(d);
      line.setAttribute('x1', px); line.setAttribute('x2', px);
      cp.setAttribute('cx', px); cp.setAttribute('cy', geom.y(curve.participants[d]));
      cn.setAttribute('cx', px); cn.setAttribute('cy', geom.y(curve.non_participants[d]));
      [line, cp, cn].forEach(function (el) { el.setAttribute('visibility', 'visible'); });
      var gap = (curve.participants[d] - curve.non_participants[d]) * 100;
      showTip('<b>' + (d === 0 ? '入帳日' : '入帳後第 ' + d + ' 天') + '</b><br>參加馬拉松　' + pct(curve.participants[d], 1) +
        '<br>未參加　　　' + pct(curve.non_participants[d], 1) + '<br>差距 ' + gap.toFixed(1) + ' 個百分點', e.clientX, e.clientY);
    });
    hit.addEventListener('mouseleave', hide);
  }

  /* ---------- 補給站：玩過 vs 沒玩過 下一站留存（啞鈴圖） ---------- */
  function dumbbell(rows) {
    var rowH = 34, L = 150, R = 96, T = 26, W = 640;
    var H = T + rows.length * rowH + 28;
    var lo = 0.6, hi = 0.9;
    var pw = W - L - R;
    var x = function (v) { return L + (v - lo) / (hi - lo) * pw; };
    var out = ['<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="各補給站玩過與沒玩過的下一站留存率比較">'];
    [0.6, 0.7, 0.8, 0.9].forEach(function (v) {
      out.push('<line class="ax-l" x1="' + x(v) + '" x2="' + x(v) + '" y1="' + (T - 6) + '" y2="' + (H - 24) + '"/>');
      out.push('<text x="' + x(v) + '" y="' + (H - 8) + '" text-anchor="middle">' + pct(v) + '</text>');
    });
    rows.forEach(function (r, i) {
      var cy = T + i * rowH + rowH / 2;
      var a = x(r.next_station_not_played), b = x(r.next_station_played);
      var diff = (r.next_station_played - r.next_station_not_played) * 100;
      var tipHtml = '<b>' + esc(r.name) + '</b><br>玩過　 ' + pct(r.next_station_played, 0) + '<br>沒玩過 ' + pct(r.next_station_not_played, 0) + '<br>差距 +' + diff.toFixed(0) + ' 個百分點';
      out.push('<g data-tip="' + esc(tipHtml) + '">');
      out.push('<rect x="0" y="' + (cy - rowH / 2) + '" width="' + W + '" height="' + rowH + '" fill="transparent"/>');
      out.push('<text x="' + (L - 12) + '" y="' + (cy + 4) + '" text-anchor="end" style="fill:#18202C;font-size:13px">' + esc(r.name) + '</text>');
      out.push('<line x1="' + a + '" x2="' + b + '" y1="' + cy + '" y2="' + cy + '" stroke="' + C.base + '" stroke-width="2"/>');
      out.push('<circle cx="' + a + '" cy="' + cy + '" r="5" fill="' + C.gray + '" stroke="#fff" stroke-width="2"/>');
      out.push('<circle cx="' + b + '" cy="' + cy + '" r="5" fill="' + C.red + '" stroke="#fff" stroke-width="2"/>');
      out.push('<text x="' + (W - R + 10) + '" y="' + (cy + 4) + '" style="fill:#18202C;font-weight:600">+' + diff.toFixed(0) + ' 百分點</text>');
      out.push('</g>');
    });
    out.push('<text x="' + (W - R + 10) + '" y="' + (T - 10) + '">差距</text>');
    out.push('</svg>');
    return out.join('');
  }

  /* ---------- 抽屜：近 6 次發薪分帳 ---------- */
  function payHistory(hist, target) {
    var W = 420, H = 170, L = 50, R = 12, T = 16, B = 30;
    var pw = W - L - R, ph = H - T - B;
    var max = Math.max(target * 1.3, Math.max.apply(null, hist.map(function (h) { return h.amount; })));
    var y = function (v) { return T + (1 - v / max) * ph; };
    var bw = pw / hist.length;
    var out = ['<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="近 6 次發薪分帳金額">'];
    [0, target].forEach(function (v) {
      out.push('<line class="' + (v ? 'ax-l' : 'ax-base') + '" x1="' + L + '" x2="' + (L + pw) + '" y1="' + y(v) + '" y2="' + y(v) + '"' + (v ? ' stroke-dasharray="4 3" style="stroke:#18202C"' : '') + '/>');
      out.push('<text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + (v ? (v / 1000).toFixed(1) + 'k' : '0') + '</text>');
    });
    hist.forEach(function (h, i) {
      var cx = L + bw * i + bw / 2;
      var w = Math.min(34, bw - 14);
      var tipHtml = '<b>' + esc(h.label) + ' 發薪</b><br>' + (h.amount ? '分帳 ' + h.amount.toLocaleString('zh-TW') + ' 元' : '跳站（未分帳）') + '<br>配速 ' + target.toLocaleString('zh-TW') + ' 元';
      out.push('<g data-tip="' + esc(tipHtml) + '">');
      out.push('<rect x="' + (cx - bw / 2) + '" y="' + T + '" width="' + bw + '" height="' + ph + '" fill="transparent"/>');
      if (h.amount > 0) {
        var top = y(h.amount);
        var fill = h.amount >= target * 0.95 ? '#5C6B80' : '#A9B4C2';
        out.push('<path d="M' + (cx - w / 2) + ' ' + (T + ph) + 'V' + (top + 4) + 'q0 -4 4 -4h' + (w - 8) + 'q4 0 4 4V' + (T + ph) + 'Z" fill="' + fill + '"/>');
      } else {
        out.push('<text x="' + cx + '" y="' + (T + ph - 6) + '" text-anchor="middle" style="fill:' + C.red + ';font-weight:600">跳站</text>');
      }
      out.push('<text x="' + cx + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(h.label) + '</text>');
      out.push('</g>');
    });
    out.push('</svg>');
    return out.join('');
  }

  /* ---------- 優先名單涵蓋率（累積增益） ---------- */
  function gainCurve(gain, markAt) {
    var W = 280, H = 180, L = 40, R = 10, T = 12, B = 30;
    var pw = W - L - R, ph = H - T - B;
    var x = function (v) { return L + v * pw; };
    var y = function (v) { return T + (1 - v) * ph; };
    var out = ['<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="依風險排序後，陪跑名單比例與涵蓋會放棄者比例">'];
    [0, .5, 1].forEach(function (v) {
      out.push('<line class="' + (v ? 'ax-l' : 'ax-base') + '" x1="' + L + '" x2="' + (L + pw) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>');
      out.push('<text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + pct(v) + '</text>');
      out.push('<text x="' + x(v) + '" y="' + (H - 12) + '" text-anchor="middle">' + pct(v) + '</text>');
    });
    out.push('<line x1="' + x(0) + '" y1="' + y(0) + '" x2="' + x(1) + '" y2="' + y(1) + '" stroke="' + C.gray + '" stroke-dasharray="3 3"/>');
    out.push('<path d="' + gain.map(function (g, i) { return (i ? 'L' : 'M') + x(g.pct_contacted) + ' ' + y(g.pct_captured); }).join(' ') + '" fill="none" stroke="' + C.red + '" stroke-width="2"/>');
    var m = gain.filter(function (g) { return Math.abs(g.pct_contacted - markAt) < 1e-6; })[0];
    if (m) {
      out.push('<line x1="' + x(m.pct_contacted) + '" x2="' + x(m.pct_contacted) + '" y1="' + y(m.pct_captured) + '" y2="' + y(0) + '" stroke="' + C.ink + '" stroke-dasharray="2 3"/>');
      out.push('<circle cx="' + x(m.pct_contacted) + '" cy="' + y(m.pct_captured) + '" r="4.5" fill="' + C.red + '" stroke="#fff" stroke-width="2"/>');
      out.push('<text x="' + (x(m.pct_contacted) + 8) + '" y="' + (y(m.pct_captured) + 14) + '" style="fill:#18202C;font-weight:700">' + pct(m.pct_captured) + '</text>');
    }
    out.push('</svg>');
    return out.join('');
  }

  window.BankCharts = {
    retentionCurve: retentionCurve,
    bindRetentionCurve: bindRetentionCurve,
    dumbbell: dumbbell,
    payHistory: payHistory,
    gainCurve: gainCurve,
    bindTips: bindTips,
    hideTip: hideTip
  };
})();
