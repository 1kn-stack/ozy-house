// 레지피디아 원두·브루잉·레시피 목록(JSON)을 OZY HOUSE 가져오기 파일로 바꾼다.
// 사용: node scripts/leisipedia-export.mjs <beans.json> <brewings.json> <recipes.json> <출력.json>
// 가격·메모 등 메뉴판에 필요 없는 값은 넣지 않는다. 없는 값은 비워 둔다(지어내지 않음).
import { readFileSync, writeFileSync } from "node:fs";

const [beansPath, brewsPath, recipesPath, outPath] = process.argv.slice(2);
if (!outPath) { console.error("사용: node scripts/leisipedia-export.mjs <beans.json> <brewings.json> <recipes.json> <출력.json>"); process.exit(1); }
const beans = JSON.parse(readFileSync(beansPath, "utf8"));
const brews = JSON.parse(readFileSync(brewsPath, "utf8")).filter((b) => !b.discarded);

const ROAST = { LIGHT: "라이트", MEDIUM_LIGHT: "미디엄라이트", MEDIUM: "미디엄", MEDIUM_DARK: "미디엄다크", DARK: "다크" };
const PROCESS = { WASHED: "워시드", NATURAL: "내추럴", HONEY: "허니" };
const METHOD = { POUR_OVER: "푸어오버" };
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const recipeName = (s) => (s?.title || "").replace(/_/g, " ").trim();
const isIced = (s) => !!s && (s.serveTemp === "ICED" || /아이스|iced/i.test(s.title || "") || (s.steps || []).some((x) => x.type === "ice"));
const grind = (b) => (b.grindSettingText ? `${(b.grinderName || "").replace("Brew Grinder ", "")} ${b.grindSettingText}`.trim() : "");

// 그 원두로 가장 많이 내린 레시피 (같으면 최근 것)
function recipeOf(list) {
  const by = new Map();
  for (const b of list) if (b.recipeSnapshot) by.set(b.recipeId, [...(by.get(b.recipeId) || []), b]);
  const best = [...by.values()].sort((a, b) => b.length - a.length)[0];
  if (!best) return { r: { beans: "", grind: "", waterTemp: "", pour: "" }, brewer: "" };
  const s = best[0].recipeSnapshot;
  let sum = 0;
  const parts = (s.steps || []).filter((x) => x.pourG).map((x) => `${mmss(x.atSec)} ~${(sum += x.pourG)}g`);
  for (const x of s.steps || []) if (x.type === "ice") parts.push(`얼음 ${x.addG}g`);
  return {
    r: { beans: s.doseG ? `${s.doseG}g` : "", grind: grind(best.find((b) => b.grindSettingText) || {}), waterTemp: s.waterTempC || "", pour: parts.join(" / ") },
    brewer: best.find((b) => b.brewer)?.brewer || s.brewer || "",
  };
}

const outBeans = beans.map((b) => {
  const mine = brews.filter((x) => x.beanId === b.id).sort((a, c) => c.createdAt.localeCompare(a.createdAt));
  const hot = recipeOf(mine.filter((x) => !isIced(x.recipeSnapshot)));
  const iced = recipeOf(mine.filter((x) => isIced(x.recipeSnapshot)));
  const blend = (b.blendComponents || []).map((c) => `${c.name} ${c.percentage}%`).join(" · ");
  return {
    id: b.id,
    data: {
      name: b.name, roaster: b.roastery || "", origin: b.origin || "", region: b.region || "", producer: b.farm || "",
      variety: b.variety || "",
      altitude: b.altitudeM ? (b.altitudeMaxM ? `${b.altitudeM}~${b.altitudeMaxM}m` : `${b.altitudeM}m`) : "",
      process: PROCESS[b.process] || "", roastLevel: ROAST[b.roastLevel] || "",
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
  brewType: isIced(b.recipeSnapshot) ? "iced" : "hot", rating: b.rating || 0,
  brewing: {
    method: b.brewer || METHOD[b.brewMethod] || "", dose: b.actualDoseG ?? null, water: b.actualWaterG ?? null,
    temp: b.actualTempC ?? null, grindNote: grind(b), time: b.brewTime || "", recipeName: recipeName(b.recipeSnapshot),
  },
}));

const outRecipes = JSON.parse(readFileSync(recipesPath, "utf8")).filter((r) => (r.steps || []).some((x) => x.pourG)).map((r) => {
  const last = brews.filter((b) => b.recipeId === r.id && b.grindSettingText).sort((a, c) => c.createdAt.localeCompare(a.createdAt))[0];
  const um = r.grindMicronMin ? `${r.grindMicronMin}~${r.grindMicronMax}μm` : "";
  return {
    id: r.id, name: recipeName(r), type: isIced(r) ? "iced" : "hot", dripper: r.brewer || brews.find((b) => b.recipeId === r.id && b.brewer)?.brewer || "",
    dose: r.doseG, temp: r.waterTempC || "", grind: last ? grind(last) : um,
    steps: r.steps.filter((x) => x.pourG).map((x) => ({ at: x.atSec, g: x.pourG, note: x.note || "" })),
    end: r.steps.find((x) => x.type === "end")?.atSec || null, ice: r.steps.find((x) => x.type === "ice")?.addG || 0, note: r.notes || "", by: r.sourceAuthor || "",
  };
});

writeFileSync(outPath, JSON.stringify({ kind: "ozy-leisipedia", v: 1, exportedAt: new Date().toISOString(), beans: outBeans, brews: outBrews, recipes: outRecipes }));
console.log(`원두 ${outBeans.length}종, 추출 기록 ${outBrews.length}잔, 레시피 ${outRecipes.length}개 → ${outPath}`);
