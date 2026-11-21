"""외국 음식 사전 찾기 (dish_glossary.json).

메뉴판에서 읽은 이름이 사전에 있으면 모델을 부르지 않고 사전의 한국어 이름·원어 이름·설명을 쓴다.
HCX는 시르니키를 "꿀케이크", 콤포트를 "잼"이라고 설명하는 등 외국 음식 지식이 약했다
(2026-11-21 실측). 한국어 이름·원어 이름·별칭이 정확히 맞으면 바로, 원어 이름은 글자 유사도
0.85 이상이면 맞춘다(Медовник → Медовик 0.93). 한글 이름은 유사도로 맞추지 않는다(짧아서 오인).
"""

from __future__ import annotations

import difflib
import json
import re
import unicodedata
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

PATH = Path(__file__).with_name("dish_glossary.json")
NATIVE_MIN = 0.85
HANGUL = re.compile(r"[가-힣]")


@dataclass(frozen=True)
class Dish:
    ko: str
    native: str
    description: str
    aliases: tuple[str, ...] = ()


def _norm(text: str) -> str:
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text).casefold())


@lru_cache(maxsize=1)
def _dishes() -> tuple[tuple[Dish, frozenset[str]], ...]:
    raw = json.loads(PATH.read_text(encoding="utf-8"))["dishes"]
    out = []
    for row in raw:
        dish = Dish(row["ko"], row["native"], row["description"], tuple(row.get("aliases", [])))
        keys = {_norm(k) for k in (row["ko"], row["native"], *row.get("aliases", [])) if k}
        out.append((dish, frozenset(keys)))
    return tuple(out)


def _initial_only(a: str, b: str) -> bool:
    """같은 길이의 한글 이름이 한 음절의 첫소리만 다르다(메도빅 ↔ 베도빅: ㅁ/ㅂ)."""
    if len(a) != len(b) or len(a) < 3:
        return False
    diff = [(x, y) for x, y in zip(a, b, strict=True) if x != y]
    if len(diff) != 1:
        return False
    x, y = (ord(c) - 0xAC00 for c in diff[0])
    if not (0 <= x < 11172 and 0 <= y < 11172):
        return False
    return x % 588 == y % 588  # 가운뎃소리·끝소리가 같고 첫소리만 다르다


def exact(name: str) -> bool:
    """사전의 한국어 이름·원어 이름·별칭과 글자 그대로 같다(고쳐 맞춘 것이 아니다)."""
    key = _norm(name)
    return bool(key) and any(key in keys for _, keys in _dishes())


def lookup(name: str) -> Dish | None:
    key = _norm(name)
    if not key:
        return None
    for dish, keys in _dishes():
        if key in keys:
            return dish
    if HANGUL.search(name):
        # 한글 이름은 유사도로 맞추지 않는다. 다만 메뉴판 글씨를 한 음절 첫소리만 잘못 읽은 것
        # (메도빅 → 베도빅, 2026-11-22 사장님 메뉴판)은 사전 이름으로 바로잡는다
        near = [dish for dish, _ in _dishes() if _initial_only(key, _norm(dish.ko))]
        return near[0] if len(near) == 1 else None
    best, score = None, 0.0
    for dish, _keys in _dishes():
        ratio = difflib.SequenceMatcher(None, key, _norm(dish.native)).ratio()
        if ratio > score:
            best, score = dish, ratio
    return best if score >= NATIVE_MIN else None
