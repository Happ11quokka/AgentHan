"""루틴 플레이북(ADR-0011): 이 가게 숫자가 이럴 때 이 루틴을 권한다. 고정 규칙, 모델·저장 없음.

기준은 다른 가게가 아니라 이 가게의 평소(직전 4주)다. 이력이 4주 미만이면 임시 절대 기준으로
물러난다. 비율·배수는 초안 값이고 아래 상수 한 곳에서 바꾼다.
"""

from __future__ import annotations

from collections.abc import Collection
from datetime import date

from agenthan.tools.dummy_store import normalize

CONVERSION_WATCH = "conversion_watch"
KEYWORD_WATCH = "keyword_watch"

HISTORY_DAYS = 28  # 평소 = 이번 주 끝나기 전 28일 안의 주간 값
HISTORY_WEEKS = 4  # 이만큼 쌓여야 평소와 비교한다

# 주간 전환율 점검
CONVERSION_DROP = 0.2  # 평소보다 이만큼(비율) 넘게 낮으면
CONVERSION_MIN_VIEWS = 100  # 조회가 이보다 적으면 흔들리는 숫자
CONVERSION_MIN_USUAL_RATIO = 0.5  # 조회가 평소의 절반보다 적어도 마찬가지
# 이력이 짧을 때 임시 기준
CONVERSION_FALLBACK_DROP_PP = 2.0
CONVERSION_FALLBACK_MIN_VIEWS = 500

# 새 검색어 알림
KEYWORD_MIN_SHARE = 0.10  # 이번 주 검색 유입의 이 비율 이상
KEYWORD_GROWTH = 2.0  # 지난 4주 평균의 이 배수를 넘었거나 처음 보이는 것
KEYWORD_FALLBACK_VIEWS = 50  # 이력이 짧을 때 임시 기준

SEARCH_CHANNEL = "네이버 검색"


def _pct(value: float) -> str:
    return f"{value * 100:.1f}%"


def _times(value: float) -> str:
    text = f"{value:.1f}".removesuffix(".0")
    return f"{text}배"


def _key(name: str) -> str:
    """검색어 비교용: 공백·대소문자 차이를 무시한다(대표키워드 비교와 같은 방식)."""
    return normalize(name).replace(" ", "")


def _subject(name: str) -> str:
    """이름 뒤에 붙는 주격 조사: 받침이 있으면 이, 없으면 가."""
    last = name.strip()[-1:]
    if "가" <= last <= "힣" and (ord(last) - 0xAC00) % 28:
        return "이"
    return "가"


def _history(rows: list[dict]) -> list[dict]:
    """이번 주(마지막)를 뺀, 이번 주 끝나기 전 28일 안의 주간 행."""
    end = date.fromisoformat(rows[-1]["end"])
    return [r for r in rows[:-1] if (end - date.fromisoformat(r["end"])).days <= HISTORY_DAYS]


def _conversion(current: dict, previous: dict | None, history: list[dict]) -> dict | None:
    views = current["metrics"]["place_views"]
    if not views:
        return None
    now = current["metrics"]["booking_order_requests"] / views
    if len(history) >= HISTORY_WEEKS:
        past_views = sum(r["metrics"]["place_views"] for r in history)
        if not past_views:
            return None
        usual = sum(r["metrics"]["booking_order_requests"] for r in history) / past_views
        usual_views = past_views / len(history)
        if (
            now < usual * (1 - CONVERSION_DROP)
            and views >= CONVERSION_MIN_VIEWS
            and views >= usual_views * CONVERSION_MIN_USUAL_RATIO
        ):
            return {
                "title": "전환율이 내려가는 걸 매주 월요일에 알려 드릴까요?",
                "evidence": (
                    f"최근 4주 평균 {_pct(usual)}였던 예약·주문 전환이 이번 주 {_pct(now)}로 "
                    "평소보다 많이 낮아요. 한 번 손보고 끝이 아니라, "
                    "매주 평소와 비교해 짚어 드릴게요."
                ),
            }
        return None
    # 이력이 4주 미만: 전주와만 비교하는 임시 기준
    if previous is None or not previous["metrics"]["place_views"]:
        return None
    before = previous["metrics"]["booking_order_requests"] / previous["metrics"]["place_views"]
    if (before - now) * 100 >= CONVERSION_FALLBACK_DROP_PP and (
        views >= CONVERSION_FALLBACK_MIN_VIEWS
    ):
        return {
            "title": "전환율이 내려가는 걸 매주 월요일에 알려 드릴까요?",
            "evidence": (
                f"지난주 {_pct(before)}였던 예약·주문 전환이 이번 주 {_pct(now)}로 내려갔어요. "
                "한 번 손보고 끝이 아니라, 매주 짚어 드릴게요."
            ),
        }
    return None


def _known(shop: dict | None, report: dict) -> set[str]:
    if shop is not None:
        names = [
            *shop.get("shop", {}).get("keywords", []),
            *(m["name"] for m in shop.get("menus", [])),
        ]
    else:
        names = list(report.get("store", {}).get("representative_keywords", []))
    return {_key(n) for n in names}


def _keyword(current: dict, history: list[dict], known: set[str]) -> dict | None:
    search = current.get("channels", {}).get(SEARCH_CHANNEL, 0)
    if not search:
        return None
    enough = len(history) >= HISTORY_WEEKS
    best = None
    for k in current["keywords"]:
        name, views = k["name"], k["views"]
        if views <= 0 or _key(name) in known:
            continue
        if enough:
            # 상위 목록에 없던 주는 0번으로 본다(상위 검색어만 기록되는 데이터라 근사다)
            key = _key(name)
            usual = sum(
                next((x["views"] for x in r["keywords"] if _key(x["name"]) == key), 0)
                for r in history
            ) / len(history)
            if views / search < KEYWORD_MIN_SHARE or (usual and views < usual * KEYWORD_GROWTH):
                continue
        elif views < KEYWORD_FALLBACK_VIEWS:
            continue
        else:
            usual = 0
        if best is None or views > best[1]:
            best = (name, views, usual)
    if best is None:
        return None
    name, views, usual = best
    share = f"검색 유입의 {views / search * 100:.0f}%"
    if not enough:
        evidence = f"‘{name}’{_subject(name)} 이번 주 {views:,}번 들어왔어요."
    elif not usual:
        evidence = (
            f"지난 4주 상위 검색어에 없던 ‘{name}’{_subject(name)} 이번 주 {views:,}번({share}) "
            "들어왔어요."
        )
    else:
        evidence = (
            f"‘{name}’ 검색이 평소(한 주 {usual:,.0f}번)의 {_times(views / usual)}로 늘어 "
            f"이번 주 {views:,}번({share}) 들어왔어요."
        )
    return {
        "title": "새로 들어오는 검색어를 알려 드릴까요?",
        "evidence": evidence + " 평소와 다른 검색어가 생기면 그때그때 알려 드릴게요.",
    }


def routine_suggestions(
    report: dict, shop: dict | None, enabled: Collection[str] = ()
) -> list[dict]:
    """플레이북 조건에 맞고 아직 켜지 않은 새 루틴 카드(우선순위 순)."""
    rows = sorted(report.get("week", []), key=lambda r: r["end"])
    if not rows:
        return []
    current, history = rows[-1], _history(rows)
    previous = rows[-2] if len(rows) > 1 else None
    cards = []
    if CONVERSION_WATCH not in enabled:
        found = _conversion(current, previous, history)
        if found:
            cards.append(
                {
                    "kind": CONVERSION_WATCH,
                    "source": "방문·유입 통계",
                    "action": "점검 받아두기",
                    **found,
                }
            )
    if KEYWORD_WATCH not in enabled:
        found = _keyword(current, history, _known(shop, report))
        if found:
            cards.append(
                {"kind": KEYWORD_WATCH, "source": "검색어 통계", "action": "알려 받기", **found}
            )
    return cards
