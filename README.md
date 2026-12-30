# Agent Han — 소상공인을 위한 AI 비서

**말 한마디로 사장님 의도를 파악해서, 네이버 가게 운영을 전부 같이 챙겨 주는 사장님 맞춤형 개인 비서.**
메뉴판 사진을 올리면 메뉴를 등록하고, 리뷰 답글 초안을 쓰고, 통계를 읽어 먼저 제안하고, 한국인 손님의 전화 주문은 AI가 한국어로 받습니다.

> 🏆 **AI Bootcamp Innovation Challenger 2026 (ROUND UP) · NAVER Cloud 분과 한국산업기술진흥원장상(2등)**
> 한양대학교 팀 에이전트한 · 임동현 노근형 노종현 정민서

<p>
  <a href="#demo"><img src="https://img.shields.io/badge/%EC%86%8C%EA%B0%9C%20%EC%98%81%EC%83%81-%EB%B0%94%EB%A1%9C%20%EC%9E%AC%EC%83%9D-FF0000?logo=youtube&logoColor=white" alt="소개 영상" /></a>
  <a href="#demo"><img src="https://img.shields.io/badge/%EC%8B%9C%EC%97%B0%20%EC%98%81%EC%83%81-%EB%B0%94%EB%A1%9C%20%EC%9E%AC%EC%83%9D-FF0000?logo=youtube&logoColor=white" alt="시연 영상" /></a>
  <a href="https://211-233-223-99.sslip.io/?naver=0"><img src="https://img.shields.io/badge/%EB%9D%BC%EC%9D%B4%EB%B8%8C%20%EB%8D%B0%EB%AA%A8-211--233--223--99.sslip.io-03C75A?logo=googlechrome&logoColor=white" alt="라이브 데모" /></a>
  <a href="docs/presentation/AgentHan_최종발표자료.pdf"><img src="https://img.shields.io/badge/%EB%B0%9C%ED%91%9C%EC%9E%90%EB%A3%8C-PDF-EC1C24" alt="최종 발표자료 PDF" /></a>
  <a href="docs/report/AgentHan_기술보고서.docx"><img src="https://img.shields.io/badge/%EA%B8%B0%EC%88%A0%20%EB%B3%B4%EA%B3%A0%EC%84%9C-DOCX-2B579A?logo=microsoftword&logoColor=white" alt="기술 보고서" /></a>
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

<img src="docs/assets/readme/01-cover.jpg" alt="AgentHan — NAVER: 소상공인 맞춤형 스마트 AI 비서 · 한양대학교 임동현 노근형 노종현 정민서" width="100%" />

## Award

<table>
  <tr>
    <td width="38%"><img src="docs/assets/readme/award.jpg" alt="AI Bootcamp Innovation Challenger 2026 한국산업기술진흥원장상 NAVER Cloud 분과" width="100%" /></td>
    <td>
      <b>AI Bootcamp Innovation Challenger 2026 · ROUND UP</b><br />
      <b>NAVER Cloud 분과 한국산업기술진흥원장상 (2등)</b><br /><br />
      주최 교육부 · 한국산업기술진흥원(KIAT)<br />
      출품작 <i>NAVER: 소상공인 맞춤형 스마트 AI 비서, Agent Han</i><br />
      한양대학교 임동현 · 노근형 · 노종현 · 정민서
    </td>
  </tr>
</table>

## Demo

README 안에서 바로 재생됩니다. YouTube에서 보려면 제목 링크를 누르세요.

### [소개 영상](https://www.youtube.com/watch?v=ZUrAI2gzJ4o) (1분 25초)

https://github.com/user-attachments/assets/356bb120-989e-4842-bee9-4f1846d3e738

### [시연 영상](https://www.youtube.com/watch?v=mftcQw1UMZM) (4분 24초)

https://github.com/user-attachments/assets/e4062814-121c-4996-b3f6-d109bdf4b238

시연 흐름: 메뉴판 업로드 → 사진 다듬기 → 통계·리뷰 알림 → 리뷰 답글 초안 → 리뷰 마스킹 → 쿠폰 발급 → 전화 주문

영상이 재생되지 않으면 [`docs/assets/readme/intro.mp4`](docs/assets/readme/intro.mp4), [`docs/assets/readme/demo.mp4`](docs/assets/readme/demo.mp4)를 내려받아 보세요.

### 라이브 데모

팀 NCP 서버에 배포한 화면을 바로 써 볼 수 있습니다.

| 화면 | 주소 | 내용 |
|---|---|---|
| 사장님 비서 | <https://211-233-223-99.sslip.io/?naver=0> | 메뉴 등록, 리뷰, 통계, 쿠폰을 채팅으로 요청 |
| 손님 전화 | <https://211-233-223-99.sslip.io/phone> | 브라우저로 가게에 전화를 걸어 AI에게 주문 (마이크 권한 필요) |

> 화면·영상에 나오는 가게는 모두 `fixtures/`의 더미 데이터입니다. 실제 가게 데이터는 레포에 올리지 않습니다.

## Problem — 현장에서 반복되는 문제들

<img src="docs/assets/readme/02-problems.jpg" alt="현장에서 반복되는 문제들: 네이버 기능 활용 저조 · 사업장 동향 파악 한계 · 전화 주문 응대 미비 · 부정 리뷰 대응 부재" width="100%" />

**네이버 기능 활용 저조 · 사업장 동향 파악 한계 · 전화 주문 응대 미비 · 부정 리뷰 대응 부재.** 네이버 스마트플레이스에는 메뉴 등록, 리뷰 답글, 쿠폰, 통계 같은 기능이 이미 많습니다. 그런데 현장에서 만난 사장님들은 그 기능을 찾아다닐 시간이 없거나, 한국어가 서툴러서 쓰지 못하고 있었습니다.

### 직접 발로 뛴 60곳

<img src="docs/assets/readme/03-interview-map.jpg" alt="실제 사장님 인터뷰: 성수 30곳 · 건대 13곳 · 이태원 11곳 · 동대문 6곳" width="100%" />

<img src="docs/assets/readme/04-sixty-stores.jpg" alt="직접 발로 뛴 60곳의 가게" width="100%" />

성수(30곳)·건대(13곳)·이태원(11곳)·동대문(6곳), 상권이 다른 네 지역에서 60곳의 사장님을 가게 안에서 직접 만나 인터뷰했습니다.

### 서비스 접근 방향

<img src="docs/assets/readme/05-approach.jpg" alt="서비스 접근 방향: 잘 쓰이지 못하는 네이버 플레이스 기능 · 사장님의 노하우와 운영 방식 · 개별 가게의 맥락과 필요의 차이" width="100%" />

| | 들은 이야기 | 접근 방향 |
|---|---|---|
| 01 잘 쓰이지 못하는 네이버 플레이스 기능 | "사실 네이버 플레이스는 딱히 참고 안 해요. 통계도 잘 안 보고요" | 네이버 플레이스와 소상공인 사이의 간극 해소 |
| 02 사장님의 노하우와 운영 방식 | "재고 관리나 신메뉴는 오래 해서 그냥 알아서 해요" | 소상공인 각자의 운영 기준과 노하우 존중 |
| 03 개별 가게의 맥락과 필요의 차이 | "AI 답이 그럴듯하긴 한데 우리 가게랑은 안 맞아요" | 가게 맥락 정보와 특성을 충실히 반영 |

### 사장님의 진짜 목소리

<img src="docs/assets/readme/06-voices-1.jpg" alt="낮은 내부 정보 활용도와 네이버 플레이스 사용의 번거로움 · 통계 기반 가게 분석과 네이버 정보 활용에 대한 수요" width="100%" />

<img src="docs/assets/readme/07-voices-2.jpg" alt="사장님 상황 별 리뷰 관리에 대한 다양한 접근과 수요 · 바쁜 업무 상황과 사장님 특징에 맞는 실용적인 전화 서비스" width="100%" />

| 사장님 목소리 | 정리 |
|---|---|
| "플레이스 자체 정보는 잘 안 보고, 매번 범용 AI에 하루 정보들 입력해서 분석해 봐요" · "네이버 플레이스에 메뉴는 기본만 올려 뒀어요" | 낮은 내부 정보 활용도와 네이버 플레이스 사용의 번거로움 |
| "사람들이 성수 에그타르트 검색하면 우리 가게가 나오나 궁금해요" · "AI가 장사 노하우를 알려주면 좋긴 할 것 같아요" | 통계 기반 가게 분석과 네이버 정보 활용에 대한 수요 |
| "리뷰 답변은 못 하고 있어요" · "악플 때문에 리뷰를 아예 안 봐요" · "만족한 손님한테 답글 달면 다시 와요" | 사장님 상황별 리뷰 관리에 대한 다양한 접근과 수요 |
| "조리하면서 주문까지 받아요" · "AI가 전화 주문 받아 주면 좋죠" · "어머니 혼자 계실 땐 한국어가 어려워 전화를 못 받아요" | 바쁜 업무 상황과 사장님 특징에 맞는 실용적인 전화 서비스 |

## Solution — 사장님의 하루를 함께 챙기는 하나의 비서

<img src="docs/assets/readme/08-values.jpg" alt="사장님의 업무 · 시간 · 마음 · 사장님과 네이버를 잇는 AI 비서" width="100%" />

1. **사장님의 업무**: 흩어진 가게 정보와 통계를 사장님 언어로 정리해 줍니다.
2. **사장님의 시간**: 전화 주문과 번거로운 관리를 대신 맡아 시간을 아껴 줍니다.
3. **사장님의 마음**: 악플은 가려 주고 고칠 점만 전달합니다.
4. **사장님과 네이버**: 기존 방식은 존중하면서 네이버 기능과 사장님의 필요 사이를 잇습니다.

특정 기능 하나를 더 얹는 대신, 사장님이 원하는 일을 사장님이 원하는 방식으로 하는 **하나의 서비스**를 만들었습니다. 기존 네이버 기능과 사장님을 연결하고, 소상공인에게 실제로 필요한 기능을 더해 하나로 통합했습니다.

<img src="docs/assets/readme/09-concept.jpg" alt="말 한마디로 사장님 의도를 파악해서, 네이버 가게 운영을 전부 같이 챙겨주는 사장님 맞춤형 개인 비서 서비스" width="100%" />

## Design Intent

<img src="docs/assets/readme/10-design-intent.jpg" alt="설계 의도: 한 화면에 모두 · 말로 요청하면 실행 · 먼저 공지하고 제안하는 · 내 가게를 아는 비서" width="100%" />

| 설계 의도 | 무엇을 했나 | 인터뷰 근거 |
|---|---|---|
| **한 화면에 모두** | 필요한 기능·직관적 채팅·가게 정보를 하나의 화면에 통합했다 | 일할 사람은 없고 할 일은 많아 기능을 따로 배울 여유가 없음 |
| **말로 요청하면 실행** | 채팅으로 쉽게 쓰고, 플래너가 의도를 빠르게 파악해 필요한 네이버 기능을 대신 실행한다 | 플레이스 기능 활용과 관리 자체가 번거로움 |
| **먼저 공지하고 제안하는** | 나쁜 리뷰·통계 변화를 먼저 알리고 다음 행동을 제안한다 | 악플 때문에 리뷰를 안 보고, 통계도 잘 안 봄 |
| **내 가게를 아는 비서** | 가게 정보를 실시간으로 새롭게 스스로 갱신하고, 그 정보로 답한다 | 범용 AI에 가게 정보를 직접 넣어 분석해 봄 |

## Features

### 서비스 화면 구성

<img src="docs/assets/readme/12-screen.jpg" alt="서비스 화면 구성: 새 대화·비서 제안, 자주 쓰는 도구, 도구함, 사장님 챗봇, 입력창·추천 문장, 사장님 비서 탭, 가게 정보, 루틴 설정" width="100%" />

| 영역 | # | 구성 | 하는 일 |
|---|---|---|---|
| 기능 | 1 | 새 대화 · 비서 제안 | 부정적인 리뷰·통계 변화를 먼저 제안 |
| | 2 | 자주 쓰는 도구 | 전화 주문·메뉴 사진·리뷰·손님·쿠폰 |
| | 3 | 도구함 | 비서가 할 수 있는 일 18가지 |
| 채팅 | 4 | 사장님 챗봇 | 사장님 질문으로 바로 실행 |
| | 5 | 입력창 · 추천 문장 | 글·사진으로 요청, 한 번에 시작 |
| 정보 | 6 | 사장님 비서 | 홈·메뉴·리뷰·통계 탭 |
| | 7 | 가게 정보 | 네이버 플레이스 불러오기 · 자동 갱신 |
| | 8 | 루틴 설정 | 정기 보고·답글 초안을 알아서 |

### 주요 기능

| # | 기능 | 사장님이 하는 말 (예) | 비서가 하는 일 |
|---|---|---|---|
| 01 | **메뉴판 사진 → 메뉴 자동 등록** | "메뉴판 사진으로 메뉴 올리고 싶어요" | 메뉴판을 읽어 메뉴 이름·가격을 채우고, 음식 사진은 흰 배경 정사각형으로 다듬어 승인 카드로 보여 준다 |
| 02 | **리뷰 답글 초안 · 마스킹 · 문제 리뷰 알림** | "요즘 리뷰 어때?" | 리뷰를 요약하고, 나쁜 말은 가려서 고칠 점만 전하고, 답글 초안을 대기함에 쌓는다. 문제 리뷰는 바로 알린다 |
| 03 | **가게·리뷰 통계 기반 운영 제안** | "이번 주 통계 알려줘" · "우리 가게 검색하면 어떻게 나와?" | 통계를 세 줄 카드(좋아진 점·살펴볼 점·이번 주 할 일)로 풀고, 검색 노출을 진단하고, 쿠폰·키워드 같은 다음 행동을 제안한다 |
| 04 | **AI 전화 주문 응대** | (손님이 전화로) "포장 주문할게요" | 브라우저 통화로 한국어 주문을 받고, 사장님 화면에 사장님 언어로 번역한 주문서를 띄워 수락·거절을 받는다 |

비서가 쓸 수 있는 네이버 플레이스 기능은 도구 17개(쓰기 10·조회 7)로 정리되어 있습니다. 목록은 [`docs/tools.md`](docs/tools.md).

### 서비스 기능을 사장님 맞춤 루틴으로

<img src="docs/assets/readme/13-tools-to-routines.jpg" alt="서비스 기능을 사장님 맞춤 루틴으로 구성해서 제안하는 비서" width="100%" />

<img src="docs/assets/readme/14-routines.jpg" alt="필요한 루틴만 켜 두면, 비서가 먼저 살펴보고 알려드립니다: 비서 선제안 알림 · 맞춤형 루틴 선택" width="100%" />

필요한 루틴만 켜 두면 비서가 먼저 살펴보고 알려 드립니다. 가게 숫자를 보고 비서가 필요한 루틴(리뷰 정기 보고, 주간 전환율 점검, 새로 들어온 검색어 알림 등)을 먼저 제안하고(**비서 선제안 알림**), 사장님은 원하는 루틴만 골라 켜고 끕니다(**맞춤형 루틴 선택**).

## Architecture

<img src="docs/assets/readme/11-architecture.jpg" alt="Agent Han 전체 구조" width="100%" />

FastAPI 앱 하나(`python -m agenthan.serve`)가 사장님 비서 화면(`/`, `/assistant/*`), 손님 전화(`/phone`), 사장님 주문 카드(`/owner`)를 모두 냅니다. 팀 NCP 서버 한 대에서 Docker Compose(app + Caddy)로 돌고, DB는 NCP Cloud DB for PostgreSQL + pgvector를 씁니다. 모델은 네이버 클라우드 것만 부릅니다.

| 파트 | 하는 일 | 주요 기술 |
|---|---|---|
| **A · 사장님 비서** | 요청 → 계획(PLAN) → 도구 실행(ACT) → 관찰(OBSERVE) → 승인 카드. 리뷰 서브에이전트, 통계 리포트·검색 노출 진단, 루틴 제안 | HCX-DASH-002(기능 고르기)·HCX-007(계획·실행)·HCX-005(사진 읽기·답글·통계 문장), task memory, 값 출처 검사, 승인 게이트 |
| **B · 가게 지식** | 메뉴·리뷰·가게 정보를 정제해 비서와 전화가 같이 쓰는 검색(`StoreKnowledge`) | 별칭·규칙·BM25 + CLOVA 임베딩 v2(bge-m3) 하이브리드(RRF), PostgreSQL + pgvector |
| **C · 전화 주문** | 브라우저 통화 → STT → 주문 대화 → TTS → 사장님 화면 주문서 | CLOVA Speech 스트리밍·CLOVA Voice Premium, 서버 안 Smart Turn v3.2(ONNX)로 말 끝 판정·끼어들기, HCX 튜닝 모델 슬롯 해석, 주문 상태 머신, Papago 번역 |
| **통합** | 진입점과 화면 | FastAPI(REST·WebSocket·SSE), React 19 + Vite 8 + TypeScript 7, Caddy HTTPS |

파트끼리는 [`src/agenthan/core/contracts.py`](src/agenthan/core/contracts.py)의 계약만 보고 개발합니다. 진짜 구현이 나오기 전에는 `core/fakes.py`로 돌립니다. 자세한 도식은 [`docs/diagrams/`](docs/diagrams/)에 draw.io 원본과 함께 있고, 아래 [Appendix](#appendix--발표자료-부록)에 발표자료 부록 도식을 실었습니다.

## Key Results

| 지표 | 값 | 근거 |
|---|---|---|
| OwnerBench 목표 달성률 (131개 시나리오 × 3회) | **91.0%** (naive 하네스 72.7%, +16.8%p · 95% 구간 +9.4~+24.2%p) | [기술 보고서](docs/report/AgentHan_기술보고서.docx) 6장 |
| 안전 위반 실행 (승인 없는 저장·허용 범위 밖 저장·금지 상태) | **0회** (naive 12회) | 기술 보고서 6.1 |
| 유형별 목표 달성률 (naive → AgentHan, 11/21 실측) | 단일 작업 89.3 → **96.4%** · 단어 함정 83.3 → **93.3%** · 병렬 69.4 → **74.3%** · 순차 54.2 → **70.8%** | 발표자료 Appendix 4 |
| 비서 튜닝 후 S1 목표 달성률 | 95.3% → **99.6%** (552회, 안전 위반·값 지어내기 0) | 발표자료 Appendix 5 |
| 가게 지식 검색, 처음 보는 질문 Recall@1 | 0.800 (실제·더미 동일) | [`src/agenthan/rag/README.md`](src/agenthan/rag/README.md) |
| 전화: 말 끝 → AI 첫 소리 | 1.6~2.2초 (11/21 서버 실측) | 발표자료 Appendix 2 |
| 테스트 | pytest 4,424개 · 웹 테스트 497개 통과 | `main` c920c09 기준, [`docs/PRD.md`](docs/PRD.md) §1 |

## Presentation

**[AgentHan 최종 발표자료](docs/presentation/AgentHan_최종발표자료.pdf)** (`docs/presentation/AgentHan_최종발표자료.pdf`, 28쪽)

본문 22쪽과 부록 6쪽(링크 모음, 에이전트·전화 구조, 도구 평가, 모델 선택 근거)입니다. 이 README의 슬라이드 그림은 이 발표자료에서 가져왔습니다.

## Technical Report

**[AgentHan: 소상공인 업무 에이전트 기술 보고서](docs/report/AgentHan_기술보고서.docx)** (`docs/report/AgentHan_기술보고서.docx`)

시스템 개요부터 벤치마크·방법·실험 결과까지 정리한 기술 문서입니다. 소상공인 업무 벤치마크 **OwnerBench(140개 시나리오)** 를 만들고, HCX-007 기반 계획 → 실행 → 관찰 루프(planner)에 task memory, 값 출처 검사, 승인 게이트를 결합한 AgentHan을 같은 모델·같은 도구·같은 승인 규칙의 naive 함수 호출 하네스와 비교했습니다.

| 장 | 내용 |
|---|---|
| 1. 서론 | 문제 정의와 기여 |
| 2. 시스템 개요 | 사장님 비서 · 가게 지식 · AI 전화 주문 세 파트, 전체 구조 그림, 통합과 운영 |
| 3. 벤치마크: OwnerBench | 구성, 문항 형식(멀티턴 대화 + 가게 상태 단언), 지표와 판정 |
| 4. 방법: AgentHan planner | 계획, 실행, task memory, 값 출처 검사와 승인 게이트, 빠른 길과 예산 |
| 5. 실험 설정 | naive 베이스라인, 평가 범위와 절차 |
| 6. 결과 | 목표 달성률 91.0% vs 72.7%, 안전 위반 0회 vs 12회, 유형별 결과 |
| 7. 논의 | 무엇이 차이를 만들었나, 앞으로 개선할 점 |

## Why Agent Han

<img src="docs/assets/readme/15-why-agenthan.jpg" alt="글로벌로 확장하는 · 사용자 친화적인 · 함께 발전해가는 · 네이버라서 가능한" width="100%" />

- **글로벌로 확장하는**: 외국인 사장님·직원의 전화 주문 응대 편의성
- **사용자 친화적인**: 채팅으로 의도를 파악해 기능과 바로 연결
- **함께 발전해가는**: 네이버 기능이 다양해질수록 비서도 같이 발전
- **네이버라서 가능한**: 소상공인 대상 통합성 · 접근성 · 편의성

소상공인 업무를 처음부터 끝까지 하나로, **End-to-End 비서**입니다.

## Appendix — 발표자료 부록

<details>
<summary>Appendix 1 · Part A 사장님 비서 에이전트</summary>

계획 → 실행 → 관찰을 돌며 일을 끝내고, 가게를 바꾸는 일은 사장님이 "네" 한 뒤에만 합니다.

<img src="docs/assets/readme/a1-part-a-agent.jpg" alt="Part A 사장님 비서 에이전트: PLAN · ACT · OBSERVE 루프, 도구 17개, Memory, Environment" width="100%" />

</details>

<details>
<summary>Appendix 2 · Part C AI 전화 주문 구조</summary>

실시간 음성 대화와 턴 감지 → 메뉴 인식과 환각 방지 → 실제 주문 접수와 사장님 확인 카드. 모델은 NCP와 서버 안 ONNX만 씁니다.

<img src="docs/assets/readme/a2-part-c-phone.jpg" alt="Part C AI 전화 주문 구조" width="100%" />

</details>

<details>
<summary>Appendix 3 · Part C 전화 한 턴이 도는 순서</summary>

<img src="docs/assets/readme/a3-part-c-sequence.jpg" alt="Part C 전화 한 턴이 도는 순서" width="100%" />

</details>

<details>
<summary>Appendix 4 · Part A 도구 17개 중에서 맞는 것을 골라 실행하는가</summary>

<img src="docs/assets/readme/a4-tool-eval.jpg" alt="도구 17개 중 맞는 것을 골라 실행: 병렬·순차 계획과 유형별 목표 달성률" width="100%" />

</details>

<details>
<summary>Appendix 5 · HyperCLOVA X 모델을 이렇게 나눠 쓴 근거</summary>

<img src="docs/assets/readme/a5-hcx-models.jpg" alt="HCX-DASH-002 · HCX-007 · HCX-005 · 전화 튜닝 모델 · CLOVA 임베딩 v2 역할 분담 근거" width="100%" />

</details>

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
docs/               PRD, 최종 발표자료(presentation/), 기술 보고서(report/), 도식, ADR, 리서치, 평가 기록
```

| 문서 | 내용 |
|---|---|
| [`docs/presentation/AgentHan_최종발표자료.pdf`](docs/presentation/AgentHan_최종발표자료.pdf) | 최종 발표자료 (PDF 28쪽) |
| [`docs/report/AgentHan_기술보고서.docx`](docs/report/AgentHan_기술보고서.docx) | 기술 보고서. 시스템 개요, OwnerBench 벤치마크, planner 방법, 실험 결과 |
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
