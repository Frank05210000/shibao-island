"""
ml/features.py: Feature engineering and snapshot building from events.
Follows M07 §6.1, §6.2 and G10 specifications.
Pure functions designed for offline training and parity with JS runtime.
"""

import os
import json
import numpy as np
import pandas as pd
from datetime import datetime, timezone
from sklearn.model_selection import train_test_split

ISLANDS = ["savings", "payment", "credit", "invest", "loan", "insure", "fx", "trust"]
ONE_DAY_MS = 86_400_000

def calc_island_env_level(island_state):
    """
    Pure function implementing SB.envLevel(id) from js/core.js:
    know = read + (quiz >= 70) + apply + uni
    act = (game > 0) + task + setting + calc + alert
    if know >= 3 and act >= 2: return 3
    return min(know, act, 2)
    """
    know = (
        (1 if island_state.get("read", False) else 0) +
        (1 if (island_state.get("quiz_best", 0) or 0) >= 70 else 0) +
        (1 if island_state.get("apply", False) else 0) +
        (1 if island_state.get("uni", False) else 0)
    )
    act = (
        (1 if (island_state.get("game_best", 0) or 0) > 0 else 0) +
        (1 if island_state.get("task", False) else 0) +
        (1 if island_state.get("setting", False) else 0) +
        (1 if island_state.get("calc", False) else 0) +
        (1 if island_state.get("alert", False) else 0)
    )
    if know >= 3 and act >= 2:
        return 3
    return min(know, act, 2)

def compute_user_snapshot(user, past_events, T, window_days=30):
    """
    Compute features for a single user at observation time T using only events where t < T.
    window_days: 30 days window [T - 30d, T) for windowed metrics.
    """
    uid = user["uid"]
    onboarded_at = user["onboarded_at"]
    T_30d_ago = T - window_days * ONE_DAY_MS

    row = {
        "uid": uid,
        "T": T,
        "persona": user.get("persona", "starter"),
        "goal": user.get("goal", "save"),
        "level": int(user.get("level", 1)),
        "consent_data": bool(user.get("consent_data", True)),
        "consent_marketing": bool(user.get("consent_marketing", False)),
        "days_since_onboard": max(0.0, (T - onboarded_at) / ONE_DAY_MS)
    }

    # Include latent variables if present in user (for validation/evaluation only)
    if "dominant_latent_interest" in user:
        row["dominant_latent_interest"] = user["dominant_latent_interest"]
    for latent_k in ["latent_literacy", "latent_learning", "latent_activity", "latent_consent"]:
        if latent_k in user:
            row[latent_k] = user[latent_k]
    for isl in ISLANDS:
        lat_isl_k = f"latent_interest_{isl}"
        if lat_isl_k in user:
            row[lat_isl_k] = user[lat_isl_k]
        row[f"initial_holding_{isl}"] = int(user.get(f"initial_holding_{isl}", user.get(f"holding_{isl}", 0)))

    # Ensure chronological order so latest-event lookups are deterministic
    past_events = sorted(past_events, key=lambda e: e.get("t", 0))

    # Global windowed metrics in [T_30d_ago, T)
    win_events = [e for e in past_events if e["t"] >= T_30d_ago]
    
    # Active days in last 30d (exclude passive/system events)
    PASSIVE_TYPES = {"rec_impression", "consent_change"}
    event_days = {
        int((e["t"] - onboarded_at) // ONE_DAY_MS)
        for e in win_events
        if e.get("type") not in PASSIVE_TYPES
    }
    row["active_days_30d"] = len(event_days)

    # Recommendation CTR and dismissals in last 30d
    rec_impressions_30d = sum(1 for e in win_events if e["type"] == "rec_impression")
    rec_clicks_30d = sum(1 for e in win_events if e["type"] == "rec_click")
    rec_dismiss_30d = sum(1 for e in win_events if e["type"] == "rec_dismiss")
    row["rec_ctr_30d"] = (rec_clicks_30d / rec_impressions_30d) if rec_impressions_30d > 0 else 0.0
    row["rec_dismiss_30d"] = rec_dismiss_30d

    # Per-island feature aggregation
    islands_read_count = 0
    islands_task_count = 0
    islands_lv3_count = 0
    total_uni_credits = 0
    unheld_interest_raw_sum = 0.0

    for isl in ISLANDS:
        isl_past = [e for e in past_events if e["island"] == isl]
        isl_win = [e for e in win_events if e["island"] == isl]

        # Milestone & status tracking (all events prior to T)
        read_done = any(e["type"] == "read" for e in isl_past)
        task_done = any(e["type"] == "task" for e in isl_past)
        apply_done = any(e["type"] == "apply" for e in isl_past)
        uni_done = any(e["type"] == "uni" for e in isl_past)
        calc_any = any(e["type"] == "calc" for e in isl_past)
        alert_any = any(e["type"] == "alert" and (e["value"] == 1 or e["value"] is None) for e in isl_past)
        
        # Setting: latest setting value before T, or True if any setting event
        setting_events = [e for e in isl_past if e["type"] == "setting"]
        setting_val = bool(setting_events[-1]["value"] == 1) if setting_events else False

        # Games
        game_events = [e for e in isl_past if e["type"] == "game" and e["value"] is not None]
        game_best = max((int(e["value"]) for e in game_events), default=0)

        # Quizzes
        quiz_events = [e for e in isl_past if e["type"] == "quiz" and e["value"] is not None]
        quiz_attempted = int(len(quiz_events) > 0)
        quiz_best = float(max((e["value"] for e in quiz_events))) if quiz_attempted else np.nan

        # University courses for this island (all 8 islands supported; deduplicate by meta.course)
        uni_events = [e for e in isl_past if e["type"] == "uni"]
        uni_course_ids = set()
        for ue in uni_events:
            meta = ue.get("meta")
            if isinstance(meta, dict) and meta.get("course"):
                uni_course_ids.add(str(meta["course"]))
        if uni_course_ids:
            uni_credits = min(2, len(uni_course_ids))
        else:
            uni_credits = min(2, len(uni_events))
        total_uni_credits += uni_credits

        # Environment level
        isl_state = {
            "read": read_done,
            "game_best": game_best,
            "quiz_best": quiz_best,
            "apply": apply_done,
            "uni": uni_done,
            "task": task_done,
            "setting": setting_val,
            "calc": calc_any,
            "alert": alert_any
        }
        env_level = calc_island_env_level(isl_state)
        if env_level == 3:
            islands_lv3_count += 1
        if read_done:
            islands_read_count += 1
        if task_done:
            islands_task_count += 1

        # Visits
        visit_past = [e for e in isl_past if e["type"] == "visit"]
        visit_total = len(visit_past)
        
        visit_win = [e for e in isl_win if e["type"] == "visit"]
        visit_organic_30d = sum(1 for e in visit_win if e["source"] == "organic")
        visit_guided_30d = sum(1 for e in visit_win if e["source"] in ["recommendation", "mission"])

        # Organic recency (avoid 999 linear leverage spike; keep bounded recency score + has_organic_visit)
        organic_past = [e for e in visit_past if e["source"] == "organic"]
        has_organic_visit = int(len(organic_past) > 0)
        if organic_past:
            last_org_t = max(e["t"] for e in organic_past)
            days_since_organic = min(90.0, max(0.0, (T - last_org_t) / ONE_DAY_MS))
            organic_recency = float(np.exp(-days_since_organic / 14.0))
        else:
            days_since_organic = 90.0
            organic_recency = 0.0

        # Calc and detail_view 30d
        calc_30d = sum(1 for e in isl_win if e["type"] == "calc")
        detail_view_30d = sum(1 for e in isl_win if e["type"] == "detail_view")

        # 3-day sequential pattern: read -> calc -> quiz within 3 days
        seq_rcq_3d = 0
        read_ts = [e["t"] for e in isl_win if e["type"] == "read"]
        calc_ts = [e["t"] for e in isl_win if e["type"] == "calc"]
        quiz_ts = [e["t"] for e in isl_win if e["type"] == "quiz"]
        if read_ts and calc_ts and quiz_ts:
            three_d = 3 * ONE_DAY_MS
            for rt in read_ts:
                if any(0 <= ct - rt <= three_d for ct in calc_ts) and any(0 <= qt - rt <= three_d for qt in quiz_ts):
                    seq_rcq_3d = 1
                    break

        # Bounded active interest intensity + evidence count (distinguishes unmeasured vs low)
        interest_raw = 1.0 * visit_organic_30d + 2.0 * calc_30d + 1.5 * detail_view_30d
        interest_intensity = float(1.0 - np.exp(-interest_raw / 3.0)) if interest_raw > 0 else 0.0
        if row[f"initial_holding_{isl}"] == 0:
            unheld_interest_raw_sum += interest_raw

        evidence_count = (
            visit_total + calc_30d + detail_view_30d + len(quiz_events) + len(game_events)
            + int(read_done) + int(task_done) + int(apply_done) + uni_credits
        )
        if evidence_count == 0:
            confidence = "unmeasured"
        elif evidence_count <= 2:
            confidence = "low"
        elif evidence_count <= 6:
            confidence = "medium"
        else:
            confidence = "high"

        # Concept accuracy on quiz_item
        quiz_items = [e for e in isl_past if e["type"] == "quiz_item" and e["value"] is not None]
        if quiz_items:
            n_correct = sum(1 for e in quiz_items if e["value"] == 1)
            concept_acc = n_correct / len(quiz_items)
        else:
            concept_acc = np.nan

        # Service intent before T (determines eligibility)
        intent_before_T = any(e["type"] == "service_intent" for e in isl_past)

        # Store island features
        row[f"{isl}_env_level"] = env_level
        row[f"{isl}_read"] = int(read_done)
        row[f"{isl}_game_best"] = game_best
        row[f"{isl}_quiz_best"] = quiz_best
        row[f"{isl}_quiz_attempted"] = quiz_attempted
        row[f"{isl}_task"] = int(task_done)
        row[f"{isl}_apply"] = int(apply_done)
        row[f"{isl}_setting"] = int(setting_val)
        row[f"{isl}_uni_credits"] = uni_credits
        row[f"{isl}_visit_total"] = visit_total
        row[f"{isl}_visit_organic_30d"] = visit_organic_30d
        row[f"{isl}_visit_guided_30d"] = visit_guided_30d
        row[f"{isl}_has_organic_visit"] = has_organic_visit
        row[f"{isl}_days_since_organic"] = days_since_organic
        row[f"{isl}_organic_recency"] = round(organic_recency, 6)
        row[f"{isl}_calc_30d"] = calc_30d
        row[f"{isl}_detail_view_30d"] = detail_view_30d
        row[f"{isl}_seq_rcq_3d"] = seq_rcq_3d
        row[f"{isl}_interest_raw"] = round(interest_raw, 4)
        row[f"{isl}_interest_intensity"] = round(interest_intensity, 4)
        row[f"{isl}_evidence_count"] = evidence_count
        row[f"{isl}_confidence"] = confidence
        row[f"{isl}_concept_acc"] = concept_acc
        row[f"{isl}_intent_before_T"] = int(intent_before_T)

    # Relative interest share strictly among unheld islands (held islands never crush unheld axes)
    for isl in ISLANDS:
        if row[f"initial_holding_{isl}"] == 0 and unheld_interest_raw_sum > 0:
            row[f"{isl}_interest_share_unheld"] = round(row[f"{isl}_interest_raw"] / unheld_interest_raw_sum, 4)
        else:
            row[f"{isl}_interest_share_unheld"] = 0.0

    # Badges count approximation
    badges = 0
    if islands_read_count >= 3:
        badges += 1 # reader
    if islands_task_count >= 3:
        badges += 1 # ecaibao
    if islands_lv3_count >= 1:
        badges += 1 # builder
    if islands_lv3_count == 8:
        badges += 1 # master
    if row.get("payment_env_level", 0) == 3:
        badges += 1 # fraud-buster
    if all(row.get(f"{isl}_visit_total", 0) > 0 for isl in ISLANDS):
        badges += 1 # explorer
    row["badges_count"] = badges

    return row

def build_snapshots(events_df, users_df, T_list, window_days=30):
    """
    Build feature snapshot table for all users at specified T_list.
    Only uses events where t < T.
    """
    print(f"Building snapshots for {len(users_df)} users at T = {T_list}...")
    
    # Pre-index events by uid
    events_by_uid = {}
    for ev in events_df.to_dict(orient="records"):
        uid = ev["uid"]
        if uid not in events_by_uid:
            events_by_uid[uid] = []
        events_by_uid[uid].append(ev)

    user_dicts = users_df.to_dict(orient="records")
    snapshots = []

    for T in T_list:
        for u in user_dicts:
            uid = u["uid"]
            if u["onboarded_at"] >= T:
                # User has not onboarded before T
                continue
            all_u_events = events_by_uid.get(uid, [])
            past_events = [e for e in all_u_events if e["t"] < T]
            snap = compute_user_snapshot(u, past_events, T, window_days=window_days)
            snapshots.append(snap)

    snap_df = pd.DataFrame(snapshots)
    print(f"Generated {len(snap_df)} snapshot rows.")
    return snap_df

def build_labels(snapshots_df, events_df, users_df, max_dataset_t=None, label_window_days=30):
    """
    Build ground truth labels and eligibility masks for snapshots.
    - Window: [T, T + 30d)
    - Service intent label: whether service_intent occurred for island in [T, T + 30d)
    - Education label: whether quiz with value >= 70 occurred in [T, T + 30d)
    - Eligibility: T + 30d <= max_dataset_t AND holding at T == 0 AND no intent before T
    - Samples where T + 30d > max_dataset_t are DROPPED!
    """
    if max_dataset_t is None:
        max_dataset_t = events_df["t"].max()

    label_win_ms = label_window_days * ONE_DAY_MS
    
    # 1. Drop snapshots where T + 30d exceeds data end time
    valid_mask = (snapshots_df["T"] + label_win_ms) <= max_dataset_t
    df = snapshots_df[valid_mask].copy()
    dropped_count = len(snapshots_df) - len(df)
    if dropped_count > 0:
        print(f"Dropped {dropped_count} snapshot rows where T + {label_window_days}d > max_event_t.")

    # Pre-index events by uid
    events_by_uid = {}
    for ev in events_df.to_dict(orient="records"):
        uid = ev["uid"]
        if uid not in events_by_uid:
            events_by_uid[uid] = []
        events_by_uid[uid].append(ev)

    # Attach labels and eligibility for each island
    snap_records = df.to_dict(orient="records")
    for r in snap_records:
        uid = r["uid"]
        T = r["T"]
        T_end = T + label_win_ms
        u_events = events_by_uid.get(uid, [])
        win_evs = [e for e in u_events if T <= e["t"] < T_end]

        for isl in ISLANDS:
            # Check eligibility:
            # 1. Initial holding was 0
            init_held = (r.get(f"initial_holding_{isl}", 0) == 1)
            # 2. No intent occurred before T
            intent_before = (r.get(f"{isl}_intent_before_T", 0) == 1)
            
            # Eligible for first-time intent prediction if NOT held initially and NO intent before T
            is_eligible_intent = (not init_held) and (not intent_before)
            r[f"eligible_intent_{isl}"] = int(is_eligible_intent)

            # Did service_intent occur in [T, T_end)?
            has_intent = any(e["type"] == "service_intent" and e["island"] == isl for e in win_evs)
            r[f"label_intent_{isl}"] = 1 if (is_eligible_intent and has_intent) else 0

            # Education label: quiz >= 70 in [T, T_end)
            has_edu = any(e["type"] == "quiz" and e["island"] == isl and (e["value"] or 0) >= 70 for e in win_evs)
            r[f"label_edu_{isl}"] = 1 if has_edu else 0

    labeled_df = pd.DataFrame(snap_records)
    return labeled_df

def split_train_valid_test(df, test_size=0.15, valid_size=0.15, seed=42):
    """
    Split snapshot dataframe by user (same uid only appears in one split).
    Returns train_df, valid_df, test_df.
    """
    unique_uids = np.array(list(df["uid"].unique()))
    train_valid_uids, test_uids = train_test_split(unique_uids, test_size=test_size, random_state=seed)
    
    # Calculate proportion for valid among train_valid
    adjusted_valid_size = valid_size / (1.0 - test_size)
    train_uids, valid_uids = train_test_split(train_valid_uids, test_size=adjusted_valid_size, random_state=seed)

    train_set = set(train_uids)
    valid_set = set(valid_uids)
    test_set = set(test_uids)

    train_df = df[df["uid"].isin(train_set)].copy().reset_index(drop=True)
    valid_df = df[df["uid"].isin(valid_set)].copy().reset_index(drop=True)
    test_df = df[df["uid"].isin(test_set)].copy().reset_index(drop=True)

    print(f"Data split by user ({len(unique_uids)} unique uids):")
    print(f"- Train: {len(train_df)} rows ({len(train_set)} users)")
    print(f"- Valid: {len(valid_df)} rows ({len(valid_set)} users)")
    print(f"- Test:  {len(test_df)} rows ({len(test_set)} users)")

    return train_df, valid_df, test_df

if __name__ == "__main__":
    # Test run
    data_dir = "ml/data/"
    users = pd.read_parquet(os.path.join(data_dir, "users.parquet"))
    events = pd.read_parquet(os.path.join(data_dir, "events.parquet"))

    base_t = events["t"].min()
    # T at day 30, day 45, day 60
    T_list = [base_t + d * ONE_DAY_MS for d in [30, 45, 60]]

    snaps = build_snapshots(events, users, T_list)
    labeled = build_labels(snaps, events, users)
    train, val, test = split_train_valid_test(labeled)
    
    out_snap_path = os.path.join(data_dir, "snapshots.parquet")
    labeled.to_parquet(out_snap_path, index=False)
    print(f"Saved labeled snapshots to {out_snap_path}")
