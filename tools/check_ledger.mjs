#!/usr/bin/env node
// 檢查記帳唯讀查詢 SB.ledger 的計算：node tools/check_ledger.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { window: {}, console, Date, Math, JSON };
ctx.window.window = ctx.window;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/ledger/ledger.js'), 'utf8'), ctx, { filename: 'ledger.js' });
const SB = ctx.window.SB;
const L = SB.ledger;
const NOW = new Date(2026, 11, 2, 12).getTime(); // 2026-12-02

let id = 0;
const E = (date, type, amount, cat) => ({ id: 'e' + (++id), date, type, amount, cat, pay: 'cash', note: '', t: id });
SB.state = {
  ledger: {
    entries: [
      // 10 月：收入 30000，支出 20000 → 結餘 10000（達標 8000）
      E('2026-10-05', 'income', 30000, 'salary'), E('2026-10-06', 'expense', 15000, 'housing'), E('2026-10-06', 'expense', 5000, 'food'),
      ...[10, 11, 12, 13, 14, 15, 16, 17].map((d) => E('2026-10-' + d, 'expense', 1, 'other')), // 10 月共記 10 天 → 結餘 9992 達標
      // 11 月：收入 30000，支出 25000 → 結餘 5000（未達標）
      E('2026-11-05', 'income', 30000, 'salary'), E('2026-11-08', 'expense', 15000, 'housing'), E('2026-11-30', 'expense', 10000, 'food'),
      // 12 月（本月）：連續 12/01、12/02
      E('2026-12-01', 'expense', 120, 'food'), E('2026-12-02', 'expense', 280, 'transport'), E('2026-12-02', 'income', 500, 'bonus'),
    ],
    budgets: { food: 6000, transport: 2000 },
  },
};

const m11 = L.month('2026-11');
assert.equal(m11.income, 30000); assert.equal(m11.expense, 25000); assert.equal(m11.balance, 5000); assert.equal(m11.logDays, 3);
const m12 = L.month(null, NOW);
assert.equal(m12.ym, '2026-12'); assert.equal(m12.balance, 100); assert.equal(m12.logDays, 2);

const cats = L.byCategory('2026-11');
assert.equal(cats[0].id, 'housing'); assert.equal(Math.round(cats[1].pct * 100), 40);

const tr = L.trend(6, NOW);
assert.equal(tr.length, 6); assert.equal(tr[0].ym, '2026-07'); assert.equal(tr[5].ym, '2026-12'); assert.equal(tr[3].balance, 9992);
assert.equal(L.shiftYm('2026-01', -1), '2025-12'); assert.equal(L.shiftYm('2026-12', 1), '2027-01');

const bs = L.budgetStatus('2026-11');
const food = bs.find((b) => b.id === 'food');
assert.equal(food.spent, 10000); assert.equal(food.over, true);
assert.equal(bs.find((b) => b.id === 'transport').over, false);

assert.equal(L.streak(NOW), 3, "11/30、12/01、12/02 連續");
assert.equal(L.streak(new Date(2026, 11, 3, 9).getTime()), 3, '今天還沒記，昨天有記，streak 延續');
assert.equal(L.streak(new Date(2026, 11, 5, 9).getTime()), 0);

const p = L.planProgress({ targetAmount: 60000, monthlySavingsTarget: 8000, totalMonths: 6, startDate: '2026-10-01', savedAmount: 12000 }, NOW);
assert.equal(p.months.length, 3);
assert.equal(p.saved, 12000 + 9992 + 5000 + 100);
assert.equal(p.hitMonths, 1); assert.equal(p.closedMonths, 2);
assert.equal(p.months[0].status, 'hit');
assert.equal(p.months[1].status, 'insufficient', '11 月只記 3 天，不算達標');
assert.equal(p.insufficientMonths, 1);
assert.equal(p.avgBalance, 7496);
assert.equal(p.etaMonths, Math.ceil((60000 - 27092) / 7496));
assert.equal(p.planEta, Math.ceil((60000 - 27092) / 8000));
assert.equal(L.etaWith({ targetAmount: 60000, monthlySavingsTarget: 8000, startDate: '2026-10-01', savedAmount: 12000 }, 11000, NOW), 3);

const q1 = L.parseQuick('午餐 120');
assert.deepEqual([q1.type, q1.cat, q1.amount], ['expense', 'food', 120]);
const q2 = L.parseQuick('薪水 3.5萬');
assert.deepEqual([q2.type, q2.cat, q2.amount], ['income', 'salary', 35000]);
const q3 = L.parseQuick('計程車280元');
assert.deepEqual([q3.cat, q3.amount], ['transport', 280]);
assert.equal(L.parseQuick('沒有數字'), null);

console.log('check_ledger: all assertions passed');
