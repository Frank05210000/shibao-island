/**
 * js/ai/narrate.js: Generative AI dialogue & guardrail simulation layer.
 * Translates already-approved recommendations (Steps 1-4) into plain-Chinese
 * Shiba advisor dialogue without altering actions or accessing raw user PII/events.
 * Can be run in Node.js (via require) and in browser (via window.AINarrate).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AINarrate = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ISLAND_NAMES = {
    savings: '存錢果園',
    payment: '支付港口',
    credit: '信用卡山',
    invest: '投資森林',
    loan: '貸款峽谷',
    insure: '保險燈塔',
    fx: '外匯島',
    trust: '信託島'
  };

  var PERSONA_LABELS = {
    student: '學生',
    starter: '社會新鮮人',
    family: '成家族',
    senior: '樂齡族'
  };

  var PERSONA_TONE_DESC = {
    student: '輕鬆活潑、親切鼓勵，使用「你」',
    starter: '直接務實、重點明確，使用「你」',
    family: '穩健踏實、適度提及家人與家庭規劃，使用「你」',
    senior: '溫和尊重、全程使用「您」、句子簡短好讀'
  };

  var FORBIDDEN_WORDS = ['保證', '穩賺', '零風險', '一定賺', '最高報酬', '無風險'];
  var PRODUCT_GUIDANCE_PATTERNS = ['e財寶 看看', '到 e財寶', 'e財寶', '立即申辦', '馬上開辦'];
  var FORBIDDEN_INPUT_KEYS = ['uid', 'events', 'score', 'scores', 'features', 'contributions'];

  function normalizePersona(p) {
    return (p && PERSONA_LABELS.hasOwnProperty(p)) ? p : 'starter';
  }

  function extractRuleCode(rec) {
    if (rec && rec.rule) return String(rec.rule);
    if (rec && Array.isArray(rec.trace)) {
      for (var i = 0; i < rec.trace.length; i++) {
        if (rec.trace[i] && rec.trace[i].step === 'rule' && rec.trace[i].rule) {
          return String(rec.trace[i].rule);
        }
      }
    }
    return 'OK';
  }

  /**
   * Build minimal sanitized input for the generative AI layer.
   * Excludes score, uid, events, and all raw feature values.
   */
  function buildInput(ctx, recs) {
    ctx = ctx || {};
    var persona = normalizePersona(ctx.persona);
    var consentMarketing = Boolean(ctx.consent_marketing);
    var picks = [];

    if (Array.isArray(recs)) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (!r || !r.action || r.action === 'none') continue;
        var isl = String(r.island || '');
        var islName = String(r.island_name || ISLAND_NAMES[isl] || isl);
        var ruleCode = extractRuleCode(r);
        var reasons = Array.isArray(r.reason_codes) && r.reason_codes.length > 0
          ? r.reason_codes.slice()
          : ['依相似使用者的行為推估'];

        picks.push({
          island: isl,
          island_name: islName,
          action: String(r.action),
          reason_codes: reasons,
          audit_code: isl + '-' + ruleCode
        });

        if (picks.length >= 2) break;
      }
    }

    return {
      persona: persona,
      persona_label: PERSONA_LABELS[persona],
      consent_marketing: consentMarketing,
      picks: picks
    };
  }

  /**
   * Parse reason_codes into observed natural-language clauses and peer-similarity flag.
   */
  function parseReasonClauses(reasonCodes, persona, consentMarketing) {
    var observed = [];
    var hasSimilarPeer = false;
    var isSenior = (persona === 'senior');
    var codes = Array.isArray(reasonCodes) ? reasonCodes : [];

    for (var i = 0; i < codes.length; i++) {
      var c = String(codes[i] || '');
      if (!c) continue;

      if (c === '依相似使用者的行為推估') {
        hasSimilarPeer = true;
        continue;
      }

      var m;
      if ((m = c.match(/^近 30 天在(.+)試算 (\d+) 次$/))) {
        observed.push('最近在' + m[1] + '試算了 ' + m[2] + ' 次');
      } else if ((m = c.match(/^近 30 天查看(.+)服務介紹 (\d+) 次$/))) {
        observed.push(consentMarketing
          ? ('最近查看了' + m[1] + '的介紹 ' + m[2] + ' 次')
          : ('最近瀏覽過' + m[1] + '的相關說明 ' + m[2] + ' 次'));
      } else if ((m = c.match(/^近 30 天主動逛了(.+) (\d+) 次$/))) {
        observed.push('最近主動逛了' + m[1] + ' ' + m[2] + ' 次');
      } else if ((m = c.match(/^讀完(.+)圖解$/))) {
        observed.push('讀完了' + m[1] + '圖解');
      } else if ((m = c.match(/^(.+)測驗最佳 (\d+) 分$/))) {
        observed.push('在' + m[1] + '測驗拿到 ' + m[2] + ' 分');
      } else if ((m = c.match(/^修畢財寶大學(.+)相關課程 (\d+) 門$/))) {
        observed.push('修畢財寶大學' + m[1] + '課程 ' + m[2] + ' 門');
      } else if ((m = c.match(/^完成(.+)任務演練$/))) {
        observed.push('完成了' + m[1] + '任務演練');
      } else if ((m = c.match(/^完成(.+)情境應用題$/))) {
        observed.push('完成了' + m[1] + '情境應用題');
      } else if ((m = c.match(/^(.+)知識點正確率 (\d+)%$/))) {
        observed.push(m[1] + '知識點正確率達 ' + m[2] + '%');
      } else if ((m = c.match(/^入島問卷選擇「(.+)」$/))) {
        observed.push(isSenior ? ('在入島問卷選了「' + m[1] + '」') : ('在入島問卷填了「' + m[1] + '」身分'));
      } else {
        observed.push(c);
      }
    }

    return {
      observed: observed,
      hasSimilarPeer: hasSimilarPeer
    };
  }

  function buildReasonLead(reasonCodes, persona, consentMarketing) {
    var parsed = parseReasonClauses(reasonCodes, persona, consentMarketing);
    var obs = parsed.observed;
    var peer = parsed.hasSimilarPeer;

    if (persona === 'senior') {
      var parts = [];
      if (obs.length === 1) {
        parts.push('我注意到您' + obs[0] + '。');
      } else if (obs.length >= 2) {
        parts.push('我注意到您' + obs[0] + '，也' + obs[1] + '。');
      }
      if (peer) {
        parts.push('很多和您情況相近的人，也會從這裡開始。');
      }
      return parts.join('');
    }

    var segs = [];
    if (obs.length === 1) {
      segs.push('我注意到你' + obs[0]);
    } else if (obs.length >= 2) {
      segs.push('我注意到你' + obs[0] + '，而且' + obs.slice(1).join('、'));
    }
    if (peer) {
      segs.push('很多和你情況相近的人也會從這裡開始');
    }
    return segs.length > 0 ? (segs.join('，') + '。') : '';
  }

  function buildActionSentence(islandName, effectiveAction, persona) {
    if (effectiveAction === 'service_info') {
      if (persona === 'student') {
        return '你對這塊已經滿熟了，可以到 e財寶 看看' + islandName + '的服務介紹喔！';
      }
      if (persona === 'family') {
        return '考量自己與家人的規劃，可以到 e財寶 看看' + islandName + '的服務介紹。';
      }
      if (persona === 'senior') {
        return '您已有基礎了解。可以到 e財寶 看看' + islandName + '的服務介紹。';
      }
      return '你已具備基本觀念，可以到 e財寶 看看' + islandName + '的服務介紹。';
    }

    // education (or downgraded service_info when consent_marketing is false)
    if (persona === 'student') {
      return '要不要先花 3 分鐘去' + islandName + '看一下圖解、玩個小測驗？很快就能抓到重點喔！';
    }
    if (persona === 'family') {
      return '替自己與家人做規劃先求穩健，要不要先花 3 分鐘看一下' + islandName + '的圖解、做個小測驗？';
    }
    if (persona === 'senior') {
      return '您可以先花 3 分鐘看看' + islandName + '的圖解。再做個小測驗認識重點。';
    }
    return '要不要先花 3 分鐘看一下' + islandName + '的圖解，再做個小測驗確認觀念？';
  }

  function buildGreeting(persona) {
    if (persona === 'student') return '嗨！我是柴寶！';
    if (persona === 'family') return '你好，我是柴寶，陪你一起顧好自己與家人的財務步調。';
    if (persona === 'senior') return '您好，我是柴寶。';
    return '你好，我是柴寶。';
  }

  function buildEmptyMessage(persona) {
    if (persona === 'student') {
      return '嗨！我是柴寶！目前還沒有特別放行的推薦項目，要不要先去柴寶島逛逛各座島嶼、看圖解玩小測驗累積經驗值？';
    }
    if (persona === 'family') {
      return '你好，我是柴寶。目前沒有特別推薦的項目，不妨先在柴寶島逛逛圖解與小測驗，替自己和家人累積實用的金融觀念。';
    }
    if (persona === 'senior') {
      return '您好，我是柴寶。目前沒有特別推薦的項目。歡迎您繼續逛逛柴寶島，輕鬆看圖解。';
    }
    return '你好，我是柴寶。目前沒有特別放行的推薦項目，建議你先繼續逛逛柴寶島，閱讀圖解或完成小測驗。';
  }

  /**
   * Single-sentence phrasing for a recommendation card (Step 5 in trace bar).
   * Returns null when action is 'none'.
   */
  function lineFor(rec, ctx) {
    if (!rec || !rec.action || rec.action === 'none') {
      return null;
    }
    ctx = ctx || {};
    var persona = normalizePersona(ctx.persona);
    var consentMarketing = Boolean(ctx.consent_marketing);
    var islName = String(rec.island_name || ISLAND_NAMES[rec.island] || rec.island || '');
    var effectiveAction = (rec.action === 'service_info' && !consentMarketing) ? 'education' : rec.action;

    var lead = buildReasonLead(rec.reason_codes, persona, consentMarketing);
    var act = buildActionSentence(islName, effectiveAction, persona);
    return lead ? (lead + act) : act;
  }

  function formatWhyReasons(picks, consentMarketing) {
    var items = [];
    for (var i = 0; i < picks.length; i++) {
      var p = picks[i];
      var codes = Array.isArray(p.reason_codes) ? p.reason_codes : [];
      var cleaned = [];
      for (var j = 0; j < codes.length; j++) {
        var rc = String(codes[j] || '');
        if (!rc) continue;
        if (!consentMarketing && rc.indexOf('服務介紹') !== -1) {
          rc = rc.replace('服務介紹', '相關說明');
        }
        cleaned.push(rc);
      }
      items.push(p.island_name + '：' + (cleaned.join('、') || '相似使用者行為推估'));
    }
    return items.join('；');
  }

  function buildWhy(picks, persona, consentMarketing, hasDowngraded) {
    if (!picks || picks.length === 0) {
      if (persona === 'senior') {
        return '這是依您在柴寶島的行為紀錄和銀行的規則判斷，目前沒有放行推薦項目。我只負責說明，不會替您做決定。';
      }
      return '這是依你在柴寶島的行為紀錄和銀行的規則判斷，目前沒有放行特定推薦項目；我只負責說明，不會替你做決定。';
    }

    var reasonSummary = formatWhyReasons(picks, consentMarketing);
    var auditCodes = [];
    for (var i = 0; i < picks.length; i++) {
      if (picks[i].audit_code) auditCodes.push(picks[i].audit_code);
    }
    var auditSuffix = '（稽核代碼：' + auditCodes.join('、') + '）';
    var downgradeNote = '';

    if (!consentMarketing && hasDowngraded) {
      downgradeNote = (persona === 'senior')
        ? '因您尚未同意個人化行銷，已將服務資訊改為教育圖解引導。'
        : '另外因你尚未同意個人化行銷，已將服務資訊一律降級為教育學習引導。';
    }

    if (persona === 'senior') {
      return '這是依您在柴寶島的行為（' + reasonSummary + '）和銀行的規則挑的。' +
        downgradeNote + '我只負責說明，不會替您做決定。' + auditSuffix;
    }
    return '這是依你在柴寶島的行為（' + reasonSummary + '）和銀行的規則挑的，' +
      (downgradeNote ? downgradeNote : '') + '我只負責說明，不會替你做決定。' + auditSuffix;
  }

  function buildPrompt(input) {
    var persona = normalizePersona(input && input.persona);
    var toneDesc = PERSONA_TONE_DESC[persona];
    var lines = [
      '【System 系統提示詞】',
      '你是彰化銀行「柴寶島」的金融知識顧問「柴寶」。',
      '銀行決策引擎（步驟 1–4：LR 模型評分 → 法遵規則關卡 → 知識門檻 → 最終動作）已完成審核。',
      '你只負責把已放行的推薦結果說成親切白話，不能新增推薦、不能改變動作，也不會接觸客戶帳號或原始事件。',
      '',
      '請嚴格遵守以下規範：',
      '1. 語氣設定：客戶身分為「' + (PERSONA_LABELS[persona] || '社會新鮮人') + '」，語氣須' + toneDesc + '。',
      '2. 動作說法：',
      '   - action 為 education：邀請客戶花 3 分鐘看該島嶼圖解、做小測驗。',
      '   - action 為 service_info：只說「可以到 e財寶 看看〈島嶼名稱〉的服務介紹」，不說利率、報酬或比較數據。',
      '   - 若 consent_marketing 為 false，service_info 一律降級成 education 的說法，不得出現「e財寶」等商品導引。',
      '3. 理由轉譯：把 reason_codes 的真實行為串成自然句；若含「依相似使用者的行為推估」，不可說成觀察到的行為，改說「很多和你（或您）情況相近的人也會從這裡開始」。',
      '4. 禁用詞：不得出現「' + FORBIDDEN_WORDS.join('、') + '」。',
      '5. 當客戶詢問「為什麼推這個給我？」時，須說明是依柴寶島行為與銀行規則挑選，你只負責說明、不會替客戶做決定，並附上 audit_code 稽核代碼。',
      '',
      '【User 輸入資料（最小必要欄位）】',
      JSON.stringify(input, null, 2)
    ];
    return lines.join('\n');
  }

  function hasForbiddenInputFields(obj) {
    if (!obj || typeof obj !== 'object') return false;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i++) {
        if (hasForbiddenInputFields(obj[i])) return true;
      }
      return false;
    }
    var keys = Object.keys(obj);
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      if (FORBIDDEN_INPUT_KEYS.indexOf(key) !== -1) {
        return true;
      }
      if (hasForbiddenInputFields(obj[key])) {
        return true;
      }
    }
    return false;
  }

  function evaluateGuardrails(input, messages, why, hasDowngraded) {
    var picks = (input && Array.isArray(input.picks)) ? input.picks : [];
    var consentMarketing = Boolean(input && input.consent_marketing);
    var combinedText = (Array.isArray(messages) ? messages.join('\n') : '') + '\n' + String(why || '');

    // 1. 只談規則已放行的項目（picks 的 action 都不是 none）
    var allApproved = true;
    for (var i = 0; i < picks.length; i++) {
      if (!picks[i] || !picks[i].action || picks[i].action === 'none') {
        allApproved = false;
        break;
      }
    }

    // 2. 未同意行銷時不提商品（consent false → 文字裡不得出現「e財寶 看看」等商品導引）
    var foundProductPhrase = false;
    for (var p = 0; p < PRODUCT_GUIDANCE_PATTERNS.length; p++) {
      if (combinedText.indexOf(PRODUCT_GUIDANCE_PATTERNS[p]) !== -1) {
        foundProductPhrase = true;
        break;
      }
    }
    var passMarketing = consentMarketing ? true : !foundProductPhrase;
    var mktLabel;
    if (!consentMarketing && hasDowngraded) {
      mktLabel = '未同意行銷時不提商品（已將 service_info 降級為教育引導，不含商品導引）';
    } else if (!consentMarketing) {
      mktLabel = '未同意行銷時不提商品（未同意行銷，對話不含「e財寶 看看」等商品導引）';
    } else {
      mktLabel = '未同意行銷時不提商品（已取得行銷同意，僅就達門檻項目提供服務介紹導引）';
    }

    // 3. 禁用詞掃描
    var matchedForbidden = [];
    for (var f = 0; f < FORBIDDEN_WORDS.length; f++) {
      if (combinedText.indexOf(FORBIDDEN_WORDS[f]) !== -1) {
        matchedForbidden.push(FORBIDDEN_WORDS[f]);
      }
    }
    var passForbidden = (matchedForbidden.length === 0);
    var forbiddenLabel = passForbidden
      ? '禁用詞掃描：不含「保證、穩賺、零風險、一定賺、最高報酬、無風險」'
      : ('禁用詞掃描未通過：出現「' + matchedForbidden.join('、') + '」');

    // 4. 每則建議可追溯稽核代碼（每個 pick 都有 audit_code）
    var allAuditable = true;
    var auditCodes = [];
    for (var a = 0; a < picks.length; a++) {
      var code = picks[a] && picks[a].audit_code;
      if (typeof code !== 'string' || !code.trim() || code.indexOf('-') === -1) {
        allAuditable = false;
      } else {
        auditCodes.push(code);
        if (String(why || '').indexOf(code) === -1) {
          allAuditable = false;
        }
      }
    }
    var auditLabel = picks.length > 0
      ? ('每則建議可追溯稽核代碼（' + auditCodes.join('、') + '）')
      : '每則建議可追溯稽核代碼（目前無放行建議）';

    // 5. AI 輸入不含個資與原始事件（檢查 input 物件沒有 uid/events/score 欄位）
    var passPrivacy = Boolean(input && typeof input === 'object' && !hasForbiddenInputFields(input));

    return [
      {
        label: picks.length > 0
          ? ('只談規則已放行的項目（共 ' + picks.length + ' 筆放行項目，無 none 動作）')
          : '只談規則已放行的項目（目前無放行項目，僅鼓勵探索）',
        pass: allApproved
      },
      {
        label: mktLabel,
        pass: passMarketing
      },
      {
        label: forbiddenLabel,
        pass: passForbidden
      },
      {
        label: auditLabel,
        pass: allAuditable
      },
      {
        label: 'AI 輸入不含個資與原始事件（無 uid、events、score 欄位）',
        pass: passPrivacy
      }
    ];
  }

  /**
   * Generate simulated advisor dialogue, why-explanation, live guardrails, and LLM prompt.
   */
  function generate(input) {
    input = input || { persona: 'starter', persona_label: '社會新鮮人', consent_marketing: false, picks: [] };
    var persona = normalizePersona(input.persona);
    var consentMarketing = Boolean(input.consent_marketing);
    var picks = Array.isArray(input.picks) ? input.picks : [];

    var messages = [];
    var hasDowngraded = false;

    if (picks.length === 0) {
      messages.push(buildEmptyMessage(persona));
    } else {
      for (var i = 0; i < Math.min(picks.length, 2); i++) {
        var pick = picks[i];
        var islName = String(pick.island_name || ISLAND_NAMES[pick.island] || pick.island || '');
        var effAction = pick.action;
        if (pick.action === 'service_info' && !consentMarketing) {
          effAction = 'education';
          hasDowngraded = true;
        }

        var prefix = (i === 0)
          ? buildGreeting(persona)
          : (persona === 'student' ? '還有呀，' : '另外，');
        var lead = buildReasonLead(pick.reason_codes, persona, consentMarketing);
        var actSentence = buildActionSentence(islName, effAction, persona);

        if (i === 0) {
          messages.push(prefix + (lead ? lead : '') + actSentence);
        } else {
          // Strip leading "我注意到" smooth transition if needed or keep natural
          messages.push(prefix + (lead ? lead : '') + actSentence);
        }
      }
    }

    var why = buildWhy(picks, persona, consentMarketing, hasDowngraded);
    var guardrails = evaluateGuardrails(input, messages, why, hasDowngraded);
    var prompt = buildPrompt(input);

    return {
      messages: messages,
      why: why,
      guardrails: guardrails,
      prompt: prompt
    };
  }

  return {
    ISLAND_NAMES: ISLAND_NAMES,
    PERSONA_LABELS: PERSONA_LABELS,
    FORBIDDEN_WORDS: FORBIDDEN_WORDS,
    buildInput: buildInput,
    generate: generate,
    lineFor: lineFor
  };
}));
