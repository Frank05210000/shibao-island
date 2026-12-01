"""
ml/generate.py: Synthetic data generator for Shibao Island Financial Marathon Dropout Prediction.
Generates 20,000 runners across 4 marathon scenarios (wealth, travel, house, car)
and 3 latent behavioral archetypes (stable, sprint_stall, catch_up),
with 12-month ledger trajectories, 8 expense categories, main-route learning progress,
8-island mastery, and stochastic pre-month-6 dropout (~25-35%).

Outputs:
  - ml/data/runners.parquet
  - ml/data/monthly.parquet
  - ml/data/truth.json
"""

import os
import json
import argparse
from datetime import date, timedelta
import numpy as np
import pandas as pd

ISLANDS = ["savings", "payment", "credit", "invest", "loan", "insure", "fx", "trust"]

ISLAND_NAMES = {
    "savings": "存錢果園",
    "payment": "支付港口",
    "credit": "信用卡山",
    "invest": "投資森林",
    "loan": "貸款峽谷",
    "insure": "保險燈塔",
    "fx": "外匯島",
    "trust": "信託島",
}

SCENARIOS = ["wealth", "travel", "house", "car"]

SCENARIO_META = {
    "wealth": {
        "label": "存錢與財富累積",
        "plan_id": "student-first-pot",
        "target": 300000,
        "saved": 100000,
        "months": 24,
        "route": ["savings", "credit", "invest", "loan"],
        "share": 0.34,
        "income_mean": 42000,
        "income_std": 9000,
    },
    "travel": {
        "label": "出國旅遊",
        "plan_id": "travel-japan",
        "target": 60000,
        "saved": 12000,
        "months": 6,
        "route": ["savings", "insure", "fx", "credit"],
        "share": 0.24,
        "income_mean": 40000,
        "income_std": 8000,
    },
    "car": {
        "label": "買車計畫",
        "plan_id": "office-car-downpayment",
        "target": 250000,
        "saved": 0,
        "months": 24,
        "route": ["savings", "loan", "insure", "payment"],
        "share": 0.22,
        "income_mean": 48000,
        "income_std": 10000,
    },
    "house": {
        "label": "買房置產",
        "plan_id": "engineer-home-downpayment",
        "target": 1500000,
        "saved": 0,
        "months": 60,
        "route": ["savings", "loan", "insure", "trust"],
        "share": 0.20,
        "income_mean": 68000,
        "income_std": 14000,
    },
}

EXPENSE_CATEGORIES = ["餐飲", "交通", "購物", "娛樂", "居住", "醫療", "學習", "其他"]
# Base Dirichlet concentration weights for 8 expense categories
EXPENSE_DIRICHLET_ALPHA = np.array([6.0, 2.2, 3.0, 2.5, 7.5, 1.2, 1.6, 2.0], dtype=float)

ARCHETYPES = ["stable", "sprint_stall", "catch_up"]
ARCHETYPE_PROBS = [0.45, 0.30, 0.25]


def _sigmoid(x):
    return 1.0 / (1.0 + np.exp(-np.clip(x, -30.0, 30.0)))


def generate_synthetic_data(n_runners=20000, months=12, seed=42, out_dir="ml/data"):
    """
    Generate synthetic marathon runners and monthly ledger/learning trajectories.
    Deterministic for a fixed (n_runners, months, seed).
    """
    rng = np.random.default_rng(seed)
    n = int(n_runners)
    m_total = int(months)

    uids = np.array([f"r_{i + 1:05d}" for i in range(n)])

    # 1. Sample scenarios and archetypes
    sc_probs = [SCENARIO_META[s]["share"] for s in SCENARIOS]
    scenarios = rng.choice(SCENARIOS, size=n, p=sc_probs)
    archetypes = rng.choice(ARCHETYPES, size=n, p=ARCHETYPE_PROBS)

    # 2. Plan parameters (perturbed ±30% around template)
    targets = np.zeros(n, dtype=float)
    initial_saved = np.zeros(n, dtype=float)
    plan_months = np.zeros(n, dtype=int)
    base_income = np.zeros(n, dtype=float)

    for sc in SCENARIOS:
        mask = scenarios == sc
        cnt = int(mask.sum())
        if cnt == 0:
            continue
        meta = SCENARIO_META[sc]
        t_mult = rng.uniform(0.70, 1.30, size=cnt)
        m_mult = rng.uniform(0.70, 1.30, size=cnt)
        s_mult = rng.uniform(0.70, 1.30, size=cnt)

        sc_targets = np.round(meta["target"] * t_mult / 1000.0) * 1000.0
        sc_saved = np.round(meta["saved"] * s_mult / 1000.0) * 1000.0 if meta["saved"] > 0 else np.zeros(cnt)
        sc_saved = np.minimum(sc_saved, sc_targets * 0.60)
        sc_months = np.maximum(4, np.round(meta["months"] * m_mult).astype(int))

        targets[mask] = sc_targets
        initial_saved[mask] = sc_saved
        plan_months[mask] = sc_months

        inc = rng.normal(meta["income_mean"], meta["income_std"], size=cnt)
        base_income[mask] = np.maximum(22000.0, np.round(inc / 500.0) * 500.0)

    monthly_target = np.maximum(1500.0, np.round((targets - initial_saved) / plan_months / 100.0) * 100.0)
    # Ensure base_income can reasonably accommodate monthly_target + living expenses
    base_income = np.maximum(base_income, monthly_target * 2.1 + 12000.0)

    # Start dates spread across 2025-01-01 .. 2025-06-30
    base_start = date(2025, 1, 1)
    start_offsets = rng.integers(0, 180, size=n)
    start_dates = np.array([(base_start + timedelta(days=int(d))).isoformat() for d in start_offsets])

    # Runner-level consent_service and has_budget (noisy correlation with archetype)
    is_stable = archetypes == "stable"
    is_stall = archetypes == "sprint_stall"
    is_catch = archetypes == "catch_up"

    consent_prob = np.where(is_stable, 0.78, np.where(is_catch, 0.72, 0.60))
    consent_service = rng.random(n) < consent_prob

    budget_prob = np.where(is_stable, 0.64, np.where(is_catch, 0.54, 0.36))
    has_budget = (rng.random(n) < budget_prob).astype(int)

    # Individual latent discipline (creates realistic overlap across archetypes)
    indiv_discipline = rng.normal(0.0, 1.0, size=n)

    # 3. Generate Month 1 and Month 2 behaviors BEFORE determining future dropout
    #    (prevents label leakage into m1/m2 features and creates realistic noise)
    log_days_mat = np.zeros((n, m_total), dtype=int)
    save_ratio_mat = np.zeros((n, m_total), dtype=float)
    last_log_day_mat = np.zeros((n, m_total), dtype=int)

    # Archetype-specific mean curves across months 1..m_total (index 0..m_total-1)
    # Designed so:
    # - Months 1-2 have genuine signal BUT substantial overlap (PR-AUC ~0.68-0.78)
    # - Months 1-12 temporal shapes cleanly distinguish stable / sprint_stall / catch_up
    months_idx = np.arange(m_total)

    # Stable: steady high log_days (~22), steady save_ratio (~1.22) throughout months 1..12
    stable_log_curve = np.full(m_total, 22.0) + np.sin(months_idx * 0.5) * 0.4
    stable_sr_curve = np.full(m_total, 1.22) + np.linspace(0.0, 0.06, m_total)

    # Sprint & Stall: hot start in m1 (~23, sr 1.65), softens in m2 (~12.5, sr 0.85),
    # then stalls sharply from m3 onward
    stall_log_curve = np.array([23.0, 12.5, 5.5, 3.5, 2.8, 2.4, 2.0, 2.0, 1.8, 1.8, 1.8, 1.8][:m_total])
    stall_sr_curve = np.array([1.65, 0.85, 0.35, 0.22, 0.16, 0.12, 0.10, 0.08, 0.08, 0.06, 0.06, 0.06][:m_total])

    # Catch-up: moderate-steady logging (~10->13.5), weak early savings in m1-m4 (0.35->0.80),
    # recovering steadily in m5..m12 (0.95->1.28)
    catch_log_curve = np.array([10.5, 11.5, 12.0, 12.4, 12.8, 13.0, 13.2, 13.4, 13.5, 13.6, 13.6, 13.8][:m_total])
    catch_sr_curve = np.array([0.35, 0.52, 0.68, 0.82, 0.94, 1.04, 1.12, 1.18, 1.22, 1.25, 1.27, 1.28][:m_total])

    if m_total > 12:
        pad = m_total - 12
        stall_log_curve = np.pad(stall_log_curve, (0, pad), constant_values=1.8)
        stall_sr_curve = np.pad(stall_sr_curve, (0, pad), constant_values=0.06)
        catch_log_curve = np.pad(catch_log_curve, (0, pad), constant_values=13.8)
        catch_sr_curve = np.pad(catch_sr_curve, (0, pad), constant_values=1.28)

    # Personal random effects for logging & saving
    log_person_shift = rng.normal(0.0, 2.5, size=n) + 1.4 * indiv_discipline
    sr_person_shift = rng.normal(0.0, 0.18, size=n) + 0.11 * indiv_discipline

    for m_i in range(m_total):
        mean_log = np.where(
            is_stable, stable_log_curve[m_i],
            np.where(is_stall, stall_log_curve[m_i], catch_log_curve[m_i])
        )
        mean_sr = np.where(
            is_stable, stable_sr_curve[m_i],
            np.where(is_stall, stall_sr_curve[m_i], catch_sr_curve[m_i])
        )

        # Extra noise in months 1-2 to prevent trivial separation at snapshot day 60
        log_noise_sd = 4.5 if m_i < 2 else 2.2
        sr_noise_sd = 0.40 if m_i < 2 else 0.18

        raw_log = mean_log + log_person_shift * (0.65 if m_i < 2 else 0.50) + rng.normal(0.0, log_noise_sd, size=n)
        raw_sr = mean_sr + sr_person_shift * (0.65 if m_i < 2 else 0.50) + rng.normal(0.0, sr_noise_sd, size=n)

        # Active months have at least 1 log day before dropout is applied
        log_days_mat[:, m_i] = np.clip(np.round(raw_log), 1, 30).astype(int)
        save_ratio_mat[:, m_i] = np.clip(raw_sr, -1.0, 3.0)

        # Last log day within 30-day month: higher log_days -> closer to day 30, with noise
        # Beta-like distribution skewed toward end of month proportional to log_days / 30
        p_end = np.clip(log_days_mat[:, m_i] / 30.0, 0.05, 0.98)
        expected_gap = (1.0 - p_end) * 14.0
        gap = np.round(rng.exponential(scale=np.maximum(1.2, expected_gap)))
        # Ensure last_log_day is at least log_days and at most 30
        lld = np.clip(30 - gap, np.minimum(log_days_mat[:, m_i], 30), 30).astype(int)
        last_log_day_mat[:, m_i] = lld

    # Small fraction (~2.5%) already go quiet in month 2 (extreme early lapse)
    early_lapse_prob = np.where(is_stall, 0.06, np.where(is_catch, 0.015, 0.005))
    early_lapse_m2 = rng.random(n) < early_lapse_prob
    log_days_mat[early_lapse_m2, 1] = 0
    save_ratio_mat[early_lapse_m2, 1] = 0.0
    last_log_day_mat[early_lapse_m2, 1] = 0

    # 4. Learning progress on 4 main-route stations
    # Station completion months (1..m_total, 0 if not completed)
    main_months = np.zeros((n, 4), dtype=int)
    main_quiz = np.full((n, 4), np.nan, dtype=float)

    # Engagement factor for learning by month 2 and overall
    learn_propensity = (
        np.where(is_stable, 0.55, np.where(is_catch, 0.40, -0.35))
        + 0.45 * indiv_discipline
        + 0.30 * has_budget
        + 0.25 * consent_service.astype(float)
        + rng.normal(0.0, 0.85, size=n)
    )

    for s_idx in range(4):
        # Probability of completing station s_idx in month 1..2 vs later vs never
        # Sequential: must complete earlier station first (or in same/earlier month)
        if s_idx == 0:
            p_m12 = _sigmoid(0.65 + 0.55 * learn_propensity)
            p_later = _sigmoid(0.90 + 0.50 * learn_propensity)
        elif s_idx == 1:
            p_m12 = _sigmoid(-0.20 + 0.60 * learn_propensity)
            p_later = _sigmoid(0.35 + 0.55 * learn_propensity)
        elif s_idx == 2:
            p_m12 = _sigmoid(-1.30 + 0.55 * learn_propensity)
            p_later = _sigmoid(-0.20 + 0.55 * learn_propensity)
        else:
            p_m12 = _sigmoid(-2.40 + 0.50 * learn_propensity)
            p_later = _sigmoid(-0.80 + 0.55 * learn_propensity)

        prev_m = np.ones(n, dtype=int) if s_idx == 0 else main_months[:, s_idx - 1]
        eligible_m12 = (s_idx == 0) | ((prev_m > 0) & (prev_m <= 2))
        done_m12 = eligible_m12 & (rng.random(n) < p_m12)

        # Assign month 1 or 2 (respecting prev_m)
        m12_choice = np.where(prev_m == 2, 2, np.where(rng.random(n) < (0.65 if s_idx == 0 else 0.30), 1, 2))
        main_months[:, s_idx] = np.where(done_m12, m12_choice, 0)

        # Store tentative later completion (will be masked out if runner drops out before that month)
        eligible_later = (~done_m12) & ((s_idx == 0) | (prev_m > 0))
        done_later = eligible_later & (rng.random(n) < p_later)
        min_m = np.maximum(3, prev_m)
        later_m = np.minimum(m_total, min_m + rng.integers(0, 4, size=n))
        main_months[:, s_idx] = np.where(done_later, later_m, main_months[:, s_idx])

        # Quiz scores (0-100) for attempted stations (completed + some partial attempts in m1-2)
        attempted = (main_months[:, s_idx] > 0) | ((s_idx == 0) & (rng.random(n) < 0.25))
        q_mean = 72.0 + 7.5 * learn_propensity + (4.0 if s_idx >= 2 else 0.0)
        q_raw = np.clip(np.round(rng.normal(q_mean, 13.0, size=n)), 25.0, 100.0)
        main_quiz[:, s_idx] = np.where(attempted, q_raw, np.nan)

    # Compute snapshot-time (month <= 2) features for dropout hazard
    m1_log = log_days_mat[:, 0]
    m2_log = log_days_mat[:, 1]
    m1_sr = save_ratio_mat[:, 0]
    m2_sr = save_ratio_mat[:, 1]
    save_slope_m2 = m2_sr - m1_sr
    hit_m1 = (m1_sr >= 1.0).astype(int)
    hit_m2 = ((m2_sr >= 1.0) & (m2_log > 0)).astype(int)

    days_since_last_m2 = np.where(
        m2_log > 0,
        31 - last_log_day_mat[:, 1],
        np.where(m1_log > 0, 61 - last_log_day_mat[:, 0], 60),
    )

    main_done_m2 = np.sum((main_months > 0) & (main_months <= 2), axis=1)
    # Quiz avg using stations completed/attempted by month 2
    q_m2_mask = (main_months > 0) & (main_months <= 2) & (~np.isnan(main_quiz))
    # Also include station 0 partial quiz attempt if not completed yet
    q_s0_partial = (main_months[:, 0] == 0) & (~np.isnan(main_quiz[:, 0]))
    q_m2_mask[:, 0] = q_m2_mask[:, 0] | q_s0_partial
    q_m2_sum = np.where(q_m2_mask, np.nan_to_num(main_quiz, nan=0.0), 0.0).sum(axis=1)
    q_m2_cnt = q_m2_mask.sum(axis=1)
    quiz_avg_m2 = np.where(q_m2_cnt > 0, q_m2_sum / np.maximum(q_m2_cnt, 1), 0.0)

    # 5. Generate dropout probability (before month 6) using observed early signals + archetype + unobserved life shock
    # Tuned so:
    # - Overall dropout_6m rate is ~30% (target 25-35%)
    # - Realistic noise gives test PR-AUC around 0.68-0.78 (target 0.55-0.85, NOT ~1.0)
    sc_risk = np.where(
        scenarios == "house", 0.22,
        np.where(scenarios == "car", 0.08, np.where(scenarios == "wealth", -0.05, -0.25))
    )
    arch_risk = np.where(is_stall, 1.05, np.where(is_catch, -0.35, -0.95))

    unobserved_shock = rng.normal(0.0, 1.45, size=n)

    dropout_logit = (
        -0.95
        - 0.080 * (m2_log - 15.0)
        + 0.025 * (m1_log - 18.0)
        + 0.050 * (days_since_last_m2 - 5.0)
        - 0.50 * (m2_sr - 0.90)
        - 0.42 * save_slope_m2
        - 0.22 * hit_m2
        - 0.20 * main_done_m2
        - 0.008 * (quiz_avg_m2 - 60.0)
        - 0.28 * has_budget
        - 0.20 * consent_service.astype(float)
        + 0.008 * (plan_months - 24.0)
        + sc_risk
        + arch_risk
        + unobserved_shock
    )

    p_drop_6m = _sigmoid(dropout_logit)
    will_drop_6m = early_lapse_m2 | (rng.random(n) < p_drop_6m)

    # Assign dropout_month (0 = no dropout within m_total months)
    dropout_month = np.zeros(n, dtype=int)
    dropout_month[early_lapse_m2] = 2

    # For runners dropping out in months 3..6 (capped at plan_months so short plans don't drop out after finishing)
    drop_3_to_6 = will_drop_6m & (~early_lapse_m2)
    cnt_d36 = int(drop_3_to_6.sum())
    if cnt_d36 > 0:
        # Weighted slightly earlier for sprint_stall
        d_choices = rng.choice([3, 4, 5, 6], size=cnt_d36, p=[0.34, 0.28, 0.22, 0.16])
        max_eligible_m = np.minimum(6, plan_months[drop_3_to_6])
        dropout_month[drop_3_to_6] = np.minimum(d_choices, max_eligible_m)

    # Late dropouts (months 7..12) among those who survived month 6 and still have plan_months > 6
    survivor_6m = dropout_month == 0
    late_drop_prob = np.where(is_stall, 0.35, np.where(is_catch, 0.08, 0.04))
    late_drop = survivor_6m & (plan_months > 6) & (rng.random(n) < late_drop_prob)
    cnt_late = int(late_drop.sum())
    if cnt_late > 0 and m_total > 6:
        late_choices = rng.integers(7, m_total + 1, size=cnt_late)
        dropout_month[late_drop] = np.minimum(late_choices, plan_months[late_drop])

    # Apply dropout mask: after dropout_month, runner stops logging and stops completing modules
    for m_i in range(m_total):
        m_num = m_i + 1
        dropped = (dropout_month > 0) & (m_num >= dropout_month)
        log_days_mat[dropped, m_i] = 0
        save_ratio_mat[dropped, m_i] = 0.0
        last_log_day_mat[dropped, m_i] = 0

    for s_idx in range(4):
        dropped_before_done = (dropout_month > 0) & (main_months[:, s_idx] >= dropout_month)
        main_months[dropped_before_done, s_idx] = 0

    # 6. Compute monthly income, 8-category expenses, balance, and hit flag
    # Vectorized over (n, m_total)
    income_mat = np.zeros((n, m_total), dtype=float)
    expense_mat = np.zeros((n, m_total), dtype=float)
    balance_mat = np.zeros((n, m_total), dtype=float)
    hit_mat = np.zeros((n, m_total), dtype=int)
    exp_cat_mat = np.zeros((n, m_total, len(EXPENSE_CATEGORIES)), dtype=float)

    # Per-runner category preference weights (Dirichlet)
    cat_shares = rng.dirichlet(EXPENSE_DIRICHLET_ALPHA, size=n)  # (n, 8)

    for m_i in range(m_total):
        active_m = log_days_mat[:, m_i] > 0
        # Income fluctuates ±8% monthly
        inc_m = np.round(base_income * rng.normal(1.0, 0.06, size=n) / 100.0) * 100.0
        inc_m = np.maximum(18000.0, inc_m)
        # Desired balance from save_ratio * monthly_target
        bal_m = np.round(save_ratio_mat[:, m_i] * monthly_target)
        exp_m = np.maximum(2000.0, inc_m - bal_m)
        # Reconcile exact balance = income - expense and exact clipped save_ratio
        bal_m = inc_m - exp_m
        sr_exact = np.clip(bal_m / monthly_target, -1.0, 3.0)

        income_mat[:, m_i] = np.where(active_m, inc_m, 0.0)
        expense_mat[:, m_i] = np.where(active_m, exp_m, 0.0)
        balance_mat[:, m_i] = np.where(active_m, bal_m, 0.0)
        save_ratio_mat[:, m_i] = np.where(active_m, sr_exact, 0.0)
        hit_mat[:, m_i] = (active_m & (bal_m >= monthly_target)).astype(int)

        # Split expense across 8 categories with slight monthly noise
        noise_w = np.clip(cat_shares * rng.normal(1.0, 0.12, size=(n, 8)), 0.01, None)
        noise_w /= noise_w.sum(axis=1, keepdims=True)
        cats_m = np.round(noise_w * expense_mat[:, m_i][:, None])
        # Adjust '其他' (last col) so sum equals expense_mat exactly
        cats_m[:, -1] = np.maximum(0.0, expense_mat[:, m_i] - cats_m[:, :-1].sum(axis=1))
        exp_cat_mat[:, m_i, :] = np.where(active_m[:, None], cats_m, 0.0)

    # 7. Compute 8-island mastery (0..100) for radar analytics
    # Higher on the scenario's 4 main-route islands (and scaled by completed stations / staying active)
    mastery_cols = {}
    still_active_6m = (dropout_month == 0) | (dropout_month > 6)
    total_done = np.sum(main_months > 0, axis=1)

    for isl in ISLANDS:
        # Check if isl is on each runner's main route and which station index (0..3)
        on_route_pos = np.full(n, -1, dtype=int)
        for sc in SCENARIOS:
            route = SCENARIO_META[sc]["route"]
            if isl in route:
                pos = route.index(isl)
                on_route_pos[scenarios == sc] = pos

        is_on_route = on_route_pos >= 0
        # Check whether that specific station was completed
        station_done = np.zeros(n, dtype=bool)
        for pos in range(4):
            mask_pos = on_route_pos == pos
            station_done[mask_pos] = main_months[mask_pos, pos] > 0

        base_m = np.where(
            station_done,
            68.0 + 12.0 * still_active_6m.astype(float) + 3.0 * total_done,
            np.where(
                is_on_route,
                38.0 + 10.0 * still_active_6m.astype(float),
                20.0 + 8.0 * still_active_6m.astype(float) + 2.5 * total_done,
            ),
        )
        m_val = np.clip(np.round(base_m + rng.normal(0.0, 11.0, size=n), 1), 0.0, 100.0)
        mastery_cols[f"mastery_{isl}"] = m_val

    # 8. Funnel helper indicators: week1_logged & completed_goal (for plan_months <= 12)
    week1_prob = np.clip(0.55 + 0.022 * log_days_mat[:, 0], 0.50, 0.98)
    week1_logged = ((log_days_mat[:, 0] > 0) & (rng.random(n) < week1_prob)).astype(int)

    # Goal achievement for plans with plan_months <= m_total
    cum_saved = np.zeros(n, dtype=float)
    for i_m in range(m_total):
        within_plan = (i_m + 1) <= plan_months
        cum_saved += np.where(within_plan, balance_mat[:, i_m], 0.0)
    eligible_goal = plan_months <= m_total
    completed_goal = (
        eligible_goal
        & ((dropout_month == 0) | (dropout_month > plan_months))
        & ((initial_saved + cum_saved) >= targets * 0.98)
    ).astype(int)

    # 9. Build runners DataFrame
    runners_dict = {
        "uid": uids,
        "scenario": scenarios,
        "target": targets,
        "initial_saved": initial_saved,
        "months": plan_months,
        "monthly_target": monthly_target,
        "start_date": start_dates,
        "consent_service": consent_service.astype(bool),
        "has_budget": has_budget,
        "archetype": archetypes,
        "week1_logged": week1_logged,
        "dropout_month": dropout_month,
        "completed_goal": completed_goal,
        "main_s1_month": main_months[:, 0],
        "main_s2_month": main_months[:, 1],
        "main_s3_month": main_months[:, 2],
        "main_s4_month": main_months[:, 3],
        "main_s1_quiz": main_quiz[:, 0],
        "main_s2_quiz": main_quiz[:, 1],
        "main_s3_quiz": main_quiz[:, 2],
        "main_s4_quiz": main_quiz[:, 3],
    }
    runners_dict.update(mastery_cols)
    runners_df = pd.DataFrame(runners_dict)

    # 10. Build monthly DataFrame (n * m_total rows)
    uid_rep = np.repeat(uids, m_total)
    month_tile = np.tile(np.arange(1, m_total + 1, dtype=int), n)
    start_off_rep = np.repeat(start_offsets, m_total)
    lld_flat = last_log_day_mat.reshape(-1)

    # Compute ISO date string for last_log_date where lld > 0
    # Month m covers offsets [(m-1)*30, m*30), day d in 1..30 is offset (m-1)*30 + (d-1)
    base_ord = base_start.toordinal()
    day_ords = base_ord + start_off_rep + (month_tile - 1) * 30 + (lld_flat - 1)
    last_log_dates = [
        date.fromordinal(int(o)).isoformat() if d > 0 else None
        for o, d in zip(day_ords, lld_flat)
    ]

    monthly_dict = {
        "uid": uid_rep,
        "month": month_tile,
        "income": income_mat.reshape(-1),
        "expense": expense_mat.reshape(-1),
        "balance": balance_mat.reshape(-1),
        "save_ratio": np.round(save_ratio_mat.reshape(-1), 6),
        "hit": hit_mat.reshape(-1),
        "log_days": log_days_mat.reshape(-1),
        "last_log_day": lld_flat,
        "last_log_date": last_log_dates,
    }
    for c_idx, cat in enumerate(EXPENSE_CATEGORIES):
        monthly_dict[f"exp_{cat}"] = exp_cat_mat[:, :, c_idx].reshape(-1)

    monthly_df = pd.DataFrame(monthly_dict)

    # 11. Save to parquet & truth.json
    os.makedirs(out_dir, exist_ok=True)
    runners_path = os.path.join(out_dir, "runners.parquet")
    monthly_path = os.path.join(out_dir, "monthly.parquet")
    runners_df.to_parquet(runners_path, index=False)
    monthly_df.to_parquet(monthly_path, index=False)

    dropout_6m_rate = float(((dropout_month > 0) & (dropout_month <= 6)).mean())
    arch_dist = {a: round(float((archetypes == a).mean()), 4) for a in ARCHETYPES}
    arch_dropout = {
        a: round(float(((dropout_month > 0) & (dropout_month <= 6))[archetypes == a].mean()), 4)
        for a in ARCHETYPES
    }
    sc_dist = {s: round(float((scenarios == s).mean()), 4) for s in SCENARIOS}

    truth = {
        "synthetic": True,
        "seed": int(seed),
        "n_runners": n,
        "months": m_total,
        "dropout_6m_rate": round(dropout_6m_rate, 4),
        "archetype_shares": arch_dist,
        "archetype_dropout_6m_rates": arch_dropout,
        "scenario_shares": sc_dist,
        "consent_service_rate": round(float(consent_service.mean()), 4),
        "has_budget_rate": round(float(has_budget.mean()), 4),
    }
    with open(os.path.join(out_dir, "truth.json"), "w", encoding="utf-8") as f:
        json.dump(truth, f, ensure_ascii=False, indent=2)

    return runners_df, monthly_df, truth


def main():
    parser = argparse.ArgumentParser(description="Generate synthetic Financial Marathon dataset.")
    parser.add_argument("--n", type=int, default=20000, help="Number of synthetic runners")
    parser.add_argument("--months", type=int, default=12, help="Number of months to simulate")
    parser.add_argument("--seed", type=int, default=42, help="Random seed")
    parser.add_argument("--out", type=str, default="ml/data", help="Output directory")
    args = parser.parse_args()

    runners_df, monthly_df, truth = generate_synthetic_data(
        n_runners=args.n, months=args.months, seed=args.seed, out_dir=args.out
    )
    print(f"Generated {len(runners_df)} runners and {len(monthly_df)} monthly rows in {args.out}")
    print(f"- Dropout before month 6 rate: {truth['dropout_6m_rate']:.2%}")
    print(f"- Archetype shares: {truth['archetype_shares']}")
    print(f"- Archetype dropout_6m rates: {truth['archetype_dropout_6m_rates']}")
    print(f"- Scenario shares: {truth['scenario_shares']}")


if __name__ == "__main__":
    main()
