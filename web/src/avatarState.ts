// 사이드카 프로필 상태: 대기(idle) · 작업 중(working) · 응답 기다림(awaiting) 세 가지만, 신호로 정해진다(무작위 없음).
import type { Message } from "./types";

export const AVATAR_STATES = ["idle", "working", "awaiting"] as const;
export type AvatarState = (typeof AVATAR_STATES)[number];

export type AvatarSignals = {
  /** 대화 요청이 서버에 가 있는 동안(useConversation busy). */
  busy: boolean;
  /** 요청과 따로 도는 도구 작업(메뉴판 사진 읽기·메뉴 설명 채우기 등). */
  toolRunning: boolean;
  /** 보이는 승인(HITL) 카드나 비서 말풍선(주문 알림)이 사장님 결정을 기다린다. */
  hasPendingApproval: boolean;
  /** 비서가 질문·선택지·입력 블록을 내놓고 사장님 답을 기다린다. */
  awaitingReply: boolean;
};

/** 우선순위: 작업 중 → 응답 기다림 → 대기. busy 동안 승인 카드는 숨겨지므로 작업이 먼저다. */
export function avatarState({ busy, toolRunning, hasPendingApproval, awaitingReply }: AvatarSignals): AvatarState {
  if (busy || toolRunning) return "working";
  if (hasPendingApproval || awaitingReply) return "awaiting";
  return "idle";
}

/**
 * 마지막 대화가 비서의 물음이면 true: 다음 할 일 버튼(next_actions)이 있거나 글에 물음표가 있다.
 * 화면 알림(notice·orders)은 건너뛰고, 승인 카드 결과(result)나 사장님 말이 마지막이면 기다리지 않는다.
 */
export function agentAwaitsReply(messages: readonly Message[]): boolean {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const m = messages[i];
    if (m.role === "notice" || m.role === "orders") continue;
    if (m.role !== "agent") return false;
    return Boolean(m.nextActions?.length) || /[?？]/.test(m.text);
  }
  return false;
}
