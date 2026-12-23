// 화면과 저장소가 함께 쓰는 계산. DOM·네트워크를 쓰지 않는다.
import { FLAGS } from "./flags.js";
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
  { k: "flower", l: "꽃·티", cat: "floral", re: /자스민|재스민|라벤더|장미|플로럴|꽃|블라썸|블로섬|베르가못|홍차|얼그레이|우롱|녹차|허브|히비스커스|엘더/ },
  { k: "berry", l: "베리·와인", cat: "fruity-berry-red", re: /베리|딸기|체리|포도|와인|카시스|커런트|자두|석류|머스캣|무화과/ },
  { k: "citrus", l: "시트러스", cat: "fruity-citrus", re: /레몬|오렌지|라임|자몽|귤|유자|시트러스|만다린|탄제린|한라봉/ },
  { k: "fruit", l: "과일", cat: "fruity-stone", re: /복숭아|피치|망고|파인애플|살구|리치|패션|사과|서양배|멜론|수박|구아바|파파야|바나나|키위|열대|황도|백도|트로피컬/ },
  { k: "sweet", l: "달콤·고소", cat: "sweet", re: /꿀|캐러멜|카라멜|초콜|카카오|코코아|바닐라|설탕|시럽|견과|아몬드|헤이즐|호두|너트|땅콩|곡물|토피|누가|크림|사탕|젤리/ },
];
export const tasteOf = (note) => TASTE.find((t) => t.re.test(note));

// ── 원두 색 ── 컵노트마다 실제 재료에서 고른 색을 하나씩 정하고, 서로 가까운 두 색만 이어 선을 만든다.
const COLORS = [
  [/청포도|샤인|라임|청사과|풋사과|키위|멜론|허니듀/, "#b3c736"], [/녹차|말차|허브|레몬그라스|레몬밤|민트|바질|유칼립투스|모히또/, "#5f9a63"],
  [/블루베리|블랙베리|오디/, "#3f4c9c"], [/포도|머스캣|와인|카시스|블랙커런트|망고스틴/, "#6d2f6f"], [/자두|무화과|건포도|푸룬/, "#7e3450"],
  [/체리|석류|히비스커스/, "#b3172f"], [/딸기|라즈베리|크랜베리|커런트|베리/, "#dc3a4b"], [/장미|로즈|작약/, "#e88098"],
  [/라벤더|라일락|제비꽃/, "#9278c9"], [/자스민|재스민|엘더|아카시아|흰꽃|플로럴|꽃|블라썸|블로섬/, "#efe2b4"], [/얼그레이|베르가못/, "#c9bd45"],
  [/홍차|우롱|티$|차$/, "#b0602b"],
  [/레몬|유자|파인애플/, "#f5cf37"], [/자몽|수박|구아바/, "#ee6b5b"],
  [/오렌지|귤|만다린|탄제린|한라봉|시트러스/, "#f28a22"], [/복숭아|피치|백도|황도|넥타린/, "#f7ab86"], [/살구|망고|파파야|패션|열대|트로피컬/, "#f6a62b"],
  [/리치|용과/, "#eba3b1"], [/사과|서양배|배$/, "#d2573f"], [/바나나|바닐라|크림|화이트|밀키|마시멜로|요거트/, "#f1dfae"],
  [/꿀|시럽|엿/, "#e2a127"], [/캐러멜|카라멜|토피|설탕|누가/, "#b0682c"], [/초콜|카카오|코코아/, "#55301f"], [/견과|아몬드|헤이즐|호두|너트|땅콩|곡물|피칸/, "#9d7149"],
];
const PLAIN = ["#cfd3cf", "#a9afab"];
// 색은 "플로럴"처럼 넓은 말보다 구체적인 컵노트를 먼저 따른다
const broad = (n) => /^(플로럴|시트러스)$/.test(n);
// 눈에 보이는 대로 밝기와 색상을 비교하려고 OKLab으로 바꾼다
function lab(h) {
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
}
const hue = (h) => { const [, a, b] = lab(h); return (Math.atan2(b, a) * 180) / Math.PI; };
const turn = (x, y) => { const d = Math.abs(hue(x) - hue(y)) % 360; return Math.min(d, 360 - d); };
const far = (x, y) => { const a = lab(x), b = lab(y); return Math.hypot(...a.map((v, i) => v - b[i])); };
const mix = (x, y, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(x.slice(i, i + 2), 16) * (1 - k) + parseInt(y.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
// 첫 컵노트의 색에, 나머지 컵노트 가운데 이웃한 색 하나를 잇는다. 이웃한 색이 없으면 같은 색의 옅은 쪽을 쓴다.
// 진한 쪽이 선의 끝에 와야 어디까지 남았는지 보인다.
export function colorsOf(b) {
  const l = notes(b), c = [];
  for (const n of [...l.filter((x) => !broad(x)), ...l.filter(broad)]) { const m = COLORS.find((x) => x[0].test(n)); if (m && !c.includes(m[1])) c.push(m[1]); }
  if (!c.length) return PLAIN;
  const a = c[0], y = c.slice(1).filter((x) => turn(a, x) <= 80 && far(a, x) >= 0.07).sort((m, n) => far(a, n) - far(a, m))[0];
  const [p, q] = (y ? [a, y] : lab(a)[0] > 0.8 ? [a, mix(a, "#8a5a1c", 0.45)] : [mix(a, "#ffffff", 0.5), a]).sort((m, n) => lab(n)[0] - lab(m)[0]);
  const L = lab(q)[0]; // 끝 색은 흰 바탕과 검은 바탕 모두에서 보이는 밝기로 맞춘다
  return [p, L > 0.8 ? mix(q, "#8a5a1c", 0.3) : L < 0.46 ? mix(q, "#ffffff", (0.46 - L) * 1.6) : q];
}
export const gradient = (b) => `linear-gradient(90deg in oklab, ${colorsOf(b).join(", ")})`;

// ── 산지 ──
const LANDS = Object.keys(FLAGS).sort((a, b) => b.length - a.length);
export function landsOf(b) {
  const find = (t) => { const l = []; for (const k of LANDS) if (t.includes(k)) { l.push([t.indexOf(k), k]); t = t.split(k).join("·".repeat(k.length)); } return l.sort((x, y) => x[0] - y[0]).map((x) => x[1]); };
  const l = find(String(b.origin || "")); return l.length ? l : find(String(b.name || ""));
}
export const landOfEnglish = (t) => { const u = String(t || "").trim().toUpperCase(); return LANDS.find((k) => FLAGS[k][0] === u) || String(t || "").trim(); };

// ── 기록 ──
const ts = (d) => (typeof d.ts === "number" ? d.ts : d.ts && d.ts.seconds ? d.ts.seconds * 1000 : 0);
export const byRecent = (a, b) => (b.date || "").localeCompare(a.date || "") || ts(b) - ts(a);
export const usesBean = (d, id) => d.beanId === id || (d.cups || []).some((c) => c.beanId === id);
export const brewsOf = (diary, id) => diary.filter((d) => usesBean(d, id));
// 기록 하나가 쓴 원두량. 여러 잔을 한 번에 적은 기록은 원두마다 뺀 양을 따른다.
export function usedOf(d) {
  const s = ledger(d.stock), g = num(d.brewing && d.brewing.dose);
  if ((d.cups || []).length > 1 && Object.keys(s).length) return Object.entries(s).map(([id, g]) => ({ id, name: ((d.cups || []).find((c) => c.beanId === id) || {}).beanName || "", g }));
  return [{ id: d.beanId || ((d.cups || [])[0] || {}).beanId || "", name: d.beanName || ((d.cups || [])[0] || {}).beanName || "", g: g > 0 ? g : 0 }];
}
export const sumUsed = (l, id) => r1(l.reduce((s, d) => s + usedOf(d).reduce((a, x) => a + (!id || x.id === id ? x.g : 0), 0), 0));
// 원두마다 몇 잔에 몇 g을 썼는지, 많이 쓴 순서
export function usedByBean(l) {
  const m = new Map();
  for (const d of l) for (const x of usedOf(d)) { const k = x.id || x.name, o = m.get(k) || { id: x.id, name: x.name, n: 0, g: 0 }; o.n++; o.g = r1(o.g + x.g); m.set(k, o); }
  return [...m.values()].sort((a, b) => b.g - a.g || b.n - a.n);
}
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
  const has = (l, id) => l.find((x) => x.id === id), used = {}, twin = new Set();
  // POUR PACER로 내린 잔은 레지피디아에도 남는다. 앱에서 이미 기록했으면 같은 잔으로 묶고 두 번 빼지 않는다.
  for (const d of diary) if (d.pour) {
    const w = file.brews.find((w) => d.leisiBrew === w.id) || (!d.leisiBrew && file.brews.find((w) => !twin.has(w.id) && !has(diary, "leisi-brew-" + w.id) && !diary.some((x) => x.leisiBrew === w.id) && d.beanId === "leisi-" + w.beanId && d.date === w.date && d.brewType === w.brewType && Math.abs((num(d.brewing && d.brewing.dose) || 0) - (num(w.brewing.dose) || 0)) <= 1));
    if (w) { twin.add(w.id); if (!d.leisiBrew) put("diary", d.id, { leisiBrew: w.id }); }
  }
  const counted = (d) => d.pour && (d.leisiBrew || ops.some((o) => o.id === d.id && o.data.leisiBrew));
  for (const d of diary) if (!counted(d)) for (const [k, g] of Object.entries(ledger(d.stock))) used[k] = (used[k] || 0) + g;
  for (const b of file.beans) {
    const id = "leisi-" + b.id, old = has(beans, id), data = { ...b.data, leisiId: b.id };
    if (data.remaining != null && used[id]) data.remaining = Math.max(0, r1(data.remaining - used[id]));
    if (!old) Object.assign(data, { myNote: "", rating: 0 });
    else if (old.status === "empty" && data.status === "available") { delete data.status; delete data.emptyDate; } // 앱에서 다 썼다고 한 원두는 되살리지 않는다
    put("beans", id, data);
  }
  for (const w of file.brews) {
    if (twin.has(w.id)) continue;
    const id = "leisi-brew-" + w.id, old = has(diary, id), beanId = "leisi-" + w.beanId;
    const data = { leisiId: w.id, date: w.date, ts: w.ts, beanId, beanName: w.beanName, brewType: w.brewType, cups: [{ beanId, beanName: w.beanName, brewType: w.brewType }], recipeId: w.recipeId ? "leisi-r-" + w.recipeId : "" };
    if (!old) Object.assign(data, { mood: "☕", note: "", rating: w.rating || 0 });
    if (!old || !old.edited) data.brewing = w.brewing;
    put("diary", id, data);
  }
  // 레지피디아에서 버린 잔으로 바꾼 기록은 지우지 않고 가려 둔다. 되돌리면 다시 보인다.
  const thrown = new Set((file.discarded || []).map(String)), kept = new Set(file.brews.map((w) => String(w.id)));
  for (const d of diary) {
    const id = String(d.leisiBrew || (isLeisi(d) && d.leisiId) || ""); if (!id) continue;
    if (thrown.has(id) && !d.discarded) put("diary", d.id, { discarded: true });
    else if (kept.has(id) && d.discarded) put("diary", d.id, { discarded: false });
  }
  if (file.recipes) {
    const mine = recipes.filter((r) => !isLeisi(r) || r.edited || !file.recipes.some((x) => "leisi-r-" + x.id === r.id));
    const add = file.recipes.map((x) => ({ ...x, id: "leisi-r-" + x.id })).filter((x) => !mine.some((r) => r.id === x.id));
    put("settings", "recipes", { list: [...add, ...mine] });
  }
  return ops;
}

// ── 레지피디아 원본 읽기 ── 레지피디아 목록(원두·브루잉·레시피)을 가져오기 형식으로 바꾼다.
// 가격·메모 등 메뉴판에 필요 없는 값은 넣지 않는다. 없는 값은 비워 둔다(지어내지 않음).
const L_ROAST = { LIGHT: "라이트", MEDIUM_LIGHT: "미디엄라이트", MEDIUM: "미디엄", MEDIUM_DARK: "미디엄다크", DARK: "다크" };
const L_PROCESS = { WASHED: "워시드", NATURAL: "내추럴", HONEY: "허니" };
const L_METHOD = { POUR_OVER: "푸어오버" };
const leisiName = (s) => (s?.title || "").replace(/_/g, " ").trim();
const leisiIced = (s) => !!s && (s.serveTemp === "ICED" || /아이스|iced/i.test(s.title || "") || (s.steps || []).some((x) => x.type === "ice"));
const leisiGrind = (b) => (b.grindSettingText ? `${(b.grinderName || "").replace("Brew Grinder ", "")} ${b.grindSettingText}`.trim() : "");
// 그 원두로 가장 많이 내린 레시피 (같으면 최근 것)
function leisiRecipe(list) {
  const by = new Map();
  for (const b of list) if (b.recipeSnapshot) by.set(b.recipeId, [...(by.get(b.recipeId) || []), b]);
  const best = [...by.values()].sort((a, b) => b.length - a.length)[0];
  if (!best) return { r: { beans: "", grind: "", waterTemp: "", pour: "" }, brewer: "" };
  const s = best[0].recipeSnapshot;
  let sum = 0;
  const parts = (s.steps || []).filter((x) => x.pourG).map((x) => `${mmss(x.atSec)} ~${(sum += x.pourG)}g`);
  for (const x of s.steps || []) if (x.type === "ice") parts.push(`얼음 ${x.addG}g`);
  return {
    r: { beans: s.doseG ? `${s.doseG}g` : "", grind: leisiGrind(best.find((b) => b.grindSettingText) || {}), waterTemp: s.waterTempC || "", pour: parts.join(" / ") },
    brewer: best.find((b) => b.brewer)?.brewer || s.brewer || "",
  };
}
export function fromLeisi(beans, allBrews, recipes, exportedAt = new Date().toISOString()) {
  const brews = allBrews.filter((b) => !b.discarded);
  const outBeans = beans.map((b) => {
    const mine = brews.filter((x) => x.beanId === b.id).sort((a, c) => c.createdAt.localeCompare(a.createdAt));
    const hot = leisiRecipe(mine.filter((x) => !leisiIced(x.recipeSnapshot)));
    const iced = leisiRecipe(mine.filter((x) => leisiIced(x.recipeSnapshot)));
    const blend = (b.blendComponents || []).map((c) => `${c.name} ${c.percentage}%`).join(" · ");
    return {
      id: b.id,
      data: {
        name: b.name, roaster: b.roastery || "", origin: b.origin || "", region: b.region || "", producer: b.farm || "",
        variety: b.variety || "",
        altitude: b.altitudeM ? (b.altitudeMaxM ? `${b.altitudeM}~${b.altitudeMaxM}m` : `${b.altitudeM}m`) : "",
        process: L_PROCESS[b.process] || "", roastLevel: L_ROAST[b.roastLevel] || "",
        flavor: b.cuppingNotes || [], tagline: blend || b.processText || "",
        roastDate: b.roastDate || "", degasDays: b.degassingDays ?? null,
        startDate: mine.length ? mine.map((x) => x.brewedAt).sort()[0] : "",
        status: b.consumedAt ? "empty" : "available", emptyDate: b.consumedAt || "",
        remaining: b.remaining?.remainingG ?? null, totalAmount: b.weightG ?? null,
        recipe: { dripper: hot.brewer || iced.brewer, hot: hot.r, iced: iced.r },
      },
    };
  });

  const outBrews = brews.map((b) => ({
    id: b.id, beanId: b.beanId, recipeId: b.recipeId || null, beanName: b.beanName, date: b.brewedAt, ts: Date.parse(b.createdAt),
    brewType: leisiIced(b.recipeSnapshot) ? "iced" : "hot", rating: b.rating || 0,
    brewing: {
      method: b.brewer || L_METHOD[b.brewMethod] || "", dose: b.actualDoseG ?? null, water: b.actualWaterG ?? null,
      temp: b.actualTempC ?? null, grindNote: leisiGrind(b), time: b.brewTime || "", recipeName: leisiName(b.recipeSnapshot),
    },
  }));

  const outRecipes = recipes.filter((r) => (r.steps || []).some((x) => x.pourG)).map((r) => {
    const last = brews.filter((b) => b.recipeId === r.id && b.grindSettingText).sort((a, c) => c.createdAt.localeCompare(a.createdAt))[0];
    const um = r.grindMicronMin ? `${r.grindMicronMin}~${r.grindMicronMax}μm` : "";
    return {
      id: r.id, name: leisiName(r), type: leisiIced(r) ? "iced" : "hot", dripper: r.brewer || brews.find((b) => b.recipeId === r.id && b.brewer)?.brewer || "",
      dose: r.doseG, temp: r.waterTempC || "", grind: last ? leisiGrind(last) : um,
      steps: r.steps.filter((x) => x.pourG).map((x) => ({ at: x.atSec, g: x.pourG, note: x.note || "" })),
      end: r.steps.find((x) => x.type === "end")?.atSec || null, ice: r.steps.find((x) => x.type === "ice")?.addG || 0, note: r.notes || "", by: r.sourceAuthor || "",
    };
  });
  return { kind: "ozy-leisipedia", v: 1, exportedAt, beans: outBeans, brews: outBrews, recipes: outRecipes, discarded: allBrews.filter((b) => b.discarded).map((b) => b.id) };
}
// 가져오기 파일을 읽는다: 변환된 파일(ozy-leisipedia)과 "POUR PACER ↔ LEISIPEDIA 연동 데이터" 둘 다 받는다
export function readLeisi(j) {
  const L = (x) => (Array.isArray(x) ? x : []), o = j && j.leisipedia_original;
  if (j && j.kind === "ozy-leisipedia" && Array.isArray(j.beans) && Array.isArray(j.brews)) return j;
  if (!o || !Array.isArray(o.beans) || !o.beans.length || !o.beans.every((b) => b && b.id && b.name)) throw new Error("레지피디아 가져오기 파일이 아니에요");
  const brews = new Map([...L(o.brewings_from_board), ...L(j.app_only_brewings)].filter((b) => b && b.id && b.createdAt).map((b) => [b.id, b]));
  return fromLeisi(o.beans, [...brews.values()], L(o.recipes), (j.about && j.about.exported_at) || "");
}

// ── POUR PACER ── 주소 뒤에 원두와 레시피를 붙여 보내고, 다 내리면 결과를 주소로 돌려받는다.
export const b64 = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const unb64 = (t) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));
export const safeUrl = (t) => { try { const u = new URL(/^[a-z]+:/i.test(t.trim()) ? t.trim() : "https://" + t.trim()); return u.protocol === "https:" && u.hostname.includes(".") ? u.href : ""; } catch (_) { return ""; } };
export function pourRecipe(r) {
  const steps = r.steps.map((s, i) => { const gap = (r.steps[i + 1] ? r.steps[i + 1].at : r.end || s.at + 40) - s.at, pour = Math.min(15, gap); return { type: i ? "pour" : "bloom", water_g: num(s.g), pour_s: pour, wait_s: gap - pour, seq: i + 1 }; });
  return { id: "ozy-" + r.id, name: r.name, leisi_recipe_id: /^leisi-r-/.test(r.id) && !r.edited ? +r.id.slice(8) : null, dripper: "cone", brewer: r.dripper || null, dose_g: r.dose, water_g: water(r), temp_c: num(r.temp), scale_with_dose: true, steps };
}
export function pourLink(base, b, r) {
  const u = new URL(base), q = u.searchParams;
  if (b.leisiId) q.set("bean", b.leisiId);
  q.set("name", b.name);
  if (/^leisi-r-/.test(r.id) && !r.edited) q.set("recipe", "leisi-" + r.id.slice(8));
  q.set("r", b64(pourRecipe(r))); // 그 기기에 레시피가 없을 때 쓴다
  return u.href;
}
export function readPour(text) { // 돌아온 결과. 모르는 값은 버린다
  const j = unb64(text), n = (v) => { const x = num(v); return x > 0 && x < 5000 ? r1(x) : null; }, s = (v) => String(v ?? "").slice(0, 120);
  return { key: s(j.key), bean: s(j.bean), recipe: s(j.recipe), recipeName: s(j.recipeName), dose: n(j.dose), water: n(j.water), time: n(j.time), temp: n(j.temp), rating: Math.min(5, Math.round(num(j.rating) || 0)), date: /^\d{4}-\d{2}-\d{2}/.test(j.at || "") ? j.at.slice(0, 10) : today() };
}

// ── 님뽑 ── 님뽑의 백업 파일(version 3)과 같은 형식으로 주고받는다.
const ROAST = { 라이트: "LIGHT", 미디엄라이트: "MEDIUM LIGHT", 미디엄: "MEDIUM", 미디엄다크: "MEDIUM DARK", 다크: "DARK" };
export const bare = (name) => { let n = String(name || "").trim(); for (const k of LANDS) if (n.startsWith(k + " ")) return n.slice(k.length).trim(); return n; };
export function toLabel(b) {
  const lands = landsOf(b), en = (k) => FLAGS[k][0], blend = /블렌드/.test(`${b.origin || ""} ${b.name || ""}`) || lands.length > 1;
  const o = { type: blend ? "blend" : "single", roaster: b.roaster || "", notesKo: notes(b).join(" · "), roastDate: b.roastDate || "", roastLevel: ROAST[b.roastLevel] || b.roastLevel || "", weightG: num(b.totalAmount) ?? "" };
  if (blend) return { ...o, nameKo: b.name, components: [0, 1, 2].map((i) => ({ country: lands[i] ? en(lands[i]) : "", percent: "", detail: "", process: "" })) };
  return { ...o, country: lands[0] ? en(lands[0]) : b.origin || "", name: bare(b.name), region: b.region || "", variety: b.variety || "", altitude: b.altitude || "", process: b.process || "" };
}
export const labelFile = (beans, at = Date.now()) => ({ version: 3, data: toLabel(beans[0]), queue: [], roasteries: [], personalBeans: beans.map((b, i) => ({ id: "ozy-" + b.id, data: toLabel(b), favorite: false, updatedAt: at - i })) });
const flat = (t) => String(t || "").toLowerCase().replace(/[\s·_\-,.()#]/g, "");
export const sameBean = (a, b) => flat(bare(a.name)) === flat(bare(b.name)) && (!a.roaster || !b.roaster || flat(a.roaster).slice(0, 2) === flat(b.roaster).slice(0, 2));
export function fromLabels(j) {
  if (!j || typeof j !== "object" || !(Array.isArray(j.personalBeans) || (j.data && j.data.type))) throw new Error("님뽑 백업 파일이 아니에요");
  const out = [], T = (v) => String(v ?? "").trim();
  for (const d of [j.data, ...(j.personalBeans || []).map((x) => x && x.data)]) {
    if (!d) continue; const blend = d.type === "blend", name = blend ? T(d.nameKo) || T(d.nameEn) : T(d.name); if (!name) continue;
    const total = num(d.weightG), part = (k) => (blend ? "" : T(d[k])), up = T(d.roastLevel).toUpperCase().replace(/[^A-Z]+/g, " ").trim();
    const b = { name, roaster: T(d.roaster).split(" · ")[0], origin: blend ? (d.components || []).map((c) => landOfEnglish(c.country)).filter(Boolean).join(", ") || "블렌드" : landOfEnglish(d.country), region: part("region"), producer: "", variety: part("variety"), altitude: part("altitude"), process: part("process"),
      roastLevel: Object.keys(ROAST).find((k) => ROAST[k] === up) || T(d.roastLevel), flavor: T(d.notesKo || d.notesEn).split(/[·,/]/).map((x) => x.trim()).filter(Boolean), roastDate: /^\d{4}-\d{2}-\d{2}$/.test(T(d.roastDate)) ? T(d.roastDate) : "", degasDays: null, totalAmount: total, remaining: total };
    if (!out.some((x) => sameBean(x, b))) out.push(b);
  }
  return out;
}
