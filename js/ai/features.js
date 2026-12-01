/**
 * js/ai/features.js: Feature engineering and snapshot building from events.
 * Parity implementation with ml/features.py.
 * Can be run in Node.js (via require) and in browser (via window.AIFeatures).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AIFeatures = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ISLANDS = ['savings', 'payment', 'credit', 'invest', 'loan', 'insure', 'fx', 'trust'];
  var ONE_DAY_MS = 86400000;

  function calcIslandEnvLevel(islandState) {
    islandState = islandState || {};
    var know = (
      (islandState.read ? 1 : 0) +
      (((islandState.quiz_best || 0) >= 70) ? 1 : 0) +
      (islandState.apply ? 1 : 0) +
      (islandState.uni ? 1 : 0)
    );
    var act = (
      (((islandState.game_best || 0) > 0) ? 1 : 0) +
      (islandState.task ? 1 : 0) +
      (islandState.setting ? 1 : 0) +
      (islandState.calc ? 1 : 0) +
      (islandState.alert ? 1 : 0)
    );
    if (know >= 3 && act >= 2) return 3;
    return Math.min(know, act, 2);
  }

  function computeUserSnapshot(user, pastEvents, T, windowDays) {
    user = user || {};
    pastEvents = pastEvents || [];
    windowDays = (windowDays !== undefined) ? windowDays : 30;

    var uid = user.uid || 'u_guest';
    // If onboarded_at is missing, detect from onboard event or first event, else T
    var onboardedAt = user.onboarded_at;
    if (onboardedAt === undefined || onboardedAt === null) {
      for (var i = 0; i < pastEvents.length; i++) {
        if (pastEvents[i].type === 'onboard') {
          onboardedAt = pastEvents[i].t;
          break;
        }
      }
      if (onboardedAt === undefined && pastEvents.length > 0) {
        onboardedAt = pastEvents[0].t;
      }
      if (onboardedAt === undefined) {
        onboardedAt = T;
      }
    }

    var T30dAgo = T - windowDays * ONE_DAY_MS;

    var row = {
      uid: uid,
      T: T,
      persona: user.persona || 'starter',
      goal: user.goal || 'save',
      level: parseInt(user.level !== undefined ? user.level : 1, 10),
      consent_data: (user.consent_data !== undefined) ? Boolean(user.consent_data) : true,
      consent_marketing: (user.consent_marketing !== undefined) ? Boolean(user.consent_marketing) : false,
      days_since_onboard: Math.max(0.0, (T - onboardedAt) / ONE_DAY_MS)
    };

    if (user.dominant_latent_interest !== undefined) {
      row.dominant_latent_interest = user.dominant_latent_interest;
    }
    var latentKeys = ['latent_literacy', 'latent_learning', 'latent_activity', 'latent_consent'];
    for (var lk = 0; lk < latentKeys.length; lk++) {
      var k = latentKeys[lk];
      if (user[k] !== undefined) row[k] = user[k];
    }

    for (var ii = 0; ii < ISLANDS.length; ii++) {
      var isl = ISLANDS[ii];
      var latK = 'latent_interest_' + isl;
      if (user[latK] !== undefined) row[latK] = user[latK];

      var initHeld = 0;
      if (user['initial_holding_' + isl] !== undefined) {
        initHeld = parseInt(user['initial_holding_' + isl], 10);
      } else if (user['holding_' + isl] !== undefined) {
        initHeld = parseInt(user['holding_' + isl], 10);
      } else if (user.holdings && user.holdings[isl] !== undefined) {
        initHeld = parseInt(user.holdings[isl], 10);
      }
      row['initial_holding_' + isl] = isNaN(initHeld) ? 0 : initHeld;
    }

    // Filter past events to only t < T and sort chronologically
    var past = [];
    for (var eIdx = 0; eIdx < pastEvents.length; eIdx++) {
      var ev = pastEvents[eIdx];
      if (ev && ev.t < T) past.push(ev);
    }
    past.sort(function (a, b) { return (a.t || 0) - (b.t || 0); });

    var winEvents = [];
    var eventDaySet = {};
    for (var peIdx = 0; peIdx < past.length; peIdx++) {
      var pev = past[peIdx];
      if (pev.t >= T30dAgo) {
        winEvents.push(pev);
        if (pev.type !== 'rec_impression' && pev.type !== 'consent_change') {
          var dayIdx = Math.floor((pev.t - onboardedAt) / ONE_DAY_MS);
          eventDaySet[dayIdx] = true;
        }
      }
    }

    row.active_days_30d = Object.keys(eventDaySet).length;

    var recImpressions30d = 0;
    var recClicks30d = 0;
    var recDismiss30d = 0;
    for (var wIdx = 0; wIdx < winEvents.length; wIdx++) {
      var we = winEvents[wIdx];
      if (we.type === 'rec_impression') recImpressions30d++;
      else if (we.type === 'rec_click') recClicks30d++;
      else if (we.type === 'rec_dismiss') recDismiss30d++;
    }
    row.rec_ctr_30d = recImpressions30d > 0 ? (recClicks30d / recImpressions30d) : 0.0;
    row.rec_dismiss_30d = recDismiss30d;

    var islandsReadCount = 0;
    var islandsTaskCount = 0;
    var islandsLv3Count = 0;
    var totalUniCredits = 0;
    var unheldInterestRawSum = 0.0;

    for (var j = 0; j < ISLANDS.length; j++) {
      var island = ISLANDS[j];
      var islPast = [];
      var islWin = [];

      for (var p = 0; p < past.length; p++) {
        if (past[p].island === island) {
          islPast.push(past[p]);
          if (past[p].t >= T30dAgo) islWin.push(past[p]);
        }
      }

      var readDone = false;
      var taskDone = false;
      var applyDone = false;
      var uniDone = false;
      var calcAny = false;
      var alertAny = false;
      var settingEvents = [];
      var gameEvents = [];
      var quizEvents = [];
      var uniEvents = [];
      var visitPast = [];
      var quizItems = [];
      var intentBeforeT = false;

      for (var k = 0; k < islPast.length; k++) {
        var event = islPast[k];
        var type = event.type;
        if (type === 'read') readDone = true;
        else if (type === 'task') taskDone = true;
        else if (type === 'apply') applyDone = true;
        else if (type === 'uni') {
          uniDone = true;
          uniEvents.push(event);
        } else if (type === 'calc') calcAny = true;
        else if (type === 'alert' && (event.value === 1 || event.value === null || event.value === undefined)) alertAny = true;
        else if (type === 'setting') settingEvents.push(event);
        else if (type === 'game' && event.value !== null && event.value !== undefined) gameEvents.push(event);
        else if (type === 'quiz' && event.value !== null && event.value !== undefined) quizEvents.push(event);
        else if (type === 'visit') visitPast.push(event);
        else if (type === 'quiz_item' && event.value !== null && event.value !== undefined) quizItems.push(event);
        else if (type === 'service_intent') intentBeforeT = true;
      }

      var settingVal = settingEvents.length > 0 ? (settingEvents[settingEvents.length - 1].value === 1) : false;

      var gameBest = 0;
      for (var g = 0; g < gameEvents.length; g++) {
        var gv = parseInt(gameEvents[g].value, 10);
        if (gv > gameBest) gameBest = gv;
      }

      var quizAttempted = quizEvents.length > 0 ? 1 : 0;
      var quizBest = null;
      if (quizAttempted) {
        quizBest = Number(quizEvents[0].value);
        for (var q = 1; q < quizEvents.length; q++) {
          var qv = Number(quizEvents[q].value);
          if (qv > quizBest) quizBest = qv;
        }
      }

      var uniCourseSet = {};
      var hasCourseMeta = false;
      for (var uIdx = 0; uIdx < uniEvents.length; uIdx++) {
        var um = uniEvents[uIdx].meta;
        if (um && um.course) {
          uniCourseSet[String(um.course)] = true;
          hasCourseMeta = true;
        }
      }
      var uniCredits = hasCourseMeta ? Math.min(2, Object.keys(uniCourseSet).length) : Math.min(2, uniEvents.length);
      totalUniCredits += uniCredits;

      var islState = {
        read: readDone,
        game_best: gameBest,
        quiz_best: quizBest,
        apply: applyDone,
        uni: uniDone,
        task: taskDone,
        setting: settingVal,
        calc: calcAny,
        alert: alertAny
      };
      var envLevel = calcIslandEnvLevel(islState);
      if (envLevel === 3) islandsLv3Count++;
      if (readDone) islandsReadCount++;
      if (taskDone) islandsTaskCount++;

      var visitTotal = visitPast.length;
      var visitOrganic30d = 0;
      var visitGuided30d = 0;
      var calc30d = 0;
      var detailView30d = 0;
      var readTs = [];
      var calcTs = [];
      var quizTs = [];

      for (var w = 0; w < islWin.length; w++) {
        var wev = islWin[w];
        if (wev.type === 'visit') {
          if (wev.source === 'organic') visitOrganic30d++;
          else if (wev.source === 'recommendation' || wev.source === 'mission') visitGuided30d++;
        } else if (wev.type === 'calc') {
          calc30d++;
          calcTs.push(wev.t);
        } else if (wev.type === 'detail_view') {
          detailView30d++;
        } else if (wev.type === 'read') {
          readTs.push(wev.t);
        } else if (wev.type === 'quiz') {
          quizTs.push(wev.t);
        }
      }

      var seqRcq3d = 0;
      if (readTs.length && calcTs.length && quizTs.length) {
        var threeD = 3 * ONE_DAY_MS;
        for (var rti = 0; rti < readTs.length && !seqRcq3d; rti++) {
          var rt = readTs[rti];
          var hasC = false;
          var hasQ = false;
          for (var cti = 0; cti < calcTs.length; cti++) {
            if (calcTs[cti] - rt >= 0 && calcTs[cti] - rt <= threeD) { hasC = true; break; }
          }
          for (var qti = 0; qti < quizTs.length; qti++) {
            if (quizTs[qti] - rt >= 0 && quizTs[qti] - rt <= threeD) { hasQ = true; break; }
          }
          if (hasC && hasQ) seqRcq3d = 1;
        }
      }

      var lastOrgT = -1;
      for (var vp = 0; vp < visitPast.length; vp++) {
        if (visitPast[vp].source === 'organic') {
          if (visitPast[vp].t > lastOrgT) lastOrgT = visitPast[vp].t;
        }
      }
      var hasOrganicVisit = lastOrgT >= 0 ? 1 : 0;
      var daysSinceOrganic = lastOrgT >= 0 ? Math.min(90.0, Math.max(0.0, (T - lastOrgT) / ONE_DAY_MS)) : 90.0;
      var organicRecency = lastOrgT >= 0 ? Math.exp(-daysSinceOrganic / 14.0) : 0.0;

      var interestRaw = 1.0 * visitOrganic30d + 2.0 * calc30d + 1.5 * detailView30d;
      var interestIntensity = interestRaw > 0 ? (1.0 - Math.exp(-interestRaw / 3.0)) : 0.0;
      if (row['initial_holding_' + island] === 0) unheldInterestRawSum += interestRaw;

      var evidenceCount = visitTotal + calc30d + detailView30d + quizEvents.length + gameEvents.length
        + (readDone ? 1 : 0) + (taskDone ? 1 : 0) + (applyDone ? 1 : 0) + uniCredits;
      var confidence = evidenceCount === 0 ? 'unmeasured' : (evidenceCount <= 2 ? 'low' : (evidenceCount <= 6 ? 'medium' : 'high'));

      var conceptAcc = null;
      if (quizItems.length > 0) {
        var nCorrect = 0;
        for (var qi = 0; qi < quizItems.length; qi++) {
          if (quizItems[qi].value === 1) nCorrect++;
        }
        conceptAcc = nCorrect / quizItems.length;
      }

      row[island + '_env_level'] = envLevel;
      row[island + '_read'] = readDone ? 1 : 0;
      row[island + '_game_best'] = gameBest;
      row[island + '_quiz_best'] = quizBest;
      row[island + '_quiz_attempted'] = quizAttempted;
      row[island + '_task'] = taskDone ? 1 : 0;
      row[island + '_apply'] = applyDone ? 1 : 0;
      row[island + '_setting'] = settingVal ? 1 : 0;
      row[island + '_uni_credits'] = uniCredits;
      row[island + '_visit_total'] = visitTotal;
      row[island + '_visit_organic_30d'] = visitOrganic30d;
      row[island + '_visit_guided_30d'] = visitGuided30d;
      row[island + '_has_organic_visit'] = hasOrganicVisit;
      row[island + '_days_since_organic'] = daysSinceOrganic;
      row[island + '_organic_recency'] = Math.round(organicRecency * 1e6) / 1e6;
      row[island + '_calc_30d'] = calc30d;
      row[island + '_detail_view_30d'] = detailView30d;
      row[island + '_seq_rcq_3d'] = seqRcq3d;
      row[island + '_interest_raw'] = Math.round(interestRaw * 1e4) / 1e4;
      row[island + '_interest_intensity'] = Math.round(interestIntensity * 1e4) / 1e4;
      row[island + '_evidence_count'] = evidenceCount;
      row[island + '_confidence'] = confidence;
      row[island + '_concept_acc'] = conceptAcc;
      row[island + '_intent_before_T'] = intentBeforeT ? 1 : 0;
    }

    for (var sIdx = 0; sIdx < ISLANDS.length; sIdx++) {
      var sIsl = ISLANDS[sIdx];
      if (row['initial_holding_' + sIsl] === 0 && unheldInterestRawSum > 0) {
        row[sIsl + '_interest_share_unheld'] = Math.round((row[sIsl + '_interest_raw'] / unheldInterestRawSum) * 1e4) / 1e4;
      } else {
        row[sIsl + '_interest_share_unheld'] = 0.0;
      }
    }

    var badges = 0;
    if (islandsReadCount >= 3) badges++;
    if (islandsTaskCount >= 3) badges++;
    if (islandsLv3Count >= 1) badges++;
    if (islandsLv3Count === 8) badges++;
    if (row.payment_env_level === 3) badges++;
    var allVisited = true;
    for (var vIdx = 0; vIdx < ISLANDS.length; vIdx++) {
      if ((row[ISLANDS[vIdx] + '_visit_total'] || 0) <= 0) {
        allVisited = false;
        break;
      }
    }
    if (allVisited) badges++;
    row.badges_count = badges;

    return row;
  }

  return {
    ISLANDS: ISLANDS,
    ONE_DAY_MS: ONE_DAY_MS,
    calcIslandEnvLevel: calcIslandEnvLevel,
    calc_island_env_level: calcIslandEnvLevel,
    computeUserSnapshot: computeUserSnapshot,
    compute_user_snapshot: computeUserSnapshot
  };
}));
