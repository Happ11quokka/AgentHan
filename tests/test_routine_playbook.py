"""루틴 플레이북(ADR-0011): 이 가게의 평소와 비교해 새 루틴을 권한다. 고정 규칙, 모델 없음."""

from agenthan.tools.place_report import load_report
from agenthan.tools.routine_playbook import (
    CONVERSION_WATCH,
    KEYWORD_WATCH,
    routine_suggestions,
)

SHOP = {"shop": {"keywords": ["러시안 베이커리", "이태원 케이크"]}, "menus": [{"name": "블린"}]}


def week(end, views, requests, search=300, keywords=()):
    return {
        "end": end,
        "metrics": {"place_views": views, "booking_order_requests": requests},
        "channels": {"네이버 검색": search},
        "keywords": [{"name": n, "views": v} for n, v in keywords],
    }


def report(*weeks):
    return {"week": list(weeks)}


ENDS = ["2026-10-11", "2026-10-18", "2026-10-25", "2026-11-01"]


def steady(current_views, current_requests, search=300, keywords=()):
    """직전 4주는 조회 1,000·요청 100(10.0%), 검색어 없음."""
    past = [week(e, 1000, 100, search=search) for e in ENDS]
    return report(*past, week("2026-11-08", current_views, current_requests, search, keywords))


def kinds(cards):
    return [c["kind"] for c in cards]


def test_demo_store_gets_both_routines_with_its_own_numbers():
    cards = routine_suggestions(load_report(), None)
    assert kinds(cards) == [CONVERSION_WATCH, KEYWORD_WATCH]
    conv, kw = cards
    assert "10.0%" in conv["evidence"] and "6.7%" in conv["evidence"]
    assert conv["source"] == "방문·유입 통계" and conv["action"] == "점검 받아두기"
    assert "메도빅" in kw["evidence"] and "158" in kw["evidence"] and "28%" in kw["evidence"]
    assert kw["source"] == "검색어 통계" and kw["action"] == "알려 받기"
    for card in cards:
        assert card["title"] and card["evidence"] and card["action"]


def test_enabled_routines_are_not_suggested_again():
    both = routine_suggestions(load_report(), None, {CONVERSION_WATCH, KEYWORD_WATCH})
    assert both == []
    only_kw = routine_suggestions(load_report(), None, {CONVERSION_WATCH})
    assert kinds(only_kw) == [KEYWORD_WATCH]


def test_conversion_needs_a_drop_of_more_than_20_percent_below_this_shops_usual():
    assert kinds(routine_suggestions(steady(1000, 79), None)) == [CONVERSION_WATCH]  # 7.9%
    assert kinds(routine_suggestions(steady(1000, 81), None)) == []  # 8.1%: 평소의 19% 아래
    assert kinds(routine_suggestions(steady(1000, 100), None)) == []  # 그대로


def test_conversion_is_quiet_when_the_week_is_too_small_to_trust():
    assert kinds(routine_suggestions(steady(90, 3), None)) == []  # 100회 미만
    assert kinds(routine_suggestions(steady(400, 12), None)) == []  # 평소(1,000)의 절반 미만


def test_conversion_falls_back_to_absolute_rule_with_under_four_weeks_of_history():
    def short(views, req):
        return report(week("2026-11-01", 800, 80), week("2026-11-08", views, req))

    assert kinds(routine_suggestions(short(800, 56), None)) == [CONVERSION_WATCH]  # 10→7%
    assert kinds(routine_suggestions(short(800, 72), None)) == []  # 10→9%: 2%p 미만
    assert kinds(routine_suggestions(short(400, 12), None)) == []  # 조회 500회 미만
    assert (
        kinds(routine_suggestions(report(week("2026-11-08", 800, 40)), None)) == []
    )  # 비교할 주 없음


def test_keyword_watch_flags_a_new_search_term_that_is_a_big_share_of_search_traffic():
    shop = SHOP
    data = steady(1000, 100, search=500, keywords=[("메도빅", 60), ("이태원 케이크", 200)])
    [card] = routine_suggestions(data, shop)
    assert card["kind"] == KEYWORD_WATCH and "메도빅" in card["evidence"]
    assert "12%" in card["evidence"]  # 60 / 500


def test_keyword_watch_ignores_terms_that_were_always_big():
    past = [("꿀 케이크", 60)]
    data = report(
        *[week(e, 1000, 100, search=500, keywords=past) for e in ENDS],
        week("2026-11-08", 1000, 100, search=500, keywords=[("꿀 케이크", 70)]),
    )
    assert routine_suggestions(data, SHOP) == []  # 평소부터 많던 검색어는 대표키워드 카드의 몫


def test_keyword_watch_flags_a_term_that_more_than_doubled():
    past = [("꿀 케이크", 20)]
    data = report(
        *[week(e, 1000, 100, search=500, keywords=past) for e in ENDS],
        week("2026-11-08", 1000, 100, search=500, keywords=[("꿀 케이크", 60)]),
    )
    [card] = routine_suggestions(data, SHOP)
    assert "꿀 케이크" in card["evidence"] and "3배" in card["evidence"]


def test_keyword_watch_skips_known_terms_and_small_shares():
    known = steady(1000, 100, search=500, keywords=[("블린", 200), ("러시안 베이커리", 200)])
    assert routine_suggestions(known, SHOP) == []  # 메뉴 이름·대표키워드
    small = steady(1000, 100, search=500, keywords=[("메도빅", 40)])
    assert routine_suggestions(small, SHOP) == []  # 8%: 검색 유입의 10% 미만


def test_keyword_watch_falls_back_to_fifty_views_with_under_four_weeks_of_history():
    def short(n):
        return report(
            week("2026-11-01", 800, 80, keywords=[]),
            week("2026-11-08", 800, 80, search=700, keywords=[("메도빅", n)]),
        )

    assert kinds(routine_suggestions(short(50), SHOP)) == [KEYWORD_WATCH]
    assert routine_suggestions(short(49), SHOP) == []


def test_josa_follows_the_final_sound_of_the_term():
    data = steady(1000, 100, search=500, keywords=[("메도빅", 60)])
    [card] = routine_suggestions(data, SHOP)
    assert "‘메도빅’이" in card["evidence"]
    data = steady(1000, 100, search=500, keywords=[("꿀 케이크", 60)])
    [card] = routine_suggestions(data, SHOP)
    assert "‘꿀 케이크’가" in card["evidence"]


def test_history_lookup_ignores_spacing_so_a_steady_term_is_not_called_new():
    ends = ENDS
    data = report(
        *[week(e, 1000, 100, search=500, keywords=[("꿀케이크", 60)]) for e in ends],
        week("2026-11-08", 1000, 100, search=500, keywords=[("꿀 케이크", 70)]),
    )
    assert routine_suggestions(data, SHOP) == []  # 띄어쓰기만 달라도 같은 검색어다
