import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { httpApi, type AssistantApi } from "./api";
import { AgentNudge, ARRIVED_SHOW_MS, type ShownNudge } from "./components/AgentNudge";
import { ChatPane } from "./components/ChatPane";
import { OrderDrawer } from "./components/OrderDrawer";
import type { StatsKind } from "./components/StatsTab";
import { SuggestionsPage } from "./components/SuggestionsPage";
import { LeftNav, type Quick } from "./components/LeftNav";
import { Onboarding } from "./components/Onboarding";
import type { HomeEdit } from "./components/ShopTab";
import { Sidecar, type Tab } from "./components/Sidecar";
import { REPLY_SERVER_ERROR, replyNoticeText, REVIEW_POSTED_TEXT } from "./labels";
import type { OnboardingInput, Period, ReplyError, ReplyOp, ReplyResult, ReviewRow, ReviewStatsPeriod, RoutineKind, RoutinesChange, Suggestion } from "./types";
import * as storage from "./storage";
import { useConversation } from "./useConversation";
import { useLoad } from "./useLoad";
import type { Nudge } from "./orders/orderNudges";
import { httpOrdersApi, type OrdersApi, useOrders } from "./orders/useOrders";

/** 오른쪽 칸이 화면 밖으로 접히는 너비(`styles.css`의 1180px). 접혀 있으면 말풍선을 화면 구석에 띄운다. */
const NARROW_SIDE = "(max-width: 1180px)";
function subscribeNarrow(onChange: () => void) {
  const media = window.matchMedia?.(NARROW_SIDE);
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
}
const narrowSide = () => window.matchMedia?.(NARROW_SIDE).matches ?? false;

/** 접은 왼쪽 사이드바를 다음에도 기억한다(브라우저마다). */
const NAV_COLLAPSED_KEY = "agenthan.nav.collapsed";
function loadCollapsed() {
  try {
    return localStorage.getItem(NAV_COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

/** 오른쪽 사이드카 너비: 왼쪽 가장자리를 끌어 바꾸고, 다음에도 기억한다(브라우저마다). */
const SIDE_W_KEY = "agenthan.side.width";
const SIDE_W_DEFAULT = 380;
const SIDE_W_MIN = 320;
const SIDE_W_MAX = 640;
const clampSideW = (w: number) => Math.round(Math.min(SIDE_W_MAX, Math.max(SIDE_W_MIN, w)));
function loadSideW() {
  try {
    const w = Number(localStorage.getItem(SIDE_W_KEY));
    return w ? clampSideW(w) : SIDE_W_DEFAULT;
  } catch {
    return SIDE_W_DEFAULT;
  }
}
function saveSideW(w: number) {
  try {
    localStorage.setItem(SIDE_W_KEY, String(w));
  } catch {
    // 저장이 막혀도 이번 화면에서는 그대로 쓴다.
  }
}

/** 사이드카 [수정]이 대화로 보내는 말(쿠폰은 액션이라 없음). 영업시간·대표키워드는 도구함 문구와 같다. */
const HOME_EDIT_ASK: Record<Exclude<HomeEdit, "coupon">, string> = {
  hours: "영업시간이나 휴무를 바꾸고 싶어",
  keywords: "대표키워드를 바꾸고 싶어",
  routines: "루틴 설정을 바꾸고 싶어",
};

/** 답글 대기함 초안을 쓰는 동안 리뷰를 다시 읽는 간격. */
const REVIEW_POLL_MS = 2500;
/** 카드 버튼이 실패했을 때 채팅에도 알릴 까닭: 검사에 걸려 막힘, 저장·초안 쓰기 실패(서버 쪽 오류). */
const NOTICE_REASONS = new Set(["checks", "save_failed", "draft_failed"]);

/** reportPollMs: 정해진 때의 리뷰 보고를 받으려고 세션 조회를 다시 읽는 간격(0이면 안 읽음). */
/** ordersApi: 전화 주문 SSE·버튼(테스트는 가짜를 넘긴다). */
type AppProps = { api?: AssistantApi; ordersApi?: OrdersApi; reviewPollMs?: number; reportPollMs?: number; demo?: boolean };

export default function App({ api = httpApi, ordersApi = httpOrdersApi, reviewPollMs = REVIEW_POLL_MS, reportPollMs, demo = import.meta.env.DEV }: AppProps) {
  const chat = useConversation(api, reportPollMs);

  // 전화 주문: 왼쪽 [전화 주문]이 여는 서랍, 오른쪽 비서 말풍선. 마감 임박·지남은 대화창에도 한 줄 남긴다.
  const [ordersOpen, setOrdersOpen] = useState(false);
  // 말풍선은 쌓는다: 맨 위 하나만 보이고, 새 주문(잠깐)이 사라지거나 닫으면 그 아래 마감 알림이 다시 보인다.
  const [nudges, setNudges] = useState<ShownNudge[]>([]);
  const nudge = nudges.at(-1) ?? null;
  const { notifyOrders } = chat;
  const onNudge = useCallback(
    (n: Nudge) => {
      setNudges((list) => [...list.filter((m) => m.kind !== n.kind), { ...n, at: Date.now() }]);
      if (n.kind !== "arrived") notifyOrders(n.text);
    },
    [notifyOrders],
  );
  const orders = useOrders(ordersApi, onNudge);
  const dropNudge = useCallback((target: ShownNudge) => setNudges((list) => list.filter((m) => m !== target)), []);
  useEffect(() => {
    if (nudge?.kind !== "arrived") return;
    const timer = setTimeout(() => dropNudge(nudge), ARRIVED_SHOW_MS);
    return () => clearTimeout(timer);
  }, [nudge, dropNudge]);
  const openOrders = useCallback(() => {
    setNudges([]);
    setOrdersOpen(true);
  }, []);
  const closeOrders = useCallback(() => setOrdersOpen(false), []);
  const narrow = useSyncExternalStore(subscribeNarrow, narrowSide, () => false);
  const [tab, setTab] = useState<Tab>("home");
  const [period, setPeriod] = useState<Period>("week");
  const [navOpen, setNavOpen] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const [sideW, setSideW] = useState(loadSideW);
  const [resizing, setResizing] = useState(false);
  const [hasInput, setHasInput] = useState(false);
  const [naverImported, setNaverImported] = useState(storage.naverImported);
  const photoInput = useRef<HTMLInputElement>(null);

  // 리뷰·통계는 그 탭이 열려 있을 때만 읽고, 대화가 바뀌거나 비서 답이 오면 다시 읽는다.
  const id = chat.sessionId;
  const turn = `${id}:${chat.messages.length}`;
  // 리뷰는 왼쪽 배지(기다리는 수) 때문에 대화마다 한 번은 읽는다. 탭이 열려 있으면 답이 올 때마다 다시 읽는다.
  const reviews = useLoad(id ? () => api.reviews(id) : null, tab === "reviews" ? `${turn}:${tab}` : `${id}`);
  const reloadReviews = reviews.reload;
  const preparing = reviews.data?.summary.preparing ?? 0;
  useEffect(() => {
    if (!preparing) return; // 초안을 다 쓰면 멈춘다
    const timer = setTimeout(reloadReviews, reviewPollMs);
    return () => clearTimeout(timer);
  }, [reviews.data, preparing, reloadReviews, reviewPollMs]);
  const simulateReview = async () => {
    if (!id) return;
    await api.simulateReview(id).catch(() => undefined);
    reloadReviews();
    void chat.refresh(); // 나쁜 리뷰 바로 알림: 들어온 리뷰가 안 좋으면 비서 메시지가 바로 온다
  };
  // 대기함 카드 버튼: 대화 턴이 아니다. 결과로 그 카드와 요약만 바꾸고 채팅 말풍선은 만들지 않는다.
  // 채팅에는 다시 봐야 할 것(검사에 걸려 막힘, 서버 오류)만 화면 알림 한 개로 올린다.
  const [focusReview, setFocusReview] = useState<{ id: string; at: number } | null>(null);
  const { update: updateReviews } = reviews;
  const { addLog, notify } = chat;
  const replyToReview = useCallback(
    async (review: ReviewRow, op: ReplyOp): Promise<ReplyError | null> => {
      if (!id) return null;
      // 초안 받기는 사이드카 안에서만: 실패해도 채팅에 알리지 않고 카드에만 보인다.
      const quiet = op.op === "draft";
      let result: ReplyResult;
      try {
        result = await api.replyToReview(id, review.id, op);
      } catch {
        if (!quiet) notify(replyNoticeText(review, REPLY_SERVER_ERROR), review.id);
        return REPLY_SERVER_ERROR;
      }
      updateReviews((v) => ({ summary: result.summary, reviews: v.reviews.map((r) => (r.id === result.review.id ? result.review : r)) }));
      const { error } = result;
      if (!error) {
        if (op.op === "post") addLog([REVIEW_POSTED_TEXT]);
        return null;
      }
      if (!quiet && NOTICE_REASONS.has(error.reason)) notify(replyNoticeText(result.review, error), review.id);
      return error;
    },
    [api, id, addLog, notify, updateReviews],
  );
  const showReview = (reviewId: string) => {
    setTab("reviews");
    setSideOpen(true);
    setFocusReview({ id: reviewId, at: Date.now() });
  };
  // 루틴 설정(#33): 초안 미리 쓰기를 켜면 서버가 바로 쓰기 시작하니 리뷰(쓰는 중 수)를 다시 읽는다.
  const { changeRoutines: saveRoutines } = chat;
  const changeRoutines = useCallback(
    async (change: RoutinesChange) => {
      const error = await saveRoutines(change);
      if (!error && change.drafts) reloadReviews();
      return error;
    },
    [saveRoutines, reloadReviews],
  );
  // 메뉴판 사진을 올려 메뉴가 채워지기 시작하면 메뉴 탭을 열어 채워지는 모습을 보인다.
  // (이전 렌더의 값과 비교해 렌더 중에 바꾼다: 효과 안 setState를 피한다)
  const filling = Boolean(chat.place?.menu.some((m) => m.filling?.length)) || chat.readingSince !== null;
  const [wasFilling, setWasFilling] = useState(false);
  if (filling !== wasFilling) {
    setWasFilling(filling);
    if (filling) {
      setTab("menu");
      setSideOpen(true);
    }
  }
  const report = useLoad(tab === "stats" && id ? () => api.report(id, period) : null, `${turn}:${tab}:${period}`);
  // 통계 탭 › AI 리뷰 통계: 그 화면을 볼 때만 읽는다.
  const [statsKind, setStatsKind] = useState<StatsKind>("visits");
  const [reviewPeriod, setReviewPeriod] = useState<ReviewStatsPeriod>("week");
  const reviewStats = useLoad(
    tab === "stats" && statsKind === "reviews" && id ? () => api.reviewStats(id, reviewPeriod) : null,
    `${turn}:${tab}:${statsKind}:${reviewPeriod}`,
  );

  // 왼쪽 사이드바 접기: 버튼과 ⌘B(Ctrl+B). 넓은 화면에서만 아이콘 줄이 된다.
  const [navCollapsed, setNavCollapsed] = useState(loadCollapsed);
  const toggleNav = useCallback(() => {
    setNavCollapsed((c) => {
      try {
        localStorage.setItem(NAV_COLLAPSED_KEY, c ? "0" : "1");
      } catch {
        // 저장 못 해도 이번 화면에서는 접힌다
      }
      return !c;
    });
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleNav();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleNav]);

  // 왼쪽 [비서 제안]: 대화마다 한 번 읽고, [나중에]로 치운 카드는 그 대화 동안 숨긴다.
  const [page, setPage] = useState<"chat" | "suggest">("chat");
  const suggestions = useLoad(id ? () => api.suggestions(id) : null, `${id}`);
  const [dismissed, setDismissed] = useState<{ id: string | null; kinds: string[] }>({ id: null, kinds: [] });
  const hidden = dismissed.id === id ? dismissed.kinds : [];
  const ideas = (suggestions.data?.items ?? []).filter((i) => !hidden.includes(i.kind));
  const actOnIdea = (item: Suggestion) => {
    if (item.tab) {
      setTab(item.tab);
      setSideOpen(true);
      return;
    }
    if (item.ask) {
      setPage("chat");
      void chat.send(item.ask);
    }
  };
  const dismissIdea = (item: Suggestion) => setDismissed({ id, kinds: [...hidden, item.kind] });
  // 비서 제안 맨 위 루틴 카드(ADR-0011): 켜고 끄는 건 사이드카 스위치와 같은 저장이다.
  const routineCards = (suggestions.data?.routines ?? []).filter((c) => !hidden.includes(c.kind));
  const [routineSaving, setRoutineSaving] = useState(false);
  const [routineError, setRoutineError] = useState<string | null>(null);
  const toggleRoutine = async (kind: RoutineKind, on: boolean) => {
    if (routineSaving) return;
    setRoutineSaving(true);
    setRoutineError(null);
    try {
      setRoutineError(await changeRoutines({ [kind]: on }));
    } finally {
      setRoutineSaving(false);
    }
  };

  // 처음 쓰는 사장님(#94): 가게 이름이나 업종이 빈 대화는 온보딩부터. 데모는 ?onboarding=1로 늘 띄운다.
  const [forceOnboarding, setForceOnboarding] = useState(() => new URLSearchParams(window.location.search).get("onboarding") === "1");
  const { shop, onboard } = chat;
  const finishOnboarding = useCallback(
    async (values: OnboardingInput) => {
      const error = await onboard(values);
      if (!error) setForceOnboarding(false);
      return error;
    },
    [onboard],
  );
  if (shop && (forceOnboarding || !shop.name.trim() || !shop.category.trim()))
    return <Onboarding key={chat.sessionId} initial={shop} onSubmit={finishOnboarding} />;

  const quick = (q: Quick) => {
    setNavOpen(false);
    setPage("chat");
    setTab(q.tab);
    if (!q.inChat) setSideOpen(true); // 좁은 화면에서는 접힌 사이드카를 펼쳐 보여 준다
    if (q.action_id) void chat.act({ action_id: q.action_id, args: {}, label: q.label });
    else if (q.ask) void chat.send(q.ask);
    else photoInput.current?.click();
  };

  // 사이드카 구역의 [수정]: 대화로 돌아와 그 일의 액션을 실행한다. 쿠폰은 입력 블록, 나머지는 도구함과 같은 말로 시작한다.
  const editHome = (target: HomeEdit) => {
    setSideOpen(false);
    setPage("chat");
    if (target === "coupon") void chat.act({ action_id: "coupon.create", args: {}, label: "쿠폰 만들기" });
    else void chat.send(HOME_EDIT_ASK[target]);
  };

  // 오른쪽 칸이 접혀 안 보이면 말풍선은 화면 오른쪽 아래에 뜬다.
  const floatNudge = narrow && !sideOpen;

  return (
    <div
      className="app"
      data-nav={navOpen ? "open" : "closed"}
      data-side={sideOpen ? "open" : "closed"}
      data-nav-collapsed={navCollapsed}
      data-resizing={resizing || undefined}
      style={{ "--side-w": `${sideW}px` } as React.CSSProperties}
    >
      <div
        className="side-resize"
        role="separator"
        aria-orientation="vertical"
        aria-label="오른쪽 칸 너비 조절"
        aria-valuemin={SIDE_W_MIN}
        aria-valuemax={SIDE_W_MAX}
        aria-valuenow={sideW}
        tabIndex={0}
        title="끌어서 너비 조절 · 두 번 누르면 원래대로"
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          setResizing(true);
        }}
        onPointerMove={(e) => {
          if (resizing) setSideW(clampSideW(window.innerWidth - e.clientX));
        }}
        onPointerUp={(e) => {
          if (!resizing) return;
          e.currentTarget.releasePointerCapture(e.pointerId);
          setResizing(false);
          saveSideW(sideW);
        }}
        onDoubleClick={() => {
          setSideW(SIDE_W_DEFAULT);
          saveSideW(SIDE_W_DEFAULT);
        }}
        onKeyDown={(e) => {
          const step = e.key === "ArrowLeft" ? 20 : e.key === "ArrowRight" ? -20 : 0;
          if (!step) return;
          e.preventDefault();
          const w = clampSideW(sideW + step);
          setSideW(w);
          saveSideW(w);
        }}
      />
      <LeftNav
        recent={chat.recent}
        current={chat.sessionId}
        busy={chat.busy}
        onNew={() => {
          setNavOpen(false);
          setPage("chat");
          void chat.newChat();
        }}
        onOpen={(target) => {
          setNavOpen(false);
          setPage("chat");
          void chat.open(target);
        }}
        onQuick={quick}
        badges={{ reviews: reviews.data?.summary.waiting ?? 0 }}
        // 좁은 화면에서 목록을 열면 늘 펼쳐 보인다(접기는 넓은 화면의 아이콘 줄).
        collapsed={navCollapsed && !navOpen}
        onToggle={toggleNav}
        onNaverImported={
          naverImported
            ? undefined
            : () => {
                storage.rememberNaverImported();
                setNaverImported(true);
              }
        }
        suggestCount={ideas.length}
        suggestCurrent={page === "suggest"}
        onSuggest={() => {
          setNavOpen(false);
          setPage("suggest");
        }}
        onOrders={() => {
          setNavOpen(false);
          if (ordersOpen) closeOrders();
          else openOrders();
        }}
        orderCount={orders.waiting.length + orders.questionCount}
        ordersOpen={ordersOpen}
      />
      {ordersOpen && <OrderDrawer orders={orders} onClose={closeOrders} />}
      <ChatPane
        chat={chat}
        photoInput={photoInput}
        sideOpen={sideOpen}
        onToggleNav={() => setNavOpen((o) => !o)}
        onToggleSide={() => setSideOpen((o) => !o)}
        onShowReview={showReview}
        onShowOrders={openOrders}
        onInputChange={setHasInput}
        hidden={page === "suggest"}
      />
      {page === "suggest" && (
        <SuggestionsPage
          loaded={suggestions}
          items={ideas}
          busy={chat.busy}
          onAct={actOnIdea}
          onDismiss={dismissIdea}
          routineCards={routineCards}
          routineOn={(kind) => Boolean(chat.routines?.[kind])}
          routineSaving={routineSaving}
          routineError={routineError}
          onRoutine={(kind, on) => void toggleRoutine(kind, on)}
          onRoutineLater={(card) => setDismissed({ id, kinds: [...hidden, card.kind] })}
        />
      )}
      <Sidecar
        tab={tab}
        onTab={setTab}
        place={chat.place}
        pending={chat.pending}
        online={chat.online}
        busy={chat.busy}
        reviews={reviews}
        hasInput={hasInput}
        report={report}
        period={period}
        onPeriod={setPeriod}
        onAction={(action) => void chat.act(action)}
        onEditHome={editHome}
        onSimulateReview={demo ? () => void simulateReview() : undefined}
        onReply={replyToReview}
        focusReview={focusReview}
        reviewReport={chat.reviewReport}
        onRunReport={chat.runReport}
        routines={chat.routines}
        onRoutines={changeRoutines}
        statsKind={statsKind}
        onStatsKind={setStatsKind}
        reviewStats={reviewStats}
        reviewPeriod={reviewPeriod}
        onReviewPeriod={setReviewPeriod}
        onAsk={(text) => {
          setPage("chat");
          void chat.send(text);
        }}
        onEditMenu={chat.editMenu}
        onDeleteMenu={chat.deleteMenu}
        onPolishMenu={chat.polishMenu}
        onReorderMenus={chat.reorderMenus}
        readingSince={chat.readingSince}
        imported={naverImported}
        onClose={() => setSideOpen(false)}
        nudge={nudge && !floatNudge ? <AgentNudge nudge={nudge} onOpen={openOrders} onClose={() => dropNudge(nudge)} /> : undefined}
      />
      {nudge && floatNudge && <AgentNudge nudge={nudge} floating onOpen={openOrders} onClose={() => dropNudge(nudge)} />}
      <button
        type="button"
        className="scrim"
        aria-label="닫기"
        tabIndex={-1}
        onClick={() => {
          setNavOpen(false);
          setSideOpen(false);
        }}
      />
    </div>
  );
}
