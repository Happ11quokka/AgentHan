# Agent Han — 소상공인을 위한 AI 비서

**말 한마디로 사장님 의도를 파악해서, 네이버 가게 운영을 같이 챙겨 주는 사장님 전용 비서.**
메뉴판 사진을 올리면 메뉴를 등록하고, 리뷰 답글 초안을 쓰고, 통계를 읽어 먼저 제안하고, 한국인 손님의 전화 주문은 AI가 한국어로 받습니다.

> NAVER Cloud AI 챌린지 출품작 · 팀 에이전트한

<p>
  <a href="https://www.youtube.com/watch?v=ZUrAI2gzJ4o"><img src="https://img.shields.io/badge/%EC%86%8C%EA%B0%9C%20%EC%98%81%EC%83%81-YouTube-FF0000?logo=youtube&logoColor=white" alt="소개 영상" /></a>
  <a href="https://www.youtube.com/watch?v=mftcQw1UMZM"><img src="https://img.shields.io/badge/%EC%8B%9C%EC%97%B0%20%EC%98%81%EC%83%81-YouTube-FF0000?logo=youtube&logoColor=white" alt="시연 영상" /></a>
  <a href="https://211-233-223-99.sslip.io"><img src="https://img.shields.io/badge/%EB%9D%BC%EC%9D%B4%EB%B8%8C%20%EB%8D%B0%EB%AA%A8-211--233--223--99.sslip.io-03C75A?logo=googlechrome&logoColor=white" alt="라이브 데모" /></a>
</p>

[![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)](https://www.python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-agenthan.serve-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![LangGraph](https://img.shields.io/badge/LangGraph-StateGraph-1C3C3C?logo=langchain&logoColor=white)](https://langchain-ai.github.io/langgraph/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17%20%2B%20pgvector-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![HyperCLOVA X](https://img.shields.io/badge/HyperCLOVA%20X-HCX--007%20%C2%B7%20005%20%C2%B7%20DASH--002-03C75A?logo=naver&logoColor=white)](https://www.ncloud.com/product/aiService/clovaStudio)
[![CLOVA Speech](https://img.shields.io/badge/CLOVA-Speech%20%C2%B7%20Voice%20%C2%B7%20Papago-03C75A?logo=naver&logoColor=white)](https://www.ncloud.com/product/aiService)
[![NCP](https://img.shields.io/badge/NAVER%20Cloud%20Platform-Server%20%C2%B7%20Cloud%20DB-03C75A?logo=naver&logoColor=white)](https://www.ncloud.com)

---

## Overview

<img src="docs/assets/readme/01-cover.jpg" alt="Agent Han — 말 한마디로 사장님 의도를 파악해서, 네이버 가게 운영을 전부 같이 챙겨주는 사장님 전용 비서" width="100%" />

네이버 스마트플레이스에는 메뉴 등록, 리뷰 답글, 쿠폰, 통계 같은 기능이 이미 많습니다. 그런데 현장에서 만난 사장님들은 그 기능을 찾아다닐 시간이 없거나, 한국어가 서툴러서 쓰지 못하고 있었습니다. Agent Han은 기능을 하나 더 얹는 대신 **사장님과 기존 네이버 기능 사이를 대화로 이어 주는 비서**를 만들었습니다.

- 사장님이 "메뉴판 사진으로 메뉴 올려 줘", "요즘 리뷰 어때?"라고 말하면 비서가 맞는 기능을 골라 입력까지 해 두고, 사장님은 승인만 합니다.
- 나쁜 리뷰, 검색어·전환율 변화처럼 놓치기 쉬운 일은 **루틴**으로 비서가 먼저 점검하고 알립니다.
- 가게 정보·메뉴·리뷰·통계를 비서가 이미 알고 있어서, 범용 AI처럼 매번 가게 정보를 붙여 넣을 필요가 없습니다.
- 한국인 손님의 전화 주문은 AI가 한국어로 받고, 사장님 화면에는 사장님 언어로 주문서를 띄웁니다.

## Demo

| 소개 영상 | 시연 영상 |
|:---:|:---:|
| <a href="https://www.youtube.com/watch?v=ZUrAI2gzJ4o"><img src="https://img.youtube.com/vi/ZUrAI2gzJ4o/maxresdefault.jpg" alt="Agent Han 소개 영상 (YouTube)" width="100%" /></a> | <a href="https://www.youtube.com/watch?v=mftcQw1UMZM"><img src="https://img.youtube.com/vi/mftcQw1UMZM/maxresdefault.jpg" alt="Agent Han 시연 영상 (YouTube)" width="100%" /></a> |

썸네일을 누르면 YouTube에서 열립니다. 아래 영상은 README 안에서 바로 재생됩니다.

https://github.com/user-attachments/assets/1b1374d8-1616-4dab-a3ed-b1e7552bf188

시연 흐름: 메뉴판 업로드 → 사진 다듬기 → 통계·리뷰 알림 → 리뷰 답글 초안 → 리뷰 마스킹 → 쿠폰 발급 → 전화 주문

영상이 재생되지 않으면 [`docs/assets/readme/demo.mp4`](docs/assets/readme/demo.mp4)를 내려받아 보세요(1080p, 약 2분).

### 라이브 데모

팀 NCP 서버에 배포한 화면을 바로 써 볼 수 있습니다.

| 화면 | 주소 | 내용 |
|---|---|---|
| 사장님 비서 | <https://211-233-223-99.sslip.io> | 메뉴 등록, 리뷰, 통계, 쿠폰을 채팅으로 요청 |
| 손님 전화 | <https://211-233-223-99.sslip.io/phone> | 브라우저로 가게에 전화를 걸어 AI에게 주문 (마이크 권한 필요) |

> 화면·영상에 나오는 가게는 모두 `fixtures/`의 더미 데이터입니다. 실제 가게 데이터는 레포에 올리지 않습니다.

## Problem — 직접 발로 뛴 60곳

<img src="docs/assets/readme/02-problems.jpg" alt="네이버 기능 활용 저조 · 가게 유입 경로 파악 부재 · 전화 주문 응대 어려움 · 부정 리뷰 대응 어려움" width="100%" />

성수(30곳)·건대(13곳)·이태원(11곳)·동대문(6곳), 상권이 다른 네 지역에서 60곳의 사장님을 직접 만나 인터뷰했습니다. 들은 이야기는 네 갈래로 모였습니다.

| 사장님 목소리 | 정리 |
|---|---|
| "사람들이 성수 에그타르트 검색하면 우리 가게가 나오나 궁금해요" · "통계도 잘 안 보고요" | 플레이스 활용도는 낮지만, 통계·노출 니즈는 있다 |
| "네이버 플레이스에 메뉴는 기본만 올려 뒀어요" | 플레이스 기능을 찾고 관리하는 일 자체가 번거롭다 |
| "악플 때문에 리뷰를 아예 안 봐요" · "만족한 손님한테 답글 달면 다시 와요" | 나쁜 말은 거르고 고칠 점만 전해 주는 요약, 답글 초안이 필요하다 |
| "조리하면서 주문까지 받아요" · "어머니 혼자 계실 땐 한국어가 어려워 전화를 못 받아요" | 조리 중·외국어 상황의 전화 주문을 대신 받아 줄 손이 필요하다 |

<img src="docs/assets/readme/03-interview.jpg" alt="인터뷰에서 나온 네 가지 불편을 하나의 통합 비서로" width="100%" />

### 더 많은 기능보다, 덜 번거로운 방법

<img src="docs/assets/readme/04-approach.jpg" alt="덜어 드릴 것과 채워 드릴 것" width="100%" />

재고·세무처럼 사장님이 이미 익숙한 일, 새로 배워야 하는 서비스, 처음에 한꺼번에 설정해야 하는 번거로움은 **덜어 내고**, 가게 노출·유입 경로 파악, 리뷰 응대 부담, 전화 주문, 내 가게를 이미 아는 AI는 **채웠습니다**.

## Design Intent

<img src="docs/assets/readme/05-design-intent.jpg" alt="설계 의도: 한 화면에 모두 · 말로 요청하면 실행 · 먼저 알려주는 비서 · 내 가게를 아는 비서" width="100%" />

| 설계 의도 | 무엇을 했나 | 인터뷰 근거 |
|---|---|---|
| **한 화면에 모두** | 기능·정보·채팅을 한 화면에 모았다. 메뉴를 찾아다니지 않아도 필요한 정보와 도구가 대화 옆에 보인다 | 일할 사람은 없고 할 일은 많아 기능을 따로 배울 여유가 없음 |
| **말로 요청하면 실행** | 사진을 올리거나 말하듯 요청하면 플래너가 의도를 파악해 필요한 네이버 기능을 대신 실행한다 | 플레이스 기능 활용과 관리 자체가 번거로움 |
| **먼저 알려주는 비서** | 나쁜 리뷰는 바로 알리고, 검색어·전환율 변화는 루틴으로 점검해 시키기 전에 제안한다 | 악플 때문에 리뷰를 안 보고, 통계도 잘 안 봄 |
| **내 가게를 아는 비서** | 가게 정보·메뉴·통계를 바탕으로 답한다 | 범용 AI에 가게 정보를 직접 넣어 분석해 봄 |

## Features

<img src="docs/assets/readme/07-features.jpg" alt="한 화면에서 기능·정보·채팅을 모두" width="100%" />

| # | 기능 | 사장님이 하는 말 (예) | 비서가 하는 일 |
|---|---|---|---|
| 01 | **메뉴판 사진 → 메뉴 자동 등록** | "메뉴판 사진으로 메뉴 올리고 싶어요" | 메뉴판을 읽어 메뉴 이름·가격을 채우고, 음식 사진은 흰 배경 정사각형으로 다듬어 승인 카드로 보여 준다 |
| 02 | **리뷰 답글 초안 · 마스킹 · 문제 리뷰 알림** | "요즘 리뷰 어때?" | 리뷰를 요약하고, 나쁜 말은 가려서 고칠 점만 전하고, 답글 초안을 대기함에 쌓는다. 문제 리뷰는 바로 알린다 |
| 03 | **가게·리뷰 통계 기반 운영 제안** | "이번 주 통계 알려줘" · "우리 가게 검색하면 어떻게 나와?" | 통계를 세 줄 카드(좋아진 점·살펴볼 점·이번 주 할 일)로 풀고, 검색 노출을 진단하고, 쿠폰·키워드 같은 다음 행동을 제안한다 |
| 04 | **AI 전화 주문 응대** | (손님이 전화로) "포장 주문할게요" | 브라우저 통화로 한국어 주문을 받고, 사장님 화면에 사장님 언어로 번역한 주문서를 띄워 수락·거절을 받는다 |

비서가 쓸 수 있는 네이버 플레이스 기능은 도구 17개(쓰기 10·조회 7)로 정리되어 있습니다. 목록은 [`docs/tools.md`](docs/tools.md).

### 시스템 기능을 사장님 맞춤 루틴으로

<img src="docs/assets/readme/08-tools-to-routines.jpg" alt="도구를 묶어 루틴으로" width="100%" />

<img src="docs/assets/readme/09-routines.jpg" alt="필요한 루틴만 켜 두면 비서가 먼저 점검하고 알려 준다" width="100%" />

필요한 루틴만 켜 두면 비서가 먼저 점검하고 알립니다. 리뷰 정기 보고, 주간 전환율 점검, 새로 들어온 검색어 알림처럼 가게 상황에 맞는 루틴은 비서가 먼저 권합니다.

## Architecture

<img src="docs/assets/readme/06-architecture.jpg" alt="AgentHan 전체 구조 (2026-11-22 배포 기준)" width="100%" />

FastAPI 앱 하나(`python -m agenthan.serve`)가 사장님 비서 화면(`/`, `/assistant/*`), 손님 전화(`/phone`), 사장님 주문 카드(`/owner`)를 모두 냅니다. 팀 NCP 서버 한 대에서 Docker Compose(app + Caddy)로 돌고, DB는 NCP Cloud DB for PostgreSQL + pgvector를 씁니다. 모델은 네이버 클라우드 것만 부릅니다.

| 파트 | 하는 일 | 주요 기술 |
|---|---|---|
| **A · 사장님 비서** | 요청 → 계획(planner) → 플레이스 도구 실행 → 승인 카드. 리뷰 서브에이전트, 통계 리포트·검색 노출 진단, 루틴 제안 | LangGraph `StateGraph` + `interrupt()` 승인 대기, HCX-DASH-002(기능 고르기)·HCX-007(계획·실행)·HCX-005(사진 읽기·답글·통계 문장) |
| **B · 가게 지식** | 메뉴·리뷰·가게 정보를 정제해 비서와 전화가 같이 쓰는 검색(`StoreKnowledge`) | 별칭·규칙·BM25 + CLOVA 임베딩 v2(bge-m3) 하이브리드, PostgreSQL + pgvector |
| **C · 전화 주문** | 브라우저 통화 → STT → 주문 대화 → TTS → 사장님 화면 주문서 | CLOVA Speech 스트리밍·CLOVA Voice, 서버 안 Smart Turn(ONNX)으로 말 끝 판정·끼어들기, 주문 상태 머신, Papago 번역 |
| **통합** | 진입점과 화면 | FastAPI(REST·WebSocket·SSE), React 19 + Vite 8 + TypeScript 7, Caddy HTTPS |

파트끼리는 [`src/agenthan/core/contracts.py`](src/agenthan/core/contracts.py)의 계약만 보고 개발합니다. 진짜 구현이 나오기 전에는 `core/fakes.py`로 돌립니다. 자세한 도식은 [`docs/diagrams/`](docs/diagrams/)에 draw.io 원본과 함께 있습니다.

## Key Results

2026-11-22 `main` 기준으로 팀이 측정한 값입니다. 근거는 [`docs/PRD.md`](docs/PRD.md) §1과 각 파트 README에 있습니다.

| 지표 | 값 | 근거 |
|---|---|---|
| 비서 목표 달성률 (S1 / S2 시나리오) | 97.7% / 83.8% | PR #27, [`docs/PRD.md`](docs/PRD.md) §1 |
| 가게 지식 검색, 처음 보는 질문 Recall@1 | 0.800 (실제·더미 동일) | [`src/agenthan/rag/README.md`](src/agenthan/rag/README.md) |
| 전화: 말 끝 → 첫 소리 지연 P50 | 1.0~1.2초 | [`src/agenthan/voice/README.md`](src/agenthan/voice/README.md) |
| 전화: 서버 스모크 | 대본 9/9, 통화 1/1 | [`docs/PRD.md`](docs/PRD.md) §1 |
| 테스트 | pytest 4,424개 · 웹 테스트 497개 통과 | `main` c920c09 기준, [`docs/PRD.md`](docs/PRD.md) §1 |

## Why Agent Han

<img src="docs/assets/readme/10-why-agenthan.jpg" alt="해외 확장성 · 유저 친화성 · 함께 자라는 서비스 · 네이버라서 가능한" width="100%" />

- **해외 확장성**: 외국인 사장님·직원의 전화 주문 응대까지
- **유저 친화성**: 채팅으로 의도를 파악해 기능과 연결
- **함께 자라는 서비스**: 네이버 기능이 늘수록 비서도 확장
- **네이버라서 가능한**: 소상공인 대상, 통합성·접근성·편의성

## Getting Started

```bash
git clone https://github.com/Happ11quokka/AgentHan.git
cd AgentHan
uv sync                                # 처음 한 번
git config core.hooksPath .githooks    # 처음 한 번: 실제 데이터 커밋 방지 훅
uv run pytest                          # 테스트 (계약 테스트 포함, HCX 응답은 녹화본으로 재생)
uv run ruff check .
```

- 비밀 키는 `.env.example`을 복사해 `.env`에 채웁니다. `.env`는 커밋하지 않습니다.
- 서버 실행과 화면은 [`src/agenthan/app/README.md`](src/agenthan/app/README.md), [`web/README.md`](web/README.md)를 봅니다. 배포는 [`deploy/phone/README.md`](deploy/phone/README.md).
- 공통 케이스·재생·기준선·회귀 게이트는 [M0 평가 안내](src/agenthan/eval/README.md)를 봅니다. `uv run --frozen --offline python -m agenthan.eval.run --backend replay`로 키 없이 평가 경로를 확인할 수 있습니다.

<details>
<summary>사용 예: 통계 리포트</summary>

`이번 주 통계 알려줘`라고 하면 세 줄 카드를 보여 줍니다. 예를 들면:

```text
좋아진 점: 조회 수가 지난주보다 18% 늘었어요
살펴볼 점: 예약·주문 신청 수가 지난주보다 5% 줄었어요
이번 주 할 일: 대표 메뉴 사진과 설명을 보강해 보세요
```

숫자는 예시입니다. `자세히`로 전체 해석을 보고, `전환율이 뭐야?`로 용어를 물어볼 수
있습니다. 리포트 다음 `왜 줄었어?`, `어디서 왔어?`, `언제?`, `누가?`라고 물으면
제공된 통계를 보여 줍니다. `우리 가게 검색하면 어떻게 나와?`는 검색 노출을 짧게 진단하며,
이어서 `자세히`라고 하면 다시 검색하지 않고 전체 결과를 보여 줍니다.
더미 결과가 기본이며 실제 검색을 쓰려면 검색 API 환경 변수와 `AGENTHAN_SEARCH_LIVE=1`이
필요합니다. 자세한 내용은 [사장님 비서 안내](src/agenthan/agent/README.md#a-3-통계-리포트-해석-r2)를 봅니다.

</details>

<details>
<summary>사용 예: 음식 사진 등록</summary>

`/photo ~/cake.jpg 이거 메뉴로 올려 줘`로 음식 사진을 보내면 AI가 이름·설명과 다른 후보를
제안합니다. 추측은 틀릴 수 있으므로 내용을 고치고 가격을 알려 준 뒤 `네`로 승인합니다. 기존 메뉴의
사진을 바꾸려면 메뉴 이름과 사진 변경을 명시해 확인합니다. 사진은 흰 배경 정사각형으로 처리하며,
분리에 실패하면 흰 여백을 더한 원본을 씁니다. 결과는 로컬 더미 플레이스에만 저장되며 사진
여러 장의 동시 등록과 실제 네이버 업로드는 지원하지 않습니다. 자세한 내용은
[사장님 비서 안내](src/agenthan/agent/README.md#음식-사진-등록)를 봅니다.

</details>

## Repository

```text
src/agenthan/
  agent/   tools/   Part A 사장님 비서 (계획·실행, 플레이스 도구, 리뷰·통계·루틴)
  rag/              Part B 가게 지식 (StoreKnowledge)
  voice/            Part C 전화 주문 (STT·주문 대화·TTS)
  core/             파트 사이 계약(contracts.py)과 가짜 구현(fakes.py), CLOVA 클라이언트
  app/  serve.py    FastAPI 진입점
  eval/             평가 케이스·재생·기준선
web/                React 사장님 화면 · /phone · /owner
deploy/phone/       NCP 서버 배포 (Docker Compose + Caddy)
fixtures/           더미 가게 데이터 (레포·발표·영상은 이것만 쓴다)
docs/               PRD, 도식, ADR, 리서치, 평가 기록
```

| 문서 | 내용 |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) · [`docs/prd.html`](docs/prd.html) | 기획(PRD). 사람과 코딩 에이전트가 먼저 읽는 문서와 시각화 버전 |
| [`docs/diagrams/`](docs/diagrams/) | 구조·흐름 도식 (draw.io 원본 + PNG/SVG) |
| [`docs/adr/`](docs/adr/) | 설계 결정 기록 |
| [`docs/research/`](docs/research/) | 기술 리서치 |
| [`docs/tools.md`](docs/tools.md) · [`docs/db.md`](docs/db.md) | 비서 도구 목록, DB 구조 |

## Team

| 파트 | 이름 | 맡은 일 |
|---|---|---|
| A · 사장님 비서 | 노종현, 노근형 | 플레이스 기능 매칭과 도구 실행, 리뷰·통계·루틴 |
| B · 가게 지식 | 정민서 | 메뉴·리뷰 정제, 사장님 RAG(`StoreKnowledge`) |
| C · 전화 주문 | 임동현 | 브라우저 통화, STT·주문 대화·TTS, 사장님 주문서, 배포 |
| 공통·통합 | 모두 | 파트 사이 계약, FastAPI 진입점, React 화면 |

## Contributing (팀 내부)

- main에 바로 푸시해도 됩니다. 푸시 전 `git pull --rebase`.
- 자기 파트 폴더만 고치고, `core/`를 고칠 때는 카톡에 한 줄 공지합니다.
- **실제 가게 데이터와 관련 코드는 `data/`·`private/`에만 두고 절대 커밋·푸시하지 않습니다.** 레포와 발표 자료는 `fixtures/` 더미 데이터로 통일합니다.
- 팀 SDK 문서 `docs/sdk.md`는 gitignore라 레포에 없습니다. 카톡으로 받아 그 자리에 둡니다.
- `CLAUDE.md`, `AGENTS.md`, `.claude/` 같은 개인 에이전트 설정은 gitignore입니다. 공통 규칙은 PRD에만 적습니다.
