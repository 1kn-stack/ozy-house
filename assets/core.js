// 화면과 저장소가 함께 쓰는 계산. DOM·네트워크를 쓰지 않는다.
export const r1 = (n) => Math.round(n * 10) / 10;
export const num = (v) => { if (v === "" || v == null) return null; const n = parseFloat(String(v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export const secs = (t) => { const m = String(t || "").trim().match(/^(\d+):(\d{1,2})$/); return m ? +m[1] * 60 + +m[2] : num(t); };
const dayNo = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
export const daysFrom = (s, now = today()) => (/^\d{4}-\d{2}-\d{2}$/.test(s || "") ? dayNo(now) - dayNo(s) : null);
export const addDays = (s, n) => new Date((dayNo(s) + n) * 864e5).toISOString().slice(0, 10);

// ── 잔량 ──
export const ledger = (stock) => { const t = {}; for (const x of stock || []) if (x && x.beanId && x.g > 0) t[x.beanId] = r1((t[x.beanId] || 0) + x.g); return t; };
// beans: 읽어 온 원두, before: 이 기록이 지금까지 쓴 양, after: 앞으로 쓸 양
export function applyStock(beans, before, after) {
  const remaining = {}, stock = [];
  for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const b = beans[k]; if (!b) continue;
    const have = num(b.remaining); if (have === null) continue;
    const back = r1(have + (before[k] || 0)), use = Math.min(after[k] || 0, back), total = num(b.totalAmount);
    let left = r1(back - use);
    if (!after[k] && total) left = Math.min(left, Math.max(total, have));
    remaining[k] = left;
    if (use > 0) stock.push({ beanId: k, g: r1(use) });
  }
  return { remaining, stock };
}

// ── 원두 상태 ──
export function phase(b, now = today()) {
  if (b.legacy) return "old";
  if (b.status !== "available") return "empty";
  const d = daysFrom(b.roastDate, now), need = num(b.degasDays);
  return d !== null && need && d < need ? "rest" : "ready";
}
export const readyOn = (b) => addDays(b.roastDate, num(b.degasDays));
export const notes = (b) => (Array.isArray(b.flavor) ? b.flavor : String(b.flavor || "").split(/[,/·]/)).map((x) => String(x).trim()).filter(Boolean);

export const TASTE = [
  { k: "flower", l: "꽃·티", bg: "#cdbcf5", ink: "#22143f", re: /자스민|재스민|라벤더|장미|플로럴|꽃|블라썸|블로섬|베르가못|홍차|얼그레이|우롱|녹차|허브|히비스커스|엘더/ },
  { k: "berry", l: "베리·와인", bg: "#b3243f", ink: "#fff1f0", re: /베리|딸기|체리|포도|와인|카시스|커런트|자두|석류|머스캣|무화과/ },
  { k: "citrus", l: "시트러스", bg: "#f7cb3e", ink: "#2e2200", re: /레몬|오렌지|라임|자몽|귤|유자|시트러스|만다린|탄제린|한라봉/ },
  { k: "fruit", l: "과일", bg: "#ff9f80", ink: "#3b1204", re: /복숭아|피치|망고|파인애플|살구|리치|패션|사과|서양배|멜론|수박|구아바|파파야|바나나|키위|열대|황도|백도|트로피컬/ },
  { k: "sweet", l: "달콤·고소", bg: "#6b3a22", ink: "#ffeddd", re: /꿀|캐러멜|카라멜|초콜|카카오|코코아|바닐라|설탕|시럽|견과|아몬드|헤이즐|너트|땅콩|곡물|토피|누가|크림|사탕|젤리/ },
];
export const PLAIN = { k: "", l: "", bg: "#d8d6cf", ink: "#1d1c19" };
export const tasteOf = (note) => TASTE.find((t) => t.re.test(note));
// 색은 "플로럴"처럼 넓은 말보다 구체적인 컵노트를 먼저 따른다
const broad = (n) => /^(플로럴|시트러스)$/.test(n);
export const tone = (b) => { const l = notes(b); for (const n of [...l.filter((x) => !broad(x)), ...l.filter(broad)]) { const t = tasteOf(n); if (t) return t; } return PLAIN; };

// ── 기록 ──
const ts = (d) => (typeof d.ts === "number" ? d.ts : d.ts && d.ts.seconds ? d.ts.seconds * 1000 : 0);
export const byRecent = (a, b) => (b.date || "").localeCompare(a.date || "") || ts(b) - ts(a);
export const usesBean = (d, id) => d.beanId === id || (d.cups || []).some((c) => c.beanId === id);
export const brewsOf = (diary, id) => diary.filter((d) => usesBean(d, id));
export const isIced = (d) => d.brewType === "iced";

// ── 레시피 ── {id,name,type,dripper,dose,temp,grind,steps:[{at,g,note}],end,ice}
export const water = (r) => r.steps.reduce((s, x) => s + (num(x.g) || 0), 0);
export function plan(r, dose) {
  const k = r.dose && dose ? dose / r.dose : 1; let raw = 0, prev = 0;
  const steps = r.steps.map((x) => { raw += (num(x.g) || 0) * k; const to = Math.round(raw), g = to - prev; prev = to; return { at: x.at, g, to, note: x.note || "" }; });
  return { steps, total: prev, end: r.end || (r.steps.length ? r.steps[r.steps.length - 1].at + 40 : 0), ice: r.ice ? Math.round(r.ice * k) : 0 };
}
const sameName = (a, b) => (a || "").replace(/[_\s]+/g, "") === (b || "").replace(/[_\s]+/g, "");
export const usedRecipe = (d, r) => d.recipeId === r.id || (!d.recipeId && !!(d.brewing && d.brewing.recipeName) && sameName(d.brewing.recipeName, r.name));
// 이 원두로 많이 쓴 순서 → 전체에서 많이 쓴 순서
export function rankRecipes(recipes, diary, beanId, type) {
  const c = (r) => { let a = 0, b = 0; for (const d of diary) if (usedRecipe(d, r)) { b++; if (beanId && usesBean(d, beanId)) a++; } return [a, b]; };
  return recipes.filter((r) => r.type === type).map((r) => ({ r, c: c(r) })).sort((x, y) => y.c[0] - x.c[0] || y.c[1] - x.c[1]).map((x) => ({ ...x.r, here: x.c[0], all: x.c[1] }));
}
export const FEEL = [
  { k: "good", l: "딱 좋아요", tip: "지난번이 좋았어요. 그대로 내려보세요" },
  { k: "sour", l: "시큼해요", tip: "지난번에 시큼했어요. 분쇄도를 한 칸 곱게 하거나 물 온도를 1~2°C 올려보세요" },
  { k: "bitter", l: "쓰고 떫어요", tip: "지난번에 쓰고 떫었어요. 분쇄도를 한 칸 굵게 하거나 물 온도를 1~2°C 낮춰보세요" },
  { k: "weak", l: "연해요", tip: "지난번에 연했어요. 원두는 그대로 두고 물을 10~15g 줄여보세요" },
  { k: "strong", l: "진해요", tip: "지난번에 진했어요. 원두는 그대로 두고 물을 10~15g 늘려보세요" },
];

// ── 레지피디아 가져오기 ── 저장할 문서 목록을 만든다. 다시 실행해도 중복되지 않는다.
const isLeisi = (x) => /^leisi-/.test(x.id);
export function planImport(file, { beans, diary, recipes }) {
  const ops = [], put = (col, id, data) => ops.push({ col, id, data });
  if (!beans.some(isLeisi)) {
    for (const b of beans) put("beans", b.id, b.status === "available" ? { legacy: true, status: "empty", emptyDate: today() } : { legacy: true });
    for (const d of diary) put("diary", d.id, { legacy: true });
  }
  const has = (l, id) => l.find((x) => x.id === id), used = {};
  for (const d of diary) for (const [k, g] of Object.entries(ledger(d.stock))) used[k] = (used[k] || 0) + g;
  for (const b of file.beans) {
    const id = "leisi-" + b.id, old = has(beans, id), data = { ...b.data, leisiId: b.id };
    if (data.remaining != null && used[id]) data.remaining = Math.max(0, r1(data.remaining - used[id]));
    if (!old) Object.assign(data, { myNote: "", rating: 0 });
    else if (old.status === "empty" && data.status === "available") { delete data.status; delete data.emptyDate; } // 앱에서 다 썼다고 한 원두는 되살리지 않는다
    put("beans", id, data);
  }
  for (const w of file.brews) {
    const id = "leisi-brew-" + w.id, old = has(diary, id), beanId = "leisi-" + w.beanId;
    const data = { leisiId: w.id, date: w.date, ts: w.ts, beanId, beanName: w.beanName, brewType: w.brewType, cups: [{ beanId, beanName: w.beanName, brewType: w.brewType }], recipeId: w.recipeId ? "leisi-r-" + w.recipeId : "" };
    if (!old) Object.assign(data, { mood: "☕", note: "", rating: w.rating || 0 });
    if (!old || !old.edited) data.brewing = w.brewing;
    put("diary", id, data);
  }
  if (file.recipes) {
    const mine = recipes.filter((r) => !isLeisi(r) || r.edited || !file.recipes.some((x) => "leisi-r-" + x.id === r.id));
    const add = file.recipes.map((x) => ({ ...x, id: "leisi-r-" + x.id })).filter((x) => !mine.some((r) => r.id === x.id));
    put("settings", "recipes", { list: [...add, ...mine] });
  }
  return ops;
}
