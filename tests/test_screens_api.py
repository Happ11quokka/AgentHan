"""Owner screen backend: the review and customer-stats tabs read their own data (#72)."""

from agenthan.tools.dummy_store import DummyStore
from test_photo_api import client, start


def reviews(api, session_id):
    return api.get(f"/assistant/sessions/{session_id}/reviews")


def report(api, session_id, period=None):
    query = f"?period={period}" if period else ""
    return api.get(f"/assistant/sessions/{session_id}/report{query}")


def test_reviews_tab_lists_the_session_reviews_newest_first_with_a_summary(tmp_path):
    api = client(tmp_path)
    session_id = start(api)

    body = reviews(api, session_id).json()
    assert body["summary"] == {
        "count": 3,
        "average_rating": 4.0,
        "unanswered": 2,
        "waiting": 0,
        "preparing": 0,
    }
    assert [r["id"] for r in body["reviews"]] == ["r03", "r02", "r01"]
    newest = body["reviews"][0]
    assert newest == {
        "id": "r03",
        "visit_date": "2026-11-05",
        "rating": 4,
        "text": "블린 양이 생각보다 적었지만 맛은 좋아요.",
        "softened": False,
        "original": None,
        "has_owner_reply": False,
        "draft": None,
    }


def test_harsh_words_are_softened_and_the_original_is_kept_aside(tmp_path):
    api = client(tmp_path)
    session_id = start(api)
    store = DummyStore(tmp_path / session_id / "store.json")
    data = store.read()
    data["reviews"].append(
        {
            "review_id": "r04",
            "visit_date": "2026-11-06",
            "rating": 1,
            "text": "빵이 존나 짜요. 사장 인성 쓰레기.",
            "features": [],
            "has_owner_reply": False,
        }
    )
    store.write(data)

    [harsh] = [r for r in reviews(api, session_id).json()["reviews"] if r["id"] == "r04"]
    assert harsh["softened"] is True
    assert "존나" not in harsh["text"] and "쓰레기" not in harsh["text"] and "짜요" in harsh["text"]
    assert harsh["original"] == "빵이 존나 짜요. 사장 인성 쓰레기."


def test_stats_tab_gives_this_weeks_numbers_and_one_thing_to_try(tmp_path):
    api = client(tmp_path)
    session_id = start(api)

    body = report(api, session_id).json()
    assert body["period"] == "week" and body["end"] == "2026-11-08"
    cards = {c["key"]: c for c in body["cards"]}
    assert list(cards) == ["place_views", "booking_order_requests", "smartcall_calls"]
    assert cards["place_views"]["value"] == 1260
    assert {"change", "change_percent"} <= set(cards["place_views"])
    assert len(body["hourly"]) == 24 and sum(body["hourly"]) == 1260
    assert [d["day"] for d in body["weekday"]] == ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
    assert sum(d["views"] for d in body["weekday"]) == 1260
    assert round(sum(c["share_percent"] for c in body["channels"]), 1) == 100.0
    assert body["keywords"] and all({"name", "views", "new"} == set(k) for k in body["keywords"])
    assert body["tip"] is None or isinstance(body["tip"], str)


def test_stats_tab_switches_to_a_day_and_rejects_other_periods(tmp_path):
    api = client(tmp_path)
    session_id = start(api)

    day = report(api, session_id, "day").json()
    assert day["period"] == "day" and len(day["hourly"]) == 24
    assert report(api, session_id, "month").status_code == 422


def test_unknown_sessions_have_no_reviews_or_stats(tmp_path):
    api = client(tmp_path)
    assert reviews(api, "nope").status_code == 404
    assert report(api, "nope").status_code == 404


# ── AI 리뷰 통계 (#통계 탭 › AI 리뷰 통계) ──


def review_stats(api, session_id, period=None):
    query = f"?period={period}" if period else ""
    return api.get(f"/assistant/sessions/{session_id}/reviews/stats{query}")


def test_review_stats_counts_liked_and_disliked_features_with_naver_themes(tmp_path):
    api = client(tmp_path)
    session_id = start(api)
    store = DummyStore(tmp_path / session_id / "store.json")
    data = store.read()
    data["reviews"].append(
        {
            "review_id": "r04",
            "visit_date": "2026-11-05",
            "rating": 2,
            "text": "직원이 불친절했어요.",
            "features": [
                {
                    "feature": "서비스",
                    "highlights": [{"start": 0, "end": 10, "text": "직원이 불친절했어요"}],
                }
            ],
            "has_owner_reply": False,
        }
    )
    store.write(data)

    body = review_stats(api, session_id, "month").json()
    assert body["period"] == "month"
    assert body["end"] == "2026-11-05"  # 가게 데이터의 마지막 리뷰 날짜 기준
    assert body["review_count"] == 4
    assert body["positive"][:2] == [
        {"name": "맛", "theme": "음식", "count": 2, "change": None},
        {"name": "만족도", "theme": "전반", "count": 1, "change": None},
    ]
    assert body["negative"] == [{"name": "서비스", "theme": "서비스", "count": 1, "change": None}]
    themes = {t["name"]: t for t in body["themes"]}
    assert themes["음식"] == {"name": "음식", "positive": 2, "negative": 0}
    assert themes["서비스"] == {"name": "서비스", "positive": 0, "negative": 1}


def test_review_stats_week_only_counts_the_last_seven_days_and_compares(tmp_path):
    api = client(tmp_path)
    session_id = start(api)
    body = review_stats(api, session_id).json()  # 기본은 주간: 10/30 ~ 11/05
    assert body["period"] == "week" and body["start"] == "2026-10-30"
    assert body["review_count"] == 3
    assert review_stats(api, session_id, "day").json()["review_count"] == 1  # 11/05 하루
    assert review_stats(api, session_id, "year").status_code == 422


# ── 비서 제안: 통계·리뷰로 고른 해 볼 일 ──


def test_suggestions_turn_insights_into_cards_with_a_naver_feature_and_an_ask(tmp_path):
    api = client(tmp_path)
    session_id = start(api)
    body = api.get(f"/assistant/sessions/{session_id}/suggestions").json()
    items = body["items"]
    assert items, "통계와 리뷰로 고른 제안이 있어야 한다"
    for item in items:
        assert item["title"] and item["evidence"] and item["action"]
        assert item["feature_name"]  # 네이버 기능 이름(place_features.json)
        assert item["ask"] or item["tab"]  # 비서에게 보낼 말, 또는 열 사이드카 탭
    reply = next(i for i in items if i["kind"] == "reply_gap")
    assert reply["feature_name"] == "리뷰 확인·분석·답글"
    assert reply["tab"] == "reviews" and reply["ask"] is None
    assert "1개" in reply["evidence"]  # 데모 가게: 3점 리뷰 1개가 답글 없음
    assert [i["priority"] for i in items] == sorted(i["priority"] for i in items)


def test_unknown_sessions_have_no_review_stats_or_suggestions(tmp_path):
    api = client(tmp_path)
    assert review_stats(api, "nope").status_code == 404
    assert api.get("/assistant/sessions/nope/suggestions").status_code == 404


# ── 비서 제안: 가게 상황에 맞는 새 루틴 (ADR-0011) ──


def with_unknown_search_term(tmp_path, session_id):
    """데모 시나리오 가게: 메도빅이 대표키워드·메뉴 이름에 없다(시드 가게는 둘 다 있다)."""
    store = DummyStore(tmp_path / session_id / "store.json")
    data = store.read()
    data["shop"]["keywords"] = ["러시안 베이커리", "이태원 케이크", "러시아 디저트"]
    data["menus"] = [m for m in data["menus"] if m["name"] != "메도빅"]
    store.write(data)


def routine_kinds(api, session_id):
    body = api.get(f"/assistant/sessions/{session_id}/suggestions").json()
    return [c["kind"] for c in body["routines"]]


def test_suggestions_carry_routine_cards_apart_from_the_one_off_items(tmp_path):
    api = client(tmp_path)
    session_id = start(api)
    with_unknown_search_term(tmp_path, session_id)
    body = api.get(f"/assistant/sessions/{session_id}/suggestions").json()
    assert [c["kind"] for c in body["routines"]] == ["conversion_watch", "keyword_watch"]
    for card in body["routines"]:
        assert card["title"] and card["evidence"] and card["action"] and card["source"]
    assert not {"conversion_watch", "keyword_watch"} & {i["kind"] for i in body["items"]}
    assert any(i["kind"] == "conversion_drop" for i in body["items"])  # 지금 할 일 카드는 그대로


def test_a_term_that_is_already_a_menu_or_keyword_gets_no_search_routine(tmp_path):
    api = client(tmp_path)
    session_id = start(api)  # 시드 가게는 메도빅(가장 많은 검색어)이 메뉴 이름이다
    body = api.get(f"/assistant/sessions/{session_id}/suggestions").json()
    card = next(c for c in body["routines"] if c["kind"] == "keyword_watch")
    assert "러시아 꿀케이크" in card["evidence"] and "메도빅" not in card["evidence"]


def test_turning_a_new_routine_on_takes_its_card_away_and_off_brings_it_back(tmp_path):
    api = client(tmp_path)
    session_id = start(api)
    with_unknown_search_term(tmp_path, session_id)

    def put(**body):
        return api.put(f"/assistant/sessions/{session_id}/routines", json=body)

    assert put(keyword_watch=True).json()["routines"]["keyword_watch"] is True
    assert routine_kinds(api, session_id) == ["conversion_watch"]
    put(conversion_watch=True)
    assert routine_kinds(api, session_id) == []

    put(keyword_watch=False)
    assert routine_kinds(api, session_id) == ["keyword_watch"]  # 조건이 아직 맞아 제안으로 돌아온다
