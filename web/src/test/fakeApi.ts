import { vi } from "vitest";
import { ApiError, type AssistantApi } from "../api";
import type { Action, DraftRow, MenuEdit, OnboardingInput, Pending, Period, Place, ReplyOp, ReplyResult, ReportView, ReviewStats, ReviewStatsPeriod, ReviewsView, RoutinesChange, Started, Suggestions, Turn, View } from "../types";

export const SEED: Place = {
  menu: [
    { id: "m01", name: "메도빅", price: 7500, description: "꿀 케이크", photo_url: null, illustration_url: "/illustrations/default_cake.svg" },
    { id: "m02", name: "나폴레옹", price: 7000, description: "", photo_url: null, illustration_url: "/illustrations/default_cake.svg" },
  ],
  business_hours: {
    mon: { closed: false, open_time: "09:00", close_time: "21:00" },
    sun: { closed: true },
  },
  coupon: [],
};

export function draft(over: Partial<DraftRow> = {}): DraftRow {
  return {
    name_ko: "밀푀유 케이크",
    name_native: "",
    price: null,
    description: "",
    menu_id: null,
    change: "new",
    previous_price: null,
    menu_name: null,
    notes: ["food_guess", "price_missing"],
    photo_url: "/assistant/sessions/s1/photos/draft-0",
    ...over,
  };
}

export function photoPending(drafts: DraftRow[], after: Place | null = null): Pending {
  const ready = after !== null;
  return {
    task_id: "t1",
    feature: "menu",
    kind: "photo",
    drafts,
    after,
    changes: ready ? { menu: { added: ["m03"], updated: [], removed: [] } } : {},
  };
}

/** 버튼 경로의 리뷰 답글 초안 카드와 그 답(서버가 돌려주는 모양 그대로). */
export function reviewPending(over: Partial<Pending> = {}): Pending {
  return { task_id: "t5", version: 1, feature: "review", kind: "review", review_id: "r04", reply: "불편을 드려 죄송합니다. 간을 다시 맞추겠습니다.", ...over };
}
export const REVIEW_DRAFT_REPLY = "답글 초안이에요. 내용을 확인해 주세요.\n> 불편을 드려 죄송합니다. 간을 다시 맞추겠습니다.\n이대로 올릴까요?";
export const REVIEW_POSTED_REPLY = "답글을 저장했어요. 실제 발송은 하지 않았어요.";

export const withCake: Place = {
  ...SEED,
  menu: [
    ...SEED.menu,
    { id: "m03", name: "밀푀유 케이크", price: 8500, description: "", photo_url: "/p/m03" },
  ],
};

export const REVIEWS: ReviewsView = {
  summary: { count: 2, average_rating: 3, unanswered: 1, waiting: 0, preparing: 0 },
  reviews: [
    {
      id: "r04",
      visit_date: "2026-11-06",
      rating: 1,
      text: "빵이 짜요. (거친 표현 가림)",
      softened: true,
      original: "빵이 존나 짜요. 사장 인성 쓰레기.",
      has_owner_reply: false,
      draft: null,
    },
    {
      id: "r01",
      visit_date: "2026-11-01",
      rating: 5,
      text: "메도빅이 촉촉해요.",
      softened: false,
      original: null,
      has_owner_reply: true,
      draft: null,
    },
  ],
};

/** 답글 대기함: 초안 셋(1점 리뷰는 확인 필요, 5점 둘은 준비됨)과 답글 달린 리뷰 하나. */
export const INBOX: ReviewsView = {
  summary: { count: 4, average_rating: 3.8, unanswered: 3, waiting: 3, preparing: 0 },
  reviews: [
    {
      id: "r20",
      visit_date: "2026-11-08",
      rating: 5,
      text: "메도빅 최고예요.",
      softened: false,
      original: null,
      has_owner_reply: false,
      draft: { text: "맛있게 드셔 주셔서 감사합니다.", status: "ready", issues: [] },
    },
    {
      id: "r19",
      visit_date: "2026-11-07",
      rating: 1,
      text: "케이크가 너무 달아요.",
      softened: false,
      original: null,
      has_owner_reply: false,
      draft: { text: "연락 주시면 010-1234-5678로 안내드릴게요.", status: "needs_check", issues: ["전화번호 등 개인정보"] },
    },
    {
      id: "r18",
      visit_date: "2026-11-06",
      rating: 5,
      text: "커피가 맛있어요.",
      softened: false,
      original: null,
      has_owner_reply: false,
      draft: { text: "다음에도 찾아 주세요.", status: "ready", issues: [] },
    },
    {
      id: "r01",
      visit_date: "2026-11-01",
      rating: 4,
      text: "자리가 편해요.",
      softened: false,
      original: null,
      has_owner_reply: true,
      draft: null,
    },
  ],
};

/** INBOX에서 한 리뷰만 바꾼 화면(올림·건너뜀 뒤 다시 읽은 모양). */
export function inboxWith(id: string, over: Partial<ReviewsView["reviews"][number]>, summary: Partial<ReviewsView["summary"]> = {}): ReviewsView {
  return {
    summary: { ...INBOX.summary, ...summary },
    reviews: INBOX.reviews.map((r) => (r.id === id ? { ...r, ...over } : r)),
  };
}

export function report(period: Period = "week"): ReportView {
  const views = period === "week" ? 1260 : 180;
  return {
    period,
    end: "2026-11-08",
    cards: [
      { key: "place_views", value: views, change: 60, change_percent: 5 },
      { key: "booking_order_requests", value: 84, change: -6, change_percent: -6.7 },
      { key: "smartcall_calls", value: 35, change: null, change_percent: null },
    ],
    channels: [
      { name: "네이버 검색", views: 700, share_percent: 55.6, change: 40 },
      { name: "네이버 지도", views: 560, share_percent: 44.4, change: 20 },
    ],
    hourly: Array.from({ length: 24 }, (_, h) => (h === 14 ? 200 : 10)),
    weekday: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].map((day) => ({ day, views: 180 })),
    peak_hour: 14,
    quiet_hour: 3,
    keywords: [
      { name: "러시아 디저트", views: 120, new: true },
      { name: "메도빅", views: 90, new: false },
    ],
    conversion_percent: 6.7,
    conversion_change_pp: -0.8,
    tip: "조회는 늘었지만 예약·주문으로 이어지는 비율은 줄었어요",
  };
}

export const REVIEW_STATS: ReviewStats = {
  period: "month",
  start: "2026-10-09",
  end: "2026-11-07",
  review_count: 20,
  positive: [
    { name: "맛", theme: "음식", count: 10, change: 3 },
    { name: "만족도", theme: "전반", count: 2, change: null },
    { name: "친절", theme: "서비스", count: 1, change: -1 },
  ],
  negative: [{ name: "분위기", theme: "분위기", count: 1, change: null }],
  themes: [
    { name: "음식", positive: 10, negative: 1 },
    { name: "분위기", positive: 0, negative: 1 },
  ],
};

export const SUGGESTIONS: Suggestions = {
  end: "2026-11-08",
  items: [
    {
      kind: "keyword_gap",
      priority: 30,
      feature: "search_keywords",
      feature_name: "대표키워드 설정",
      source: "검색어 통계",
      title: "대표키워드·메뉴 이름에 없는 검색어로도 들어오고 있어요",
      evidence: "‘꿀 케이크’로 52번 들어왔어요.",
      action: "대표키워드에 추가하기",
      ask: "‘꿀 케이크’를 대표키워드에 추가해 줘",
      tab: null,
    },
    {
      kind: "reply_gap",
      priority: 35,
      feature: "review",
      feature_name: "리뷰 확인·분석·답글",
      source: "리뷰",
      title: "답글이 없는 낮은 별점 리뷰가 있어요",
      evidence: "별점 3점 이하인데 아직 답글을 달지 않은 리뷰가 4개예요.",
      action: "답글 초안 받기",
      ask: null,
      tab: "reviews",
    },
  ],
  routines: [
    {
      kind: "conversion_watch",
      source: "방문·유입 통계",
      title: "전환율이 내려가는 걸 매주 월요일에 알려 드릴까요?",
      evidence: "그 전 4주 평균 10.0%였던 예약·주문 전환이 지난주 6.7%로 평소보다 많이 낮아요.",
      action: "점검 받아두기",
    },
    {
      kind: "keyword_watch",
      source: "검색어 통계",
      title: "새로 들어오는 검색어를 알려 드릴까요?",
      evidence: "그 전 4주 상위 검색어에 없던 ‘메도빅’이 지난주 158번(검색 유입의 28%) 들어왔어요.",
      action: "알려 받기",
    },
  ],
};

type Script = Array<Turn | Error>;

/** 순서대로 답하는 가짜 API. say·sendPhoto는 같은 대본을 공유한다. */
export function fakeApi(script: Script = [], view: View | Error = { place: SEED, pending: [] }) {
  const queue = [...script];
  let sessions = 0;
  const next = async (): Promise<Turn> => {
    const item = queue.shift();
    if (item === undefined) return { reply: "알겠어요.", place: SEED, pending: [] };
    if (item instanceof Error) throw item;
    return item;
  };
  const api = {
    start: vi.fn(async (): Promise<Started> => ({ session_id: `s${++sessions}`, place: SEED, pending: [] })),
    act: vi.fn(async (_id: string, _action: Action) => next()),
    say: vi.fn(async (_id: string, _text: string) => next()),
    sendPhoto: vi.fn(async (_id: string, _image: File, _text: string) => next()),
    view: vi.fn(async (_id: string) => {
      if (view instanceof Error) throw view;
      return view;
    }),
    onboard: vi.fn(async (_id: string, values: OnboardingInput): Promise<View> => ({ place: SEED, pending: [], shop: { name: values.name, category: values.category } })),
    reviews: vi.fn(async (_id: string) => REVIEWS),
    simulateReview: vi.fn(async (_id: string) => ({ ...REVIEWS, review_id: "sim-01" })),
    // 기본: 그 리뷰를 그대로 돌려준다(테스트마다 mockResolvedValue로 결과를 정한다).
    replyToReview: vi.fn(async (_id: string, reviewId: string, _op: ReplyOp): Promise<ReplyResult> => {
      const review = INBOX.reviews.find((r) => r.id === reviewId) ?? INBOX.reviews[0];
      return { review, summary: INBOX.summary };
    }),
    report: vi.fn(async (_id: string, period: Period) => report(period)),
    runReviewReport: vi.fn(async (_id: string): Promise<View> => ({ place: SEED, pending: [], messages: [] })),
    setRoutines: vi.fn(async (_id: string, _change: RoutinesChange): Promise<View> => ({ place: SEED, pending: [] })),
    reviewStats: vi.fn(async (_id: string, period: ReviewStatsPeriod): Promise<ReviewStats> => ({ ...REVIEW_STATS, period })),
    suggestions: vi.fn(async (_id: string): Promise<Suggestions> => SUGGESTIONS),
    // 기본: 그 메뉴 칸만 바꾼 SEED를 돌려준다.
    editMenu: vi.fn(async (_id: string, menuId: string, edit: MenuEdit): Promise<View> => ({
      place: { ...SEED, menu: SEED.menu.map((m) => (m.id === menuId ? { ...m, ...edit, ai: [] } : m)) },
      pending: [],
    })),
    draftIntroduction: vi.fn(async (_id: string) => ({ text: "이태원 골목에서 매일 아침 메도빅을 굽는 러시안 베이커리예요." })),
    polishMenu: vi.fn(async (_id: string, _menuId: string) => ({ place: SEED, pending: [], message: "다듬기 시작했어요.", started: true })),
    deleteMenu: vi.fn(async (_id: string, menuId: string): Promise<View> => ({
      place: { ...SEED, menu: SEED.menu.filter((m) => m.id !== menuId) },
      pending: [],
    })),
    // 기본: 받은 순서대로 늘어놓은 SEED를 돌려준다.
    reorderMenus: vi.fn(async (_id: string, ids: string[]): Promise<View> => ({
      place: { ...SEED, menu: ids.flatMap((i) => SEED.menu.filter((m) => m.id === i)) },
      pending: [],
    })),
  } satisfies AssistantApi;
  return api;
}

export const offline = () => new ApiError(0, "서버에 연결하지 못했어요.");
export const gone = () => new ApiError(404, "없는 대화입니다.");
