#!/usr/bin/env python3
"""Export the checked-in SQLite seed into browser-friendly portfolio data."""

from __future__ import annotations

import importlib.util
import json
import sqlite3
import sys
import uuid
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
SOURCE_SCRIPT = ROOT / "scripts" / "generate_iteration1_service_seed.py"
SOURCE_DB = ROOT / "supabase" / "migrations" / "iteration1.db"
OUTPUT = ROOT / "public" / "data" / "portfolio-data.json"
DEMO_USER_ID = "00000000-0000-4000-8000-000000000001"


def load_seed_module():
    spec = importlib.util.spec_from_file_location("safelinked_seed", SOURCE_SCRIPT)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Could not load {SOURCE_SCRIPT}")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def make_id(kind: str, value: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"safelinked:{kind}:{value}"))


def build_area_statistics(service_locations: list[dict[str, object]]) -> list[dict[str, object]]:
    grouped: dict[str, list[dict[str, object]]] = {}
    for location in service_locations:
        suburb = str(location.get("suburb") or "").strip()
        if suburb:
            grouped.setdefault(suburb, []).append(location)

    preferred = [
        "Melbourne",
        "Carlton",
        "Fitzroy",
        "Richmond",
        "South Yarra",
        "Brunswick",
        "Footscray",
        "Dandenong",
    ]
    rows: list[dict[str, object]] = []
    for index, suburb in enumerate(preferred):
        locations = grouped.get(suburb, [])
        if not locations:
            continue
        latitude = sum(float(row["latitude"]) for row in locations) / len(locations)
        longitude = sum(float(row["longitude"]) for row in locations) / len(locations)
        service_count = len(locations)
        rows.append(
            {
                "id": make_id("area", suburb),
                "area_name": suburb,
                "elderly_population": 1200 + index * 310,
                "service_count": service_count,
                "support_gap_score": round(max(1.2, 8.8 - min(service_count, 20) * 0.35), 1),
                "latitude": round(latitude, 7),
                "longitude": round(longitude, 7),
            }
        )
    return rows


def exercise_resources() -> list[dict[str, object]]:
    rows = [
        ("Gentle Chair Yoga for Beginners", "chair", "A calming chair yoga routine to improve flexibility and reduce stiffness. No equipment needed.", "KEjiXtb2hRg", "Use a sturdy chair without wheels. Hold onto the chair if you feel unsteady.", "15 min"),
        ("Seated Arm and Shoulder Workout", "chair", "Strengthen your arms and shoulders while seated. Great for improving daily mobility.", "I7LofxyxwEc", "Start without weights. Add light weights only when comfortable.", "12 min"),
        ("Chair-Based Leg Exercises", "chair", "Simple leg exercises you can do from a chair to maintain lower body strength.", "YbX7Wd8jQ-Q", "Keep movements slow and controlled. Stop if you feel any knee pain.", "10 min"),
        ("Morning Walking Routine", "walking", "Tips and motivation for a safe morning walk, including warm-up and cool-down guidance.", "njeZ29umqVE", "Wear supportive shoes and walk on flat, even surfaces.", "20 min"),
        ("Indoor Walking Workout", "walking", "A gentle walking workout you can do at home when outdoor weather is unsuitable.", "bO6NNfX_1ns", "Clear the floor area of obstacles and wear non-slip shoes.", "15 min"),
        ("Full Body Stretching for Seniors", "stretching", "A head-to-toe stretching routine that supports mobility and comfort.", "zVCqkiqsz4I", "Never bounce while stretching. Stretch to comfort, not pain.", "18 min"),
        ("Morning Stretch Wake-Up", "stretching", "Gentle stretches to start the day feeling limber and energised.", "zfly__3obJg", "Move slowly and stay near a wall or chair for balance.", "8 min"),
        ("Balance Exercises to Prevent Falls", "balance", "Exercises designed to improve balance and reduce fall risk.", "BNC4bi3Ucac", "Always have a chair or wall nearby for support.", "12 min"),
        ("Tai Chi for Beginners", "balance", "An introduction to movements that support balance, coordination, and relaxation.", "hIOHGrYCEJ4", "Practise in a well-lit area with enough room to move.", "20 min"),
        ("10-Minute Gentle Exercise Routine", "general", "A quick full-body routine suitable for a range of fitness levels.", "oumzMyqK-2I", "Listen to your body, rest when needed, and drink water.", "10 min"),
    ]
    return [
        {
            "id": make_id("exercise", title),
            "title": title,
            "category": category,
            "description": description,
            "video_url": f"https://www.youtube.com/watch?v={video_id}",
            "safety_note": safety_note,
            "duration": duration,
        }
        for title, category, description, video_id, safety_note, duration in rows
    ]


def main() -> None:
    seed = load_seed_module()
    connection = sqlite3.connect(f"file:{SOURCE_DB.resolve()}?mode=ro", uri=True)
    connection.row_factory = sqlite3.Row
    try:
        service_rows, location_tag_names, _, _ = seed.build_service_rows(connection)
    finally:
        connection.close()

    services = [
        {
            **row.__dict__,
            "created_by": None,
        }
        for row in service_rows
    ]
    tag_counts = Counter(tag for names in location_tag_names.values() for tag in names)
    tag_names = [tag for tag in seed.PREFERRED_TAG_ORDER if tag_counts[tag] > 0]
    service_tags = [{"id": make_id("tag", name), "tag_name": name} for name in tag_names]
    tag_id_by_name = {row["tag_name"]: row["id"] for row in service_tags}
    location_tags = [
        {
            "id": make_id("location-tag", f"{location_id}:{tag_name}"),
            "location_id": location_id,
            "tag_id": tag_id_by_name[tag_name],
        }
        for location_id, names in location_tag_names.items()
        for tag_name in names
        if tag_name in tag_id_by_name
    ]

    tables = {
        "user_profiles": [
            {
                "id": DEMO_USER_ID,
                "name": "Portfolio Visitor",
                "role": "senior",
                "suburb": "Melbourne",
                "font_size": "normal",
                "high_contrast": False,
                "created_at": "2026-04-09T11:34:00.000Z",
                "updated_at": "2026-04-09T11:34:00.000Z",
            }
        ],
        "service_locations": services,
        "service_tags": service_tags,
        "location_tags": location_tags,
        "area_statistics": build_area_statistics(services),
        "exercise_resources": exercise_resources(),
        "emergency_contacts": [],
        "medications": [],
        "medication_logs": [],
    }

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(tables, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Exported {len(services)} services and {len(location_tags)} tag links to {OUTPUT}")


if __name__ == "__main__":
    main()
