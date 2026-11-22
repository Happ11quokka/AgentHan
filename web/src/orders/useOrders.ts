// 비서 화면의 전화 주문: 사장님 화면과 같은 SSE(`/api/owner/stream`)를 열어 주문 카드를 받는다.
// 사장님 화면 토큰(key)은 주소나 이 브라우저가 기억한 값을 쓴다. 없으면 연결하지 않는다(서버가 401).
// 비서 화면은 소리를 내지 않는다(주방 태블릿의 사장님 화면이 울린다). 대신 말풍선(`orderNudges`)으로 알린다.
// 이 화면이 연결돼 있으면 서버는 "사장님 화면 있음"으로 보고 자동 확정 대신 확인을 기다린다.
import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import {
  type CallCard,
  type KnowledgeCard,
  type OrderCard,
  type OwnerAction,
  type OwnerAnswer,
  type OwnerState,
  type QuestionCard,
  SeenReports,
  canAccept,
  followUpCalls,
  initialOwnerState,
  openQuestions,
  ownerReducer,
  questionsWaiting,
  storeNow,
  unansweredKnowledge,
} from '../screens/owner/ownerState.ts'
import {
  type AcceptDelay,
  acceptOrder,
  answerQuestion,
  connectOwnerStream,
  dismissCall,
  ownerKey,
  rejectOrder,
  saveKnowledge,
  seeQuestion,
  undoSoldOut,
} from '../screens/owner/ownerStream.ts'
import type { RejectBody } from '../screens/owner/rejectSheet.ts'
import { type Nudge, OrderNudges, QuestionNudges } from './orderNudges.ts'

export interface OrdersApi {
  connect: (key: string, dispatch: (a: OwnerAction) => void) => () => void
  accept: (key: string, orderId: string, delayMin: AcceptDelay) => Promise<boolean>
  reject: (key: string, orderId: string, body: RejectBody) => Promise<boolean>
  undoSoldOut: (key: string, menuId: string) => Promise<boolean>
  /** 손님 질문 답(버튼 또는 'free' + 글). 손님이 기다리는 중이면 바로 말해 준다 */
  answer: (key: string, questionId: string, answer: OwnerAnswer | 'free', text?: string) => Promise<boolean>
  /** 사장님이 질문을 봤다(통화가 기다리는 중이면 손님이 "사장님이 보고 계세요"를 듣는다) */
  see: (key: string, questionId: string) => Promise<boolean>
  /** 사장님 연결 요청·미완료 통화 카드 닫기 */
  dismiss: (key: string, callId: string) => Promise<boolean>
  /** AI가 답하지 못한 질문의 답 저장(다음 손님부터 AI가 전한다) */
  saveKnowledge: (key: string, cardId: string, textKo: string, text: string) => Promise<boolean>
}

export const httpOrdersApi: OrdersApi = {
  // 테스트(jsdom)처럼 EventSource가 없는 곳에서는 붙지 않는다
  connect: (key, dispatch) => (typeof EventSource === 'undefined' ? () => {} : connectOwnerStream(key, dispatch)),
  accept: acceptOrder,
  reject: rejectOrder,
  undoSoldOut,
  answer: answerQuestion,
  see: seeQuestion,
  dismiss: dismissCall,
  saveKnowledge,
}

/** 확인 대기 카드가 있으면 카운트다운을 초마다, 없으면 "N분 전"만 이 간격으로 다시 그린다 */
const TICK_WAITING_MS = 1_000
const TICK_IDLE_MS = 15_000

export interface Orders {
  /** 사장님 화면 토큰이 없어 연결하지 않았다 */
  noKey: boolean
  key: string
  state: OwnerState
  /** 허브 시계로 본 지금(ms) */
  nowMs: number
  /** 확인 대기(사장님이 확인·거절할 것) */
  waiting: OrderCard[]
  /** 확인함(늦춘 확인·자동 확정 포함) */
  confirmed: OrderCard[]
  /** 아직 답하지 않은 손님 질문(통화 중 질문, 시간 지남·통화 끝 포함) */
  questions: QuestionCard[]
  /** 사장님 연결 요청·미완료 통화(닫을 때까지 남는다) */
  followUps: CallCard[]
  /** AI가 답하지 못해 사장님 답을 기다리는 질문 */
  knowledge: KnowledgeCard[]
  /** 질문·연결 요청·답 못 한 질문 수 (왼쪽 배지·서랍 머리) */
  questionCount: number
  /** 버튼을 누르고 서버 답을 기다리는 주문 */
  busy: ReadonlySet<string>
  /** 마지막으로 실패한 주문 id (그 카드에 "다시 눌러 주세요") */
  failed: string | null
  accept: (orderId: string, delayMin: AcceptDelay) => void
  reject: (orderId: string, body: RejectBody) => void
  undoSoldOut: (menuId: string) => void
  answer: (questionId: string, answer: OwnerAnswer | 'free', text?: string) => void
  /** 질문 카드를 만졌다(누르거나 글 칸에 들어감). 카드마다 한 번만 서버에 알린다 */
  seeQuestion: (question: QuestionCard) => void
  dismiss: (callId: string) => void
  saveKnowledge: (cardId: string, textKo: string) => void
}

export function useOrders(api: OrdersApi, onNudge: (nudge: Nudge) => void): Orders {
  const [key] = useState(() => ownerKey(window.location.search))
  const [state, dispatch] = useReducer(ownerReducer, initialOwnerState)
  const [deviceNow, setDeviceNow] = useState(() => Date.now())
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set())
  const [failed, setFailed] = useState<string | null>(null)

  useEffect(() => {
    if (!key) return
    dispatch({ type: 'open' })
    // 이벤트가 오면 시계도 다시 읽는다(다음 틱까지 "N분 전"·카운트다운이 멈춰 있지 않게)
    return api.connect(key, (action) => {
      dispatch(action)
      setDeviceNow(Date.now())
    })
  }, [api, key])

  const waiting = state.orders.filter(canAccept)
  const hasWaiting = waiting.length > 0 || questionsWaiting(state)
  useEffect(() => {
    const timer = setInterval(() => setDeviceNow(Date.now()), hasWaiting ? TICK_WAITING_MS : TICK_IDLE_MS)
    return () => clearInterval(timer)
  }, [hasWaiting])

  const nowMs = storeNow(state, deviceNow)
  const nudges = useRef(new OrderNudges())
  const latestNudge = useRef(onNudge)
  useEffect(() => {
    latestNudge.current = onNudge
  })
  useEffect(() => {
    if (state.connection !== 'live') return
    for (const nudge of nudges.current.sync(state.orders, nowMs)) latestNudge.current(nudge)
  }, [state.connection, state.orders, nowMs])

  const questions = openQuestions(state)
  const followUps = followUpCalls(state)
  const knowledge = unansweredKnowledge(state)
  const asked = useRef(new QuestionNudges())
  const seen = useRef(new SeenReports())
  useEffect(() => {
    if (state.connection !== 'live') return
    for (const nudge of asked.current.sync(state.questions, followUpCalls(state), state.knowledge)) {
      latestNudge.current(nudge)
    }
  }, [state])

  const run = useCallback(
    (orderId: string, send: () => Promise<boolean>) => {
      setBusy((b) => new Set(b).add(orderId))
      setFailed(null)
      send()
        .catch(() => false)
        .then((ok) => {
          if (!ok) setFailed(orderId)
          setBusy((b) => {
            const next = new Set(b)
            next.delete(orderId)
            return next
          })
        })
    },
    [],
  )

  return {
    noKey: !key,
    key,
    state,
    nowMs,
    waiting,
    confirmed: state.orders.filter((o) => o.status === 'accepted'),
    questions,
    followUps,
    knowledge,
    questionCount: questions.length + followUps.length + knowledge.length,
    busy,
    failed,
    accept: (orderId, delayMin) => run(orderId, () => api.accept(key, orderId, delayMin)),
    reject: (orderId, body) => run(orderId, () => api.reject(key, orderId, body)),
    undoSoldOut: (menuId) => void api.undoSoldOut(key, menuId).catch(() => false),
    answer: (questionId, answer, text = '') => run(questionId, () => api.answer(key, questionId, answer, text)),
    seeQuestion: (question) => {
      if (seen.current.opened(question)) void api.see(key, question.id).catch(() => false)
    },
    dismiss: (callId) => run(callId, () => api.dismiss(key, callId)),
    // 비서 화면은 한국어라 번역 미리보기 없이 쓴 글을 그대로 저장한다
    saveKnowledge: (cardId, textKo) => run(cardId, () => api.saveKnowledge(key, cardId, textKo, textKo)),
  }
}
