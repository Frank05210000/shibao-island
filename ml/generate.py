"""
ml/generate.py: Synthetic data generator for Shibao Island ML prototype.
Follows ml/schema.json and specifications in M07, M08.
"""

import os
import json
import argparse
import numpy as np
import pandas as pd
from datetime import datetime, timezone

# Baseline timestamp: 2026-09-01 00:00:00 UTC in ms
BASE_TIMESTAMP_MS = int(datetime(2026, 9, 1, 0, 0, 0, tzinfo=timezone.utc).timestamp() * 1000)
ONE_DAY_MS = 86_400_000

ISLANDS = ["savings", "payment", "credit", "invest", "loan", "insure", "fx", "trust"]
SOURCES = ["organic", "recommendation", "mission", "unknown"]

ARCHETYPES = {
    "conservative_savings": {
        "name": "保守儲蓄",
        "sub_dominants": [("savings", 0.80), ("trust", 0.20)],
        "background": {"savings": 0.15, "payment": 0.10, "trust": 0.08, "invest": 0.04, "insure": 0.04, "credit": 0.03, "fx": 0.02, "loan": 0.02}
    },
    "invest_explorer": {
        "name": "投資探索",
        "sub_dominants": [("invest", 0.85), ("fx", 0.15)],
        "background": {"invest": 0.15, "fx": 0.10, "savings": 0.06, "trust": 0.05, "credit": 0.04, "payment": 0.03, "insure": 0.02, "loan": 0.01}
    },
    "overseas_spending": {
        "name": "海外消費",
        "sub_dominants": [("fx", 0.50), ("credit", 0.50)],
        "background": {"credit": 0.12, "fx": 0.12, "payment": 0.10, "savings": 0.04, "invest": 0.04, "trust": 0.02, "insure": 0.02, "loan": 0.01}
    },
    "family_protection": {
        "name": "家庭保障",
        "sub_dominants": [("insure", 0.60), ("loan", 0.25), ("trust", 0.15)],
        "background": {"insure": 0.12, "loan": 0.08, "trust": 0.08, "savings": 0.06, "payment": 0.03, "invest": 0.03, "credit": 0.02, "fx": 0.01}
    },
    "novice_starter": {
        "name": "新手觀望",
        "sub_dominants": [("payment", 0.70), ("savings", 0.30)],
        "background": {"payment": 0.15, "savings": 0.12, "credit": 0.06, "fx": 0.03, "invest": 0.03, "insure": 0.02, "loan": 0.01, "trust": 0.01}
    }
}

PERSONAS = {
    "student": {
        "archetypes": [0.10, 0.10, 0.25, 0.05, 0.50],
        "priors": {"payment": 2.6, "savings": 2.2, "credit": 1.5, "invest": 1.0, "fx": 1.2, "insure": 0.6, "loan": 0.3, "trust": 0.6},
        "route": ["payment", "savings", "credit", "invest", "fx", "insure", "loan", "trust"],
        "base_literacy": (2.5, 3.5), # Beta params
        "consent_prob": 0.40,
        "init_holdings": {"savings": 0.4, "payment": 0.3, "credit": 0.05, "invest": 0.02, "loan": 0.01, "insure": 0.05, "fx": 0.02, "trust": 0.01}
    },
    "starter": {
        "archetypes": [0.25, 0.30, 0.25, 0.05, 0.15],
        "priors": {"savings": 2.6, "credit": 2.2, "invest": 2.2, "payment": 1.4, "fx": 1.6, "insure": 1.0, "loan": 0.4, "trust": 1.0},
        "route": ["savings", "credit", "invest", "fx", "payment", "insure", "loan", "trust"],
        "base_literacy": (3.5, 3.0),
        "consent_prob": 0.55,
        "init_holdings": {"savings": 0.85, "payment": 0.6, "credit": 0.40, "invest": 0.15, "loan": 0.05, "insure": 0.15, "fx": 0.10, "trust": 0.02}
    },
    "family": {
        "archetypes": [0.20, 0.15, 0.10, 0.50, 0.05],
        "priors": {"loan": 2.2, "insure": 2.5, "savings": 1.8, "trust": 2.0, "invest": 1.6, "credit": 1.4, "payment": 1.0, "fx": 1.2},
        "route": ["insure", "loan", "savings", "trust", "invest", "credit", "payment", "fx"],
        "base_literacy": (4.0, 2.5),
        "consent_prob": 0.50,
        "init_holdings": {"savings": 0.95, "payment": 0.7, "credit": 0.65, "invest": 0.35, "loan": 0.25, "insure": 0.40, "fx": 0.20, "trust": 0.08}
    },
    "senior": {
        "archetypes": [0.40, 0.05, 0.05, 0.40, 0.10],
        "priors": {"trust": 2.8, "insure": 2.4, "payment": 1.8, "savings": 1.8, "credit": 0.8, "loan": 0.2, "invest": 1.2, "fx": 1.2},
        "route": ["payment", "insure", "trust", "savings", "credit", "loan", "invest", "fx"],
        "base_literacy": (3.0, 3.0),
        "consent_prob": 0.45,
        "init_holdings": {"savings": 0.95, "payment": 0.5, "credit": 0.35, "invest": 0.25, "loan": 0.02, "insure": 0.45, "fx": 0.15, "trust": 0.12}
    }
}

# Ground truth parameters for uplift & validation
# Adjusted base_intent_rate so each island reaches ~0.5-2.0% first apply (overall 5-10% of users)
TRUTH_PARAMS = {
    "rec_uplift_learn": 1.35,       # recommendation increases learning activity by 35%
    "rec_uplift_intent": 1.45,      # recommendation increases service intent by 45%
    "seq_boost_intent": 4.5,        # read -> calc -> quiz within 3 days boosts service_intent
    "loan_canyon_low_lit_boost": 2.2, # high loan interest + low literacy boosts loan intent
    "base_intent_rate": {
        "savings": 0.0075,
        "payment": 0.0065,
        "credit": 0.0065,
        "invest": 0.0055,
        "loan": 0.0055,
        "insure": 0.0065,
        "fx": 0.0055,
        "trust": 0.0065
    }
}

def load_content(content_path):
    if not os.path.exists(content_path):
        # Fallback to ml/data/content.json
        alt_path = "ml/data/content.json"
        if os.path.exists(alt_path):
            content_path = alt_path
        else:
            raise FileNotFoundError(f"Content file not found: {content_path}. Please run export_content.mjs first.")
    with open(content_path, "r", encoding="utf-8") as f:
        return json.load(f)

def generate_synthetic_data(n_users=50000, days=90, seed=42, out_dir="ml/data/"):
    rng = np.random.default_rng(seed)
    os.makedirs(out_dir, exist_ok=True)
    content_file = os.path.join(out_dir, "content.json")
    content = load_content(content_file)

    # Group quiz questions by island
    quizzes_by_island = {isl: [] for isl in ISLANDS}
    for q in content.get("quizzes", []):
        if q["island"] in quizzes_by_island:
            quizzes_by_island[q["island"]].append(q)

    # 1. Generate Users & Latent Variables
    persona_names = list(PERSONAS.keys())
    persona_weights = [0.25, 0.35, 0.25, 0.15]
    assigned_personas = rng.choice(persona_names, size=n_users, p=persona_weights)

    users_list = []
    events_list = []

    print(f"Generating {n_users} users over {days} days (seed={seed})...")

    dominant_latent_counts = {isl: 0 for isl in ISLANDS}

    for i in range(n_users):
        uid = f"u_{i:05d}"
        p_name = assigned_personas[i]
        p_cfg = PERSONAS[p_name]

        # Onboarding day: distributed across 90 days
        onboard_day = int(rng.integers(0, days))
        onboard_t = BASE_TIMESTAMP_MS + onboard_day * ONE_DAY_MS + int(rng.integers(0, ONE_DAY_MS))

        # Latent variables
        # Archetype mixture for 8-island interest
        arch_keys = list(ARCHETYPES.keys())
        p_arch = str(rng.choice(arch_keys, p=p_cfg["archetypes"]))
        arch = ARCHETYPES[p_arch]
        sub_isls, sub_probs = zip(*arch["sub_dominants"])
        dom_isl = str(rng.choice(sub_isls, p=sub_probs))

        # Dominant island weight ~0.48-0.65 ensures average max interest > 0.5
        dom_weight = float(rng.uniform(0.48, 0.65))
        rem_weight = 1.0 - dom_weight
        bg = np.array([arch["background"][isl] for isl in ISLANDS], dtype=float)
        bg = bg / bg.sum()
        base_vec = bg * rem_weight
        base_vec[ISLANDS.index(dom_isl)] += dom_weight

        consent_propensity = float(rng.beta(2, 2))
        is_consent_marketing = bool(consent_propensity > (1.0 - p_cfg["consent_prob"]))
        if is_consent_marketing:
            base_vec[ISLANDS.index("invest")] *= 1.2
            base_vec[ISLANDS.index("credit")] *= 1.15
            base_vec = base_vec / base_vec.sum()

        interest_weights = rng.dirichlet(base_vec * 25.0)
        interest_dict = {isl: float(interest_weights[idx]) for idx, isl in enumerate(ISLANDS)}
        dominant_isl = ISLANDS[int(np.argmax(interest_weights))]
        dominant_latent_counts[dominant_isl] += 1

        # Literacy and learning
        a_lit, b_lit = p_cfg["base_literacy"]
        latent_literacy = float(np.clip(rng.beta(a_lit, b_lit), 0.05, 0.98))
        latent_learning = float(np.clip(rng.beta(2.5, 2.0), 0.05, 0.98))

        # Activity level: log-normal
        latent_activity = float(np.clip(rng.lognormal(mean=-0.15, sigma=0.55), 0.1, 4.0))

        goals = ["save", "invest", "credit", "learn"]
        goal = str(rng.choice(goals))
        level = int(rng.choice([1, 2, 3], p=[0.6, 0.3, 0.1]))

        # Initial holdings
        holdings = {}
        for isl in ISLANDS:
            prob_hold = p_cfg["init_holdings"].get(isl, 0.05)
            held = bool(rng.random() < prob_hold)
            holdings[f"holding_{isl}"] = 1 if held else 0

        user_row = {
            "uid": uid,
            "persona": p_name,
            "archetype": p_arch,
            "goal": goal,
            "level": level,
            "onboarded_at": onboard_t,
            "consent_data": True,
            "consent_marketing": is_consent_marketing,
            "latent_literacy": latent_literacy,
            "latent_learning": latent_learning,
            "latent_activity": latent_activity,
            "latent_consent": consent_propensity,
            "dominant_latent_interest": dominant_isl,
        }
        for isl in ISLANDS:
            user_row[f"holding_{isl}"] = holdings[f"holding_{isl}"]
            user_row[f"latent_interest_{isl}"] = interest_dict[isl]
        users_list.append(user_row)

        # Onboard events (source='unknown' for global events)
        events_list.append({
            "uid": uid,
            "t": onboard_t,
            "island": None,
            "type": "onboard",
            "value": None,
            "source": "unknown",
            "ref": None,
            "concept": None
        })
        events_list.append({
            "uid": uid,
            "t": onboard_t + 1000,
            "island": None,
            "type": "consent_change",
            "value": None,
            "source": "unknown",
            "ref": None,
            "concept": None
        })

        active_holdings = dict(holdings)
        recent_island_actions = {isl: [] for isl in ISLANDS}
        island_learn_count = {isl: 0 for isl in ISLANDS}

        # Daily simulation with retention decay (D7 active ~40%, D30 active ~15-20%)
        rec_counter = 0
        for day in range(onboard_day, days):
            day_start_ms = BASE_TIMESTAMP_MS + day * ONE_DAY_MS
            tenure = day - onboard_day

            p_active = np.clip(1.02 * latent_activity * (1.0 + tenure / 2.2) ** (-0.64), 0.02, 0.95)
            if rng.random() > p_active:
                continue

            current_t = day_start_ms + int(rng.integers(8 * 3600 * 1000, 22 * 3600 * 1000))

            # A. Daily Recommendation simulation
            target_rec_island = None
            for candidate in p_cfg["route"]:
                if active_holdings.get(f"holding_{candidate}", 0) == 0:
                    target_rec_island = candidate
                    break
            if target_rec_island is None:
                target_rec_island = str(rng.choice(ISLANDS))

            rec_counter += 1
            rec_id = f"rec_{uid}_{day}_{rec_counter}"
            events_list.append({
                "uid": uid,
                "t": current_t,
                "island": target_rec_island,
                "type": "rec_impression",
                "value": None,
                "source": "recommendation",
                "ref": rec_id,
                "concept": None
            })
            current_t += int(rng.integers(1000, 5000))

            # Recommendation action: click ~3-8%, dismiss ~10-20%, rest view-only
            rec_interest = interest_dict[target_rec_island]
            rec_click_prob = np.clip(0.035 + 0.065 * rec_interest, 0.02, 0.12)
            rec_dismiss_prob = np.clip(0.14 - 0.04 * rec_interest, 0.08, 0.22)
            rec_rand = rng.random()

            if rec_rand < rec_click_prob:
                events_list.append({
                    "uid": uid,
                    "t": current_t,
                    "island": target_rec_island,
                    "type": "rec_click",
                    "value": None,
                    "source": "recommendation",
                    "ref": rec_id,
                    "concept": None
                })
                current_t += int(rng.integers(1000, 3000))
                rec_islands_to_visit = [(target_rec_island, "recommendation", rec_id)]
            elif rec_rand < (rec_click_prob + rec_dismiss_prob):
                events_list.append({
                    "uid": uid,
                    "t": current_t,
                    "island": target_rec_island,
                    "type": "rec_dismiss",
                    "value": None,
                    "source": "recommendation",
                    "ref": rec_id,
                    "concept": None
                })
                current_t += int(rng.integers(1000, 3000))
                rec_islands_to_visit = []
            else:
                rec_islands_to_visit = []

            # B. Organic Island Visits
            n_organic = int(rng.choice([0, 1, 2], p=[0.40, 0.45, 0.15]))
            organic_islands = []
            if n_organic > 0:
                chosen = rng.choice(ISLANDS, size=n_organic, p=interest_weights, replace=False)
                for isl in chosen:
                    organic_islands.append((isl, "organic", None))

            all_visits = rec_islands_to_visit + organic_islands

            for isl, source, ref in all_visits:
                current_t += int(rng.integers(2000, 15000))
                events_list.append({
                    "uid": uid,
                    "t": current_t,
                    "island": isl,
                    "type": "visit",
                    "value": None,
                    "source": source,
                    "ref": ref,
                    "concept": None
                })

                isl_interest = interest_dict[isl]
                is_recommended = (source == "recommendation")
                rec_mult = TRUTH_PARAMS["rec_uplift_learn"] if is_recommended else 1.0

                # 1. Read
                p_read = np.clip((0.25 + 0.5 * latent_learning) * rec_mult, 0.05, 0.9)
                if rng.random() < p_read:
                    current_t += int(rng.integers(5000, 30000))
                    events_list.append({
                        "uid": uid,
                        "t": current_t,
                        "island": isl,
                        "type": "read",
                        "value": None,
                        "source": source,
                        "ref": ref,
                        "concept": None
                    })
                    island_learn_count[isl] += 1
                    recent_island_actions[isl].append((day, "read"))

                # 2. Calc
                calc_interest_boost = 1.3 if isl in ["loan", "savings", "fx", "trust"] else 1.0
                p_calc = np.clip((0.12 + 0.65 * isl_interest * calc_interest_boost) * rec_mult, 0.03, 0.85)
                if rng.random() < p_calc:
                    current_t += int(rng.integers(5000, 25000))
                    events_list.append({
                        "uid": uid,
                        "t": current_t,
                        "island": isl,
                        "type": "calc",
                        "value": None,
                        "source": source,
                        "ref": ref,
                        "concept": None
                    })
                    recent_island_actions[isl].append((day, "calc"))

                # 3. Quiz (5 items per session matching js/learn.js)
                p_quiz = np.clip((0.15 + 0.5 * latent_learning) * rec_mult, 0.05, 0.85)
                if rng.random() < p_quiz:
                    current_t += int(rng.integers(10000, 45000))
                    expected_score = 40 + 45 * latent_literacy + min(15, island_learn_count[isl] * 3)
                    quiz_score = int(np.clip(rng.normal(expected_score, 12), 0, 100))
                    events_list.append({
                        "uid": uid,
                        "t": current_t,
                        "island": isl,
                        "type": "quiz",
                        "value": quiz_score,
                        "source": source,
                        "ref": ref,
                        "concept": None
                    })
                    recent_island_actions[isl].append((day, "quiz"))

                    avail_quizzes = quizzes_by_island.get(isl, [])
                    if avail_quizzes:
                        n_items = min(len(avail_quizzes), 5)
                        selected_items = rng.choice(avail_quizzes, size=n_items, replace=False)
                        for item in selected_items:
                            item_prob = quiz_score / 100.0
                            is_correct = 1 if rng.random() < item_prob else 0
                            events_list.append({
                                "uid": uid,
                                "t": current_t + int(rng.integers(100, 2000)),
                                "island": isl,
                                "type": "quiz_item",
                                "value": is_correct,
                                "source": source,
                                "ref": ref,
                                "concept": item["concept"]
                            })

                # 4. Game
                if rng.random() < (0.15 + 0.3 * latent_learning):
                    current_t += int(rng.integers(5000, 20000))
                    stars = int(np.clip(rng.binomial(3, np.clip(0.3 + 0.5 * latent_literacy, 0.1, 0.95)), 0, 3))
                    events_list.append({
                        "uid": uid,
                        "t": current_t,
                        "island": isl,
                        "type": "game",
                        "value": stars,
                        "source": source,
                        "ref": ref,
                        "concept": None
                    })

                # 5. Detail view
                p_detail = np.clip(0.10 + 0.65 * isl_interest, 0.03, 0.8)
                if rng.random() < p_detail:
                    current_t += int(rng.integers(3000, 15000))
                    events_list.append({
                        "uid": uid,
                        "t": current_t,
                        "island": isl,
                        "type": "detail_view",
                        "value": None,
                        "source": source,
                        "ref": ref,
                        "concept": None
                    })
                    recent_island_actions[isl].append((day, "detail_view"))

                # 6. Task / Uni / Apply / Setting / Alert driven by learning & island interest
                p_task = np.clip(0.18 * latent_learning * (0.2 + 2.5 * isl_interest), 0.01, 0.45)
                if rng.random() < p_task:
                    current_t += int(rng.integers(2000, 8000))
                    events_list.append({
                        "uid": uid,
                        "t": current_t,
                        "island": isl,
                        "type": "task",
                        "value": None,
                        "source": source,
                        "ref": ref,
                        "concept": None
                    })

                p_apply = np.clip(0.15 * latent_learning * (0.2 + 2.5 * isl_interest), 0.01, 0.40)
                if rng.random() < p_apply:
                    current_t += int(rng.integers(2000, 8000))
                    events_list.append({
                        "uid": uid,
                        "t": current_t,
                        "island": isl,
                        "type": "apply",
                        "value": None,
                        "source": source,
                        "ref": ref,
                        "concept": None
                    })

                p_setting = np.clip(0.12 * latent_learning * (0.2 + 2.0 * isl_interest), 0.01, 0.35)
                if rng.random() < p_setting:
                    current_t += int(rng.integers(2000, 6000))
                    events_list.append({
                        "uid": uid,
                        "t": current_t,
                        "island": isl,
                        "type": "setting",
                        "value": int(rng.choice([0, 1], p=[0.2, 0.8])),
                        "source": source,
                        "ref": ref,
                        "concept": None
                    })

                if isl in ["savings", "payment", "credit", "invest", "loan", "insure"]:
                    p_uni = np.clip(0.14 * latent_learning * (0.2 + 2.5 * isl_interest), 0.01, 0.40)
                    if rng.random() < p_uni:
                        current_t += int(rng.integers(3000, 12000))
                        events_list.append({
                            "uid": uid,
                            "t": current_t,
                            "island": isl,
                            "type": "uni",
                            "value": None,
                            "source": source,
                            "ref": ref,
                            "concept": None
                        })

                p_alert = np.clip(0.10 * latent_learning * (0.2 + 1.8 * isl_interest), 0.01, 0.30)
                if rng.random() < p_alert:
                    current_t += int(rng.integers(2000, 5000))
                    events_list.append({
                        "uid": uid,
                        "t": current_t,
                        "island": isl,
                        "type": "alert",
                        "value": int(rng.choice([0, 1], p=[0.2, 0.8])),
                        "source": source,
                        "ref": ref,
                        "concept": None
                    })

                # 7. SERVICE INTENT EVALUATION
                if active_holdings.get(f"holding_{isl}", 0) == 0:
                    recent_3d = [act for act_day, act in recent_island_actions[isl] if (day - act_day) <= 3]

                    has_read = "read" in recent_3d
                    has_calc = "calc" in recent_3d
                    has_quiz = "quiz" in recent_3d
                    has_sequential_signal = (has_read and has_calc and has_quiz)

                    base_p = TRUTH_PARAMS["base_intent_rate"][isl]
                    p_intent = base_p * (0.4 + 2.0 * isl_interest)

                    if has_sequential_signal:
                        p_intent *= TRUTH_PARAMS["seq_boost_intent"]
                    else:
                        p_intent *= 0.5

                    if is_recommended:
                        p_intent *= TRUTH_PARAMS["rec_uplift_intent"]

                    # LOAN CANYON
                    if isl == "loan":
                        if isl_interest > 0.15 and latent_literacy < 0.45:
                            p_intent *= TRUTH_PARAMS["loan_canyon_low_lit_boost"]

                    p_intent = np.clip(p_intent, 0.001, 0.40)

                    if rng.random() < p_intent:
                        current_t += int(rng.integers(2000, 10000))
                        events_list.append({
                            "uid": uid,
                            "t": current_t,
                            "island": isl,
                            "type": "service_intent",
                            "value": None,
                            "source": source,
                            "ref": ref,
                            "concept": None
                        })
                        active_holdings[f"holding_{isl}"] = 1

    users_df = pd.DataFrame(users_list)
    events_df = pd.DataFrame(events_list)

    events_df.sort_values(by="t", inplace=True)
    events_df.reset_index(drop=True, inplace=True)

    users_file = os.path.join(out_dir, "users.parquet")
    events_file = os.path.join(out_dir, "events.parquet")
    truth_file = os.path.join(out_dir, "truth.json")

    print(f"Saving users ({len(users_df)} rows) to {users_file}...")
    users_df.to_parquet(users_file, index=False)

    print(f"Saving events ({len(events_df)} rows) to {events_file}...")
    events_df.to_parquet(events_file, index=False)

    truth_payload = {
        "seed": seed,
        "n_users": n_users,
        "days": days,
        "truth_params": TRUTH_PARAMS,
        "archetypes": {k: {"name": v["name"], "sub_dominants": v["sub_dominants"]} for k, v in ARCHETYPES.items()},
        "personas": {p: {"archetypes": cfg["archetypes"], "priors": cfg["priors"], "route": cfg["route"]} for p, cfg in PERSONAS.items()},
        "dominant_latent_counts": dominant_latent_counts,
        "generated_at": datetime.now(timezone.utc).isoformat()
    }
    with open(truth_file, "w", encoding="utf-8") as f:
        json.dump(truth_payload, f, indent=2, ensure_ascii=False)
    print(f"Saved ground truth parameters to {truth_file}.")

    # Summary statistics
    service_intent_events = events_df[events_df["type"] == "service_intent"]
    unique_intent_users = service_intent_events["uid"].nunique()
    rec_imps = (events_df["type"] == "rec_impression").sum()
    rec_clicks = (events_df["type"] == "rec_click").sum()
    rec_dismisses = (events_df["type"] == "rec_dismiss").sum()

    latent_cols = [f"latent_interest_{isl}" for isl in ISLANDS]
    mean_max_interest = float(users_df[latent_cols].max(axis=1).mean())

    # D7 and D30 retention
    d7_eligible = users_df[users_df["onboarded_at"] <= (BASE_TIMESTAMP_MS + (days - 8) * ONE_DAY_MS)]
    d30_eligible = users_df[users_df["onboarded_at"] <= (BASE_TIMESTAMP_MS + (days - 31) * ONE_DAY_MS)]
    
    # Calculate active on day k
    user_event_days = {}
    for ev in events_df[["uid", "t"]].to_dict(orient="records"):
        u = ev["uid"]
        if u not in user_event_days:
            user_event_days[u] = set()
        user_event_days[u].add((ev["t"] - BASE_TIMESTAMP_MS) // ONE_DAY_MS)

    d7_active = sum(
        1 for row in d7_eligible.to_dict(orient="records")
        if ((row["onboarded_at"] - BASE_TIMESTAMP_MS) // ONE_DAY_MS + 7) in user_event_days.get(row["uid"], set())
    )
    d30_active = sum(
        1 for row in d30_eligible.to_dict(orient="records")
        if ((row["onboarded_at"] - BASE_TIMESTAMP_MS) // ONE_DAY_MS + 30) in user_event_days.get(row["uid"], set())
    )

    d7_rate = (d7_active / len(d7_eligible)) if len(d7_eligible) > 0 else 0.0
    d30_rate = (d30_active / len(d30_eligible)) if len(d30_eligible) > 0 else 0.0

    print("\nGeneration Complete Summary:")
    print(f"- Total Users: {len(users_df)}")
    print(f"- Total Events: {len(events_df)}")
    print(f"- Unique users with service_intent: {unique_intent_users} ({unique_intent_users / n_users * 100:.2f}%)")
    print(f"- Today Recommend CTR: {rec_clicks / rec_imps * 100:.2f}% (clicks={rec_clicks}, imps={rec_imps})")
    print(f"- Today Recommend Dismiss Rate: {rec_dismisses / rec_imps * 100:.2f}% (dismisses={rec_dismisses})")
    print(f"- D7 Retention: {d7_rate * 100:.2f}% ({d7_active}/{len(d7_eligible)})")
    print(f"- D30 Retention: {d30_rate * 100:.2f}% ({d30_active}/{len(d30_eligible)})")
    print(f"- Mean Max Interest Proportion: {mean_max_interest:.4f}")
    print("- service_intent by island:")
    for isl in ISLANDS:
        cnt = len(service_intent_events[service_intent_events["island"] == isl])
        pct = (cnt / n_users) * 100
        print(f"  {isl:10s}: {cnt:5d} ({pct:.2f}% of users)")

    return users_df, events_df

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate synthetic data for Shibao Island ML prototype")
    parser.add_argument("--n", type=int, default=5000, help="Number of users (default: 5000)")
    parser.add_argument("--days", type=int, default=90, help="Simulation time in days (default: 90)")
    parser.add_argument("--seed", type=int, default=42, help="Random seed (default: 42)")
    parser.add_argument("--out", type=str, default="ml/data/", help="Output directory")
    args = parser.parse_args()

    generate_synthetic_data(n_users=args.n, days=args.days, seed=args.seed, out_dir=args.out)
