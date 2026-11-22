// 전화 주문 서랍: 왼쪽 [전화 주문]을 누르면 도구함처럼 사이드바 옆에 열린다(Esc·바깥·닫기로 닫힘).
// 위에는 확인할 주문을 마감이 급한 순서로 주방 전표처럼 쌓고, 확인한 주문과 취소·거절은 아래에 접어 둔다.
// 확인·늦춰 확인·거절은 사장님 화면과 같은 POST이고, 바뀐 카드는 SSE로만 받는다.
import { useEffect, useRef, useState } from "react";
import type { Orders } from "../orders/useOrders";
import { RejectButton, RejectedResult, SoldOutMark } from "../screens/owner/OrderReject";
import {
  type CallCard,
  type KnowledgeCard,
  type OrderCard,
  type OwnerAnswer,
  type QuestionCard,
  WRITTEN_ANSWER_MAX,
  approvalClock,
  effectivePickup,
  orderOutcome,
  questionClock,
  writtenAnswer,
} from "../screens/owner/ownerState";
import { ACCEPT_DELAYS } from "../screens/owner/ownerStream";
import { OWNER_TEXT, answerLabel, approvalLeft, discountLine, knowledgeView, lineView } from "../screens/owner/ownerText";
import { Icon } from "./Icon";
import { agoText, ownerScreenLink, won } from "../orders/orderText";

const TEXT = OWNER_TEXT.ko;

/** 전표 왼쪽 띠 색: 대기, 마감 1분 안(또는 손님이 전화로 기다림), 마감 지남, 잠시 멈춤(손님이 고치는 중), 끝 */
type TicketTone = "waiting" | "soon" | "late" | "paused" | "done";

function ticketTone(card: OrderCard, nowMs: number): TicketTone {
  const outcome = orderOutcome(card);
  if (outcome === "changing" || outcome === "cancelled") return "paused";
  if (outcome !== "waiting") return "done";
  const clock = approvalClock(card, nowMs);
  if (clock === "late") return "late";
  return card.stage === "in_call" || clock <= 60 ? "soon" : "waiting";
}

const deadlineOf = (card: OrderCard) => (card.deadline_at ? Date.parse(card.deadline_at) : Infinity);

export function OrderDrawer({ orders, onClose }: { orders: Orders; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const { state, waiting, confirmed } = orders;
  const active = [...state.orders.filter((o) => o.status === "new")].sort((a, b) => deadlineOf(a) - deadlineOf(b));
  const closed = state.orders.filter((o) => o.status !== "new" && o.status !== "accepted").reverse();
  const done = [...confirmed].reverse();

  return (
    <>
      <button type="button" className="toolbox-scrim" aria-label="전화 주문 닫기" tabIndex={-1} onClick={onClose} />
      <div id="orders-panel" ref={panel} tabIndex={-1} className="toolbox-panel orders-panel" role="dialog" aria-label="전화 주문">
        <header className="orders-head">
          <h2>전화 주문</h2>
          <p className="orders-count">
            <span data-urgent={waiting.length > 0}>
              대기 <b>{waiting.length}</b>건
            </span>
            <span>
              확인 <b>{confirmed.length}</b>건
            </span>
            {orders.questionCount > 0 && (
              <span data-urgent={orders.questions.length + orders.followUps.length > 0}>
                질문 <b>{orders.questionCount}</b>건
              </span>
            )}
          </p>
          <button type="button" className="toolbox-close" aria-label="전화 주문 닫기" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>

        <div className="orders-body">
          <Status orders={orders} empty={active.length === 0 && orders.questionCount === 0} />
          {orders.questionCount > 0 && (
            <ol className="tickets asks" aria-label="손님 질문">
              {orders.questions.map((q) => (
                <li key={q.id}>
                  <AskTicket question={q} orders={orders} />
                </li>
              ))}
              {orders.followUps.map((c) => (
                <li key={c.id}>
                  <CallTicket call={c} orders={orders} />
                </li>
              ))}
              {orders.knowledge.map((k) => (
                <li key={k.id}>
                  <KnowledgeTicket card={k} orders={orders} />
                </li>
              ))}
            </ol>
          )}
          {active.length > 0 && (
            <ol className="tickets" aria-label="확인할 주문">
              {active.map((card) => (
                <li key={card.id}>
                  <Ticket card={card} orders={orders} />
                </li>
              ))}
            </ol>
          )}
          {done.length > 0 && (
            <details className="orders-fold">
              <summary>확인한 주문 {done.length}건</summary>
              <ol className="tickets">
                {done.map((card) => (
                  <li key={card.id}>
                    <Ticket card={card} orders={orders} />
                  </li>
                ))}
              </ol>
            </details>
          )}
          {closed.length > 0 && (
            <details className="orders-fold">
              <summary>취소·거절된 주문 {closed.length}건</summary>
              <ol className="tickets">
                {closed.map((card) => (
                  <li key={card.id}>
                    <Ticket card={card} orders={orders} />
                  </li>
                ))}
              </ol>
            </details>
          )}
        </div>

        <footer className="orders-foot">
          <a href={ownerScreenLink(orders.key)} target="_blank" rel="noreferrer">
            주방 태블릿용 주문 화면 열기
          </a>
        </footer>
      </div>
    </>
  );
}

function Status({ orders, empty }: { orders: Orders; empty: boolean }) {
  if (orders.noKey)
    return <p className="orders-empty">전화 주문 서버에 아직 연결하지 않았어요. 사장님 화면 주소(key가 붙은 주소)로 이 화면을 한 번 열어 주세요.</p>;
  const { connection } = orders.state;
  if (connection === "failed") return <p className="orders-empty">{TEXT.connection.failed}</p>;
  if (connection !== "live") return <p className="orders-empty">주문 서버에 연결하는 중이에요.</p>;
  return empty ? <p className="orders-empty">확인할 주문이 없어요. 새 전화 주문은 여기에 쌓여요.</p> : null;
}

function Ticket({ card, orders }: { card: OrderCard; orders: Orders }) {
  const { nowMs } = orders;
  const pickup = effectivePickup(card).pickup_label;
  const discount = discountLine(card, "ko");
  return (
    <article className="ticket" data-tone={ticketTone(card, nowMs)} aria-label={`${pickup} 픽업 주문`}>
      <header className="ticket-head">
        <p className="ticket-pickup">
          <b>{pickup}</b> 픽업
        </p>
        <p className="ticket-total">{won(card.total)}</p>
      </header>
      <p className="ticket-meta">
        {card.received_label ? `${card.received_label} 주문 ` : ""}({agoText(card.received_at, nowMs)})
        {discount && <span className="ticket-discount">{discount}</span>}
      </p>
      <ol className="ticket-lines">
        {card.lines.map((line, i) => {
          const view = lineView(line, "ko");
          return (
            <li key={i}>
              <span className="ticket-qty">{line.quantity}</span>
              <span className="ticket-item">
                {view.name}
                {view.options.length > 0 && <small> {view.options.join(", ")}</small>}
                {line.request && (
                  <span className="ticket-request">
                    {line.badges.map((badge) => (
                      <em key={badge} data-badge={badge}>
                        {TEXT.badge[badge]}
                      </em>
                    ))}
                    {line.request}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
      {card.owner_check && <p className="ticket-check">손님 질문에 답하지 못한 주문이에요. 확인해 주세요.</p>}
      <Decision card={card} orders={orders} />
      <SoldOutMark card={card} soldOut={orders.state.soldOut} lang="ko" text={TEXT} onUndo={orders.undoSoldOut} />
    </article>
  );
}

function Decision({ card, orders }: { card: OrderCard; orders: Orders }) {
  const outcome = orderOutcome(card);
  if (outcome === "waiting") {
    const clock = approvalClock(card, orders.nowMs);
    const busy = orders.busy.has(card.id);
    const wait =
      clock === "late"
        ? "확인 시간이 지났어요"
        : card.stage === "in_call"
          ? `손님이 전화로 기다리는 중 ${approvalLeft(clock, "ko")}`
          : `${approvalLeft(clock, "ko")} 안에 확인해 주세요`;
    return (
      <footer className="ticket-foot">
        <p className="ticket-clock" data-late={clock === "late"}>
          {wait}
        </p>
        {orders.failed === card.id && <p className="ticket-error">처리하지 못했어요. 다시 눌러 주세요.</p>}
        <div className="ticket-actions" aria-busy={busy}>
          {ACCEPT_DELAYS.map((minutes) => (
            <button
              key={minutes}
              type="button"
              className={minutes ? "ticket-later" : "ticket-accept"}
              disabled={busy}
              onClick={() => orders.accept(card.id, minutes)}
            >
              {minutes ? `${minutes}분 늦춰 확인` : "확인"}
            </button>
          ))}
          <RejectButton text={TEXT} lang="ko" lines={card.lines} onReject={(body) => orders.reject(card.id, body)} />
        </div>
      </footer>
    );
  }
  const result = (text: string, tone: "ok" | "off" = "off") => (
    <p className="ticket-result" data-tone={tone}>
      {text}
    </p>
  );
  switch (outcome) {
    case "accepted":
      return result("확인했어요", "ok");
    case "auto":
      return result("자동 확정됐어요 (확인 화면이 꺼져 있을 때 온 주문)", "ok");
    case "delayed":
      return (
        <>
          {result(`${card.owner_pickup_label} 픽업으로 ${card.delay_min}분 늦춰 확인했어요`, "ok")}
          {card.delay_reply === "asking" && result(TEXT.delayAsking)}
        </>
      );
    case "declined":
      return result("손님이 늦춘 시각을 거절해 주문이 취소됐어요");
    case "expired":
      return result("시간 안에 확인하지 못해 자동으로 취소됐어요");
    case "rejected":
      return <RejectedResult card={card} lang="ko" />;
    case "changing":
      return result("손님이 주문을 고치는 중이에요");
    case "cancelled":
    case "customer_cancelled":
      return result("손님이 주문을 취소했어요");
    default:
      return null;
  }
}

const ANSWERS: OwnerAnswer[] = ["yes", "no", "unsure"];

/**
 * 통화 중 손님 질문(사장님 화면 질문 카드와 같은 답). 손님은 전화로 몇십 초 기다린다. 버튼 답은 AI가 바로
 * 말해 주고, 글 답은 손님에게 문자로 간다. 카드를 만지면(누르거나 글 칸에 들어가면) 손님이 "사장님이 보고
 * 계세요"를 한 번 듣는다(화면에 떠 있는 것만으로는 알리지 않는다)
 */
function AskTicket({ question, orders }: { question: QuestionCard; orders: Orders }) {
  const [draft, setDraft] = useState("");
  const written = writtenAnswer(draft);
  const clock = questionClock(question, orders.nowMs);
  const busy = orders.busy.has(question.id);
  const left = clock === "ended" ? "통화가 끝났어요 · 답하면 문자로 가요" : clock === "late" ? "기다리는 시간이 지났어요 · 답하면 문자로 가요" : `손님이 전화로 기다리는 중 ${TEXT.secondsLeft(clock)}`;
  const see = () => orders.seeQuestion(question);
  return (
    <article className="ticket ask" data-tone={typeof clock === "number" ? "soon" : "late"} aria-label={`손님 질문: ${question.menu_name}`} onPointerDown={see} onFocus={see}>
      <header className="ticket-head">
        <p className="ask-kind">통화 중 질문 · {question.menu_name}</p>
      </header>
      <p className="ask-text">“{question.text}”</p>
      <footer className="ticket-foot">
        <p className="ticket-clock" data-late={typeof clock !== "number"}>
          {left}
        </p>
        {orders.failed === question.id && <p className="ticket-error">보내지 못했어요. 다시 눌러 주세요.</p>}
        <div className="ticket-actions" aria-busy={busy}>
          {ANSWERS.map((answer) => (
            <button key={answer} type="button" className={answer === "yes" ? "ticket-accept" : "ticket-later"} disabled={busy} onClick={() => orders.answer(question.id, answer)}>
              {answerLabel(question.yes_no, answer, "ko")}
            </button>
          ))}
        </div>
        <details className="ask-write">
          <summary>{TEXT.written}</summary>
          <p className="ask-hint">{TEXT.writtenHint}</p>
          <textarea id={`ask-${question.id}`} aria-label="손님에게 보낼 답" value={draft} rows={2} maxLength={WRITTEN_ANSWER_MAX} onChange={(e) => setDraft(e.target.value)} />
          <button type="button" className="ticket-later" disabled={busy || written === null} onClick={() => written !== null && orders.answer(question.id, "free", written)}>
            {TEXT.writtenSend}
          </button>
        </details>
      </footer>
    </article>
  );
}

/** 사장님 연결 요청(넘김)·미완료 통화. 손님이 마지막에 한 말과 담던 메뉴를 보이고, 연락한 뒤 닫는다 */
function CallTicket({ call, orders }: { call: CallCard; orders: Orders }) {
  const handoff = call.status === "handoff";
  const busy = orders.busy.has(call.id);
  return (
    <article className="ticket ask" data-tone={handoff ? "late" : "paused"} aria-label={handoff ? "사장님 연결 요청" : "미완료 통화"}>
      <header className="ticket-head">
        <p className="ask-kind">
          {handoff ? "사장님 연결 요청" : "주문이 끝나지 않은 통화"} · {call.started_label}
        </p>
        {call.lines.length > 0 && <p className="ticket-total">{won(call.total)}</p>}
      </header>
      {!handoff && call.reason && <p className="ticket-meta">{TEXT.endReason[call.reason]}</p>}
      {handoff && call.heard.length > 0 && (
        <ol className="ask-heard" aria-label={TEXT.heard}>
          {call.heard.map((said, i) => (
            <li key={i}>“{said}”</li>
          ))}
        </ol>
      )}
      {call.lines.length > 0 && (
        <p className="ticket-meta">담던 메뉴: {call.lines.map((l) => `${l.name_ko} ${l.quantity}`).join(", ")}</p>
      )}
      <footer className="ticket-foot">
        {orders.failed === call.id && <p className="ticket-error">처리하지 못했어요. 다시 눌러 주세요.</p>}
        <div className="ticket-actions" aria-busy={busy}>
          <button type="button" className="ticket-later" disabled={busy} onClick={() => orders.dismiss(call.id)}>
            확인했어요
          </button>
        </div>
      </footer>
    </article>
  );
}

/** AI가 답하지 못한 손님 질문. 답을 적어 저장하면 다음 손님부터 AI가 "사장님 말씀으로는 …"으로 전한다 */
function KnowledgeTicket({ card, orders }: { card: KnowledgeCard; orders: Orders }) {
  const [draft, setDraft] = useState("");
  const written = writtenAnswer(draft);
  const view = knowledgeView(card, "ko");
  const busy = orders.busy.has(card.id);
  return (
    <article className="ticket ask" data-tone="waiting" aria-label={`AI가 답하지 못한 질문: ${view.menu}`}>
      <header className="ticket-head">
        <p className="ask-kind">
          AI가 답하지 못한 질문 · {view.menu} · {view.kind}
        </p>
        <p className="ticket-meta">{view.count}</p>
      </header>
      <p className="ask-text">“{view.questionKo}”</p>
      <footer className="ticket-foot">
        <p className="ask-hint">{TEXT.knowledgeHint}</p>
        <textarea id={`know-${card.id}`} aria-label="이 질문의 답" value={draft} rows={2} maxLength={WRITTEN_ANSWER_MAX} onChange={(e) => setDraft(e.target.value)} />
        {orders.failed === card.id && <p className="ticket-error">저장하지 못했어요. 다시 눌러 주세요.</p>}
        <div className="ticket-actions" aria-busy={busy}>
          <button type="button" className="ticket-accept" disabled={busy || written === null} onClick={() => written !== null && orders.saveKnowledge(card.id, written)}>
            저장
          </button>
        </div>
      </footer>
    </article>
  );
}
