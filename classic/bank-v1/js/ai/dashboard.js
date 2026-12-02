/* 柴寶島 理財馬拉松營運與陪跑平台 Controller (S6) */
(function () {
  'use strict';

  var SCENARIO_ORDER = ['wealth', 'travel', 'house', 'car'];
  var SCENARIO_LABELS = {
    wealth: '存錢與財富累積',
    travel: '出國旅遊',
    house: '買房置產',
    car: '買車計畫'
  };
  var SCENARIO_SHORT = {
    wealth: '存錢',
    travel: '出國',
    house: '買房',
    car: '買車'
  };
  var SCENARIO_COLORS = {
    wealth: '#1D4ED8',
    travel: '#0D9488',
    house: '#D97706',
    car: '#7C3AED'
  };
  var SCENARIO_ROUTES = {
    wealth: ['savings', 'credit', 'invest', 'loan'],
    travel: ['savings', 'insure', 'fx', 'credit'],
    house: ['savings', 'loan', 'insure', 'trust'],
    car: ['savings', 'loan', 'insure', 'payment']
  };
  var BASE_ID_TO_SCENARIO = {
    'student-first-pot': 'wealth',
    'travel-japan': 'travel',
    'office-car-downpayment': 'car',
    'engineer-home-downpayment': 'house'
  };
  var CLUSTER_META = {
    stable: { name: '穩定型', color: '#12805C', cls: 'ok', strategy: '維持柴寶週報肯定與下一站主線學習邀請，強化正向習慣。' },
    sprint_stall: { name: '衝刺後停滯', color: '#C82B24', cls: 'danger', strategy: '第 2 個月記帳下滑即介入：建議彈性調降月目標 15–25%，搭配每週提醒。' },
    catch_up: { name: '落後追趕', color: '#1D4ED8', cls: 'info', strategy: '前期達標率偏低但仍持續記帳：以預算分類引導與階段里程碑鼓勵為主。' }
  };
  var TIER_META = {
    low: { label: '低風險（穩定陪跑）', shortLabel: '低風險', cls: 'ok', color: '#12805C' },
    mid: { label: '中風險（提醒關懷）', shortLabel: '中風險', cls: 'warn', color: '#D97706' },
    high: { label: '高風險（主動陪跑）', shortLabel: '高風險', cls: 'danger', color: '#C82B24' }
  };

  var state = {
    tab: 'overview',
    funnelScenario: 'all',
    sankeyScenario: 'all',
    radarScenario: 'all',
    tierFilter: 'all',
    scenarioFilter: 'all',
    expandedUid: null,
    analytics: null,
    metrics: null,
    clusters: null,
    modelLR: null,
    profiles: [],
    featureSpec: [],
    featureSpecMap: {}
  };

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  };
  var pct = function (v, d) {
    if (d === undefined) d = 1;
    return (v == null || isNaN(v)) ? '—' : (Number(v) * 100).toFixed(d) + '%';
  };
  var fmtNum = function (v) {
    return (v == null || isNaN(v)) ? '—' : Number(v).toLocaleString('zh-TW');
  };
  var fmtScore = function (v) {
    return (v == null || isNaN(v)) ? '—' : Number(v).toFixed(3);
  };
  var pad2 = function (n) { return String(n).padStart(2, '0'); };
  var formatLocalYmd = function (d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  };

  /* ================= Live Local Runner Scoring ================= */
  function loadLatestMarathonPlan() {
    try {
      var raw = localStorage.getItem('sb_marathon_saved_plans_v1');
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      var list = Array.isArray(parsed) ? parsed : Object.keys(parsed).map(function (k) { return parsed[k]; });
      var valid = list.filter(function (p) {
        return p && typeof p === 'object' && Number(p.monthlySavingsTarget || 0) > 0;
      });
      if (!valid.length) return null;
      valid.sort(function (a, b) {
        return Number(b.updatedAt || 0) - Number(a.updatedAt || 0);
      });
      return valid[0];
    } catch (e) {
      return null;
    }
  }

  function resolveScenario(plan, quest) {
    if (plan && plan.baseId && Object.prototype.hasOwnProperty.call(BASE_ID_TO_SCENARIO, plan.baseId)) {
      return BASE_ID_TO_SCENARIO[plan.baseId];
    }
    if (plan && plan.scenario && SCENARIO_LABELS[plan.scenario]) {
      return plan.scenario;
    }
    if (quest && quest.scenario && SCENARIO_LABELS[quest.scenario]) {
      return quest.scenario;
    }
    return 'wealth';
  }

  function evaluateLocalRunner() {
    if (!state.modelLR || !window.AIFeatures || !window.AIScore || !window.AIRules) {
      return { status: 'loading' };
    }
    try {
      var rawState = localStorage.getItem('shibao-v1');
      var saved = rawState ? JSON.parse(rawState) : null;
      var plan = loadLatestMarathonPlan();

      var ledger = (saved && saved.ledger && typeof saved.ledger === 'object') ? saved.ledger : null;
      var entries = (ledger && Array.isArray(ledger.entries)) ? ledger.entries : [];
      if (!plan || entries.length === 0) {
        return {
          status: 'empty',
          hasPlan: Boolean(plan),
          entryCount: entries.length
        };
      }

      var quest = (saved && saved.quest && typeof saved.quest === 'object') ? saved.quest : {};
      var consentData = Boolean(saved && saved.consent && saved.consent.data);
      var scenario = resolveScenario(plan, quest);

      var nowDate = new Date();
      var todayDate = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate());
      var todayStr = formatLocalYmd(todayDate);

      var origStart = plan.startDate || todayStr;
      var origParts = String(origStart).slice(0, 10).split('-');
      var effectiveStart = origStart;
      var isRollingWindow = false;
      if (origParts.length === 3) {
        var origUtc = Date.UTC(parseInt(origParts[0], 10), parseInt(origParts[1], 10) - 1, parseInt(origParts[2], 10));
        var todayUtc = Date.UTC(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
        var elapsedDays = Math.floor((todayUtc - origUtc) / 86400000);
        if (!isNaN(elapsedDays) && elapsedDays > 59) {
          var winStart = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() - 59);
          effectiveStart = formatLocalYmd(winStart);
          isRollingWindow = true;
        }
      }

      var planInput = {
        monthlySavingsTarget: Number(plan.monthlySavingsTarget || 0),
        totalMonths: Number(plan.totalMonths || 12),
        startDate: effectiveStart,
        scenario: scenario
      };

      var features = window.AIFeatures.dropoutFeatures({
        ledger: ledger,
        quest: quest,
        consent: { service: consentData },
        plan: planInput,
        now: todayStr
      });

      var scored = window.AIScore.dropoutScore(features, state.modelLR);
      var ruleScore = window.AIRules.ruleDropoutScore(features);
      var topReasons = window.AIExplain
        ? window.AIExplain.extractTopReasons(scored.contributions, 3)
        : [];
      var actions = window.AIExplain
        ? window.AIExplain.coachingActionsForProfile(scored.tier, features)
        : [];
      var shibaMsg = (window.AINarrate && window.AINarrate.coachingMessage)
        ? window.AINarrate.coachingMessage(scored.tier, scenario, features)
        : '';

      return {
        status: 'ready',
        account: (saved && saved.account) || 'local',
        planTitle: plan.title || SCENARIO_LABELS[scenario],
        scenario: scenario,
        monthlyTarget: Number(plan.monthlySavingsTarget || 0),
        totalMonths: Number(plan.totalMonths || 12),
        origStartDate: origStart,
        effectiveStartDate: effectiveStart,
        todayStr: todayStr,
        isRollingWindow: isRollingWindow,
        entryCount: entries.length,
        consentService: consentData,
        features: features,
        score: scored.score,
        tier: scored.tier,
        ruleScore: ruleScore,
        topReasons: topReasons,
        actions: actions,
        shibaMsg: shibaMsg
      };
    } catch (e) {
      console.error('evaluateLocalRunner error:', e);
      return { status: 'empty', hasPlan: false, entryCount: 0 };
    }
  }

  /* ================= SVG Chart Builders ================= */

  function buildSankeySvg(sankey, highlightScenario) {
    if (!sankey || !Array.isArray(sankey.nodes) || !Array.isArray(sankey.links)) {
      return '<div class="mi-empty">無航線資料</div>';
    }
    var W = 980, H = 550;
    var colX = [148, 490, 815];
    var nodeW = 16;
    var topPad = 36, botPad = 24;
    var usableH = H - topPad - botPad;

    var nodeMap = {};
    sankey.nodes.forEach(function (n) {
      nodeMap[n.id] = { id: n.id, label: n.label, inVal: 0, outVal: 0 };
    });
    sankey.links.forEach(function (lk) {
      if (nodeMap[lk.source]) nodeMap[lk.source].outVal += lk.value;
      if (nodeMap[lk.target]) nodeMap[lk.target].inVal += lk.value;
    });
    Object.keys(nodeMap).forEach(function (id) {
      nodeMap[id].value = Math.max(nodeMap[id].inVal, nodeMap[id].outVal);
    });

    var leftIds = ['sc_wealth', 'sc_travel', 'sc_house', 'sc_car'];
    var midIds = [
      'st_wealth_4', 'st_wealth_3', 'st_wealth_2', 'st_wealth_1',
      'st_travel_4', 'st_travel_3', 'st_travel_2', 'st_travel_1',
      'st_house_4', 'st_house_3', 'st_house_2', 'st_house_1',
      'st_car_4', 'st_car_3', 'st_car_2', 'st_car_1',
      'st_none'
    ].filter(function (id) { return Boolean(nodeMap[id]); });
    var rightIds = ['out_running', 'out_dropout'];

    function layoutColumn(ids, x, gap) {
      var totalVal = ids.reduce(function (acc, id) { return acc + (nodeMap[id] ? nodeMap[id].value : 0); }, 0);
      var totalGap = gap * Math.max(0, ids.length - 1);
      var scale = (usableH - totalGap) / Math.max(1, totalVal);
      var y = topPad;
      ids.forEach(function (id) {
        var n = nodeMap[id];
        if (!n) return;
        var h = Math.max(8, n.value * scale);
        n.x = x;
        n.y = y;
        n.h = h;
        n.outCursor = y;
        n.inCursor = y;
        y += h + gap;
      });
      // Normalize slightly if min-height pushed past bottom
      var endY = y - gap;
      if (endY > H - botPad && endY > topPad) {
        var factor = usableH / (endY - topPad);
        ids.forEach(function (id) {
          var n = nodeMap[id];
          n.y = topPad + (n.y - topPad) * factor;
          n.h = Math.max(6, n.h * factor);
          n.outCursor = n.y;
          n.inCursor = n.y;
        });
      }
    }

    layoutColumn(leftIds, colX[0], 18);
    layoutColumn(midIds, colX[1], 7);
    layoutColumn(rightIds, colX[2], 24);

    function nodeColor(id) {
      if (id.indexOf('wealth') !== -1) return SCENARIO_COLORS.wealth;
      if (id.indexOf('travel') !== -1) return SCENARIO_COLORS.travel;
      if (id.indexOf('house') !== -1) return SCENARIO_COLORS.house;
      if (id.indexOf('car') !== -1) return SCENARIO_COLORS.car;
      if (id === 'st_none') return '#64748B';
      if (id === 'out_running') return '#12805C';
      if (id === 'out_dropout') return '#C82B24';
      return '#64748B';
    }

    function linkMatchesScenario(lk, sc) {
      if (!sc || sc === 'all') return true;
      if (lk.source === 'sc_' + sc) return true;
      if (lk.source.indexOf('st_' + sc + '_') === 0) return true;
      if (lk.source === 'st_none' && sc !== 'all') return false;
      return false;
    }

    // Order links cleanly so ribbons do not cross unnecessarily
    var midOrder = {};
    midIds.forEach(function (id, i) { midOrder[id] = i; });
    var leftOrder = { sc_wealth: 0, sc_travel: 1, sc_house: 2, sc_car: 3 };
    var rightOrder = { out_running: 0, out_dropout: 1 };

    var sortedLinks = sankey.links.slice().sort(function (a, b) {
      var sa = leftOrder[a.source] !== undefined ? leftOrder[a.source] : (10 + (midOrder[a.source] || 0));
      var sb = leftOrder[b.source] !== undefined ? leftOrder[b.source] : (10 + (midOrder[b.source] || 0));
      if (sa !== sb) return sa - sb;
      var ta = midOrder[a.target] !== undefined ? midOrder[a.target] : (100 + (rightOrder[a.target] || 0));
      var tb = midOrder[b.target] !== undefined ? midOrder[b.target] : (100 + (rightOrder[b.target] || 0));
      return ta - tb;
    });

    var linkPaths = sortedLinks.map(function (lk) {
      var src = nodeMap[lk.source];
      var dst = nodeMap[lk.target];
      if (!src || !dst) return '';
      var hSrc = (lk.value / Math.max(1, src.value)) * src.h;
      var hDst = (lk.value / Math.max(1, dst.value)) * dst.h;
      var y0 = src.outCursor;
      var y1 = dst.inCursor;
      src.outCursor += hSrc;
      dst.inCursor += hDst;

      var x0 = src.x + nodeW;
      var x1 = dst.x;
      var mx = (x0 + x1) / 2;
      var d = [
        'M', x0.toFixed(1), y0.toFixed(1),
        'C', mx.toFixed(1), y0.toFixed(1), mx.toFixed(1), y1.toFixed(1), x1.toFixed(1), y1.toFixed(1),
        'L', x1.toFixed(1), (y1 + hDst).toFixed(1),
        'C', mx.toFixed(1), (y1 + hDst).toFixed(1), mx.toFixed(1), (y0 + hSrc).toFixed(1), x0.toFixed(1), (y0 + hSrc).toFixed(1),
        'Z'
      ].join(' ');

      var col = (lk.target === 'out_dropout') ? '#C82B24' : (lk.target === 'out_running' ? '#12805C' : nodeColor(lk.source));
      var active = linkMatchesScenario(lk, highlightScenario);
      var opacity = highlightScenario === 'all' ? '0.28' : (active ? '0.58' : '0.07');
      var share = pct(lk.value / Math.max(1, src.value), 1);

      return '<path d="' + d + '" fill="' + col + '" fill-opacity="' + opacity + '">' +
        '<title>' + esc(src.label) + ' → ' + esc(dst.label) + '：' + fmtNum(lk.value) + ' 人（占來源 ' + share + '）</title>' +
        '</path>';
    }).join('');

    var totalAll = leftIds.reduce(function (acc, id) { return acc + (nodeMap[id] ? nodeMap[id].value : 0); }, 0);

    var nodeRects = leftIds.concat(midIds, rightIds).map(function (id) {
      var n = nodeMap[id];
      if (!n) return '';
      var col = nodeColor(id);
      var isLeft = leftIds.indexOf(id) !== -1;
      var isRight = rightIds.indexOf(id) !== -1;
      var midY = n.y + n.h / 2;

      var labelEl = '';
      if (isLeft) {
        labelEl = '<text x="' + (n.x - 8).toFixed(1) + '" y="' + (midY - 3).toFixed(1) + '" text-anchor="end" font-size="12" font-weight="800" fill="#18202C">' + esc(n.label) + '</text>' +
          '<text x="' + (n.x - 8).toFixed(1) + '" y="' + (midY + 12).toFixed(1) + '" text-anchor="end" font-size="11" fill="#64748B">' + fmtNum(n.value) + ' 人 (' + pct(n.value / totalAll, 1) + ')</text>';
      } else if (isRight) {
        labelEl = '<text x="' + (n.x + nodeW + 8).toFixed(1) + '" y="' + (midY - 4).toFixed(1) + '" text-anchor="start" font-size="12.5" font-weight="800" fill="' + col + '">' + esc(n.label) + '</text>' +
          '<text x="' + (n.x + nodeW + 8).toFixed(1) + '" y="' + (midY + 12).toFixed(1) + '" text-anchor="start" font-size="11.5" font-weight="700" fill="#475569">' + fmtNum(n.value) + ' 人 (' + pct(n.value / totalAll, 1) + ')</text>';
      } else {
        labelEl = '<text x="' + (n.x + nodeW + 6).toFixed(1) + '" y="' + (midY + 3.5).toFixed(1) + '" text-anchor="start" font-size="10.5" font-weight="700" fill="#1E293B">' + esc(n.label) + ' (' + fmtNum(n.value) + ')</text>';
      }

      return '<g>' +
        '<rect x="' + n.x.toFixed(1) + '" y="' + n.y.toFixed(1) + '" width="' + nodeW + '" height="' + n.h.toFixed(1) + '" rx="3" fill="' + col + '">' +
        '<title>' + esc(n.label) + '：' + fmtNum(n.value) + ' 人</title></rect>' +
        labelEl +
        '</g>';
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="理財馬拉松航線 Sankey 圖">' +
      '<text x="' + (colX[0] + nodeW / 2) + '" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#475569">① 選擇情境</text>' +
      '<text x="' + (colX[1] + nodeW / 2) + '" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#475569">② 最遠完成主線站</text>' +
      '<text x="' + (colX[2] + nodeW / 2) + '" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#475569">③ 第 6 月狀態</text>' +
      linkPaths +
      nodeRects +
      '</svg>';
  }

  function buildMonthlyHitRateSvg(rows) {
    if (!Array.isArray(rows) || !rows.length) return '<div class="mi-empty">無逐月資料</div>';
    var W = 680, H = 285;
    var padL = 48, padR = 96, padT = 20, padB = 38;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var xOf = function (m) { return padL + ((m - 1) / 11) * plotW; };
    var yOf = function (v) { return padT + (1 - Math.max(0, Math.min(1, v))) * plotH; };

    var grid = [0, 0.25, 0.5, 0.75, 1.0].map(function (v) {
      var y = yOf(v);
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#E2E8F0" stroke-dasharray="' + (v === 0 ? '' : '3 3') + '"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#64748B">' + Math.round(v * 100) + '%</text>';
    }).join('');

    var xLabels = rows.map(function (r) {
      var x = xOf(r.month);
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle" font-size="11" fill="#64748B">M' + r.month + '</text>';
    }).join('');

    // Mark Month 2 (Day 60 snapshot)
    var xM2 = xOf(2);
    var snapLine = '<line x1="' + xM2.toFixed(1) + '" y1="' + padT + '" x2="' + xM2.toFixed(1) + '" y2="' + (H - padB) + '" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="4 4"/>' +
      '<text x="' + (xM2 + 4).toFixed(1) + '" y="' + (padT + 12) + '" font-size="10.5" font-weight="700" fill="#64748B">第 60 天快照</text>';

    var seriesKeys = ['stable', 'catch_up', 'sprint_stall'];
    var paths = seriesKeys.map(function (key) {
      var meta = CLUSTER_META[key];
      var d = rows.map(function (r, idx) {
        return (idx === 0 ? 'M' : 'L') + xOf(r.month).toFixed(1) + ',' + yOf(r[key]).toFixed(1);
      }).join(' ');
      var dots = rows.map(function (r) {
        return '<circle cx="' + xOf(r.month).toFixed(1) + '" cy="' + yOf(r[key]).toFixed(1) + '" r="3.4" fill="#fff" stroke="' + meta.color + '" stroke-width="2">' +
          '<title>' + meta.name + ' 第 ' + r.month + ' 月達標率：' + pct(r[key], 1) + '</title></circle>';
      }).join('');
      var last = rows[rows.length - 1];
      var endY = yOf(last[key]);
      var endLbl = '<text x="' + (W - padR + 8) + '" y="' + (endY + 4).toFixed(1) + '" font-size="11.5" font-weight="800" fill="' + meta.color + '">' + meta.name + ' ' + pct(last[key], 0) + '</text>';
      return '<path d="' + d + '" fill="none" stroke="' + meta.color + '" stroke-width="2.6" stroke-linejoin="round"/>' + dots + endLbl;
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="各分群逐月達標率折線圖">' +
      grid + snapLine + paths + xLabels +
      '</svg>';
  }

  function buildRiskHistogramSvg(bins) {
    if (!Array.isArray(bins) || !bins.length) return '<div class="mi-empty">無風險分布資料</div>';
    var W = 880, H = 290;
    var padL = 52, padR = 54, padT = 26, padB = 42;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var maxN = Math.max.apply(null, bins.map(function (b) { return b.n; }).concat([100]));
    var yMaxN = Math.ceil(maxN / 50) * 50;

    var xOfScore = function (s) { return padL + s * plotW; };
    var yOfN = function (n) { return padT + (1 - n / yMaxN) * plotH; };
    var yOfRate = function (r) { return padT + (1 - Math.max(0, Math.min(1, r))) * plotH; };

    // Subtle tier backgrounds
    var bgZones = [
      { lo: 0.0, hi: 0.2, fill: '#ECFDF5', lbl: '低風險 <0.20' },
      { lo: 0.2, hi: 0.5, fill: '#FFFBEB', lbl: '中風險 0.20–0.50' },
      { lo: 0.5, hi: 1.0, fill: '#FEF2F2', lbl: '高風險 ≥0.50' }
    ].map(function (z) {
      var x0 = xOfScore(z.lo), w = xOfScore(z.hi) - x0;
      return '<rect x="' + x0.toFixed(1) + '" y="' + padT + '" width="' + w.toFixed(1) + '" height="' + plotH + '" fill="' + z.fill + '"/>' +
        '<text x="' + (x0 + w / 2).toFixed(1) + '" y="' + (padT + 14) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#64748B">' + z.lbl + '</text>';
    }).join('');

    // Horizontal grid
    var grid = [0, 0.25, 0.5, 0.75, 1.0].map(function (frac) {
      var y = padT + (1 - frac) * plotH;
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#CBD5E1" stroke-opacity="0.55" stroke-dasharray="3 3"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#64748B">' + Math.round(frac * yMaxN) + '</text>' +
        '<text x="' + (W - padR + 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="start" font-size="11" fill="#1E293B">' + Math.round(frac * 100) + '%</text>';
    }).join('');

    // Bars
    var bars = bins.map(function (b) {
      var x0 = xOfScore(b.lo) + 2;
      var bw = Math.max(4, xOfScore(b.hi) - xOfScore(b.lo) - 4);
      var y = yOfN(b.n);
      var h = (padT + plotH) - y;
      var mid = (b.lo + b.hi) / 2;
      var fill = mid < 0.2 ? '#34D399' : (mid < 0.5 ? '#FBBF24' : '#F87171');
      return '<rect x="' + x0.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(1, h).toFixed(1) + '" rx="3" fill="' + fill + '" fill-opacity="0.78">' +
        '<title>分數區間 [' + b.lo.toFixed(2) + ', ' + b.hi.toFixed(2) + ')：' + b.n + ' 人｜實際流失率 ' + pct(b.actual_rate, 1) + '</title></rect>';
    }).join('');

    // Overlaid actual dropout rate polyline
    var lineD = bins.map(function (b, idx) {
      var cx = xOfScore((b.lo + b.hi) / 2);
      var cy = yOfRate(b.actual_rate);
      return (idx === 0 ? 'M' : 'L') + cx.toFixed(1) + ',' + cy.toFixed(1);
    }).join(' ');
    var dots = bins.map(function (b) {
      var cx = xOfScore((b.lo + b.hi) / 2);
      var cy = yOfRate(b.actual_rate);
      return '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="3.8" fill="#1E293B" stroke="#fff" stroke-width="1.5">' +
        '<title>[' + b.lo.toFixed(2) + ', ' + b.hi.toFixed(2) + ') 實際流失率：' + pct(b.actual_rate, 1) + ' (n=' + b.n + ')</title></circle>';
    }).join('');

    // Tier dividers at 0.20 and 0.50
    var dividers = [0.2, 0.5].map(function (t) {
      var x = xOfScore(t);
      return '<line x1="' + x.toFixed(1) + '" y1="' + padT + '" x2="' + x.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="#475569" stroke-width="1.2" stroke-dasharray="4 3"/>';
    }).join('');

    // X ticks
    var xTicks = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0].map(function (v) {
      var x = xOfScore(v);
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 18) + '" text-anchor="middle" font-size="11" fill="#64748B">' + v.toFixed(1) + '</text>';
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="流失風險分數分布與實際流失率">' +
      bgZones + grid + bars + dividers +
      '<path d="' + lineD + '" fill="none" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>' +
      dots + xTicks +
      '<text x="' + (padL + plotW / 2) + '" y="' + (H - 3) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">流失風險分數（校準後）</text>' +
      '<text x="14" y="' + (padT + plotH / 2) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#64748B" transform="rotate(-90 14 ' + (padT + plotH / 2) + ')">測試集人數</text>' +
      '<text x="' + (W - 12) + '" y="' + (padT + plotH / 2) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#1E293B" transform="rotate(90 ' + (W - 12) + ' ' + (padT + plotH / 2) + ')">實際流失率</text>' +
      '</svg>';
  }

  function buildRadarSvg(radar, activeScenario) {
    if (!radar || !Array.isArray(radar.axes) || !Array.isArray(radar.series)) {
      return '<div class="mi-empty">無雷達圖資料</div>';
    }
    var W = 500, H = 420;
    var cx = W / 2, cy = H / 2 + 6;
    var R = 148;
    var n = radar.axes.length;

    function pt(idx, val) {
      var angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
      var r = (Math.max(0, Math.min(100, val)) / 100) * R;
      return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
    }

    var rings = [20, 40, 60, 80, 100].map(function (lv) {
      var pts = radar.axes.map(function (_, i) {
        var p = pt(i, lv);
        return p.x.toFixed(1) + ',' + p.y.toFixed(1);
      }).join(' ');
      var lblP = pt(0, lv);
      return '<polygon points="' + pts + '" fill="none" stroke="#CBD5E1" stroke-width="' + (lv === 100 ? '1.3' : '0.9') + '" stroke-dasharray="' + (lv === 100 ? '' : '3 3') + '"/>' +
        '<text x="' + (lblP.x + 4).toFixed(1) + '" y="' + (lblP.y + 3).toFixed(1) + '" font-size="9.5" fill="#94A3B8">' + lv + '</text>';
    }).join('');

    var spokes = radar.axes.map(function (ax, i) {
      var edge = pt(i, 100);
      var lbl = pt(i, 118);
      var anchor = Math.abs(lbl.x - cx) < 12 ? 'middle' : (lbl.x > cx ? 'start' : 'end');
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + edge.x.toFixed(1) + '" y2="' + edge.y.toFixed(1) + '" stroke="#CBD5E1" stroke-width="1"/>' +
        '<text x="' + lbl.x.toFixed(1) + '" y="' + (lbl.y + 4).toFixed(1) + '" text-anchor="' + anchor + '" font-size="12" font-weight="800" fill="#1E293B">' + esc(ax.label) + '</text>';
    }).join('');

    // Draw inactive series first so active series sits on top
    var orderedSeries = radar.series.slice().sort(function (a, b) {
      var aOn = (a.scenario === activeScenario) ? 1 : 0;
      var bOn = (b.scenario === activeScenario) ? 1 : 0;
      return aOn - bOn;
    });

    var polys = orderedSeries.map(function (s) {
      var col = SCENARIO_COLORS[s.scenario] || '#1D4ED8';
      var isAll = (activeScenario === 'all');
      var isOn = isAll || (s.scenario === activeScenario);
      var pts = s.values.map(function (v, i) {
        var p = pt(i, v);
        return p.x.toFixed(1) + ',' + p.y.toFixed(1);
      }).join(' ');
      var fillOp = isAll ? '0.10' : (isOn ? '0.24' : '0.03');
      var strokeOp = isAll ? '0.92' : (isOn ? '1.0' : '0.22');
      var strokeW = isOn ? '2.5' : '1.4';
      var dots = isOn ? s.values.map(function (v, i) {
        var p = pt(i, v);
        return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.6" fill="' + col + '" stroke="#fff" stroke-width="1.3">' +
          '<title>' + esc(s.label) + '・' + esc(radar.axes[i].label) + '：' + v.toFixed(1) + ' 分</title></circle>';
      }).join('') : '';

      return '<polygon points="' + pts + '" fill="' + col + '" fill-opacity="' + fillOp + '" stroke="' + col + '" stroke-opacity="' + strokeOp + '" stroke-width="' + strokeW + '" stroke-linejoin="round"/>' + dots;
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="各情境 8 島掌握度雷達圖">' +
      rings + spokes + polys +
      '</svg>';
  }

  function buildSparklineSvg(values, color, maxY, unit, refLine) {
    var W = 220, H = 96;
    var padL = 32, padR = 8, padT = 10, padB = 22;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var xOf = function (i) { return padL + (i / Math.max(1, values.length - 1)) * plotW; };
    var yOf = function (v) { return padT + (1 - Math.max(0, Math.min(maxY, v)) / maxY) * plotH; };

    var refSvg = '';
    if (refLine !== undefined && refLine !== null) {
      var ry = yOf(refLine);
      refSvg = '<line x1="' + padL + '" y1="' + ry.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + ry.toFixed(1) + '" stroke="#94A3B8" stroke-width="1" stroke-dasharray="3 3"/>';
    }

    var d = values.map(function (v, i) {
      return (i === 0 ? 'M' : 'L') + xOf(i).toFixed(1) + ',' + yOf(v).toFixed(1);
    }).join(' ');
    var areaD = d + ' L' + xOf(values.length - 1).toFixed(1) + ',' + (padT + plotH).toFixed(1) +
      ' L' + xOf(0).toFixed(1) + ',' + (padT + plotH).toFixed(1) + ' Z';

    var firstV = values[0], lastV = values[values.length - 1];
    var fmtVal = function (v) { return unit === '%' ? Math.round(v * 100) + '%' : v.toFixed(1); };

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img">' +
      '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (W - padR) + '" y2="' + (padT + plotH) + '" stroke="#CBD5E1"/>' +
      refSvg +
      '<path d="' + areaD + '" fill="' + color + '" fill-opacity="0.12"/>' +
      '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="' + xOf(0).toFixed(1) + '" cy="' + yOf(firstV).toFixed(1) + '" r="2.8" fill="' + color + '"/>' +
      '<circle cx="' + xOf(values.length - 1).toFixed(1) + '" cy="' + yOf(lastV).toFixed(1) + '" r="2.8" fill="' + color + '"/>' +
      '<text x="' + (padL - 4) + '" y="' + (padT + 4) + '" text-anchor="end" font-size="9.5" fill="#94A3B8">' + (unit === '%' ? Math.round(maxY * 100) + '%' : maxY) + '</text>' +
      '<text x="' + (padL - 4) + '" y="' + (padT + plotH + 2) + '" text-anchor="end" font-size="9.5" fill="#94A3B8">0</text>' +
      '<text x="' + padL + '" y="' + (H - 5) + '" font-size="9.5" fill="#64748B">M1: ' + fmtVal(firstV) + '</text>' +
      '<text x="' + (W - padR) + '" y="' + (H - 5) + '" text-anchor="end" font-size="9.5" font-weight="700" fill="' + color + '">M12: ' + fmtVal(lastV) + '</text>' +
      '</svg>';
  }

  function buildClusterOverlaySvg(clusters, field, maxY, unit, refLine) {
    var W = 540, H = 225;
    var padL = 46, padR = 16, padT = 18, padB = 32;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var xOf = function (m) { return padL + ((m - 1) / 11) * plotW; };
    var yOf = function (v) { return padT + (1 - Math.max(0, Math.min(maxY, v)) / maxY) * plotH; };

    var ticks = [0, 0.25, 0.5, 0.75, 1.0].map(function (f) {
      var val = f * maxY;
      var y = yOf(val);
      var txt = unit === '%' ? Math.round(val * 100) + '%' : Math.round(val) + '天';
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#E2E8F0" stroke-dasharray="3 3"/>' +
        '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#64748B">' + txt + '</text>';
    }).join('');

    var refSvg = '';
    if (refLine !== undefined && refLine !== null) {
      var ry = yOf(refLine);
      refSvg = '<line x1="' + padL + '" y1="' + ry.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + ry.toFixed(1) + '" stroke="#475569" stroke-width="1.1" stroke-dasharray="5 4"/>' +
        '<text x="' + (W - padR - 4) + '" y="' + (ry - 5).toFixed(1) + '" text-anchor="end" font-size="10" font-weight="700" fill="#475569">100% 達標線</text>';
    }

    var xLabels = [];
    for (var m = 1; m <= 12; m++) {
      xLabels.push('<text x="' + xOf(m).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10.5" fill="#64748B">M' + m + '</text>');
    }

    var lines = clusters.map(function (c) {
      var meta = CLUSTER_META[c.key] || { name: c.name, color: '#1D4ED8' };
      var arr = (c.monthly && c.monthly[field]) || [];
      var d = arr.map(function (v, idx) {
        return (idx === 0 ? 'M' : 'L') + xOf(idx + 1).toFixed(1) + ',' + yOf(v).toFixed(1);
      }).join(' ');
      var dots = arr.map(function (v, idx) {
        var fmtV = unit === '%' ? (v * 100).toFixed(1) + '%' : v.toFixed(1) + ' 天';
        return '<circle cx="' + xOf(idx + 1).toFixed(1) + '" cy="' + yOf(v).toFixed(1) + '" r="3" fill="#fff" stroke="' + meta.color + '" stroke-width="1.8">' +
          '<title>' + esc(c.name) + ' M' + (idx + 1) + '：' + fmtV + '</title></circle>';
      }).join('');
      return '<path d="' + d + '" fill="none" stroke="' + meta.color + '" stroke-width="2.4" stroke-linejoin="round"/>' + dots;
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img">' + ticks + refSvg + lines + xLabels.join('') + '</svg>';
  }

  function buildPrAucComparisonSvg(models, baseRate) {
    var W = 520, H = 216;
    var padL = 136, padR = 54, padT = 22, padB = 46;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var xOf = function (v) { return padL + Math.max(0, Math.min(1, v)) * plotW; };
    var grid = [0, 0.2, 0.4, 0.6, 0.8, 1.0].map(function (v) {
      var x = xOf(v);
      return '<line x1="' + x.toFixed(1) + '" y1="' + padT + '" x2="' + x.toFixed(1) + '" y2="' + (H - padB) + '" stroke="#E2E8F0" stroke-dasharray="3 3"/>' +
        '<text x="' + x.toFixed(1) + '" y="' + (H - 26) + '" text-anchor="middle" font-size="11" fill="#64748B">' + v.toFixed(1) + '</text>';
    }).join('');

    var baseX = xOf(baseRate);
    var baseLine = '<line x1="' + baseX.toFixed(1) + '" y1="' + padT + '" x2="' + baseX.toFixed(1) + '" y2="' + (H - padB) + '" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="4 3"/>' +
      '<text x="' + (baseX + 4).toFixed(1) + '" y="' + (padT + 11) + '" font-size="10" font-weight="700" fill="#64748B">基準率 ' + baseRate.toFixed(3) + '</text>';

    var colors = { rule: '#64748B', lr_cal: '#C82B24', xgb: '#1D4ED8' };
    var stepH = plotH / Math.max(1, models.length);
    var rowsSvg = models.map(function (m, i) {
      var cy = padT + stepH * (i + 0.5);
      var col = colors[m.id] || '#1D4ED8';
      var xVal = xOf(m.pr_auc);
      var xLo = xOf(m.ci_lo);
      var xHi = xOf(m.ci_hi);
      var barH = 18;
      var isDeployed = m.id === 'lr_cal';
      return '<text x="' + (padL - 10) + '" y="' + (cy + 4).toFixed(1) + '" text-anchor="end" font-size="12" font-weight="' + (isDeployed ? '900' : '700') + '" fill="' + (isDeployed ? '#C82B24' : '#1E293B') + '">' + esc(m.label) + '</text>' +
        '<rect x="' + padL + '" y="' + (cy - barH / 2).toFixed(1) + '" width="' + Math.max(2, xVal - padL).toFixed(1) + '" height="' + barH + '" rx="4" fill="' + col + '" fill-opacity="' + (isDeployed ? '0.88' : '0.68') + '"/>' +
        '<line x1="' + xLo.toFixed(1) + '" y1="' + cy.toFixed(1) + '" x2="' + xHi.toFixed(1) + '" y2="' + cy.toFixed(1) + '" stroke="#0F172A" stroke-width="2.2"/>' +
        '<line x1="' + xLo.toFixed(1) + '" y1="' + (cy - 5).toFixed(1) + '" x2="' + xLo.toFixed(1) + '" y2="' + (cy + 5).toFixed(1) + '" stroke="#0F172A" stroke-width="2"/>' +
        '<line x1="' + xHi.toFixed(1) + '" y1="' + (cy - 5).toFixed(1) + '" x2="' + xHi.toFixed(1) + '" y2="' + (cy + 5).toFixed(1) + '" stroke="#0F172A" stroke-width="2"/>' +
        '<circle cx="' + xVal.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="3.5" fill="#fff" stroke="#0F172A" stroke-width="1.8"><title>' + esc(m.label) + ' PR-AUC: ' + m.pr_auc.toFixed(4) + ' (95% CI [' + m.ci_lo.toFixed(4) + ', ' + m.ci_hi.toFixed(4) + '])</title></circle>' +
        '<text x="' + (xHi + 7).toFixed(1) + '" y="' + (cy + 4).toFixed(1) + '" font-size="11.5" font-weight="800" fill="#0F172A">' + m.pr_auc.toFixed(3) + '</text>';
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="三模型 PR-AUC 與 95% 信賴區間比較">' +
      grid + baseLine + rowsSvg +
      '<text x="' + (padL + plotW / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">PR-AUC（附 95% Bootstrap 信賴區間誤差棒）</text>' +
      '</svg>';
  }

  function buildGainSvg(gain) {
    if (!Array.isArray(gain) || !gain.length) return '<div class="mi-empty">無增益曲線資料</div>';
    var W = 460, H = 275;
    var padL = 48, padR = 20, padT = 20, padB = 42;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var xOf = function (v) { return padL + v * plotW; };
    var yOf = function (v) { return padT + (1 - v) * plotH; };

    var grid = [0, 0.2, 0.4, 0.6, 0.8, 1.0].map(function (v) {
      var x = xOf(v), y = yOf(v);
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#E2E8F0" stroke-dasharray="3 3"/>' +
        '<line x1="' + x.toFixed(1) + '" y1="' + padT + '" x2="' + x.toFixed(1) + '" y2="' + (H - padB) + '" stroke="#E2E8F0" stroke-dasharray="3 3"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#64748B">' + Math.round(v * 100) + '%</text>' +
        '<text x="' + x.toFixed(1) + '" y="' + (H - 22) + '" text-anchor="middle" font-size="10.5" fill="#64748B">' + Math.round(v * 100) + '%</text>';
    }).join('');

    var pathD = gain.map(function (pt, idx) {
      return (idx === 0 ? 'M' : 'L') + xOf(pt.pct_contacted).toFixed(1) + ',' + yOf(pt.pct_captured).toFixed(1);
    }).join(' ');
    var areaD = pathD + ' L' + xOf(1).toFixed(1) + ',' + yOf(0).toFixed(1) + ' L' + xOf(0).toFixed(1) + ',' + yOf(0).toFixed(1) + ' Z';

    var dots = gain.map(function (pt) {
      return '<circle cx="' + xOf(pt.pct_contacted).toFixed(1) + '" cy="' + yOf(pt.pct_captured).toFixed(1) + '" r="3.6" fill="#1D4ED8" stroke="#fff" stroke-width="1.4">' +
        '<title>前 ' + pct(pt.pct_contacted, 0) + ' 高風險跑者 → 涵蓋 ' + pct(pt.pct_captured, 1) + ' 實際流失者</title></circle>';
    }).join('');

    // Highlight 30% mark
    var p30 = gain.find(function (p) { return Math.abs(p.pct_contacted - 0.3) < 0.01; });
    var callout = '';
    if (p30) {
      var cx30 = xOf(p30.pct_contacted), cy30 = yOf(p30.pct_captured);
      callout = '<line x1="' + cx30.toFixed(1) + '" y1="' + cy30.toFixed(1) + '" x2="' + cx30.toFixed(1) + '" y2="' + yOf(0).toFixed(1) + '" stroke="#1D4ED8" stroke-width="1.2" stroke-dasharray="3 3"/>' +
        '<line x1="' + padL + '" y1="' + cy30.toFixed(1) + '" x2="' + cx30.toFixed(1) + '" y2="' + cy30.toFixed(1) + '" stroke="#1D4ED8" stroke-width="1.2" stroke-dasharray="3 3"/>' +
        '<rect x="' + (cx30 + 8).toFixed(1) + '" y="' + (cy30 - 14).toFixed(1) + '" width="156" height="22" rx="6" fill="#EBF2FF" stroke="#BFDBFE"/>' +
        '<text x="' + (cx30 + 16).toFixed(1) + '" y="' + (cy30 + 1).toFixed(1) + '" font-size="11" font-weight="800" fill="#1D4ED8">前 30% 涵蓋 ' + pct(p30.pct_captured, 1) + ' 流失</text>';
    }

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="累積增益曲線">' +
      grid +
      '<line x1="' + xOf(0) + '" y1="' + yOf(0) + '" x2="' + xOf(1) + '" y2="' + yOf(1) + '" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="5 4"/>' +
      '<path d="' + areaD + '" fill="#1D4ED8" fill-opacity="0.10"/>' +
      '<path d="' + pathD + '" fill="none" stroke="#1D4ED8" stroke-width="2.6"/>' +
      callout + dots +
      '<text x="' + (padL + plotW / 2) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">依風險排序之陪跑觸及比例</text>' +
      '<text x="14" y="' + (padT + plotH / 2) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#475569" transform="rotate(-90 14 ' + (padT + plotH / 2) + ')">涵蓋實際流失者比例</text>' +
      '<text x="' + (W - padR - 6) + '" y="' + (H - padB - 8) + '" text-anchor="end" font-size="10.5" fill="#64748B">--- 隨機基準線</text>' +
      '</svg>';
  }

  function buildCalibrationSvg(cal) {
    if (!Array.isArray(cal) || !cal.length) return '<div class="mi-empty">無校準資料</div>';
    var W = 460, H = 275;
    var padL = 48, padR = 20, padT = 20, padB = 42;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var xOf = function (v) { return padL + v * plotW; };
    var yOf = function (v) { return padT + (1 - v) * plotH; };

    var grid = [0, 0.2, 0.4, 0.6, 0.8, 1.0].map(function (v) {
      var x = xOf(v), y = yOf(v);
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#E2E8F0" stroke-dasharray="3 3"/>' +
        '<line x1="' + x.toFixed(1) + '" y1="' + padT + '" x2="' + x.toFixed(1) + '" y2="' + (H - padB) + '" stroke="#E2E8F0" stroke-dasharray="3 3"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#64748B">' + v.toFixed(1) + '</text>' +
        '<text x="' + x.toFixed(1) + '" y="' + (H - 22) + '" text-anchor="middle" font-size="10.5" fill="#64748B">' + v.toFixed(1) + '</text>';
    }).join('');

    var pathD = cal.map(function (b, idx) {
      return (idx === 0 ? 'M' : 'L') + xOf(b.pred).toFixed(1) + ',' + yOf(b.obs).toFixed(1);
    }).join(' ');
    var maxN = Math.max.apply(null, cal.map(function (b) { return b.n; }).concat([1]));
    var dots = cal.map(function (b) {
      var r = 3.5 + (b.n / maxN) * 3.5;
      return '<circle cx="' + xOf(b.pred).toFixed(1) + '" cy="' + yOf(b.obs).toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#12805C" fill-opacity="0.88" stroke="#fff" stroke-width="1.4">' +
        '<title>第 ' + b.bin + ' 組 (n=' + b.n + ')：校準分數均值 ' + b.pred.toFixed(3) + '｜實際流失率 ' + pct(b.obs, 1) + '</title></circle>';
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Platt 校準圖">' +
      grid +
      '<line x1="' + xOf(0) + '" y1="' + yOf(0) + '" x2="' + xOf(1) + '" y2="' + yOf(1) + '" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="5 4"/>' +
      '<path d="' + pathD + '" fill="none" stroke="#12805C" stroke-width="2.5"/>' +
      dots +
      '<text x="' + (padL + plotW / 2) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">分箱平均流失風險分數（校準後）</text>' +
      '<text x="14" y="' + (padT + plotH / 2) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#475569" transform="rotate(-90 14 ' + (padT + plotH / 2) + ')">實際第 6 月前流失率</text>' +
      '<text x="' + (padL + 10) + '" y="' + (padT + 16) + '" font-size="10.5" font-weight="700" fill="#12805C">● 校準 LR（圓點大小代表人數）</text>' +
      '<text x="' + (W - padR - 6) + '" y="' + (H - padB - 8) + '" text-anchor="end" font-size="10.5" fill="#64748B">--- 理想對角線</text>' +
      '</svg>';
  }

  function buildFeatureWeightsSvg(weights) {
    if (!Array.isArray(weights) || !weights.length) return '<div class="mi-empty">無特徵權重資料</div>';
    var rowH = 26;
    var padL = 176, padR = 64, padT = 24, padB = 28;
    var W = 820;
    var H = padT + weights.length * rowH + padB;
    var plotW = W - padL - padR;
    var maxAbs = Math.max.apply(null, weights.map(function (w) { return Math.abs(w.weight); }).concat([0.5]));
    var axisMax = Math.ceil(maxAbs * 5) / 5; // round up to 0.2
    var zeroX = padL + plotW / 2;
    var xOf = function (v) { return zeroX + (v / axisMax) * (plotW / 2); };

    var grid = [-axisMax, -axisMax / 2, 0, axisMax / 2, axisMax].map(function (v) {
      var x = xOf(v);
      return '<line x1="' + x.toFixed(1) + '" y1="' + padT + '" x2="' + x.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + (v === 0 ? '#64748B' : '#E2E8F0') + '" stroke-width="' + (v === 0 ? '1.3' : '1') + '" stroke-dasharray="' + (v === 0 ? '' : '3 3') + '"/>' +
        '<text x="' + x.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10.5" fill="#64748B">' + (v > 0 ? '+' : '') + v.toFixed(1) + '</text>';
    }).join('');

    var rows = weights.map(function (w, i) {
      var y = padT + i * rowH;
      var cy = y + rowH / 2;
      var isPos = w.weight >= 0;
      var x0 = isPos ? zeroX : xOf(w.weight);
      var bw = Math.max(2, Math.abs(xOf(w.weight) - zeroX));
      var col = isPos ? '#C82B24' : '#12805C';
      var valX = isPos ? (x0 + bw + 6) : (x0 - 6);
      var anchor = isPos ? 'start' : 'end';
      return '<text x="' + (padL - 10) + '" y="' + (cy + 4).toFixed(1) + '" text-anchor="end" font-size="11.5" font-weight="700" fill="#1E293B">' + esc(w.label) + '</text>' +
        '<rect x="' + x0.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (rowH - 10) + '" rx="3" fill="' + col + '" fill-opacity="0.85">' +
        '<title>' + esc(w.label) + ' (' + esc(w.feature) + ')：標準化權重 ' + (isPos ? '+' : '') + w.weight.toFixed(4) + '</title></rect>' +
        '<text x="' + valX.toFixed(1) + '" y="' + (cy + 4).toFixed(1) + '" text-anchor="' + anchor + '" font-size="11" font-weight="800" fill="' + col + '">' + (isPos ? '+' : '') + w.weight.toFixed(3) + '</text>';
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="特徵權重圖">' +
      '<text x="' + (zeroX - 10) + '" y="14" text-anchor="end" font-size="11" font-weight="800" fill="#12805C">← 負權重（降低流失風險）</text>' +
      '<text x="' + (zeroX + 10) + '" y="14" text-anchor="start" font-size="11" font-weight="800" fill="#C82B24">正權重（提高流失風險）→</text>' +
      grid + rows +
      '</svg>';
  }

  /* ================= Tab 1: 營運總覽 ================= */
  function computeWeightedAvgHitRate() {
    var A = state.analytics;
    var C = state.clusters;
    if (!A || !Array.isArray(A.monthly_hit_rate) || !C || !Array.isArray(C.clusters)) return null;
    var shareByKey = {};
    C.clusters.forEach(function (c) { shareByKey[c.key] = Number(c.share || 0); });
    var sum = 0;
    A.monthly_hit_rate.forEach(function (row) {
      sum += (Number(row.stable || 0) * (shareByKey.stable || 0)) +
        (Number(row.sprint_stall || 0) * (shareByKey.sprint_stall || 0)) +
        (Number(row.catch_up || 0) * (shareByKey.catch_up || 0));
    });
    return sum / Math.max(1, A.monthly_hit_rate.length);
  }

  function renderOverview() {
    var el = $('#panel-overview');
    var A = state.analytics;
    var M = state.metrics;
    if (!A || !M) {
      el.innerHTML = '<div class="mi-empty">分析資料載入中…</div>';
      return;
    }

    var totalRunners = (A.funnel[0] && A.funnel[0].n) || 0;
    var m6Stage = A.funnel.find(function (s) { return s.stage.indexOf('第 6 月') !== -1; }) || A.funnel[4];
    var m1HitStage = A.funnel.find(function (s) { return s.stage.indexOf('第 1 月達標') !== -1; }) || A.funnel[2];
    var avgHitRate = computeWeightedAvgHitRate();

    var funnelList = (state.funnelScenario === 'all')
      ? A.funnel
      : ((A.funnel_by_scenario && A.funnel_by_scenario[state.funnelScenario]) || A.funnel);

    var funnelRows = funnelList.map(function (st, idx) {
      var isGoalStage = st.stage === '達成目標';
      var notEligible = isGoalStage && st.eligible === 0;
      var barW = notEligible ? 0 : Math.max(2, st.rate * 100);
      var fillCls = idx === 4 ? 'ok' : (idx === 2 ? 'warn' : (isGoalStage ? 'ok' : ''));
      var valHtml = notEligible
        ? '—<small>目標月數 &gt; 12 個月</small>'
        : (fmtNum(st.n) + ' 人（' + pct(st.rate, 1) + '）' +
          (isGoalStage && st.eligible ? '<small>限目標 ≤ 12 月・母體 ' + fmtNum(st.eligible) + ' 人</small>' : ''));
      return '<div class="mi-funnel-row">' +
        '<span class="mi-bar-lbl">' + (idx + 1) + '. ' + esc(st.stage) + '</span>' +
        '<div class="mi-bar-track"><div class="mi-bar-fill ' + fillCls + '" style="width:' + barW.toFixed(1) + '%"></div></div>' +
        '<span class="mi-bar-val">' + valHtml + '</span>' +
        '</div>';
    }).join('');

    var scenarioPills = function (active, attr) {
      var opts = [{ id: 'all', label: '全部情境' }].concat(SCENARIO_ORDER.map(function (id) {
        return { id: id, label: SCENARIO_SHORT[id] };
      }));
      return '<div class="mi-pills" role="group">' + opts.map(function (o) {
        return '<button type="button" class="mi-pill ' + (active === o.id ? 'on' : '') + '" ' + attr + '="' + o.id + '">' + esc(o.label) + '</button>';
      }).join('') + '</div>';
    };

    el.innerHTML =
      '<div class="mi-sec-head">' +
        '<div>' +
          '<h2>營運總覽</h2>' +
          '<p>追蹤理財馬拉松從報名、記帳、主線學習到第 6 個月留存的整體健康度（合成資料 n=' + fmtNum(totalRunners) + '）</p>' +
        '</div>' +
        '<span class="mi-badge info">第 60 天快照 → 預測第 180 天前放棄</span>' +
      '</div>' +

      '<div class="mi-kpis">' +
        '<div class="mi-kpi">' +
          '<div class="mi-kpi-l">合成跑者數</div>' +
          '<div class="mi-kpi-v">' + fmtNum(totalRunners) + '</div>' +
          '<div class="mi-kpi-s">4 大人生情境・12 個月模擬</div>' +
        '</div>' +
        '<div class="mi-kpi">' +
          '<div class="mi-kpi-l">第 6 月留存率</div>' +
          '<div class="mi-kpi-v" style="color:var(--ok)">' + pct(m6Stage ? m6Stage.rate : 0, 1) + '</div>' +
          '<div class="mi-kpi-s">' + fmtNum(m6Stage ? m6Stage.n : 0) + ' 人第 6 月仍在跑</div>' +
        '</div>' +
        '<div class="mi-kpi">' +
          '<div class="mi-kpi-l">平均達標率</div>' +
          '<div class="mi-kpi-v">' + pct(avgHitRate != null ? avgHitRate : (m1HitStage ? m1HitStage.rate : 0), 1) + '</div>' +
          '<div class="mi-kpi-s">12 月加權平均｜第 1 月 ' + pct(m1HitStage ? m1HitStage.rate : 0, 1) + '</div>' +
        '</div>' +
        '<div class="mi-kpi">' +
          '<div class="mi-kpi-l">第 6 月前流失基準率 (Base Rate)</div>' +
          '<div class="mi-kpi-v" style="color:var(--chb-red)">' + pct(M.base_rate, 1) + '</div>' +
          '<div class="mi-kpi-s">測試集 n=' + fmtNum(M.n_test) + ' 實際放棄占比</div>' +
        '</div>' +
      '</div>' +

      '<div class="mi-grid-2">' +
        '<div class="mi-card">' +
          '<div class="mi-card-head">' +
            '<div>' +
              '<h3>馬拉松漏斗</h3>' +
              '<p class="mi-card-sub">各階段留存與達標比例；「第 1 月達標」僅看首月結餘，未達標者仍可持續跑馬拉松</p>' +
            '</div>' +
            scenarioPills(state.funnelScenario, 'data-funnel-sc') +
          '</div>' +
          '<div class="mi-bars">' + funnelRows + '</div>' +
        '</div>' +

        '<div class="mi-card">' +
          '<div class="mi-card-head">' +
            '<div>' +
              '<h3>各分群逐月達標率</h3>' +
              '<p class="mi-card-sub">衝刺後停滯群在第 2 個月出現斷崖下跌，落後追趕群則逐月穩步爬升</p>' +
            '</div>' +
          '</div>' +
          '<div class="mi-legend">' +
            '<span class="mi-legend-item"><span class="mi-dot" style="background:#12805C"></span>穩定型</span>' +
            '<span class="mi-legend-item"><span class="mi-dot" style="background:#1D4ED8"></span>落後追趕</span>' +
            '<span class="mi-legend-item"><span class="mi-dot" style="background:#C82B24"></span>衝刺後停滯</span>' +
          '</div>' +
          '<div class="mi-svg-box">' + buildMonthlyHitRateSvg(A.monthly_hit_rate) + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="mi-card">' +
        '<div class="mi-card-head">' +
          '<div>' +
            '<h3>馬拉松航線流向（情境 → 最遠主線站 → 第 6 月狀態）</h3>' +
            '<p class="mi-card-sub">完成愈多主線學習站，第 6 月仍在跑的比例顯著提高；尚未完成第 1 站者有 70.6% 於第 6 月前放棄</p>' +
          '</div>' +
          scenarioPills(state.sankeyScenario, 'data-sankey-sc') +
        '</div>' +
        '<div class="mi-svg-box">' + buildSankeySvg(A.sankey, state.sankeyScenario) + '</div>' +
      '</div>';

    $$('[data-funnel-sc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.funnelScenario = btn.getAttribute('data-funnel-sc');
        renderOverview();
      });
    });
    $$('[data-sankey-sc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.sankeyScenario = btn.getAttribute('data-sankey-sc');
        renderOverview();
      });
    });
  }

  /* ================= Tab 2: 陪跑名單 ================= */
  function renderLiveRunnerCardHtml() {
    var live = evaluateLocalRunner();
    if (live.status === 'loading') {
      return '<div class="mi-card"><div class="mi-empty">即時評分模組載入中…</div></div>';
    }
    if (live.status === 'empty') {
      return '<div class="mi-card mi-live-card">' +
        '<div class="mi-card-head">' +
          '<div>' +
            '<h3>目前裝置上的跑者（本機即時評分）</h3>' +
            '<p class="mi-card-sub">自動讀取本機瀏覽器記帳與馬拉松計畫，即時計算流失風險分數（校準後）</p>' +
          '</div>' +
          '<button type="button" class="mi-link-btn" id="btn-refresh-live">↻ 重新偵測</button>' +
        '</div>' +
        '<div class="mi-empty">' +
          '<p>先到 app 選馬拉松計畫並記幾筆帳</p>' +
          '<a class="mi-link-btn primary" href="app.html">前往柴寶島 App →</a>' +
        '</div>' +
      '</div>';
    }

    var tm = TIER_META[live.tier] || TIER_META.mid;
    var f = live.features;
    var reasonsHtml = live.topReasons.map(function (r) {
      var isUp = r.contribution >= 0;
      var valTxt = window.AIExplain ? window.AIExplain.formatFeatureValue(r.feature, f[r.feature]) : '';
      return '<li class="mi-reason-item">' +
        '<span><b>' + esc(r.label) + '</b>' + (valTxt && r.feature.indexOf('scenario_') !== 0 ? ' <small style="color:var(--ink-3)">(' + esc(valTxt) + ')</small>' : '') + '</span>' +
        '<span class="mi-reason-contrib ' + (isUp ? 'up' : 'down') + '">' + (isUp ? '+' : '') + r.contribution.toFixed(3) + (isUp ? ' ↑風險' : ' ↓風險') + '</span>' +
      '</li>';
    }).join('');

    var actionsHtml = live.actions.map(function (act) {
      return '<li>' + esc(act) + '</li>';
    }).join('');

    var windowNote = live.isRollingWindow
      ? ('近 60 天滾動視窗（' + live.effectiveStartDate + ' ～ ' + live.todayStr + '）｜原計畫起始 ' + live.origStartDate)
      : ('觀察視窗：' + live.effectiveStartDate + ' ～ ' + live.todayStr);

    return '<div class="mi-card mi-live-card tier-' + esc(live.tier) + '" id="mi-live-runner-card">' +
      '<div class="mi-card-head">' +
        '<div>' +
          '<h3>目前裝置上的跑者：' + esc(live.planTitle) + '</h3>' +
          '<p class="mi-card-sub">' + esc(windowNote) + '｜累計記帳 ' + fmtNum(live.entryCount) + ' 筆｜月目標 NT$ ' + fmtNum(live.monthlyTarget) + '</p>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' +
          '<span class="mi-badge info">' + esc(SCENARIO_LABELS[live.scenario] || live.scenario) + '</span>' +
          '<span class="mi-badge ' + (live.consentService ? 'ok' : 'muted') + '">' + (live.consentService ? '✓ 已同意陪跑服務' : '未開啟陪跑服務') + '</span>' +
          '<button type="button" class="mi-link-btn" id="btn-refresh-live">↻ 重新計算</button>' +
        '</div>' +
      '</div>' +

      '<div class="mi-live-top">' +
        '<div class="mi-score-box">' +
          '<div class="mi-score-lbl">流失風險分數（校準後）</div>' +
          '<div class="mi-score-val ' + tm.cls + '" id="mi-live-score">' + fmtScore(live.score) + '</div>' +
          '<div><span class="mi-badge ' + tm.cls + '" id="mi-live-tier">' + esc(tm.label) + '</span></div>' +
          '<div class="mi-score-meta">規則基準對照：' + fmtScore(live.ruleScore) + '｜在 App 記帳後切回即自動更新</div>' +
        '</div>' +

        '<div class="mi-live-cols">' +
          '<div class="mi-subbox">' +
            '<h4>前 3 影響原因（校準 LR 貢獻度）</h4>' +
            '<ul class="mi-reason-list">' + reasonsHtml + '</ul>' +
          '</div>' +
          '<div class="mi-subbox">' +
            '<h4>建議陪跑動作（D020 陪跑專用）</h4>' +
            '<ul class="mi-action-list">' + actionsHtml + '</ul>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="mi-mini-stats">' +
        '<div class="mi-mini-stat"><b>前 30 天記帳</b><span>' + f.log_days_m1 + ' 天</span></div>' +
        '<div class="mi-mini-stat"><b>近 30 天記帳</b><span>' + f.log_days_m2 + ' 天</span></div>' +
        '<div class="mi-mini-stat"><b>距最後記帳</b><span>' + f.days_since_last_log + ' 天</span></div>' +
        '<div class="mi-mini-stat"><b>近期儲蓄達成</b><span>' + pct(f.save_ratio_m2, 0) + '</span></div>' +
        '<div class="mi-mini-stat"><b>主線學習完成</b><span>' + f.main_modules_done + ' / 4 站</span></div>' +
        '<div class="mi-mini-stat"><b>消費預算設定</b><span>' + (f.has_budget ? '已設定' : '未設定') + '</span></div>' +
      '</div>' +

      (live.shibaMsg
        ? '<div class="mi-shiba-note"><span>🐕</span><span>' + esc(live.shibaMsg) + '</span></div>'
        : '') +
    '</div>';
  }

  function refreshLiveRunnerCard() {
    if (state.tab !== 'coaching') return;
    var slot = $('#mi-live-slot');
    if (!slot) return;
    slot.innerHTML = renderLiveRunnerCardHtml();
    var btn = $('#btn-refresh-live');
    if (btn) btn.addEventListener('click', refreshLiveRunnerCard);
  }

  function renderCoaching() {
    var el = $('#panel-coaching');
    var A = state.analytics;
    if (!A || !A.risk) {
      el.innerHTML = '<div class="mi-empty">陪跑名單資料載入中…</div>';
      return;
    }

    // D020 Governance Gate Check before rendering coaching list
    var gate = window.AIRules ? window.AIRules.dropoutUsageAllowed('coaching') : { allowed: false, rule: 'MISSING', reason: '缺少規則引擎' };
    if (!gate || !gate.allowed) {
      el.innerHTML = '<div class="mi-card"><div class="mi-empty">D020 規則閘門未放行：' + esc(gate && gate.reason) + '</div></div>';
      return;
    }

    var tierCards = A.risk.tiers.map(function (t) {
      var tm = TIER_META[t.tier] || TIER_META.mid;
      return '<div class="mi-tier-card ' + esc(t.tier) + '">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
          '<h3 style="margin:0">' + esc(t.label) + '</h3>' +
          '<span class="mi-badge ' + tm.cls + '">[' + t.lo.toFixed(2) + ', ' + t.hi.toFixed(2) + (t.tier === 'high' ? ']' : ')') + '</span>' +
        '</div>' +
        '<div class="mi-tier-stats">' +
          '<div><b>測試集人數</b><span>' + fmtNum(t.n) + '</span></div>' +
          '<div><b>跑者占比</b><span>' + pct(t.share, 1) + '</span></div>' +
          '<div><b>實際流失率</b><span style="color:' + tm.color + '">' + pct(t.actual_rate, 1) + '</span></div>' +
        '</div>' +
        '<div style="font-size:11.5px;font-weight:800;color:var(--ink-3);margin-bottom:6px">建議陪跑動作</div>' +
        '<ul class="mi-action-list">' + (t.actions || []).map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' +
      '</div>';
    }).join('');

    var filtered = state.profiles.filter(function (p) {
      if (state.tierFilter !== 'all' && p.tier !== state.tierFilter) return false;
      if (state.scenarioFilter !== 'all' && p.scenario !== state.scenarioFilter) return false;
      return true;
    });

    var featOrder = [
      'log_days_m1', 'log_days_m2', 'hit_m1', 'hit_m2',
      'save_ratio_m1', 'save_ratio_m2', 'save_slope', 'days_since_last_log',
      'main_modules_done', 'quiz_avg', 'has_budget', 'consent_service',
      'target_months', 'scenario'
    ];

    var rowsHtml = filtered.map(function (p) {
      var tm = TIER_META[p.tier] || TIER_META.mid;
      var cm = CLUSTER_META[p.cluster] || { name: p.cluster, cls: 'muted' };
      var isOpen = state.expandedUid === p.uid;
      var reasonsBrief = (p.top_reasons || []).map(function (r) {
        return esc(r.label) + ' (' + (r.contribution >= 0 ? '+' : '') + Number(r.contribution).toFixed(2) + ')';
      }).join('、');

      var mainRow = '<tr class="mi-row-click ' + (isOpen ? 'open' : '') + '" data-uid="' + esc(p.uid) + '">' +
        '<td><code>' + esc(p.uid) + '</code></td>' +
        '<td>' + esc(SCENARIO_LABELS[p.scenario] || p.scenario) + '</td>' +
        '<td><span class="mi-badge ' + cm.cls + '">' + esc(cm.name) + '</span></td>' +
        '<td class="num"><b>' + fmtScore(p.score) + '</b></td>' +
        '<td><span class="mi-badge ' + tm.cls + '">' + esc(tm.shortLabel) + '</span></td>' +
        '<td class="wrap">' + reasonsBrief + '</td>' +
        '<td class="num" style="color:var(--info);font-weight:700">' + (isOpen ? '收合 ▴' : '展開 ▾') + '</td>' +
      '</tr>';

      if (!isOpen) return mainRow;

      var featChips = featOrder.map(function (k) {
        var spec = state.featureSpecMap[k];
        var lbl = (spec && spec.label) || (window.AIExplain ? window.AIExplain.getFeatureLabel(k) : k);
        var valStr = window.AIExplain ? window.AIExplain.formatFeatureValue(k, p.features[k]) : String(p.features[k]);
        return '<div class="mi-feat-chip" title="' + esc(spec ? spec.desc : '') + '"><b>' + esc(lbl) + '</b><span>' + esc(valStr) + '</span></div>';
      }).join('');

      var actItems = (p.actions || []).map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('');
      var detailRow = '<tr class="mi-detail-row"><td colspan="7">' +
        '<div class="mi-detail-grid">' +
          '<div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;gap:8px;flex-wrap:wrap">' +
              '<b style="font-size:12.5px">第 60 天快照特徵（14 項）</b>' +
              '<span class="mi-badge ' + (p.actual_dropout ? 'danger' : 'ok') + '">合成測試實際結果：' + (p.actual_dropout ? '第 6 月前放棄' : '第 6 月仍在跑') + '</span>' +
            '</div>' +
            '<div class="mi-feat-grid">' + featChips + '</div>' +
          '</div>' +
          '<div>' +
            '<b style="display:block;font-size:12.5px;margin-bottom:8px">個人化陪跑動作（D020）</b>' +
            '<ul class="mi-action-list">' + actItems + '</ul>' +
          '</div>' +
        '</div>' +
      '</td></tr>';

      return mainRow + detailRow;
    }).join('');

    el.innerHTML =
      '<div class="mi-d020-bar" role="note">' +
        '<div class="mi-d020-text">🛡️ <span>流失風險分數只用於陪跑（D020），不得用於行銷或產品推薦</span></div>' +
        '<span class="mi-badge ok" title="' + esc(gate.reason) + '">✓ 閘門核准：' + esc(gate.rule) + '</span>' +
      '</div>' +

      '<div id="mi-live-slot">' + renderLiveRunnerCardHtml() + '</div>' +

      '<div class="mi-sec-head">' +
        '<div>' +
          '<h2>陪跑名單與風險分級</h2>' +
          '<p>以第 60 天記帳與學習行為計算流失風險分數（校準後），依三個級距配置陪跑資源（合成測試集 n=' + fmtNum(state.metrics ? state.metrics.n_test : 3000) + '）</p>' +
        '</div>' +
      '</div>' +

      '<div class="mi-card">' +
        '<h3>流失風險分數分布與實際流失率</h3>' +
        '<p class="mi-card-sub">長條為各分數區間測試集人數（左軸），折線為該區間實際第 6 月前放棄比例（右軸），驗證分數排序單調遞增</p>' +
        '<div class="mi-legend">' +
          '<span class="mi-legend-item"><span class="mi-dot" style="background:#34D399"></span>低風險人數</span>' +
          '<span class="mi-legend-item"><span class="mi-dot" style="background:#FBBF24"></span>中風險人數</span>' +
          '<span class="mi-legend-item"><span class="mi-dot" style="background:#F87171"></span>高風險人數</span>' +
          '<span class="mi-legend-item"><span class="mi-dot" style="background:#1E293B;border-radius:99px"></span>實際第 6 月前流失率</span>' +
        '</div>' +
        '<div class="mi-svg-box">' + buildRiskHistogramSvg(A.risk.bins) + '</div>' +
      '</div>' +

      '<div class="mi-grid-3">' + tierCards + '</div>' +

      '<div class="mi-card">' +
        '<div class="mi-card-head">' +
          '<div>' +
            '<h3>樣本跑者陪跑清單（共 ' + filtered.length + ' / ' + state.profiles.length + ' 筆合成測試樣本）</h3>' +
            '<p class="mi-card-sub">點擊任一列即可展開完整 14 項行為特徵與客製化陪跑動作</p>' +
          '</div>' +
        '</div>' +
        '<div class="mi-filter-row">' +
          '<div class="mi-filter-group">' +
            '<span class="mi-filter-lbl">級距：</span>' +
            '<div class="mi-pills">' +
              [{ id: 'all', label: '全部' }, { id: 'high', label: '高風險' }, { id: 'mid', label: '中風險' }, { id: 'low', label: '低風險' }].map(function (o) {
                return '<button type="button" class="mi-pill ' + (state.tierFilter === o.id ? 'on' : '') + '" data-tier-f="' + o.id + '">' + o.label + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="mi-filter-group">' +
            '<span class="mi-filter-lbl">情境：</span>' +
            '<div class="mi-pills">' +
              [{ id: 'all', label: '全部' }].concat(SCENARIO_ORDER.map(function (id) { return { id: id, label: SCENARIO_SHORT[id] }; })).map(function (o) {
                return '<button type="button" class="mi-pill ' + (state.scenarioFilter === o.id ? 'on' : '') + '" data-sc-f="' + o.id + '">' + o.label + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="mi-table-wrap">' +
          '<table class="mi-table">' +
            '<thead>' +
              '<tr>' +
                '<th>跑者編號</th><th>情境</th><th>軌跡分群</th>' +
                '<th class="num">流失風險分數（校準後）</th><th>風險級距</th>' +
                '<th>前 3 原因</th><th class="num">明細</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + (rowsHtml || '<tr><td colspan="7" class="mi-empty">無符合條件之樣本</td></tr>') + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';

    var btnRef = $('#btn-refresh-live');
    if (btnRef) btnRef.addEventListener('click', refreshLiveRunnerCard);

    $$('[data-tier-f]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.tierFilter = b.getAttribute('data-tier-f');
        renderCoaching();
      });
    });
    $$('[data-sc-f]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.scenarioFilter = b.getAttribute('data-sc-f');
        renderCoaching();
      });
    });
    $$('tr.mi-row-click').forEach(function (tr) {
      tr.addEventListener('click', function () {
        var uid = tr.getAttribute('data-uid');
        state.expandedUid = (state.expandedUid === uid) ? null : uid;
        renderCoaching();
      });
    });
  }

  /* ================= Tab 3: 學習成效 ================= */
  function renderLearning() {
    var el = $('#panel-learning');
    var A = state.analytics;
    if (!A || !A.radar) {
      el.innerHTML = '<div class="mi-empty">學習成效資料載入中…</div>';
      return;
    }
    var radar = A.radar;
    var axes = radar.axes;
    var axisIndexById = {};
    axes.forEach(function (ax, i) { axisIndexById[ax.id] = i; });

    var insightsHtml = radar.series.map(function (s) {
      var col = SCENARIO_COLORS[s.scenario] || '#1D4ED8';
      var route = SCENARIO_ROUTES[s.scenario] || [];
      // Overall weakest island
      var minIdx = 0;
      for (var i = 1; i < s.values.length; i++) {
        if (s.values[i] < s.values[minIdx]) minIdx = i;
      }
      // Weakest on main route
      var minMainId = route[0], minMainVal = 999;
      route.forEach(function (islId) {
        var idx = axisIndexById[islId];
        if (idx !== undefined && s.values[idx] < minMainVal) {
          minMainVal = s.values[idx];
          minMainId = islId;
        }
      });
      var minMainLabel = (axes[axisIndexById[minMainId]] && axes[axisIndexById[minMainId]].label) || minMainId;
      var maxVal = Math.max.apply(null, s.values);
      var maxIdx = s.values.indexOf(maxVal);

      return '<div class="mi-insight-item" style="border-left-color:' + col + '">' +
        '<h4><span>' + esc(s.label) + '</span><span class="mi-badge muted">主線末站偏弱</span></h4>' +
        '<p>整體最弱：<b>' + esc(axes[minIdx].label) + '</b>（' + s.values[minIdx].toFixed(1) + ' 分，支線島嶼）；主線最弱：<b>' + esc(minMainLabel) + '</b>（' + minMainVal.toFixed(1) + ' 分，第 4 站）；最強：<b>' + esc(axes[maxIdx].label) + '</b>（' + maxVal.toFixed(1) + ' 分）。</p>' +
      '</div>';
    }).join('');

    var tableHead = '<tr><th>情境</th>' + axes.map(function (a) { return '<th class="num">' + esc(a.label) + '</th>'; }).join('') + '<th>整體最弱／主線最弱</th></tr>';
    var tableBody = radar.series.map(function (s) {
      var route = SCENARIO_ROUTES[s.scenario] || [];
      var minVal = Math.min.apply(null, s.values);
      var minIdx = s.values.indexOf(minVal);
      var minMainId = route[route.length - 1];
      var minMainLabel = (axes[axisIndexById[minMainId]] && axes[axisIndexById[minMainId]].label) || '';
      var cells = s.values.map(function (v, i) {
        var isMain = route.indexOf(axes[i].id) !== -1;
        var isMin = (i === minIdx);
        var style = isMin ? 'color:var(--danger);font-weight:900;' : (isMain ? 'color:var(--ink-1);font-weight:800;' : 'color:var(--ink-3);');
        return '<td class="num" style="' + style + '">' + v.toFixed(1) + (isMain ? ' ★' : '') + '</td>';
      }).join('');
      return '<tr><td><b>' + esc(s.label) + '</b></td>' + cells +
        '<td>' + esc(axes[minIdx].label) + ' / ' + esc(minMainLabel) + '</td></tr>';
    }).join('');

    var pills = [{ id: 'all', label: '全部情境對照' }].concat(SCENARIO_ORDER.map(function (id) {
      return { id: id, label: SCENARIO_SHORT[id] };
    })).map(function (o) {
      return '<button type="button" class="mi-pill ' + (state.radarScenario === o.id ? 'on' : '') + '" data-radar-sc="' + o.id + '">' + esc(o.label) + '</button>';
    }).join('');

    el.innerHTML =
      '<div class="mi-sec-head">' +
        '<div>' +
          '<h2>學習成效（8 島掌握度）</h2>' +
          '<p>比較 4 種理財馬拉松情境在 8 座知識島的平均掌握度（0–100 分），辨識學習斷點以設計陪跑提醒</p>' +
        '</div>' +
      '</div>' +

      '<div class="mi-radar-layout">' +
        '<div class="mi-card">' +
          '<div class="mi-card-head">' +
            '<div>' +
              '<h3>各情境 8 島掌握度雷達圖</h3>' +
              '<p class="mi-card-sub">可點選單一情境聚焦檢視主線與支線掌握落差</p>' +
            '</div>' +
            '<div class="mi-pills">' + pills + '</div>' +
          '</div>' +
          '<div class="mi-legend">' +
            radar.series.map(function (s) {
              return '<span class="mi-legend-item"><span class="mi-dot" style="background:' + SCENARIO_COLORS[s.scenario] + '"></span>' + esc(s.label) + '</span>';
            }).join('') +
          '</div>' +
          '<div class="mi-svg-box">' + buildRadarSvg(radar, state.radarScenario) + '</div>' +
        '</div>' +

        '<div class="mi-card">' +
          '<h3>學習斷點判讀</h3>' +
          '<p class="mi-card-sub">四種情境皆在「存錢果園（第 1 站）」得分最高（76–78 分），沿主線第 1→4 站逐站遞減至約 52 分；未列入主線的支線島嶼普遍落在 30–31 分。</p>' +
          '<div class="mi-insight-list">' + insightsHtml + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="mi-card">' +
        '<h3>情境 × 8 島掌握度明細表</h3>' +
        '<p class="mi-card-sub">標註 ★ 為該情境主線 4 站島嶼；紅字為該情境整體最低分島嶼</p>' +
        '<div class="mi-table-wrap"><table class="mi-table"><thead>' + tableHead + '</thead><tbody>' + tableBody + '</tbody></table></div>' +
      '</div>';

    $$('[data-radar-sc]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.radarScenario = b.getAttribute('data-radar-sc');
        renderLearning();
      });
    });
  }

  /* ================= Tab 4: 跑者分群 ================= */
  function renderClusters() {
    var el = $('#panel-clusters');
    var C = state.clusters;
    if (!C || !Array.isArray(C.clusters)) {
      el.innerHTML = '<div class="mi-empty">分群資料載入中…</div>';
      return;
    }

    var cardsHtml = C.clusters.map(function (c) {
      var meta = CLUSTER_META[c.key] || { name: c.name, color: '#1D4ED8', cls: 'info', strategy: '' };
      return '<div class="mi-cluster-card" style="border-top-color:' + meta.color + '">' +
        '<div class="mi-cluster-head">' +
          '<h3 style="margin:0">' + esc(c.name) + '</h3>' +
          '<span class="mi-badge ' + meta.cls + '"><code>' + esc(c.key) + '</code></span>' +
        '</div>' +
        '<div class="mi-cluster-kpis">' +
          '<div><b>跑者占比</b><span>' + pct(c.share, 1) + '</span></div>' +
          '<div><b>第 6 月前流失率</b><span style="color:' + (c.dropout_rate > 0.3 ? 'var(--danger)' : (c.dropout_rate > 0.1 ? 'var(--warn)' : 'var(--ok)')) + '">' + pct(c.dropout_rate, 1) + '</span></div>' +
        '</div>' +
        '<div class="mi-spark-pair">' +
          '<div class="mi-spark-box">' +
            '<div class="mi-spark-title">逐月記帳天數（0–30 天）</div>' +
            '<div class="mi-svg-box">' + buildSparklineSvg(c.monthly.log_days, meta.color, 30, '天', null) + '</div>' +
          '</div>' +
          '<div class="mi-spark-box">' +
            '<div class="mi-spark-title">逐月儲蓄達成率（0–160%）</div>' +
            '<div class="mi-svg-box">' + buildSparklineSvg(c.monthly.save_ratio, meta.color, 1.6, '%', 1.0) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="mi-rule-box">' +
          '<b>淺決策樹可讀規則</b>' +
          esc(c.rule_text) +
        '</div>' +
        '<div style="font-size:12px;color:var(--ink-2)"><b>陪跑策略：</b>' + esc(meta.strategy) + '</div>' +
      '</div>';
    }).join('');

    el.innerHTML =
      '<div class="mi-sec-head">' +
        '<div>' +
          '<h2>跑者分群（12 個月軌跡回顧）</h2>' +
          '<p>依逐月記帳天數與儲蓄達成率形狀進行無監督 KMeans 分群（自動選取 k=' + C.k + '），並以淺決策樹萃取中文規則</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<span class="mi-badge info">Silhouette = ' + Number(C.silhouette).toFixed(4) + '</span>' +
          '<span class="mi-badge ok">ARI（vs 生成原型）= ' + Number(C.ari_vs_archetype).toFixed(4) + '</span>' +
        '</div>' +
      '</div>' +

      '<div class="mi-note-bar" role="note">' +
        '<span>📌 <strong>使用邊界說明：</strong>分群用 12 個月完整軌跡做回顧分析，用來設計陪跑策略，不作為即時預測輸入。</span>' +
        '<span class="mi-badge muted">k = ' + C.k + '・Silhouette ' + Number(C.silhouette).toFixed(4) + '・ARI ' + Number(C.ari_vs_archetype).toFixed(4) + '</span>' +
      '</div>' +

      '<div class="mi-grid-3">' + cardsHtml + '</div>' +

      '<div class="mi-grid-2">' +
        '<div class="mi-card">' +
          '<h3>三群逐月記帳天數對照（M1–M12）</h3>' +
          '<p class="mi-card-sub">衝刺後停滯群第 1 月高達 21.8 天，第 2 月驟降至 12.8 天、第 3 月跌破 6 天</p>' +
          '<div class="mi-svg-box">' + buildClusterOverlaySvg(C.clusters, 'log_days', 30, '天', null) + '</div>' +
        '</div>' +
        '<div class="mi-card">' +
          '<h3>三群逐月儲蓄達成率對照（M1–M12）</h3>' +
          '<p class="mi-card-sub">落後追趕群前期僅 31% 達標，但持續記帳後於第 10–12 月逼近 100% 目標線</p>' +
          '<div class="mi-svg-box">' + buildClusterOverlaySvg(C.clusters, 'save_ratio', 1.6, '%', 1.0) + '</div>' +
        '</div>' +
      '</div>';
  }

  /* ================= Tab 5: 模型 ================= */
  function renderModels() {
    var el = $('#panel-models');
    var M = state.metrics;
    var LR = state.modelLR;
    if (!M || !LR) {
      el.innerHTML = '<div class="mi-empty">模型指標載入中…</div>';
      return;
    }

    var deployLabel = {
      rule: '<span class="mi-badge muted">規則基準</span>',
      lr_cal: '<span class="mi-badge danger">前端部署</span>',
      xgb: '<span class="mi-badge info">離線對照</span>'
    };

    var compRows = M.models.map(function (m) {
      var hl = m.id === 'lr_cal' ? ' style="background:#FFF8F8"' : '';
      return '<tr' + hl + '>' +
        '<td><b>' + esc(m.label) + '</b></td>' +
        '<td>' + (deployLabel[m.id] || '') + '</td>' +
        '<td class="num"><b>' + m.pr_auc.toFixed(4) + '</b></td>' +
        '<td class="num">[' + m.ci_lo.toFixed(4) + ', ' + m.ci_hi.toFixed(4) + ']</td>' +
        '<td class="num">' + m.roc_auc.toFixed(4) + '</td>' +
        '<td class="num">' + m.brier.toFixed(4) + '</td>' +
      '</tr>';
    }).join('');

    var lrMetrics = M.models.find(function (m) { return m.id === 'lr_cal'; }) || M.models[1];
    var calParams = LR.calibration || {};

    el.innerHTML =
      '<div class="mi-sec-head">' +
        '<div>' +
          '<h2>模型評估與可解釋性</h2>' +
          '<p>於獨立測試集（n=' + fmtNum(M.n_test) + '，依 uid 嚴格 70/15/15 切分，Base Rate ' + pct(M.base_rate, 1) + '）比較三種方法</p>' +
        '</div>' +
        '<span class="mi-badge danger">前端使用校準 LR；XGBoost 僅離線對照</span>' +
      '</div>' +

      '<div class="mi-note-bar" role="note">' +
        '<span>⚙️ <strong>部署架構：</strong>前端使用校準 LR；XGBoost 僅離線對照。Platt 校準參數 <code>a = ' + Number(calParams.a || 1).toFixed(4) + '</code>、<code>b = ' + Number(calParams.b || 0).toFixed(4) + '</code>，前端純 JS 推論與離線 Python 誤差 ≤ <code>1e-6</code>。</span>' +
        '<span class="mi-badge muted">Model ' + esc(M.model_version) + '</span>' +
      '</div>' +

      '<div class="mi-grid-2">' +
        '<div class="mi-card">' +
          '<h3>三模型 PR-AUC 比較（含 95% CI 誤差棒）</h3>' +
          '<p class="mi-card-sub">95% 信賴區間採依跑者 uid 之 Bootstrap 重抽樣；校準 LR 顯著優於規則基準</p>' +
          '<div class="mi-svg-box">' + buildPrAucComparisonSvg(M.models, M.base_rate) + '</div>' +
        '</div>' +

        '<div class="mi-card">' +
          '<h3>測試集指標總表</h3>' +
          '<p class="mi-card-sub">Brier Score 越低表示校準後流失風險分數與實際流失率越貼近</p>' +
          '<div class="mi-table-wrap">' +
            '<table class="mi-table">' +
              '<thead>' +
                '<tr><th>模型</th><th>角色</th><th class="num">PR-AUC</th><th class="num">95% CI</th><th class="num">ROC-AUC</th><th class="num">Brier</th></tr>' +
              '</thead>' +
              '<tbody>' + compRows + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="mi-grid-2">' +
        '<div class="mi-card">' +
          '<h3>累積增益曲線（Gain Curve）</h3>' +
          '<p class="mi-card-sub">依校準 LR 分數由高至低優先陪跑，前 30% 名單即可涵蓋 64.3% 實際流失跑者（優於隨機對角線基準）</p>' +
          '<div class="mi-svg-box">' + buildGainSvg(M.gain) + '</div>' +
        '</div>' +

        '<div class="mi-card">' +
          '<h3>校準圖（Reliability Curve）</h3>' +
          '<p class="mi-card-sub">校準 LR（10 等寬分箱，Brier = ' + (lrMetrics ? lrMetrics.brier.toFixed(4) : '—') + '）貼近理想對角線，分數可穩定用於風險分級</p>' +
          '<div class="mi-svg-box">' + buildCalibrationSvg(M.calibration) + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="mi-card">' +
        '<h3>校準邏輯斯迴歸特徵權重（標準化係數）</h3>' +
        '<p class="mi-card-sub">綠條（負值）代表該特徵愈高、流失風險愈低；紅條（正值）代表該特徵愈高、流失風險愈高</p>' +
        '<div class="mi-svg-box">' + buildFeatureWeightsSvg(M.feature_weights) + '</div>' +
      '</div>';
  }

  /* ================= Navigation & Init ================= */
  function renderActiveTab() {
    $$('.mi-tab').forEach(function (t) {
      var on = t.getAttribute('data-panel') === state.tab;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['overview', 'coaching', 'learning', 'clusters', 'models'].forEach(function (p) {
      var sec = $('#panel-' + p);
      if (sec) sec.hidden = (p !== state.tab);
    });

    if (state.tab === 'overview') renderOverview();
    else if (state.tab === 'coaching') renderCoaching();
    else if (state.tab === 'learning') renderLearning();
    else if (state.tab === 'clusters') renderClusters();
    else if (state.tab === 'models') renderModels();
  }

  function handleExternalUpdate() {
    if (state.tab === 'coaching') {
      refreshLiveRunnerCard();
    }
  }

  async function init() {
    $$('.mi-tab').forEach(function (t) {
      t.addEventListener('click', function () {
        state.tab = t.getAttribute('data-panel');
        renderActiveTab();
      });
    });

    window.addEventListener('storage', function (ev) {
      if (!ev || !ev.key || ev.key === 'shibao-v1' || ev.key === 'sb_marathon_saved_plans_v1') {
        handleExternalUpdate();
      }
    });
    window.addEventListener('focus', handleExternalUpdate);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) handleExternalUpdate();
    });

    try {
      var results = await Promise.all([
        fetch('assets/ml/analytics.json').then(function (r) { return r.json(); }),
        fetch('assets/ml/metrics.json').then(function (r) { return r.json(); }),
        fetch('assets/ml/clusters.json').then(function (r) { return r.json(); }),
        fetch('assets/ml/model_lr.json').then(function (r) { return r.json(); }),
        fetch('assets/ml/sample_profiles.json').then(function (r) { return r.json(); }),
        fetch('assets/ml/feature_spec.json').then(function (r) { return r.json(); })
      ]);

      state.analytics = results[0];
      state.metrics = results[1];
      state.clusters = results[2];
      state.modelLR = results[3];
      state.profiles = (results[4] && Array.isArray(results[4].profiles)) ? results[4].profiles : [];
      state.featureSpec = (results[5] && Array.isArray(results[5].features)) ? results[5].features : [];
      state.featureSpecMap = {};
      state.featureSpec.forEach(function (item) {
        state.featureSpecMap[item.name] = item;
      });

      var totalN = (state.analytics.funnel && state.analytics.funnel[0]) ? state.analytics.funnel[0].n : 20000;
      $('#mi-version-line').textContent =
        '以記帳與學習行為預測中途放棄・分數只用於陪跑（D020）｜Model ' +
        state.modelLR.model_version + ' · 合成跑者 n=' + fmtNum(totalN);

      renderActiveTab();
    } catch (err) {
      console.error(err);
      $('#panel-overview').innerHTML =
        '<div class="mi-card"><div class="mi-empty">無法載入 <code>assets/ml/*.json</code>（請透過本地 HTTP 伺服器或部署網址開啟）。</div></div>';
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
