export const ENDING_DEFINITIONS = Object.freeze({
  "BAD END": Object.freeze({ title: "BAD END", subtitle: "LOCKDOWN", detail: "쇼핑몰의 봉쇄를 끝내지 못했습니다." }),
  "NORMAL END": Object.freeze({ title: "NORMAL END", subtitle: "ESCAPED", detail: "쇼핑몰을 탈출했지만 사건의 진실은 남아 있습니다." }),
  "TRUE END": Object.freeze({ title: "TRUE END", subtitle: "TRUTH REVEALED", detail: "모든 기록을 회수하고 연구 시설을 정지시켰습니다." }),
  "SECRET END": Object.freeze({ title: "SECRET END", subtitle: "UNKNOWN SIGNAL", detail: "기록에 남지 않은 숨겨진 신호를 발견했습니다." })
});

function recordCount(records) {
  if (records instanceof Set || Array.isArray(records)) return records.size ?? records.length;
  return Math.max(0, Number(records) || 0);
}

export function resolveEnding({ records = 0, facilityDisabled = false, escaped = false, secret = false } = {}) {
  const count = recordCount(records);
  if (secret && count >= 5 && escaped) return "SECRET END";
  if (escaped && count >= 5 && facilityDisabled) return "TRUE END";
  if (escaped) return "NORMAL END";
  return "BAD END";
}

export function getEndingDetails(ending) {
  return ENDING_DEFINITIONS[ending] || ENDING_DEFINITIONS["BAD END"];
}

export function getEndingRank(ending) {
  return ({ "BAD END": 1, "NORMAL END": 2, "TRUE END": 3, "SECRET END": 4 })[ending] || 0;
}
