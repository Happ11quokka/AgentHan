"""2026-11-22 새벽 실통화 세 건에서 걸린 곳 (테스트 통화, 서버 `phone-20261122.jsonl`).

1. 픽업 시각에 "몰라" → "잘 못 알아들었어요"가 두 번. 이제 가장 빨리 되는 시각을 권한다
2. 없는 음료("아이스 아메리카노") → 메뉴 아홉 개를 다 읽음. 이제 마실 것만, 아니면 네 개까지
3. "음료 뭐 있어?" "마실 거 뭐 있냐고" → "모르겠어요, 사장님께 전해 둘게요"가 세 번.
   답변기 지시문에 종류 질문을 더했고(라이브 HCX로 확인), 메뉴 이름만 늘어놓은 답은
   물은 종류로 줄인다
4. 쿠폰 권유 네 문장을 되물을 때마다 다 읽음. 두 문장으로 줄이고 되물을 때는 한 문장
"""

from __future__ import annotations

from collections.abc import Sequence
from datetime import datetime

from agenthan.core.contracts import MenuItem
from agenthan.core.fakes import FakeStoreKnowledge
from agenthan.voice.dialog import templates
from agenthan.voice.dialog.answerer import AnswerReply, AnswerRequest, checked, store_facts
from agenthan.voice.dialog.engine import DialogEngine
from agenthan.voice.dialog.states import State
from agenthan.voice.nlu.base import Act, NluContext
from agenthan.voice.nlu.fake import FakeNlu
from agenthan.voice.store_config import KST, StoreConfig

NOW = datetime(2026, 11, 8, 16, 0, tzinfo=KST)


def _engine(nlu: object | None = None, answerer: object | None = None) -> DialogEngine:
    engine = DialogEngine(FakeStoreKnowledge.from_fixture(), nlu or FakeNlu(),  # type: ignore[arg-type]
                          StoreConfig.from_fixture(), order_id="o-tuning",
                          answerer=answerer)  # type: ignore[arg-type]
    engine.start(NOW)
    return engine


# ---------------------------------------------------------------- 1. 픽업 시각을 모를 때


def test_dont_know_the_time_hears_the_earliest_time_and_yes_takes_it() -> None:
    engine = _engine()
    engine.handle("메도빅 하나요", NOW)
    assert engine.handle("그게 다예요", NOW).state is State.ASK_PICKUP
    r = engine.handle("몰라", NOW)
    assert r.utterances == ["가장 빨리 되는 시간은 오후 4시 15분이에요. 그때 오시겠어요?"]
    r = engine.handle("네", NOW)
    assert r.state is State.CONFIRM and "4시 15분에 찾으러 오시고" in r.utterances[-1]


def test_any_time_is_the_same_as_dont_know() -> None:
    engine = _engine()
    engine.handle("메도빅 하나요", NOW)
    engine.handle("그게 다예요", NOW)
    assert engine.handle("아무 때나요", NOW).utterances[-1].startswith("가장 빨리 되는 시간은")


def test_dont_know_before_opening_hears_the_first_time_after_opening() -> None:
    """밤 2시에 건 전화(가게는 10시에 연다): 문 연 뒤 준비 시간이 지난 10시 15분을 권한다."""
    night = datetime(2026, 11, 8, 2, 0, tzinfo=KST)
    engine = DialogEngine(FakeStoreKnowledge.from_fixture(), FakeNlu(), StoreConfig.from_fixture(),
                          order_id="o-night")
    engine.start(night)
    engine.handle("메도빅 하나요", night)
    engine.handle("그게 다예요", night)
    r = engine.handle("몰라", night)
    assert r.utterances == ["가장 빨리 되는 시간은 오전 10시 15분이에요. 그때 오시겠어요?"]
    assert "10시 15분에 찾으러 오시고" in engine.handle("네", night).utterances[-1]


def test_dont_know_after_closing_is_asked_again() -> None:
    late = datetime(2026, 11, 8, 20, 55, tzinfo=KST)
    engine = DialogEngine(FakeStoreKnowledge.from_fixture(), FakeNlu(), StoreConfig.from_fixture(),
                          order_id="o-late")
    engine.start(late)
    engine.handle("메도빅 하나요", late)
    engine.handle("그게 다예요", late)
    assert not engine.handle("몰라", late).utterances[-1].startswith("가장 빨리")


def test_a_real_time_is_still_taken_as_said() -> None:
    engine = _engine()
    engine.handle("메도빅 하나요", NOW)
    engine.handle("그게 다예요", NOW)
    assert "6시 반" in engine.handle("6시 반이요", NOW).utterances[-1]


# ---------------------------------------------------------------- 2. 없는 메뉴


def test_a_missing_drink_hears_only_the_drinks() -> None:
    r = _engine().handle("녹차 스무디 하나 주세요", NOW)
    assert r.utterances[0] == "죄송해요, 그 메뉴는 없어요. 마실 거는 아메리카노가 있어요."


def test_a_missing_food_hears_at_most_four_menus() -> None:
    names = ["메도빅", "나폴레옹", "블리니", "피로시키", "시르니키", "보르시"]
    assert templates.not_on_menu(names) == (
        "죄송해요, 그 메뉴는 없어요. 저희는 메도빅, 나폴레옹, 블리니, 피로시키 같은 메뉴가 있어요.")
    assert templates.not_on_menu(names[:2]) == (
        "죄송해요, 그 메뉴는 없어요. 저희는 메도빅, 나폴레옹이 있어요.")


class _Nlu:
    def __init__(self, script: dict[str, Sequence[Act]]) -> None:
        self._script = script

    def parse(self, text: str, ctx: NluContext) -> list[Act]:
        return list(self._script.get(text, [Act("unknown", free_text=text)]))


class _Unsure:
    def answer(self, request: AnswerRequest) -> AnswerReply:
        return AnswerReply("unsure")


def test_asking_for_a_drink_we_do_not_sell_is_not_passed_to_the_owner() -> None:
    nlu = _Nlu({"녹차 있어요?": [Act("ask_other", free_text="녹차 있어요?")],
                "라떼 돼요?": [Act("ask_menu_info", menu_text="라떼", menu_guess="라떼",
                                 free_text="라떼 돼요?")]})
    engine = _engine(nlu, _Unsure())
    for said in ("녹차 있어요?", "라떼 돼요?"):
        r = engine.handle(said, NOW)
        assert r.utterances[0] == "죄송해요, 그 메뉴는 없어요. 마실 거는 아메리카노가 있어요.", said
        assert not any("사장님께 전해 둘게요" in u for u in r.utterances)


# ---------------------------------------------------------------- 3. 종류로 묻는 질문


MENU = [
    MenuItem("m1", "메도빅", 7500, "꿀을 넣은 얇은 시트와 크림을 여러 겹 쌓은 러시아 꿀 케이크"),
    MenuItem("m2", "나폴레옹", 7000, "페이스트리 사이에 커스터드 크림을 넣은 러시아식 케이크"),
    MenuItem("m3", "블리니", 9000, "얇게 부친 러시아식 팬케이크"),
    MenuItem("m4", "시르니키", 8500, "코티지치즈로 반죽해 도톰하게 구운 팬케이크"),
    MenuItem("m5", "펠메니", 11000, "다진 고기를 얇은 반죽으로 싸서 삶은 러시아식 작은 물만두"),
    MenuItem("m6", "콤포트", 5000, "과일을 끓여 차게 식힌 러시아식 과일 음료"),
    MenuItem("m7", "머랭롤", 8500, "머랭 롤 케이크"),
]
FACTS = store_facts(StoreConfig(store_name="샘플"), MENU)


def _list_answer(question: str, say: str) -> str:
    request = AnswerRequest(question, FACTS)
    return checked(AnswerReply("answer", say=say), request).say


def test_a_kind_question_keeps_only_menus_of_that_kind() -> None:
    every = "메도빅, 나폴레옹, 블리니, 시르니키, 펠메니, 콤포트, 머랭롤 있어요."
    # "팬케이크"는 케이크가 아니다(낱말 앞이 띄어 있어야)
    assert _list_answer("케이크 종류 뭐 있어요", every) == "메도빅, 나폴레옹, 머랭롤 있어요."
    assert _list_answer("음료는 뭐 있어요", every) == "콤포트 있어요."


def test_a_long_list_is_cut_to_four() -> None:
    every = "메도빅, 나폴레옹, 블리니, 시르니키, 펠메니, 콤포트, 머랭롤 있어요."
    assert _list_answer("디저트 뭐 있어요", every) == "메도빅, 나폴레옹, 블리니, 시르니키 있어요."


def test_a_short_list_is_left_alone() -> None:
    short = "메도빅이랑 나폴레옹 있어요."
    assert _list_answer("뭐가 맛있어요", short) == short


# ---------------------------------------------------------------- 4. 쿠폰 권유


def test_the_coupon_offer_is_two_sentences_and_short_when_asked_again() -> None:
    offer = templates.coupon_offer("전화 주문 1,000원 할인", 2_500, "피로시키")
    assert offer == ("2,500원만 더 담으시면 전화 주문 1,000원 할인 쿠폰을 쓸 수 있어요. "
                     "피로시키 하나 더 담으실까요?")
    assert templates.coupon_offer_again("피로시키") == "피로시키 하나 더 담으실까요?"


# ---------------------------------------------------------------- 5. 음료만 23개인 메뉴
# 같은 날 02:30 실통화: 답변기가 "음료 뭐 있어요"에 "모름", "마실 거 뭐 있냐고요"에 형식 틀림,
# "커피 있어요?"에 열 개를 다 읽었다


DRINKS = [
    MenuItem("d1", "아메리카노", 4500, "에스프레소에 물을 탄 커피 음료"),
    MenuItem("d2", "카페라떼", 5000, "음료로, 에스프레소에 스팀 밀크를 섞어 만든 커피."),
    MenuItem("d3", "바닐라라떼", 5500, "커피와 우유가 어우러진 음료로, 바닐라 향이 더해져요"),
    MenuItem("d4", "헤이즐넛라떼", 5500, "음료로, 에스프레소에 우유와 헤이즐넛 시럽을 섞어요"),
    MenuItem("d5", "카페모카", 5500, "초콜릿을 섞은 커피 음료"),
    MenuItem("d6", "레몬에이드", 5500, "레몬 음료"),
    MenuItem("d7", "메도빅", 7500, "러시아 꿀 케이크"),
    MenuItem("d8", "블리니", 9000, "러시아식 팬케이크"),
]


def test_a_kind_question_is_answered_from_the_menu_descriptions() -> None:
    from agenthan.voice.dialog.answerer import menus_of_kind

    assert menus_of_kind("음료는 뭐 있어요.", DRINKS) == (
        "음료", ["아메리카노", "카페라떼", "바닐라라떼", "헤이즐넛라떼", "카페모카", "레몬에이드"])
    assert menus_of_kind("마실 거 뭐 있냐고요", DRINKS)[0] == "음료"
    assert menus_of_kind("케이크 종류는 뭐 있어요.", DRINKS) == ("케이크", ["메도빅"])
    for not_kind in ("메도빅 달아요?", "주차 돼요?", "뭐가 맛있어요", "디저트 뭐 있어요"):
        assert menus_of_kind(not_kind, DRINKS) == ("", []), not_kind
    assert templates.menus_of_kind("음료", ["아메리카노", "카페라떼", "바닐라라떼", "헤이즐넛라떼",
                                          "카페모카"]) == (
        "음료는 아메리카노, 카페라떼, 바닐라라떼, 헤이즐넛라떼 같은 메뉴가 있어요.")
    assert templates.menus_of_kind("케이크", ["메도빅"]) == "케이크는 메도빅이 있어요."


def test_a_long_list_answer_with_evidence_is_cut_too() -> None:
    facts = store_facts(StoreConfig(store_name="샘플"), DRINKS)
    said = "아메리카노, 카페라떼, 바닐라라떼, 헤이즐넛라떼, 카페모카, 레몬에이드 있어요."
    reply = checked(AnswerReply("answer", say=said, evidence="음료"),
                    AnswerRequest("커피 있어요.", facts))
    assert reply.kind == "answer"
    assert reply.say == "아메리카노, 카페라떼, 바닐라라떼, 카페모카 있어요."


def test_the_engine_answers_a_kind_question_the_answerer_could_not() -> None:
    nlu = _Nlu({"커피 뭐 있어요?": [Act("ask_other", free_text="커피 뭐 있어요?")]})
    r = _engine(nlu, _Unsure()).handle("커피 뭐 있어요?", NOW)
    assert r.utterances[0] == "커피는 아메리카노가 있어요."  # 시험 가게: 아메리카노만 종류가 커피


# ---------------------------------------------------------------- 6. 메뉴 51개
# 같은 날 04:20 실통화: "음료는뭐 있어요"(띄어 쓰지 않고 받아 적음)와 "커피 있어요"에
# "그 메뉴는 없어요" + 음료 33개를 읽었다


def test_a_glued_kind_question_is_still_a_kind_question() -> None:
    from agenthan.voice.dialog.answerer import menus_of_kind

    assert menus_of_kind("음료는뭐 있어요.", DRINKS)[0] == "음료"


def test_a_kind_word_said_like_a_menu_name_lists_that_kind() -> None:
    from agenthan.voice.dialog.answerer import menus_of_kind

    assert menus_of_kind("커피", DRINKS, asked=True) == (
        "커피", ["아메리카노", "카페라떼", "바닐라라떼", "카페모카"])
    assert menus_of_kind("녹차 스무디", DRINKS, asked=True) == ("", [])


def test_the_engine_does_not_say_a_kind_is_missing() -> None:
    nlu = _Nlu({"커피 있어요?": [Act("ask_menu_info", menu_text="커피", menu_guess="커피",
                                   free_text="커피 있어요?")]})
    r = _engine(nlu, _Unsure()).handle("커피 있어요?", NOW)
    assert r.utterances[0] == "커피는 아메리카노가 있어요."  # 시험 가게: 종류가 커피인 메뉴


def test_many_drinks_are_cut_to_four() -> None:
    names = ["아메리카노", "카페라떼", "바닐라라떼", "헤이즐넛라떼", "카페모카", "레몬에이드"]
    assert templates.not_on_menu(["메도빅"], names) == (
        "죄송해요, 그 메뉴는 없어요. 마실 거는 아메리카노, 카페라떼, 바닐라라떼, 헤이즐넛라떼 같은 "
        "메뉴가 있어요.")


class _NamesOnly:
    """이름에 "케이크"가 든 메뉴만 고르는 답변기(실통화의 답)."""

    def answer(self, request: AnswerRequest) -> AnswerReply:
        return AnswerReply("answer", say="메도빅 홀케이크 있어요.")


def test_a_kind_question_is_answered_from_descriptions_before_the_answerer() -> None:
    """같은 날 04:30 실통화: "케이크는 뭐 있어요"에 답변기가 치즈·초코·레드벨벳 케이크만 대고 대표
    메도빅·나폴레옹을 빠뜨렸다. 종류 질문은 메뉴판 순서대로 종류·설명으로 바로 답한다."""
    nlu = _Nlu({"케이크는 뭐 있어요?": [Act("ask_other", free_text="케이크는 뭐 있어요?")]})
    r = _engine(nlu, _NamesOnly()).handle("케이크는 뭐 있어요?", NOW)
    assert r.utterances[0].startswith("케이크는 메도빅, 나폴레옹")


# ---------------------------------------------------------------- 7. 아이스 메뉴
# 같은 날 06:30 실통화: 메뉴판에서 "아이스 아메리카노"를 따로 올리자 "아이스 아메리카노"에
# "아메리카노랑 아이스 아메리카노 중에 어떤 거요?"를 되풀이했다(아메리카노가 부분 일치로 비김)


ICED_MENU = [MenuItem("a", "아메리카노", 4500, category="커피"),
             MenuItem("b", "아이스 아메리카노", 5000, category="커피"),
             MenuItem("c", "나폴레옹", 7000)]


def test_the_whole_name_wins_a_partial_tie() -> None:
    from agenthan.voice.matching import MenuMatcher

    matcher = MenuMatcher(ICED_MENU)
    for said in ("아이스 아메리카노", "아이스아메리카노"):
        result = matcher.match(said)
        assert (result.decision, result.item.name_ko) == ("accept", "아이스 아메리카노"), said
    plain = matcher.match("아메리카노")
    assert (plain.decision, plain.item.name_ko) == ("accept", "아메리카노")


class _IcedStore:
    def list_menu(self) -> list[MenuItem]:
        return list(ICED_MENU)

    def get_menu(self, menu_id: str) -> MenuItem | None:
        return next((m for m in ICED_MENU if m.id == menu_id), None)

    def search_menu(self, query: str, k: int = 5) -> list:
        return []

    def recent_reviews(self, limit: int = 10, since=None) -> list:
        return []


def test_an_iced_option_goes_to_the_iced_menu() -> None:
    nlu = _Nlu({"아메리카노 하나 아이스로요": [
        Act("add_item", menu_text="아메리카노", menu_guess="아메리카노", qty=1,
            option_text="아이스")]})
    engine = DialogEngine(_IcedStore(), nlu, StoreConfig.from_fixture(),  # type: ignore[arg-type]
                          order_id="o-iced")
    engine.start(NOW)
    r = engine.handle("아메리카노 하나 아이스로요", NOW)
    lines = [(line.item.name_ko, line.request) for line in r.cart.lines]
    assert lines == [("아이스 아메리카노", "")]


# ---------------------------------------------------------------- 8. 메뉴 71개 가게의 맛 질문
# 같은 날 06:50 실통화: "매도빅은 많이 달아요"에 "그건 제가 정확히 모르겠어요"(no_evidence).
# 메뉴가 40개를 넘으면 자료는 지금 말하는 메뉴만 자세히 주는데, NLU보다 먼저 부른 답변기는
# 메뉴를 몰라 설명 없이 물었다. 질문 글에서 메뉴 이름을 찾아 그 메뉴를 자세히 준다


class _Capture:
    def __init__(self) -> None:
        self.requests: list[AnswerRequest] = []

    def answer(self, request: AnswerRequest) -> AnswerReply:
        self.requests.append(request)
        return AnswerReply("unsure")


def test_a_big_store_gives_the_answerer_the_menu_named_in_the_question() -> None:
    cake = MenuItem("m1", "메도빅", 7500, "꿀을 넣은 얇은 시트와 크림을 쌓은 러시아 꿀 케이크")
    many = [cake] + [MenuItem(f"x{i}", f"음료{i}", 5000, f"음료 {i}번 설명") for i in range(60)]

    class _Big(_IcedStore):
        def list_menu(self) -> list[MenuItem]:
            return list(many)

        def get_menu(self, menu_id: str) -> MenuItem | None:
            return next((m for m in many if m.id == menu_id), None)

    capture = _Capture()
    nlu = _Nlu({"매도빅은 많이 달아요.": [Act("ask_other", free_text="매도빅은 많이 달아요.")]})
    engine = DialogEngine(_Big(), nlu, StoreConfig.from_fixture(),  # type: ignore[arg-type]
                          order_id="o-big", answerer=capture)  # type: ignore[arg-type]
    engine.start(NOW)
    engine.handle("매도빅은 많이 달아요.", NOW)
    facts = " ".join(capture.requests[-1].facts)
    assert "꿀을 넣은 얇은 시트" in facts
    assert capture.requests[-1].focus == "메도빅"


# ---------------------------------------------------------------- 9. 사장님 실통화 (같은 날 06:47)
# "혹시 어떤 메뉴 있어" → "모르겠어요, 사장님께 전해 둘게요". "아이스 아메리칸노"(받아 적기
# 조금 틀림) → "아이스 아메리카노랑 아메리카노 중에 어떤 거요?", "아이스로 줘"를 답으로 못 받아
# 주문이 멈췄다.


def test_a_whole_menu_question_lists_the_menu_in_store_order() -> None:
    nlu = _Nlu({"혹시 어떤 메뉴 있어": [Act("ask_other", free_text="혹시 어떤 메뉴 있어")]})
    r = _engine(nlu, _Unsure()).handle("혹시 어떤 메뉴 있어", NOW)
    assert r.utterances[0] == "저희는 메도빅, 나폴레옹, 아메리카노, 블린이 있어요."


def test_a_hot_iced_tie_is_settled_by_the_word_iced_without_asking() -> None:
    nlu = _Nlu({"아이스 아메리칸노 한 잔": [Act("add_item", menu_text="아이스 아메리칸노", qty=1)]})
    engine = DialogEngine(_IcedStore(), nlu, StoreConfig.from_fixture(),  # type: ignore[arg-type]
                          order_id="o-tie")
    engine.start(NOW)
    r = engine.handle("아이스 아메리칸노 한 잔", NOW)
    assert [line.item.name_ko for line in r.cart.lines] == ["아이스 아메리카노"]
    assert not any("중에 어떤 거요" in u for u in r.utterances)


def test_a_board_menu_keeps_the_glossary_aliases(tmp_path) -> None:
    """메뉴판의 "블리니"에 사전의 다른 이름("블린")을 별칭으로 남겨 "불린이 뭐야"도 맞는다."""
    from agenthan.agent import menu_board
    from agenthan.tools.dummy_store import DummyStore

    store = DummyStore(tmp_path / "store.json")
    store.write({"shop": {"name": "가게"}, "menus": [], "reviews": []})
    menu_board.register(store, [menu_board.BoardItem("블리니", 9000, None)],
                        _IcedStore())  # type: ignore[arg-type]  # 블린 메뉴가 없는 가게
    [record] = store.read()["menus"]
    assert record["name"] == "블리니" and "블린" in record["aliases"]


# ---------------------------------------------------------------- 10. 음료는 잔으로
# 메뉴판으로 올린 메뉴는 카테고리가 비어 "아이스 아메리카노 두 개"라고 했다


def test_board_drinks_are_counted_in_cups() -> None:
    def unit(name: str, description: str = "", category: str = "") -> str:
        return templates.unit_of(MenuItem("x", name, 5000, description, category=category))

    for drink in ("아이스 아메리카노", "카페라떼", "레몬에이드", "홍차", "연유밀크", "뱅쇼"):
        assert unit(drink) == "잔", drink
    assert unit("콤포트", "과일을 끓여 식힌 과일 음료") == "잔"
    for food in ("메도빅", "블리니", "시나몬 롤", "티라미수", "피로시키"):
        assert unit(food) == "개", food
    assert unit("아메리카노", category="케이크") == "개"  # 카테고리가 있으면 카테고리대로


def test_an_iced_drink_from_a_board_is_read_back_in_cups() -> None:
    nlu = _Nlu({"아이스 아메리카노 두 잔이요": [
        Act("add_item", menu_text="아이스 아메리카노", qty=2)]})
    board = [MenuItem("a", "아메리카노", 4500), MenuItem("b", "아이스 아메리카노", 5000)]

    class _Board(_IcedStore):
        def list_menu(self) -> list[MenuItem]:
            return list(board)

        def get_menu(self, menu_id: str) -> MenuItem | None:
            return next((m for m in board if m.id == menu_id), None)

    engine = DialogEngine(_Board(), nlu, StoreConfig.from_fixture(),  # type: ignore[arg-type]
                          order_id="o-cups")
    engine.start(NOW)
    assert engine.handle("아이스 아메리카노 두 잔이요", NOW).utterances[0].startswith(
        "아이스 아메리카노 두 잔이요.")


# ---------------------------------------------------------------- 11. 사장님 실통화 (같은 날 07:38)
# "어떤 음료 있어" → "아메리카노, 아이스 아메리카노, 카페라떼, 아이스 카페라떼"(중복이라는 지적).
# "아이스를 따뜻하게 바꿔줘" → "아이스 홍차, 아이스 루이보스, 아이스 히비스커스 중에 어떤 거요?",
# 주문은 아이스 그대로. "음료 추천해줘" → 케이크 목록.


def test_a_drink_list_does_not_repeat_the_iced_twin() -> None:
    names = ["아메리카노", "아이스 아메리카노", "카페라떼", "아이스 카페라떼", "바닐라라떼",
             "헤이즐넛라떼", "레몬에이드"]
    assert templates.menus_of_kind("음료", names) == (
        "음료는 아메리카노, 카페라떼, 바닐라라떼, 헤이즐넛라떼 같은 메뉴가 있어요. 아이스도 돼요.")
    cakes = ["메도빅", "블리니", "머랭롤", "보르시", "아메리카노", "아이스 아메리카노"]
    assert templates.menu_list(cakes) == "저희는 메도빅, 블리니, 머랭롤, 보르시 같은 메뉴가 있어요."


def test_iced_to_hot_swaps_the_drink_in_the_cart() -> None:
    nlu = _Nlu({
        "아이스 아메리카노 한 잔 줘": [Act("add_item", menu_text="아이스 아메리카노", qty=1)],
        "어 아이스를 따뜻하게 바꿔줘": [Act("set_option", menu_text="아이스를 따뜻하게",
                                       menu_guess="아이스 아메리카노", option_text="따뜻하게")],
        "다시 아이스로 해 줘": [Act("set_option", option_text="아이스로")],
    })
    engine = DialogEngine(_IcedStore(), nlu, StoreConfig.from_fixture(),  # type: ignore[arg-type]
                          order_id="o-swap")
    engine.start(NOW)
    engine.handle("아이스 아메리카노 한 잔 줘", NOW)
    r = engine.handle("어 아이스를 따뜻하게 바꿔줘", NOW)
    assert [line.item.name_ko for line in r.cart.lines] == ["아메리카노"]
    assert not any("중에 어떤 거요" in u for u in r.utterances)
    assert r.utterances[0].startswith("아메리카노 한 잔")
    r = engine.handle("다시 아이스로 해 줘", NOW)
    assert [line.item.name_ko for line in r.cart.lines] == ["아이스 아메리카노"]


def test_a_drink_recommendation_lists_drinks() -> None:
    from agenthan.voice.dialog.answerer import menus_of_kind

    assert menus_of_kind("음료 마시고 싶은데 음료 추천해줘.", DRINKS)[0] == "음료"


# ---------------------------------------------------------------- 12. 시연 대본 (2026-11-22)
# 어떤 메뉴 → 메도빅이 뭐야 → 메도빅 하나 → 머랭롤 추가 → (픽업) → 쿠폰 1,500원 모자람 권유 →
# 음료 추천(아메리카노·라떼·에이드·차) → 아아 → 아니다 따뜻하게 → 확정


def test_the_demo_script_runs_end_to_end() -> None:
    from agenthan.voice.dialog.coupons import Coupon

    demo_menu = [
        MenuItem("m1", "메도빅", 7500, "꿀을 넣은 얇은 시트와 크림을 쌓은 러시아 꿀 케이크"),
        MenuItem("m2", "블리니", 9000, "얇게 부친 러시아식 팬케이크"),
        MenuItem("m3", "머랭롤", 8500, "머랭 롤 케이크"),
        MenuItem("m4", "보르시", 9500, "비트로 붉게 끓인 수프"),
        MenuItem("d1", "아메리카노", 4500, "음료"),
        MenuItem("d2", "아이스 아메리카노", 5000, ""),
        MenuItem("d3", "카페라떼", 5000, "에스프레소에 우유를 섞은 커피"),
        MenuItem("d4", "아이스 카페라떼", 5500, ""),
        MenuItem("d5", "바닐라라떼", 5500, ""),
        MenuItem("d6", "레몬에이드", 6000, ""),
        MenuItem("d7", "홍차", 4500, ""),
    ]

    class _Demo(_IcedStore):
        def list_menu(self) -> list[MenuItem]:
            return list(demo_menu)

        def get_menu(self, menu_id: str) -> MenuItem | None:
            return next((m for m in demo_menu if m.id == menu_id), None)

    class _Describe:
        def answer(self, request: AnswerRequest) -> AnswerReply:
            if "메도빅" in request.text:
                return AnswerReply("answer",
                                   say="꿀을 넣은 얇은 시트와 크림을 쌓은 러시아 꿀 케이크예요.",
                                   evidence="꿀을 넣은 얇은 시트와 크림을 쌓은 러시아 꿀 케이크",
                                   menu="메도빅")
            return AnswerReply("unsure")

    coupon = Coupon.from_json({"id": "c1", "title": "전화 주문 3,000원 할인",
                               "discount_type": "amount", "discount_value": 3000,
                               "min_order": 17500,
                               "start_date": "2026-11-01", "end_date": "2026-12-31"})
    nlu = _Nlu({
        "어떤 메뉴 있어요?": [Act("unknown", free_text="어떤 메뉴 있어요?")],
        "메도빅이 뭐예요?": [Act("unknown", free_text="메도빅이 뭐예요?")],  # 71개 가게에서 실제로
        "메도빅 하나 주세요": [Act("add_item", menu_text="메도빅", qty=1)],
        "머랭롤 하나 추가해 주세요": [Act("add_item", menu_text="머랭롤", qty=1)],
        "그게 다예요": [Act("done_ordering")],
        "한 시간 뒤에 갈게요": [Act("set_pickup_time", time_text="한 시간 뒤에")],
        "음료 추천해 주세요": [Act("ask_other", free_text="음료 추천해 주세요")],
        "아아 하나요": [Act("add_item", menu_text="아아", qty=1)],
        "아니다 따뜻하게 주세요": [Act("no"), Act("set_option", option_text="따뜻하게")],
        "네": [Act("yes")],
    })
    engine = DialogEngine(_Demo(), nlu, StoreConfig.from_fixture(),  # type: ignore[arg-type]
                          order_id="o-demo", answerer=_Describe(),
                          coupons=[coupon])  # type: ignore[list-item]
    engine.start(NOW)

    def say(text: str) -> str:
        return " ".join(engine.handle(text, NOW).utterances)

    assert say("어떤 메뉴 있어요?").startswith(
        "저희는 메도빅, 블리니, 머랭롤, 보르시 같은 메뉴가 있어요.")
    assert say("메도빅이 뭐예요?").startswith("꿀을 넣은")  # 주문으로 담지 않는다
    assert say("메도빅 하나 주세요").startswith("메도빅 하나요.")
    assert say("머랭롤 하나 추가해 주세요").startswith("머랭롤 하나요.")
    say("그게 다예요")
    offer = say("한 시간 뒤에 갈게요")
    assert "1,500원만 더 담으시면 전화 주문 3,000원 할인 쿠폰을 쓸 수 있어요." in offer
    assert say("음료 추천해 주세요").startswith(
        "음료는 아메리카노, 카페라떼, 레몬에이드, 홍차 같은 메뉴가 있어요. 아이스도 돼요.")
    assert "아이스 아메리카노 한 잔" in say("아아 하나요")
    readback = say("아니다 따뜻하게 주세요")
    assert "메도빅 하나, 머랭롤 하나, 아메리카노 한 잔" in readback
    assert "3,000원 빼고 모두 17,500원이에요." in readback
    assert engine.handle("네", NOW).order is not None


def test_aa_shortened_by_stt_is_still_iced_americano() -> None:
    """CLOVA STT가 "아아 한 잔이요"를 "아 한 잔이요"·"아한 잔 주세요"·"아하나요"로 줄여 적었다
    (시연 준비, 합성 음성으로 세 번 다). 메뉴 말 없이 "아" + 수량뿐이면 아아로 받는다.
    "아 네"는 아니다."""
    menu = [MenuItem("a", "아메리카노", 4500), MenuItem("b", "아이스 아메리카노", 5000)]

    class _Store(_IcedStore):
        def list_menu(self) -> list[MenuItem]:
            return list(menu)

        def get_menu(self, menu_id: str) -> MenuItem | None:
            return next((m for m in menu if m.id == menu_id), None)

    cases = (("아 한 잔이요", 1), ("아한 잔 주세요", 1), ("아하나요", 1), ("아아 두 잔요", 2))
    for said, qty in cases:
        engine = DialogEngine(_Store(), _Nlu({}), StoreConfig.from_fixture(),  # type: ignore[arg-type]
                              order_id="o-aa")
        engine.start(NOW)
        r = engine.handle(said, NOW)
        assert [(line.item.name_ko, line.qty) for line in r.cart.lines] == [
            ("아이스 아메리카노", qty)], said
    engine = DialogEngine(_Store(), _Nlu({}), StoreConfig.from_fixture(),  # type: ignore[arg-type]
                          order_id="o-aa")
    engine.start(NOW)
    assert not engine.handle("아 네", NOW).cart.lines
    # NLU가 "아 한 잔이요"를 수량 바꾸기로, "아하나요"를 "네"로 내도(쿠폰 권유 중 실통화) 아아로
    nlu = _Nlu({"메도빅 하나요": [Act("add_item", menu_text="메도빅", qty=1)],
                "아 한 잔이요": [Act("change_qty", qty=1)], "아하나요": [Act("yes")]})
    menu.append(MenuItem("m", "메도빅", 7500))
    for said in ("아 한 잔이요", "아하나요"):
        engine = DialogEngine(_Store(), nlu, StoreConfig.from_fixture(),  # type: ignore[arg-type]
                              order_id="o-aa2")
        engine.start(NOW)
        engine.handle("메도빅 하나요", NOW)
        lines = [(line.item.name_ko, line.qty) for line in engine.handle(said, NOW).cart.lines]
        assert lines == [("메도빅", 1), ("아이스 아메리카노", 1)], said


def test_the_0912_call_ok_takes_the_offer_and_iced_swaps_the_drink() -> None:
    """2026-11-22 09:12 실통화(call-c8139c699777). 쿠폰 권유 "아메리카노 하나 더 담으실까요?"에
    "음 좋아"를 NLU가 "그게 다예요"로 읽어 권한 아메리카노를 안 담고 16,000원으로 복창했다.
    "아메리카노를 아이스로 바꿔줘"는 NLU가 수량 바꾸기로 내서 따뜻한 그대로 두었다."""
    from agenthan.voice.dialog.coupons import Coupon

    menu = [MenuItem("m1", "메도빅", 7500), MenuItem("m3", "머랭롤", 8500),
            MenuItem("d1", "아메리카노", 4500), MenuItem("d2", "아이스 아메리카노", 5000)]

    class _Store(_IcedStore):
        def list_menu(self) -> list[MenuItem]:
            return list(menu)

        def get_menu(self, menu_id: str) -> MenuItem | None:
            return next((m for m in menu if m.id == menu_id), None)

    coupon = Coupon.from_json({"id": "c1", "title": "전화 주문 3,000원 할인",
                               "discount_type": "amount", "discount_value": 3000,
                               "min_order": 17500,
                               "start_date": "2026-11-01", "end_date": "2026-12-31"})
    nlu = _Nlu({
        "메도빅 하나요": [Act("add_item", menu_text="메도빅", qty=1)],
        "머랭롤 하나 줘": [Act("add_item", menu_text="머랭롤", qty=1)],
        "그게 다야": [Act("done_ordering")],
        "한 시간 뒤에 갈게": [Act("set_pickup_time", time_text="한 시간 뒤에")],
        "음 좋아": [Act("done_ordering")],  # 실통화 NLU 그대로 (규칙이 먼저 받아야 한다)
        "아메리카노를 아이스로 바꿔줘.": [
            Act("change_qty", menu_text="아메리카노", menu_guess="아메리카노", qty=1)],
    })
    engine = DialogEngine(_Store(), nlu, StoreConfig.from_fixture(),  # type: ignore[arg-type]
                          order_id="o-0912", coupons=[coupon])  # type: ignore[list-item]
    engine.start(NOW)
    for said in ("메도빅 하나요", "머랭롤 하나 줘", "그게 다야"):
        engine.handle(said, NOW)
    assert "아메리카노 하나 더 담으실까요?" in " ".join(
        engine.handle("한 시간 뒤에 갈게", NOW).utterances)
    readback = " ".join(engine.handle("음 좋아", NOW).utterances)
    assert "메도빅 하나, 머랭롤 하나, 아메리카노 한 잔" in readback
    assert "17,500원" in readback
    r = engine.handle("아메리카노를 아이스로 바꿔줘.", NOW)
    assert [line.item.name_ko for line in r.cart.lines] == ["메도빅", "머랭롤", "아이스 아메리카노"]
    assert r.state is State.CONFIRM
    assert "18,000원" in " ".join(r.utterances)


def test_a_temperature_word_without_a_twin_in_the_cart_is_left_to_the_nlu() -> None:
    # 장바구니에 짝 있는 음료가 없으면 "아이스로 주세요"를 바꾸기로 보지 않는다
    engine = DialogEngine(_IcedStore(), _Nlu({}), StoreConfig.from_fixture(),  # type: ignore[arg-type]
                          order_id="o-temp")
    engine.start(NOW)
    assert engine._temperature_change("아이스로 주세요", [Act("unknown")]) == [Act("unknown")]
