import { describe, expect, test } from "vitest";
import { agentAwaitsReply, avatarState, AVATAR_STATES } from "./avatarState";
import type { Action, Message } from "./types";

const none = { busy: false, toolRunning: false, hasPendingApproval: false, awaitingReply: false };

describe("사이드카 아바타 상태(세 가지)", () => {
  test("상태는 idle·working·awaiting 셋뿐이다", () => {
    expect(AVATAR_STATES).toEqual(["idle", "working", "awaiting"]);
  });

  test.each([
    [{}, "idle"],
    [{ busy: true }, "working"],
    [{ toolRunning: true }, "working"],
    [{ hasPendingApproval: true }, "awaiting"],
    [{ awaitingReply: true }, "awaiting"],
    [{ hasPendingApproval: true, awaitingReply: true }, "awaiting"],
    [{ busy: true, hasPendingApproval: true }, "working"],
    [{ toolRunning: true, awaitingReply: true }, "working"],
    [{ busy: true, toolRunning: true, hasPendingApproval: true, awaitingReply: true }, "working"],
  ] as const)("%o → %s", (signals, expected) => {
    expect(avatarState({ ...none, ...signals })).toBe(expected);
  });

  test("같은 신호에는 늘 같은 상태(무작위 없음)", () => {
    const signals = { ...none, awaitingReply: true };
    expect(new Set(Array.from({ length: 20 }, () => avatarState(signals)))).toEqual(new Set(["awaiting"]));
  });
});

describe("비서가 답을 기다리는지", () => {
  const owner = (id: number, text: string): Message => ({ id, role: "owner", text });
  const agent = (id: number, text: string, nextActions?: Action[]): Message =>
    ({ id, role: "agent", text, nextActions });

  test("빈 대화·사장님 말이 마지막이면 기다리지 않는다", () => {
    expect(agentAwaitsReply([])).toBe(false);
    expect(agentAwaitsReply([agent(1, "어떤 메뉴요?"), owner(2, "라떼")])).toBe(false);
  });

  test("물음표나 다음 할 일 버튼이 있는 비서 답이면 기다린다", () => {
    expect(agentAwaitsReply([owner(1, "가격 바꿔 줘"), agent(2, "어떤 메뉴를 바꿀까요?")])).toBe(true);
    expect(agentAwaitsReply([agent(1, "바꿀까요？ (전각)")])).toBe(true);
    expect(agentAwaitsReply([agent(1, "골라 주세요", [{ action_id: "x", label: "네", args: {} }])])).toBe(true);
  });

  test("평서문 답, 승인 결과가 마지막이면 기다리지 않는다", () => {
    expect(agentAwaitsReply([agent(1, "영업시간은 9시부터예요.")])).toBe(false);
    expect(agentAwaitsReply([agent(1, "바꿀까요?"), { id: 2, role: "result", saved: true, lines: ["저장"] }])).toBe(false);
  });

  test("화면 알림(notice·orders)은 건너뛰고 그 앞 비서 답을 본다", () => {
    expect(agentAwaitsReply([
      agent(1, "쿠폰도 만들까요?"),
      { id: 2, role: "orders", text: "새 주문" },
      { id: 3, role: "notice", text: "새 리뷰", reviewId: "r1" },
    ])).toBe(true);
  });
});
