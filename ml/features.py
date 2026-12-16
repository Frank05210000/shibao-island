"""
ml/features.py: Feature engineering and day-60 snapshot construction for
Shibao Island Financial Marathon Dropout Prediction.

Provides:
  1. dropout_features(...): Pure function computing exact 14 features from
     frontend state (ledger, quest, consent, plan, now) — 1:1 parity with js/ai/features.js.
  2. build_snapshots(runners_df, monthly_df): Vectorized day-60 snapshot &
     dropout_6m label builder from synthetic parquet tables.
  3. split_train_valid_test(df, seed): Deterministic 70/15/15 split by uid.
"""

import os
import math
import argparse
from datetime import date
import numpy as np
import pandas as pd

ISLANDS = ["savings", "payment", "credit", "invest", "loan", "insure", "fx", "trust"]

SCENARIOS = ["wealth", "travel", "house", "car"]

SCENARIO_ROUTES = {
    "wealth": ["savings", "credit", "invest", "loan"],
    "travel": ["savings", "insure", "fx", "credit"],
    "house": ["savings", "loan", "insure", "trust"],
    "car": ["savings", "loan", "insure", "payment"],
}

NUMERIC_FEATURES = [
    "log_days_m1",
    "log_days_m2",
    "hit_m1",
    "hit_m2",
    "save_ratio_m1",
    "save_ratio_m2",
    "save_slope",
    "days_since_last_log",
    "main_modules_done",
    "quiz_avg",
    "has_budget",
    "consent_service",
    "target_months",
]

CATEGORICAL_FEATURES = ["scenario"]

FEATURE_SPEC = [
    {
        "name": "log_days_m1",
        "label": "第 1 月記帳天數",
        "desc": "計畫開始第 0–29 天內有記帳紀錄的不同日期天數（0–30）",
        "source": "ledger",
    },
    {
        "name": "log_days_m2",
        "label": "第 2 月記帳天數",
        "desc": "計畫開始第 30–59 天內有記帳紀錄的不同日期天數（0–30）",
        "source": "ledger",
    },
    {
        "name": "hit_m1",
        "label": "第 1 月是否達標",
        "desc": "第 1 個月記帳結餘（收入減支出）是否達到每月儲蓄目標（0 或 1）",
        "source": "ledger",
    },
    {
        "name": "hit_m2",
        "label": "第 2 月是否達標",
        "desc": "第 2 個月記帳結餘（收入減支出）是否達到每月儲蓄目標（0 或 1）",
        "source": "ledger",
    },
    {
        "name": "save_ratio_m1",
        "label": "第 1 月儲蓄達成率",
        "desc": "第 1 個月結餘除以每月儲蓄目標，裁切至 [-1, 3]",
        "source": "ledger",
    },
    {
        "name": "save_ratio_m2",
        "label": "第 2 月儲蓄達成率",
        "desc": "第 2 個月結餘除以每月儲蓄目標，裁切至 [-1, 3]",
        "source": "ledger",
    },
    {
        "name": "save_slope",
        "label": "儲蓄達成率變化斜率",
        "desc": "第 2 月與第 1 月儲蓄達成率之差（save_ratio_m2 − save_ratio_m1）",
        "source": "ledger",
    },
    {
        "name": "days_since_last_log",
        "label": "距最後一次記帳天數",
        "desc": "快照日距離最近一筆記帳紀錄的天數，若無記帳紀錄則為 60",
        "source": "ledger",
    },
    {
        "name": "main_modules_done",
        "label": "主線學習模組完成數",
        "desc": "該馬拉松情境 4 座主線島中，快照日前已完成的模組數（0–4）",
        "source": "quest",
    },
    {
        "name": "quiz_avg",
        "label": "學習測驗平均分數",
        "desc": "快照日前已作答學習模組的測驗平均分（0–100，未作答為 0）",
        "source": "quest",
    },
    {
        "name": "has_budget",
        "label": "是否設定消費預算",
        "desc": "記帳本中是否已針對任一支出類別設定大於 0 的月預算（0 或 1）",
        "source": "ledger",
    },
    {
        "name": "consent_service",
        "label": "是否同意陪跑與個人化服務",
        "desc": "使用者是否同意開啟服務分析與陪跑提醒（0 或 1）",
        "source": "consent",
    },
    {
        "name": "target_months",
        "label": "計畫目標月數",
        "desc": "理財馬拉松計畫預計執行的總月數",
        "source": "plan",
    },
    {
        "name": "scenario",
        "label": "理財馬拉松情境",
        "desc": "使用者選擇的人生目標情境（wealth／travel／house／car）",
        "source": "plan",
    },
]

ONE_DAY_MS = 86_400_000
_EPOCH = date(1970, 1, 1)


def _parse_utc_day(val):
    """Parse 'YYYY-MM-DD' string or epoch ms integer into integer UTC day number."""
    if val is None:
        return None
    if isinstance(val, (int, float)) and not isinstance(val, bool):
        if math.isnan(val):
            return None
        return int(math.floor(float(val) / ONE_DAY_MS))
    s = str(val).strip()
    if not s:
        return None
    # Support 'YYYY-MM-DD' or ISO string 'YYYY-MM-DDTHH:MM:SS...'
    date_part = s[:10]
    parts = date_part.split("-")
    if len(parts) == 3:
        y, m, d = int(parts[0]), int(parts[1]), int(parts[2])
        return (date(y, m, d) - _EPOCH).days
    return None


def _clip(val, lo, hi):
    return max(lo, min(hi, val))


def dropout_features(payload=None, *, ledger=None, quest=None, consent=None, plan=None, now=None, deposits=None):
    """
    Compute the 14 marathon dropout features from frontend state objects:
      - ledger: { entries: [{ id, type:'expense'|'income', amount, cat, pay, date:'YYYY-MM-DD', note, t }], budgets: { cat: amount } }
      - quest:  { scenario, modules: { 'travel:fx': { story, knowledge, task, sim, quiz, done, t } } }
      - consent: { service: bool }
      - plan:   { monthlySavingsTarget, totalMonths, scenario, startDate }
      - now:    'YYYY-MM-DD' or ms timestamp (defaults to startDate + 60 days)
      - deposits: optional [{ date:'YYYY-MM-DD', amount }] — payday auto-transfers into the goal account.
        When given, each window's savings come from these actual transfers instead of
        ledger income − expense (the bank sees the transfer; bookkeeping is only an estimate).

    Matches js/ai/features.js AIFeatures.dropoutFeatures identically.
    """
    if isinstance(payload, dict):
        ledger = payload.get("ledger", ledger)
        quest = payload.get("quest", quest)
        consent = payload.get("consent", consent)
        plan = payload.get("plan", plan)
        now = payload.get("now", now)
        deposits = payload.get("deposits", deposits)

    ledger = ledger or {}
    quest = quest or {}
    consent = consent or {}
    plan = plan or {}

    scenario = plan.get("scenario") or quest.get("scenario") or "wealth"
    if scenario not in SCENARIO_ROUTES:
        scenario = "wealth"

    monthly_target = float(plan.get("monthlySavingsTarget") or 0.0)
    total_months = int(plan.get("totalMonths") if plan.get("totalMonths") is not None else 12)

    start_day = _parse_utc_day(plan.get("startDate"))
    if start_day is None:
        start_day = 0

    now_day = _parse_utc_day(now)
    if now_day is None:
        now_day = start_day + 60

    snap_day = min(now_day, start_day + 60)
    if snap_day < start_day:
        snap_day = start_day

    entries = ledger.get("entries") or []
    m1_days = set()
    m2_days = set()
    m1_income = 0.0
    m1_expense = 0.0
    m2_income = 0.0
    m2_expense = 0.0
    last_entry_day = None

    for entry in entries:
        if not isinstance(entry, dict):
            continue
        entry_day = _parse_utc_day(entry.get("date"))
        if entry_day is None:
            entry_day = _parse_utc_day(entry.get("t"))
        if entry_day is None:
            continue

        offset = entry_day - start_day
        # m1=[0,30), m2=[30,60), never beyond snap_day
        if offset < 0 or offset >= 60 or entry_day > snap_day:
            continue

        if last_entry_day is None or entry_day > last_entry_day:
            last_entry_day = entry_day

        amt = float(entry.get("amount") or 0.0)
        etype = entry.get("type")

        if offset < 30:
            m1_days.add(entry_day)
            if etype == "income":
                m1_income += amt
            elif etype == "expense":
                m1_expense += amt
        else:
            m2_days.add(entry_day)
            if etype == "income":
                m2_income += amt
            elif etype == "expense":
                m2_expense += amt

    log_days_m1 = len(m1_days)
    log_days_m2 = len(m2_days)
    bal_m1 = m1_income - m1_expense
    bal_m2 = m2_income - m2_expense

    if isinstance(deposits, list):
        bal_m1 = 0.0
        bal_m2 = 0.0
        for dep in deposits:
            if not isinstance(dep, dict):
                continue
            dep_day = _parse_utc_day(dep.get("date"))
            if dep_day is None:
                continue
            offset = dep_day - start_day
            if offset < 0 or offset >= 60 or dep_day > snap_day:
                continue
            amt = float(dep.get("amount") or 0.0)
            if offset < 30:
                bal_m1 += amt
            else:
                bal_m2 += amt

    hit_m1 = 1 if (monthly_target > 0 and bal_m1 >= monthly_target) else 0
    hit_m2 = 1 if (monthly_target > 0 and bal_m2 >= monthly_target) else 0

    save_ratio_m1 = _clip(bal_m1 / monthly_target, -1.0, 3.0) if monthly_target > 0 else 0.0
    save_ratio_m2 = _clip(bal_m2 / monthly_target, -1.0, 3.0) if monthly_target > 0 else 0.0
    save_slope = save_ratio_m2 - save_ratio_m1

    if last_entry_day is None:
        days_since_last_log = 60
    else:
        days_since_last_log = int(_clip(snap_day - last_entry_day, 0, 60))

    # Budgets
    budgets = ledger.get("budgets") or {}
    has_budget = 0
    if isinstance(budgets, dict):
        for v in budgets.values():
            if isinstance(v, (int, float)) and not isinstance(v, bool) and not math.isnan(v) and v > 0:
                has_budget = 1
                break

    # Quest modules (main route completion + quiz average)
    route = SCENARIO_ROUTES[scenario]
    main_keys = {f"{scenario}:{isl}" for isl in route}
    modules = quest.get("modules") or {}

    # Cutoff timestamp for quest module records
    if now_day >= start_day + 60:
        cutoff_ms = snap_day * ONE_DAY_MS
    else:
        cutoff_ms = (snap_day + 1) * ONE_DAY_MS

    main_modules_done = 0
    quiz_scores = []
    if isinstance(modules, dict):
        for key, mod in modules.items():
            if not isinstance(mod, dict):
                continue
            mod_t = mod.get("t")
            if isinstance(mod_t, (int, float)) and not isinstance(mod_t, bool) and not math.isnan(mod_t):
                if mod_t >= cutoff_ms:
                    continue
            if key in main_keys and bool(mod.get("done")):
                main_modules_done += 1
            q_val = mod.get("quiz")
            if isinstance(q_val, (int, float)) and not isinstance(q_val, bool) and not math.isnan(q_val):
                quiz_scores.append(float(q_val))

    quiz_avg = (sum(quiz_scores) / len(quiz_scores)) if quiz_scores else 0.0

    consent_service = 1 if bool(consent.get("service")) else 0

    return {
        "log_days_m1": int(log_days_m1),
        "log_days_m2": int(log_days_m2),
        "hit_m1": int(hit_m1),
        "hit_m2": int(hit_m2),
        "save_ratio_m1": round(float(save_ratio_m1), 6),
        "save_ratio_m2": round(float(save_ratio_m2), 6),
        "save_slope": round(float(save_slope), 6),
        "days_since_last_log": int(days_since_last_log),
        "main_modules_done": int(main_modules_done),
        "quiz_avg": round(float(quiz_avg), 6),
        "has_budget": int(has_budget),
        "consent_service": int(consent_service),
        "target_months": int(total_months),
        "scenario": str(scenario),
    }


def split_train_valid_test(df, seed=42, train_frac=0.70, valid_frac=0.15):
    """
    Deterministic user-level (uid) 70/15/15 split.
    Ensures zero uid overlap across train, valid, and test splits.
    """
    unique_uids = np.array(sorted(df["uid"].unique()))
    rng = np.random.default_rng(seed)
    perm = rng.permutation(len(unique_uids))
    shuffled_uids = unique_uids[perm]

    n = len(shuffled_uids)
    n_train = int(n * train_frac)
    n_valid = int(n * valid_frac)

    train_set = set(shuffled_uids[:n_train])
    valid_set = set(shuffled_uids[n_train : n_train + n_valid])

    splits = np.where(
        df["uid"].isin(train_set),
        "train",
        np.where(df["uid"].isin(valid_set), "valid", "test"),
    )
    out = df.copy()
    out["split"] = splits
    return out


def build_snapshots(runners_df, monthly_df, seed=42):
    """
    Build day-60 (end of month 2) feature snapshot + dropout_6m label
    from runners.parquet and monthly.parquet.

    Label dropout_6m = 1 if:
      - runner aborted plan before/at month 6 (0 < dropout_month <= min(6, months)), OR
      - runner had a full month (30 consecutive days) with log_days == 0 within months 1..min(6, months).
    """
    m1 = monthly_df[monthly_df["month"] == 1].set_index("uid")
    m2 = monthly_df[monthly_df["month"] == 2].set_index("uid")

    r = runners_df.set_index("uid")
    uids = r.index

    log_days_m1 = m1.loc[uids, "log_days"].to_numpy(dtype=int)
    log_days_m2 = m2.loc[uids, "log_days"].to_numpy(dtype=int)
    hit_m1 = m1.loc[uids, "hit"].to_numpy(dtype=int)
    hit_m2 = m2.loc[uids, "hit"].to_numpy(dtype=int)
    sr_m1 = np.clip(m1.loc[uids, "save_ratio"].to_numpy(dtype=float), -1.0, 3.0)
    sr_m2 = np.clip(m2.loc[uids, "save_ratio"].to_numpy(dtype=float), -1.0, 3.0)
    save_slope = sr_m2 - sr_m1

    lld_m1 = m1.loc[uids, "last_log_day"].to_numpy(dtype=int)
    lld_m2 = m2.loc[uids, "last_log_day"].to_numpy(dtype=int)
    # Day 1 of month 1 = offset 0; day 30 of month 2 = offset 59; snapshot day = offset 60
    days_since_last = np.where(
        log_days_m2 > 0,
        31 - lld_m2,
        np.where(log_days_m1 > 0, 61 - lld_m1, 60),
    )
    days_since_last = np.clip(days_since_last, 0, 60).astype(int)

    # Learning features strictly up to month 2 (day 60)
    main_m = r[["main_s1_month", "main_s2_month", "main_s3_month", "main_s4_month"]].to_numpy(dtype=int)
    main_q = r[["main_s1_quiz", "main_s2_quiz", "main_s3_quiz", "main_s4_quiz"]].to_numpy(dtype=float)

    main_modules_done = np.sum((main_m > 0) & (main_m <= 2), axis=1).astype(int)

    q_mask = (main_m > 0) & (main_m <= 2) & (~np.isnan(main_q))
    # Partial attempt on station 1 before month 2 if not yet completed
    q_s1_partial = (main_m[:, 0] == 0) & (~np.isnan(main_q[:, 0]))
    q_mask[:, 0] = q_mask[:, 0] | q_s1_partial
    q_sum = np.where(q_mask, np.nan_to_num(main_q, nan=0.0), 0.0).sum(axis=1)
    q_cnt = q_mask.sum(axis=1)
    quiz_avg = np.where(q_cnt > 0, q_sum / np.maximum(q_cnt, 1), 0.0)

    # Label dropout_6m: inactive >= 30 days (log_days == 0 in any month 1..min(6, plan_months)) or aborted <= 6
    m_first6 = monthly_df[monthly_df["month"] <= 6].merge(
        runners_df[["uid", "months"]], on="uid", how="left"
    )
    m_first6_active_win = m_first6[m_first6["month"] <= np.minimum(6, m_first6["months"])]
    zero_log_6m = (
        m_first6_active_win.groupby("uid")["log_days"]
        .apply(lambda s: int((s == 0).any()))
        .reindex(uids, fill_value=0)
        .to_numpy(dtype=int)
    )
    dropout_m = r["dropout_month"].to_numpy(dtype=int)
    plan_m = r["months"].to_numpy(dtype=int)
    aborted_6m = ((dropout_m > 0) & (dropout_m <= np.minimum(6, plan_m))).astype(int)
    dropout_6m = np.maximum(zero_log_6m, aborted_6m).astype(int)

    snap_df = pd.DataFrame({
        "uid": uids.to_numpy(),
        "log_days_m1": log_days_m1,
        "log_days_m2": log_days_m2,
        "hit_m1": hit_m1,
        "hit_m2": hit_m2,
        "save_ratio_m1": np.round(sr_m1, 6),
        "save_ratio_m2": np.round(sr_m2, 6),
        "save_slope": np.round(save_slope, 6),
        "days_since_last_log": days_since_last,
        "main_modules_done": main_modules_done,
        "quiz_avg": np.round(quiz_avg, 6),
        "has_budget": r["has_budget"].to_numpy(dtype=int),
        "consent_service": r["consent_service"].to_numpy(dtype=int),
        "target_months": plan_m.astype(int),
        "scenario": r["scenario"].to_numpy(dtype=str),
        "dropout_6m": dropout_6m,
    })

    snap_df = split_train_valid_test(snap_df, seed=seed)
    return snap_df


def main():
    parser = argparse.ArgumentParser(description="Build day-60 feature snapshots and dropout_6m labels.")
    parser.add_argument("--data-dir", type=str, default="ml/data", help="Input/output data directory")
    parser.add_argument("--seed", type=int, default=42, help="Random seed for uid split")
    args = parser.parse_args()

    runners_df = pd.read_parquet(os.path.join(args.data_dir, "runners.parquet"))
    monthly_df = pd.read_parquet(os.path.join(args.data_dir, "monthly.parquet"))

    snap_df = build_snapshots(runners_df, monthly_df, seed=args.seed)
    out_path = os.path.join(args.data_dir, "snapshots.parquet")
    snap_df.to_parquet(out_path, index=False)

    print(f"Saved {len(snap_df)} day-60 snapshots to {out_path}")
    for sp in ["train", "valid", "test"]:
        sub = snap_df[snap_df["split"] == sp]
        print(f"  - {sp:5s}: n={len(sub):5d} | dropout_6m={sub['dropout_6m'].mean():.4f}")


if __name__ == "__main__":
    main()
