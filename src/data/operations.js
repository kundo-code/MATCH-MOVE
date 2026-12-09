// 노선별 운항 가능 항공사·인천 터미널 (추정 규칙).
// 실제 운항 스케줄 데이터가 아니라, 항공사의 거점(모국)·취항 지역을 바탕으로 한 대략적인 규칙입니다.
// 정확한 스케줄과 다를 수 있어 UI에서 '운항 정보가 없는 항공사도 선택'을 켜면 모든 항공사를 고를 수 있습니다.

const ASIA_ALL = ['JP', 'CN', 'HK', 'MO', 'TW', 'MN', 'VN', 'TH', 'PH', 'SG', 'MY', 'ID', 'KH', 'LA', 'MM', 'BN', 'TL'];
const LCC_COMMON = ['JP', 'CN', 'HK', 'MO', 'TW', 'VN', 'TH', 'PH'];

/** 항공사별 취항 도착 국가. origins를 적으면 그 출발 공항(IATA)에서만 운항 */
const OPS = {
  KE: { dest: ASIA_ALL.filter((c) => !['BN', 'TL'].includes(c)) },
  OZ: { dest: ASIA_ALL.filter((c) => !['BN', 'TL', 'MM'].includes(c)) },
  '7C': { dest: [...LCC_COMMON, 'MN', 'LA', 'ID', 'MY'] },
  LJ: { dest: [...LCC_COMMON, 'MN', 'LA', 'ID', 'MY', 'SG'] },
  TW: { dest: [...LCC_COMMON, 'MN', 'LA', 'ID', 'MY', 'SG'] },
  BX: { dest: [...LCC_COMMON, 'MY'], origins: ['PUS', 'ICN', 'GMP', 'CJU'] },
  RS: { dest: [...LCC_COMMON, 'LA'], origins: ['ICN', 'GMP'] },
  ZE: { dest: [...LCC_COMMON, 'MY'] },
  YP: { dest: ['JP', 'VN', 'TH', 'SG', 'ID'], origins: ['ICN'] },
  JL: { dest: ['JP'] }, NH: { dest: ['JP'] },
  CX: { dest: ['HK'] }, CA: { dest: ['CN'] }, MU: { dest: ['CN'] },
  CI: { dest: ['TW'] }, BR: { dest: ['TW'] },
  SQ: { dest: ['SG'] }, TG: { dest: ['TH'] }, VN: { dest: ['VN'] }, VJ: { dest: ['VN'] },
  PR: { dest: ['PH'] }, MH: { dest: ['MY'] }, GA: { dest: ['ID'] }, ID: { dest: ['ID'] },
  AK: { dest: ['MY', 'TH', 'PH', 'ID', 'VN', 'KH'] },
};
const KOREAN = new Set(['KE', 'OZ', '7C', 'LJ', 'TW', 'BX', 'RS', 'ZE', 'YP']);

/** 인천공항 제2터미널을 쓰는 항공사 (대한항공·아시아나 계열·스카이팀 파트너). 나머지는 제1터미널 */
const ICN_T2 = new Set(['KE', 'OZ', 'LJ', 'CI', 'GA', 'MU']);

const iataOf = (origin) => origin.iata || origin.id.split('-')[0];

/** 이 항공사가 (출발 공항 IATA, 도착 공항)을 운항하는가 */
export function airlineOperates(airlineId, originIata, dest) {
  const op = OPS[airlineId];
  if (!op || !op.dest.includes(dest.country)) return false;
  if (op.origins) return op.origins.includes(originIata);
  if (KOREAN.has(airlineId)) return true; // 한국 항공사: 한국 어느 공항에서든 (취항 국가만 제한)
  // 외국 항공사: 인천·부산은 기본, 김포·제주는 가까운 노선에서만
  if (['ICN', 'PUS'].includes(originIata)) return true;
  if (originIata === 'GMP') return ['JP', 'CN', 'TW'].includes(dest.country);
  if (originIata === 'CJU') return ['CN', 'TW', 'HK', 'JP'].includes(dest.country);
  return false;
}

/**
 * 노선에서 운항 가능한 항공사 ID 집합.
 * 스케줄 데이터(schedule)가 있는 노선은 그 데이터의 항공사만, 없으면 추정 규칙으로 정한다.
 */
export function airlinesForRoute(origin, dest, allIds, schedule = null) {
  if (schedule) return new Set(allIds.filter((id) => schedule.airlines.some((a) => a.code === id)));
  const o = iataOf(origin);
  return new Set(allIds.filter((id) => airlineOperates(id, o, dest)));
}

/** 인천공항 터미널 번호('T1' | 'T2'). 스케줄 데이터에 터미널이 있으면 그 값을, 아니면 추정 규칙. 인천이 아니면 null */
export function terminalOf(airlineId, originIata, schedule = null) {
  if (originIata !== 'ICN') return null;
  const t = schedule?.airlines.find((a) => a.code === airlineId)?.terminal;
  if (t === 'T1' || t === 'T2') return t;
  return ICN_T2.has(airlineId) ? 'T2' : 'T1';
}
