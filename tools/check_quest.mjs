#!/usr/bin/env node
// 檢查 RPG 冒險的情境、航線與 32 個學習模組結構：node tools/check_quest.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { window: {}, console };
ctx.window.window = ctx.window;
vm.createContext(ctx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
['js/quest/registry.js', 'js/quest/scenarios.js'].forEach(load);
const ISLANDS = ['savings', 'payment', 'credit', 'invest', 'loan', 'insure', 'fx', 'trust'];
const Q = ctx.window.SB.QUEST;
const errs = [];
const err = (k, m) => errs.push(`${k}: ${m}`);

for (const sc of Q.SCENARIO_IDS) {
  const f = `js/quest/modules/${sc}.js`;
  if (!fs.existsSync(path.join(root, f))) { err(sc, `缺少 ${f}`); continue; }
  try { load(f); } catch (e) { err(sc, `${f} 載入失敗：${e.message}`); }
  const s = Q.SCENARIOS[sc];
  if (!s.route || s.route.length < 3) err(sc, '主線航線少於 3 站');
  s.route.forEach((r) => { if (!ISLANDS.includes(r.island)) err(sc, `航線島 id 無效：${r.island}`); if (!r.why) err(sc, `${r.island} 缺少排序理由`); });
  if (new Set(s.route.map((r) => r.island)).size !== s.route.length) err(sc, '航線有重複的島');
  (Q.RECOMMEND[sc] || []).forEach((r) => { if (!ISLANDS.includes(r.island)) err(sc, `推薦規則島 id 無效：${r.island}`); });
}

const TASKS = { choice: 1, order: 1, checklist: 1, allocate: 1 };
const SIMS = {
  goalSaving: ['goal', 'months', 'saved', 'rate'], compound: ['monthly', 'years', 'rate'],
  fxBatch: ['budget', 'currency', 'rates', 'spread'], loanPayment: ['principal', 'rate', 'years', 'graceYears'],
  coverageGap: ['items'], monthlyCost: ['income', 'items'],
};
const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;
let count = 0;
for (const sc of Q.SCENARIO_IDS) for (const isl of ISLANDS) {
  const k = `${sc}:${isl}`, m = Q.module(sc, isl);
  if (!m) { err(k, '缺少模組'); continue; }
  count++;
  if (!nonEmpty(m.title)) err(k, '缺少 title');
  if (!m.story || !nonEmpty(m.story.title) || !Array.isArray(m.story.body) || m.story.body.length < 2) err(k, 'story 需 title 與至少 2 段');
  if (!Array.isArray(m.npc) || m.npc.length < 4) err(k, 'npc 至少 4 句');
  else m.npc.forEach((n, i) => { if (!['captain', 'npc'].includes(n.who) || !nonEmpty(n.line) || !nonEmpty(n.name)) err(k, `npc[${i}] 格式錯誤`); });
  if (!Array.isArray(m.knowledge) || m.knowledge.length < 4) err(k, 'knowledge 至少 4 點');
  else m.knowledge.forEach((x, i) => { if (!nonEmpty(x.title) || !nonEmpty(x.text)) err(k, `knowledge[${i}] 缺內容`); });
  const t = m.task || {};
  if (!TASKS[t.type]) err(k, `task.type 無效：${t.type}`);
  else {
    if (!nonEmpty(t.title) || !nonEmpty(t.prompt)) err(k, 'task 缺 title／prompt');
    if (t.type === 'choice') (t.items || []).forEach((it, i) => { if (!Array.isArray(it.options) || !(it.answer >= 0 && it.answer < it.options.length) || !nonEmpty(it.explain)) err(k, `task.items[${i}] 答案或解說錯誤`); });
    if (t.type === 'choice' && !(t.items && t.items.length >= 2)) err(k, 'choice 至少 2 題');
    if (t.type === 'order' && !(t.items && t.items.length >= 3)) err(k, 'order 至少 3 步');
    if (t.type === 'checklist') { const it = t.items || []; if (it.length < 4 || !it.some((x) => x.correct) || !it.some((x) => !x.correct)) err(k, 'checklist 至少 4 項且需有對有錯'); }
    if (t.type === 'allocate') {
      const b = t.buckets || [];
      if (!(t.total > 0) || b.length < 2) err(k, 'allocate 需 total 與至少 2 個分類');
      if (b.reduce((a, x) => a + (x.min || 0), 0) > t.total || b.reduce((a, x) => a + (x.max || 0), 0) < t.total) err(k, 'allocate 的 min／max 無法湊出 total');
    }
  }
  const s = m.sim || {};
  if (!SIMS[s.type]) err(k, `sim.type 無效：${s.type}`);
  else {
    SIMS[s.type].forEach((p) => { if (!s.params || s.params[p] === undefined) err(k, `sim.params 缺少 ${p}`); });
    if (!nonEmpty(s.title) || !nonEmpty(s.takeaway)) err(k, 'sim 缺 title／takeaway');
  }
  if (!Array.isArray(m.quiz) || m.quiz.length !== 5) err(k, 'quiz 必須 5 題');
  else m.quiz.forEach((q, i) => {
    if (!(q.level >= 1 && q.level <= 3) || !nonEmpty(q.concept) || !nonEmpty(q.q) || !nonEmpty(q.explain)) err(k, `quiz[${i}] 欄位不齊`);
    if (!Array.isArray(q.options) || q.options.length !== 4 || !(q.answer >= 0 && q.answer < 4)) err(k, `quiz[${i}] 選項或答案錯誤`);
  });
  if (!m.recommend || !Array.isArray(m.recommend.services)) err(k, '缺 recommend.services');
  if (!m.reward || !(m.reward.coins > 0) || !nonEmpty(m.reward.stamp)) err(k, 'reward 需 coins 與 stamp');
  if (!['draft', 'checked'].includes(m.review)) err(k, 'review 必須是 draft 或 checked');
}

console.log(`模組 ${count}／${Q.SCENARIO_IDS.length * ISLANDS.length}`);
if (errs.length) { console.log(errs.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
console.log('✓ 情境、航線與學習模組結構檢查通過');
