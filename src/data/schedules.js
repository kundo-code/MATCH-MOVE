// 노선별 운항 스케줄 데이터: public/data/schedules.json + 사용자가 불러온 JSON(브라우저에 저장)
const LS_KEY = 'match-move.schedules.v1';
let base = {};
let user = {};

const isEntry = (v) => v && typeof v === 'object' && Array.isArray(v.airlines);
const clean = (obj) => Object.fromEntries(Object.entries(obj || {}).filter(([k, v]) => !k.startsWith('_') && isEntry(v)));

export async function loadSchedules() {
  try { base = clean(await (await fetch('data/schedules.json')).json()); } catch { base = {}; }
  try { user = clean(JSON.parse(localStorage.getItem(LS_KEY) || '{}')); } catch { user = {}; }
}

/** 노선(출발 IATA → 도착 IATA)의 스케줄. 사용자가 불러온 값이 우선. 출발·도착을 바꾼 역방향 키도 찾는다 */
export function scheduleFor(originIata, destIata) {
  const k = `${originIata}-${destIata}`;
  return user[k] || base[k] || null;
}

export function scheduleRoutes() {
  return [...new Set([...Object.keys(base), ...Object.keys(user)])];
}

/** 사용자가 고른 JSON 파일 텍스트를 합친다. 반영된 노선 수를 반환 (형식이 틀리면 예외) */
export function importSchedules(text) {
  const obj = clean(JSON.parse(text));
  const n = Object.keys(obj).length;
  if (!n) throw new Error('올바른 스케줄 항목이 없습니다 (키: "ICN-HAN" 형식, airlines 배열 필요)');
  user = { ...user, ...obj };
  try { localStorage.setItem(LS_KEY, JSON.stringify(user)); } catch { /* 저장 불가 환경: 이번 접속에서만 유효 */ }
  return n;
}

export function clearImported() {
  user = {};
  try { localStorage.removeItem(LS_KEY); } catch { /* 무시 */ }
}

export const SCHEDULE_TEMPLATE = JSON.stringify({
  'ICN-SGN': {
    title: '인천국제공항(ICN) ↔ 호치민(SGN) 운항 스케줄',
    source: '출처를 적으세요',
    summary: '노선 요약 문장',
    airlines: [{ code: 'KE', name: '대한항공', terminal: 'T2', flights: [{ no: 'KE000', dep: '09:00', arr: '12:00', freq: '매일 1회 (주 7회)' }] }],
    notes: ['참고 사항'],
  },
}, null, 2);
