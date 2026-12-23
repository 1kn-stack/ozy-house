// 레지피디아 원두·브루잉·레시피 목록(JSON)을 OZY HOUSE 가져오기 파일로 바꾼다. 변환 규칙은 assets/core.js의 fromLeisi에 있다.
// 사용: node scripts/leisipedia-export.mjs <beans.json> <brewings.json> <recipes.json> <출력.json>
import { readFileSync, writeFileSync } from "node:fs";
import { fromLeisi } from "../assets/core.js";

const [beansPath, brewsPath, recipesPath, outPath] = process.argv.slice(2);
if (!outPath) { console.error("사용: node scripts/leisipedia-export.mjs <beans.json> <brewings.json> <recipes.json> <출력.json>"); process.exit(1); }
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const out = fromLeisi(read(beansPath), read(brewsPath), read(recipesPath));
writeFileSync(outPath, JSON.stringify(out));
console.log(`원두 ${out.beans.length}종, 추출 기록 ${out.brews.length}잔, 레시피 ${out.recipes.length}개 → ${outPath}`);
