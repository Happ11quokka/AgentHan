// 이 브라우저에만 남기는 최근 대화와 대화 기록. 저장이 막혀도 화면은 그대로 돈다.
import type { LogEntry, Message } from "./types";

export type Recent = { id: string; title: string; at: number };
export type SavedChat = { messages: Message[]; log: LogEntry[] };

const RECENT = "agenthan.recent.v1";
const CHAT = (id: string) => `agenthan.chat.v1.${id}`;
const MAX_RECENT = 12;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 저장소가 막힌 브라우저: 기록만 못 남긴다.
  }
}

export type MenuSort = "saved" | "name" | "price-asc" | "price-desc" | "no-photo";
const MENU_SORT = "agenthan.menuSort.v1";
const MENU_SORTS: readonly MenuSort[] = ["saved", "name", "price-asc", "price-desc", "no-photo"];

/** 메뉴 탭 보기 정렬: 이 브라우저에서 마지막으로 고른 것. 모르는 값·막힌 저장소면 등록순. */
export function loadMenuSort(): MenuSort {
  const saved = read<unknown>(MENU_SORT, "saved");
  return MENU_SORTS.includes(saved as MenuSort) ? (saved as MenuSort) : "saved";
}

export const saveMenuSort = (sort: MenuSort) => write(MENU_SORT, sort);

export const loadRecent = () => read<Recent[]>(RECENT, []);

export function rememberRecent(entry: Recent) {
  const rest = loadRecent().filter((r) => r.id !== entry.id);
  write(RECENT, [entry, ...rest].slice(0, MAX_RECENT));
}

export function forget(id: string) {
  write(RECENT, loadRecent().filter((r) => r.id !== id));
  try {
    localStorage.removeItem(CHAT(id));
  } catch {
    // 무시
  }
}

export const loadChat = (id: string) => read<SavedChat>(CHAT(id), { messages: [], log: [] });

export function saveChat(id: string, saved: SavedChat) {
  // 보낸 사진 주소는 이 탭에서만 살아 있어 남기지 않는다.
  const messages = saved.messages.map((m) =>
    m.role === "owner" && m.image ? { ...m, image: undefined, hadImage: true } : m,
  );
  write(CHAT(id), { ...saved, messages });
}

// 네이버 플레이스 불러오기(시연 컨셉): 실제 연동 없이, 승인 전에는 홈·리뷰·통계를 비워 보인다.
// 주소에 ?naver=0을 붙이면 불러오기 전으로 되돌린다(다시 시연).
const NAVER = "agenthan.naverPlace.v1";

export function naverImported(): boolean {
  if (new URLSearchParams(window.location.search).get("naver") === "0") {
    write(NAVER, false);
    return false;
  }
  return read<boolean>(NAVER, false);
}

export const rememberNaverImported = () => write(NAVER, true);

/**
 * 주소에 ?naver=0이면 시연을 처음부터: 불러오기 표시와 이 브라우저의 최근 대화·대화 기록을 모두
 * 지운다(사장님 요청 2026-11-22: 처음 시작할 때 이전 대화 기록도 없이). 새로 고침해도 다시 지우지
 * 않게 주소에서 그 표시를 뗀다. 대화 목록을 읽기 전에 부른다.
 */
export function resetDemoIfAsked() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("naver") !== "0") return;
  write(NAVER, false);
  write(RECENT, []);
  try {
    const chats = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(
      (key): key is string => Boolean(key?.startsWith("agenthan.chat.v1.")),
    );
    chats.forEach((key) => localStorage.removeItem(key));
  } catch {
    // 저장소가 막힌 브라우저: 지울 것도 없다.
  }
  params.delete("naver");
  const query = params.toString();
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
}
