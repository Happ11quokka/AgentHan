// /assistant API 응답 모양 (src/agenthan/app/server.py, place.py). 화면은 이 타입만 본다.

export type MenuRow = {
  id: string;
  name: string;
  price: number | null;
  description: string | null;
  photo_url: string | null;
  /** 대표 그림(실제 사진이 아님, /illustrations/<id>.svg). 사진이 없을 때만 보인다. 예전 서버 응답에는 없다. */
  illustration_url?: string | null;
  /** 메뉴판 사진으로 올린 메뉴: AI가 채워 사장님 확인 전인 칸. 예전 서버 응답에는 없다. */
  ai?: MenuField[];
  /** 지금 백그라운드에서 채우는 칸(설명·흰 배경 사진 등). 비면 다 채운 것. */
  filling?: MenuField[];
};

export type MenuField = "name" | "price" | "description" | "photo" | "polish";

/** 메뉴 탭에서 사장님이 직접 고친 칸만 (PATCH /menus/{id}). 대화 턴이 아니다. */
export type MenuEdit = Partial<{ name: string; price: number; description: string }>;

export type DayHours = { closed: boolean; open_time?: string; close_time?: string };

export type Coupon = {
  id: string;
  title: string;
  discount_type: "percent" | "amount";
  discount_value: number;
  start_date: string;
  end_date: string;
  /** 최소 주문 금액(원). 0이면 조건 없음. 예전 서버 응답·옛 쿠폰에는 없을 수 있다(없으면 0). */
  min_order?: number;
  status?: string;
};

/**
 * 하나씩 골라 바꾸는 기록(톡톡 문의·주문·예약, place.py _record_rows).
 * label: 기록을 서로 구별하는 필드, fields: 나머지 필드. 화면은 필드 이름을 몰라도
 * before/after 값이 다른 필드만 골라 보여 준다.
 */
export type RecordRow = { id: string; label: Record<string, unknown>; fields: Record<string, unknown> };

/** 기록 섹션 이름(기능 id). 예전 서버 응답에는 없을 수 있다. */
export type RecordSection = "talktalk" | "order" | "reservation";

/** 가게 기본 정보(상호·주소·전화번호·소개글). 비어 있으면 null. */
export type BusinessInfo = { name: string | null; address: string | null; phone: string | null; introduction: string | null };

/**
 * 메뉴판 사진 채우기 한 번의 진행(place.py fill_progress). started_at: 이 일을 가리키는 서버 시각(초),
 * seconds: 응답을 만들 때까지 지난 초(기기 시계가 달라도 맞게), menu_ids: 이 일이 채우는 메뉴(다 채운 메뉴 포함),
 * fields: 채울 칸 수(다 채운 칸 포함).
 */
export type MenuFill = { started_at: number; seconds: number; menu_ids: string[]; fields: number };

export type Place = {
  menu: MenuRow[];
  /** 메뉴판 사진 채우기 진행. 채우는 중이 아니면 null, 예전 서버 응답에는 없다. */
  menu_fill?: MenuFill | null;
  business_hours: Record<string, DayHours>;
  coupon: Coupon[];
  /** 대표키워드(검색어). 예전 서버 응답에는 없을 수 있다. */
  keywords?: string[];
  /** 가게 기본 정보. 예전 서버 응답에는 없을 수 있다. */
  business_info?: BusinessInfo;
  /** 새로 오픈 소식 날짜(YYYY-MM-DD)·매장 QR결제 켜짐. 예전 서버 응답에는 없을 수 있다. */
  shop_status?: { new_opening: string | null; onsite_payment: boolean };
} & Partial<Record<RecordSection, RecordRow[]>>;

export type SectionChanges = { added: string[]; updated: string[]; removed: string[] };

export type DraftChange = "new" | "price_change" | "unchanged" | "photo_attach";

export type DraftRow = {
  name_ko: string;
  name_native: string;
  price: number | null;
  description: string;
  menu_id: string | null;
  change: DraftChange | null;
  previous_price: number | null;
  /** 이 초안이 맞는 저장된 메뉴 이름(없으면 null). 사진만 붙일 때 답할 이름이다. */
  menu_name: string | null;
  notes: string[];
  photo_url: string | null;
  /** 음식 사진 초안. 이름은 사장님이 카드에 입력한다(#93). 예전 서버 응답에는 없을 수 있다. */
  is_food?: boolean;
  /** 음식 사진에서 AI가 추측한 이름. 확정값이 아니라 입력칸 자리표시자로만 쓴다. */
  name_guess?: string | null;
};

export type Pending = {
  task_id: string;
  version?: number;
  reply?: string;
  review_id?: string;
  feature: string;
  after?: Place | null;
  changes?: Partial<Record<keyof Place, SectionChanges>>;
  error?: string;
  kind?: "photo" | "review";
  drafts?: DraftRow[];
};

/** 가게 이름·업종. 둘 중 하나라도 비면 처음 쓰는 가게라 온보딩을 띄운다(#94). 예전 서버 응답에는 없다. */
export type ShopInfo = { name: string; category: string };

/** 리뷰 정기 보고 설정 한 줄(#98). text: "매일 09:00 리뷰 요약 받는 중" / "정기 보고 꺼짐". */
export type ReviewReport = { enabled: boolean; schedule: string | null; next_run: string | null; text: string };

/** 사장님 말 없이 비서가 먼저 보낸 메시지(정해진 때의 리뷰 보고 등). 서버는 한 번만 건넨다. */
export type ServerMessage = { id: string; role: "agent"; text: string; next_actions?: Action[] };

/** 통계 탭 › AI 리뷰 통계: 좋아요·아쉬워요 특징 TOP3와 테마별 합계(/reviews/stats). */
export type ReviewStatsPeriod = "day" | "week" | "month";
export type FeatureCount = { name: string; theme: string; count: number; change: number | null };
export type ReviewStats = {
  period: ReviewStatsPeriod;
  start: string;
  end: string;
  review_count: number;
  positive: FeatureCount[];
  negative: FeatureCount[];
  themes: Array<{ name: string; positive: number; negative: number }>;
};

/** 왼쪽 [비서 제안] 카드 하나: 통계·리뷰 해석 근거와 네이버 기능, 비서에게 보낼 말(또는 열 탭). */
export type Suggestion = {
  kind: string;
  priority: number;
  feature: string | null;
  feature_name: string;
  source: string;
  title: string;
  evidence: string;
  action: string;
  ask: string | null;
  tab: "home" | "menu" | "reviews" | "stats" | null;
};
/** [비서 제안] 맨 위 "이런 루틴도 켜 보세요" 카드 하나(ADR-0011): 이 가게 숫자를 근거로 권하는 새 루틴. */
export type RoutineKind = "conversion_watch" | "keyword_watch";
export type RoutineSuggestion = {
  kind: RoutineKind;
  source: string;
  title: string;
  evidence: string;
  action: string;
};
/** routines: 예전 서버 응답에는 없다. */
export type Suggestions = { end: string; items: Suggestion[]; routines?: RoutineSuggestion[] };

export type ReportFrequency = "daily" | "weekly" | "biweekly" | "monthly";

/** 사이드카 루틴 설정(#33): 리뷰 정기 보고 일정, 답글 초안 미리 쓰기, 나쁜 리뷰 바로 알림 켜짐 여부.
 * alert: 예전 서버 응답에는 없다. */
export type Routines = {
  drafts: boolean;
  alert?: boolean;
  /** 비서 제안에서 켜는 새 루틴. 켜진 것만 루틴 설정에 한 줄로 붙는다. 예전 서버 응답에는 없다. */
  conversion_watch?: boolean;
  keyword_watch?: boolean;
  report: { enabled: boolean; frequency: ReportFrequency | null; weekday: string; time: string };
};

/** 루틴 설정 화면에서 바꾸는 값만(PUT /routines). 빠진 값은 그대로. */
export type RoutinesChange = {
  report?: Partial<{ enabled: boolean; frequency: ReportFrequency; weekday: string; time: string }>;
  drafts?: boolean;
  alert?: boolean;
  conversion_watch?: boolean;
  keyword_watch?: boolean;
};

/** review_report·messages·routines: 예전 서버 응답에는 없다. */
export type View = {
  place: Place;
  /** 비서 기준일(YYYY-MM-DD). 예전 서버라 모르면 없다. */
  today?: string;
  pending: Pending[];
  shop?: ShopInfo;
  review_report?: ReviewReport;
  messages?: ServerMessage[];
  routines?: Routines;
};

/** 온보딩에서 사장님이 직접 넣은 값만 (POST /onboarding). 메뉴는 0~3개. */
export type OnboardingInput = ShopInfo & { menus: Array<{ name: string; price: number }> };

export type Action = { action_id: string; label: string; args: Record<string, unknown> };

export type Turn = View & { reply: string; next_actions?: Action[] };

export type Started = View & { session_id: string };

/** 대화창에 쌓이는 것: 사장님 말, 비서 답, 승인 카드가 끝난 결과. */
export type Message =
  | { id: number; role: "owner"; text: string; image?: string; hadImage?: boolean }
  /** cardFor: 이 답이 띄운 승인 카드의 task_id. 카드가 떠 있는 동안 말풍선은 첫 줄만 보인다. */
  | { id: number; role: "agent"; text: string; nextActions?: Action[]; cardFor?: string }
  | { id: number; role: "result"; saved: boolean; lines: string[] }
  /** 화면에서만 만든 알림(서버 대화 기록에 없음). reviewId: [리뷰 탭에서 보기]가 열 카드. */
  | { id: number; role: "notice"; text: string; reviewId: string }
  /** 전화 주문 알림(확인 마감 임박·지남). [주문 보기]가 전화 주문 서랍을 연다. 서버 대화 기록에 없음. */
  | { id: number; role: "orders"; text: string };

// ── 리뷰·손님 통계 탭 (/reviews, /report) ──
export type ReviewRow = {
  id: string;
  visit_date: string;
  /** 네이버 리뷰는 별점이 없는 경우가 많다(null). */
  rating: number | null;
  /** 거친 표현을 거른 문장. 거를 게 없으면 원문 그대로. */
  text: string;
  softened: boolean;
  /** 걸렀을 때만 원문. */
  original: string | null;
  has_owner_reply: boolean;
  /** 답글 대기함이 미리 써 둔 초안(review/inbox.py). 아직 없으면 null. */
  draft: ReplyDraft | null;
};

export type DraftStatus = "ready" | "needs_check" | "posted" | "skipped" | "failed";
/** issues: needs_check일 때 걸린 검사 항목. */
export type ReplyDraft = { text: string; status: DraftStatus; issues: string[] };
/** [다시 쓰기] 칩이 보낼 수 있는 값(서버 inbox.HINTS와 같은 것만). */
export type RedraftHint = "shorter" | "more_apologetic" | "warmer";

/** 답글 대기함 카드 버튼 (POST /reviews/{id}/reply). 대화 턴이 아니다. */
export type ReplyOpName = "draft" | "post" | "skip" | "redraft";
export type ReplyOp = { op: "draft" } | { op: "post"; text?: string } | { op: "skip" } | { op: "redraft"; hint: RedraftHint };
/** reason: checks(검사 거절) | replied | busy | empty | save_failed | draft_failed | server(화면: 서버에 닿지 못함). */
export type ReplyError = { reason: string; message: string; issues: string[] };
export type ReplyResult = { review: ReviewRow; summary: ReviewsView["summary"]; error?: ReplyError };

export type ReviewsView = {
  /** waiting: 올리기만 기다리는 초안 수(ready+needs_check), preparing: 지금 쓰는 중인 초안 수. */
  summary: { count: number; average_rating: number | null; unanswered: number; waiting: number; preparing: number };
  reviews: ReviewRow[];
};

export type Period = "week" | "day";
export type MetricKey = "place_views" | "booking_order_requests" | "smartcall_calls";

export type ReportView = {
  period: Period;
  end: string;
  cards: Array<{ key: MetricKey; value: number; change: number | null; change_percent: number | null }>;
  channels: Array<{ name: string; views: number; share_percent: number; change: number | null }>;
  hourly: number[];
  weekday: Array<{ day: string; views: number }>;
  peak_hour: number | null;
  quiet_hour: number | null;
  keywords: Array<{ name: string; views: number; new: boolean }>;
  conversion_percent: number | null;
  conversion_change_pp: number | null;
  tip: string | null;
};

/** '오늘 한 일' 한 칸: 승인으로 저장된 변경 문장들. */
export type LogEntry = { at: number; lines: string[] };
