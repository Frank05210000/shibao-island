"""
ml/tests/test_js_parity.py: Verifies parity between Python ML modules and JS runtime.
Tests features extraction (features.py vs js/ai/features.js) and
rule evaluation (rules.py vs js/ai/rules.js) across 3 distinct users:
- Organic & recommendation events
- Quizzes and quiz items
- Financial calculations (calc)
- Existing product holdings (HELD rule)
- Marketing consent granted vs withheld
"""

import os
import json
import subprocess
import numpy as np
import pytest
import ml.features as py_features
import ml.rules as py_rules

ONE_DAY_MS = 86_400_000

@pytest.fixture
def synthetic_users_and_events():
    base_t = 1_700_000_000_000
    T = base_t + 40 * ONE_DAY_MS

    # User 1: Starter, holding savings, marketing consent True, organic and rec events
    user1 = {
        "uid": "u_parity_1",
        "persona": "starter",
        "goal": "save",
        "level": 2,
        "onboarded_at": base_t,
        "consent_data": True,
        "consent_marketing": True,
        "initial_holding_savings": 1,
        "initial_holding_payment": 0,
        "initial_holding_credit": 0,
        "initial_holding_invest": 0,
        "initial_holding_loan": 0,
        "initial_holding_insure": 0,
        "initial_holding_fx": 0,
        "initial_holding_trust": 0,
    }
    events1 = [
        {"t": base_t + 1 * ONE_DAY_MS, "island": "savings", "type": "visit", "value": None, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 2 * ONE_DAY_MS, "island": "savings", "type": "read", "value": None, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 3 * ONE_DAY_MS, "island": "savings", "type": "quiz", "value": 85, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 4 * ONE_DAY_MS, "island": "savings", "type": "quiz_item", "value": 1, "source": "organic", "ref": None, "concept": "compound"},
        {"t": base_t + 5 * ONE_DAY_MS, "island": "savings", "type": "game", "value": 3, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 6 * ONE_DAY_MS, "island": "savings", "type": "setting", "value": 1, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 7 * ONE_DAY_MS, "island": "savings", "type": "task", "value": None, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 8 * ONE_DAY_MS, "island": "savings", "type": "uni", "value": None, "source": "organic", "ref": None, "concept": None},
        # Windowed recommendation events on invest
        {"t": T - 10 * ONE_DAY_MS, "island": "invest", "type": "rec_impression", "value": None, "source": "recommendation", "ref": "rec_inv_1", "concept": None},
        {"t": T - 9 * ONE_DAY_MS, "island": "invest", "type": "rec_click", "value": None, "source": "recommendation", "ref": "rec_inv_1", "concept": None},
        {"t": T - 8 * ONE_DAY_MS, "island": "invest", "type": "visit", "value": None, "source": "recommendation", "ref": "rec_inv_1", "concept": None},
        {"t": T - 7 * ONE_DAY_MS, "island": "invest", "type": "calc", "value": None, "source": "recommendation", "ref": "rec_inv_1", "concept": None},
        {"t": T - 6 * ONE_DAY_MS, "island": "invest", "type": "detail_view", "value": None, "source": "recommendation", "ref": "rec_inv_1", "concept": None},
    ]

    # User 2: Student, holding payment, marketing consent FALSE (unconsented marketing), calc >= 3 on credit (S01)
    user2 = {
        "uid": "u_parity_2",
        "persona": "student",
        "goal": "learn",
        "level": 1,
        "onboarded_at": base_t + 10 * ONE_DAY_MS,
        "consent_data": True,
        "consent_marketing": False,
        "initial_holding_savings": 0,
        "initial_holding_payment": 1,
        "initial_holding_credit": 0,
        "initial_holding_invest": 0,
        "initial_holding_loan": 0,
        "initial_holding_insure": 0,
        "initial_holding_fx": 0,
        "initial_holding_trust": 0,
    }
    events2 = [
        {"t": base_t + 12 * ONE_DAY_MS, "island": "credit", "type": "visit", "value": None, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 15 * ONE_DAY_MS, "island": "credit", "type": "calc", "value": None, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 20 * ONE_DAY_MS, "island": "credit", "type": "calc", "value": None, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 25 * ONE_DAY_MS, "island": "credit", "type": "calc", "value": None, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 28 * ONE_DAY_MS, "island": "credit", "type": "quiz", "value": 50, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 30 * ONE_DAY_MS, "island": "payment", "type": "service_intent", "value": None, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 32 * ONE_DAY_MS, "island": "credit", "type": "rec_dismiss", "value": None, "source": "recommendation", "ref": "rec_crd", "concept": None},
    ]

    # User 3: Senior, holding trust & credit, consent_data FALSE (no consent at all)
    user3 = {
        "uid": "u_parity_3",
        "persona": "senior",
        "goal": "invest",
        "level": 3,
        "onboarded_at": base_t,
        "consent_data": False,
        "consent_marketing": False,
        "initial_holding_savings": 0,
        "initial_holding_payment": 0,
        "initial_holding_credit": 1,
        "initial_holding_invest": 0,
        "initial_holding_loan": 0,
        "initial_holding_insure": 0,
        "initial_holding_fx": 0,
        "initial_holding_trust": 1,
    }
    events3 = [
        {"t": base_t + 5 * ONE_DAY_MS, "island": "trust", "type": "visit", "value": None, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 8 * ONE_DAY_MS, "island": "fx", "type": "visit", "value": None, "source": "organic", "ref": None, "concept": None},
        {"t": base_t + 10 * ONE_DAY_MS, "island": "loan", "type": "visit", "value": None, "source": "mission", "ref": None, "concept": None},
        {"t": base_t + 12 * ONE_DAY_MS, "island": "loan", "type": "quiz", "value": 90, "source": "mission", "ref": None, "concept": None},
        {"t": base_t + 15 * ONE_DAY_MS, "island": "loan", "type": "calc", "value": None, "source": "mission", "ref": None, "concept": None},
    ]

    return [
        (user1, events1, T),
        (user2, events2, T),
        (user3, events3, T)
    ]

def run_js_features(user, events, T):
    node_code = """
    const features = require('./js/ai/features.js');
    const fs = require('fs');
    const input = JSON.parse(fs.readFileSync(0, 'utf-8'));
    const snap = features.compute_user_snapshot(input.user, input.events, input.T);
    process.stdout.write(JSON.stringify(snap));
    """
    proc = subprocess.run(
        ["node", "-e", node_code],
        input=json.dumps({"user": user, "events": events, "T": T}),
        text=True,
        capture_output=True,
        check=True
    )
    return json.loads(proc.stdout)

def run_js_rules_allowed(user, island, action):
    node_code = """
    const rules = require('./js/ai/rules.js');
    const fs = require('fs');
    const input = JSON.parse(fs.readFileSync(0, 'utf-8'));
    const res = rules.allowed(input.user, input.island, input.action);
    process.stdout.write(JSON.stringify(res));
    """
    proc = subprocess.run(
        ["node", "-e", node_code],
        input=json.dumps({"user": user, "island": island, "action": action}),
        text=True,
        capture_output=True,
        check=True
    )
    return json.loads(proc.stdout)

def test_features_parity(synthetic_users_and_events):
    """
    Verify feature calculation between Python compute_user_snapshot and JS features.js
    across 3 distinct users.
    """
    for user, events, T in synthetic_users_and_events:
        py_snap = py_features.compute_user_snapshot(user, events, T)
        js_snap = run_js_features(user, events, T)

        # Check all keys
        for key, py_val in py_snap.items():
            assert key in js_snap, f"Key '{key}' missing from JS snapshot for user {user['uid']}"
            js_val = js_snap[key]

            if isinstance(py_val, float) and np.isnan(py_val):
                assert js_val is None or (isinstance(js_val, float) and np.isnan(js_val)), (
                    f"Mismatch on NaN key '{key}' for user {user['uid']}: py={py_val}, js={js_val}"
                )
            elif isinstance(py_val, (int, float)):
                assert js_val is not None, f"Key '{key}' is None in JS but numeric in Python: {py_val}"
                assert abs(py_val - js_val) <= 1e-6, (
                    f"Numeric mismatch on '{key}' for user {user['uid']}: py={py_val}, js={js_val}"
                )
            else:
                assert py_val == js_val, (
                    f"Value mismatch on '{key}' for user {user['uid']}: py={py_val}, js={js_val}"
                )

def test_rules_parity(synthetic_users_and_events):
    """
    Verify rules gating between Python rules.allowed and JS rules.allowed
    across all islands and commercial/education/prohibited actions.
    """
    actions_to_test = [
        "product", "education", "service", "intent",
        "high_risk_product", "cash_advance", "installment",
        "bundled_insurance", "phone_marketing", "outbound"
    ]

    for user, events, T in synthetic_users_and_events:
        py_snap = py_features.compute_user_snapshot(user, events, T)
        js_snap = run_js_features(user, events, T)

        for isl in py_rules.ISLANDS:
            for act in actions_to_test:
                py_gate = py_rules.allowed(py_snap, isl, act)
                js_gate = run_js_rules_allowed(js_snap, isl, act)

                assert py_gate["allowed"] == js_gate["allowed"], (
                    f"Parity mismatch on allowed for user={user['uid']}, isl={isl}, act={act}: "
                    f"py={py_gate['allowed']} vs js={js_gate['allowed']}"
                )
                assert py_gate["rule"] == js_gate["rule"], (
                    f"Parity mismatch on rule code for user={user['uid']}, isl={isl}, act={act}: "
                    f"py={py_gate['rule']} vs js={js_gate['rule']}"
                )


def test_score_and_calibration_parity(synthetic_users_and_events):
    """
    Verify JS AIScore.scoreIsland produces exact calibrated probabilities matching model_lr.json,
    and verify exported metrics.json shows calibrated Brier scores.
    """
    model_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "assets", "ml", "model_lr.json")
    metrics_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "assets", "ml", "metrics.json")
    if not os.path.exists(model_path):
        pytest.skip("model_lr.json not yet exported")

    with open(model_path, "r", encoding="utf-8") as f:
        model_data = json.load(f)

    node_code = """
    const score = require('./js/ai/score.js');
    const fs = require('fs');
    const input = JSON.parse(fs.readFileSync(0, 'utf-8'));
    const out = {};
    for (const isl of score.ISLANDS) {
      out[isl] = score.scoreIsland(input.user, isl, input.model).prob;
    }
    process.stdout.write(JSON.stringify(out));
    """
    user, events, T = synthetic_users_and_events[0]
    js_snap = run_js_features(user, events, T)
    proc = subprocess.run(
        ["node", "-e", node_code],
        input=json.dumps({"user": js_snap, "model": model_data}),
        text=True,
        capture_output=True,
        check=True
    )
    js_probs = json.loads(proc.stdout)
    for isl, p in js_probs.items():
        assert 0.0 <= p <= 1.0, f"Invalid probability for {isl}: {p}"
        # Manual Python verification using exported parameters
        m = model_data["islands"][isl]
        z = m["intercept"]
        n_num = len(m["scaler_means"])
        cat_defs = m.get("cat_defaults", {})
        for idx, fname in enumerate(m["features"]):
            if idx < n_num:
                val = js_snap.get(fname)
                if val is None or (isinstance(val, float) and np.isnan(val)):
                    val = m["imputer_medians"][idx]
                s_val = (float(val) - m["scaler_means"][idx]) / (m["scaler_scales"][idx] or 1.0)
            elif fname.startswith("persona_"):
                eff_p = js_snap.get("persona") or cat_defs.get("persona")
                s_val = 1.0 if eff_p == fname[8:] else 0.0
            elif fname.startswith("goal_"):
                eff_g = js_snap.get("goal") or cat_defs.get("goal")
                s_val = 1.0 if eff_g == fname[5:] else 0.0
            else:
                s_val = 1.0 if js_snap.get(fname) else 0.0
            z += s_val * m["coefs"][idx]
        py_p = 1.0 / (1.0 + np.exp(-z))
        assert abs(py_p - p) <= 1e-6, f"JS vs Python score mismatch on {isl}: py={py_p} vs js={p}"

    if os.path.exists(metrics_path):
        with open(metrics_path, "r", encoding="utf-8") as f:
            metrics_data = json.load(f)
        for isl, idata in metrics_data.get("islands", {}).items():
            brier = idata["metrics"]["lr"]["brier"]
            assert brier < 0.15, f"Calibrated LR Brier score too high on {isl}: {brier}"
