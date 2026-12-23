import * as C from "./core.js";
import { FLAGS } from "./flags.js";
import { LOGOS, logoOf } from "./logos.js";
import "./note-icons.js";
import "./ui-icons.js";
const { num, r1, mmss } = C;
const $ = (s) => document.querySelector(s);
const E = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const n1 = (v) => (v == null ? "" : String(r1(v)));

let db;
const D = { beans: null, all: [], diary: [], settings: {}, recipes: [], cafe: null, user: null };
const S = { tab: "menu", bean: null, taste: "", list: "live", guest: false, oldLog: false, sheet: null, f: {}, busy: false, sent: null, inbox: null, err: "",
  brew: { bean: null, type: "hot", recipe: null, dose: null } };
const TABS = [["menu", "메뉴"], ["beans", "원두"], ["brew", "내리기"], ["log", "기록"], ["recipes", "레시피"]];
const TABI = { menu: "cup", beans: "bag", brew: "dripper", log: "book", recipes: "doc" };
const PUB = [["recipe", "추천 레시피"], ["rating", "내 별점"], ["myNote", "내 한마디"], ["roastDate", "로스팅 날짜"], ["diary", "추출 기록"]];
const PUBDEF = { recipe: false, rating: true, myNote: false, roastDate: true, diary: false };

const isMe = () => !!(D.user && D.cafe && D.user.uid === D.cafe.ownerUid);
const own = () => isMe() && !S.guest;
const see = (k) => own() || !!{ ...PUBDEF, ...((D.cafe && D.cafe.publicFields) || {}) }[k];
const bean = (id) => (D.beans || []).find((b) => b.id === id);
const live = () => D.diary.filter((d) => !d.legacy).sort(C.byRecent);
const cvar = (b) => `style="--g:${C.gradient(b || {})};--gv:${C.gradient(b || {}, "180deg")}"`;
// 그림: 컵노트, 국기, 화면 아이콘
const ico = (n, s = 22) => window.uiIcon(n, s);
const noteI = (n, s) => window.noteIcon(n, (C.tasteOf(n) || {}).cat, s);
const noteChips = (b, s = 24, max = 9, cls = "") => { const l = C.notes(b); return l.length ? `<span class="nts ${cls}${cls && l.some((n) => n.split(" ").some((w) => w.length > 5)) ? " w" : ""}">${l.slice(0, max).map((n) => `<span>${noteI(n, s)}${E(n)}</span>`).join("")}<span class="more" data-n="${l.length}" ${l.length > max ? "" : "hidden"}>+${l.length - max}</span></span>` : ""; };
const flag = (k, s = 22) => (FLAGS[k] ? `<img class="fl" width="${s}" height="${s}" alt="" src="data:image/svg+xml,${encodeURIComponent(FLAGS[k][1])}">` : "");
const flags = (b, s) => C.landsOf(b).map((k) => flag(k, s)).join("");
// 로스터리 로고: 넓은 글자 로고와 네모난 그림 로고가 비슷한 크기로 보이게 넓이를 맞춘다. 로고가 없으면 이름을 쓴다.
const logoSrc = (id) => `/assets/roasteries/${id}.png`;
// 로고 칸(bw × bh)의 크기와 자리는 늘 같고, 로고는 그 한가운데에 놓인다.
function logo(b, bw, bh) {
  const id = logoOf(b.roaster), box = (x) => `<span class="lgb" style="width:${bw}px;height:${bh}px">${x}</span>`;
  if (!id) return box(`<span class="lg-t">${E(b.roaster || "")}</span>`);
  const [w, h] = LOGOS[id][1], k = Math.min(Math.sqrt((bw * bh * 0.62) / (w * h)), bw / w, bh / h);
  return box(`<img class="lg" src="${logoSrc(id)}" width="${Math.round(w * k)}" height="${Math.round(h * k)}" alt="${E(b.roaster)}">`);
}
const tile = (b) => `<span class="tile" ${cvar(b)}>${logo(b, 56, 54)}</span>`;
const tileS = (b) => `<span class="tile s" ${cvar(b)}>${b.roaster ? logo(b, 44, 42) : ico("cup", 24)}</span>`;
const nm = (b) => E(C.bare(b.name)); // 나라는 국기와 함께 따로 보여주므로 이름에서는 뺀다
const land = (b, s) => `<span class="ld">${flags(b, s)}${E(landTxt(b))}</span>`;
// 원두 머리: 로고는 늘 왼쪽, 산지는 늘 오른쪽
const head = (b, w = 112, h = 42, f = 20) => `<span class="hd">${logo(b, w, h)}<span class="land">${land(b, f)}</span></span>`;
const pct = (b) => { const r = num(b.remaining), t = num(b.totalAmount); return r === null || !t ? 100 : Math.max(0, Math.min(100, (r / t) * 100)); };
const gauge = (b) => `<span class="gauge"><i style="height:${pct(b)}%"></i></span>`;
const card = (b, foot) => `${gauge(b)}<span class="bd">${head(b)}<span class="nmb"><h2 class="fit">${nm(b)}</h2></span>${noteChips(b, 24, 6)}${foot}</span>`;
const landTxt = (b) => C.landsOf(b).join(", ") || b.origin || "";
// 연결할 앱 주소는 누구나 읽을 수 있는 DB에 두지 않고 이 기기에만 저장한다
const NIIM = "https://niimbbob.okgo-levelup.chatgpt.site/";
const disk = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} } };
const LINK = disk.get("ozy-link") || {};
function download(o, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 1)], { type: "application/json" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }
const doseOf = (b) => { const l = C.brewsOf(live(), b.id).map((d) => num(d.brewing && d.brewing.dose)).filter(Boolean).slice(0, 5); return l.length ? l.reduce((a, c) => a + c, 0) / l.length : 16; };
const cups = (b) => { const g = num(b.remaining); return g === null ? null : Math.floor(g / doseOf(b)); };
const cupTxt = (b) => { const c = cups(b); return c === null ? "" : c ? `${c}잔 남음` : "한 잔 미만 남음"; };
const typeTxt = (t) => (t === "iced" ? "아이스" : "핫");
const typeTag = (t) => `<span class="${t === "iced" ? "ice" : "hot"}">${typeTxt(t)}</span>`;
const stat = (v, u, l) => `<div>${l}<b>${v}<small>${u}</small></b></div>`;
const wd = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s || "") ? " " + "일월화수목금토"[new Date(s + "T12:00").getDay()] + "요일" : "");
const md = (s) => { const m = /^\d+-(\d+)-(\d+)$/.exec(s || ""); return m ? `${+m[1]}월 ${+m[2]}일` : s || ""; };

let tt;
function toast(m) { const e = $("#toast"); e.textContent = m; e.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("on"), 3200); }
const why = (e) => { console.error(e); const c = e && e.code; toast(c === "permission-denied" ? "저장 권한이 없어요. 다시 로그인해주세요" : c === "unavailable" ? "인터넷 연결을 확인해주세요" : "실패했어요: " + ((e && e.message) || e)); };
async function work(fn, ok) { if (S.busy) return; S.busy = true; paintLayer(); try { const r = await fn(); S.busy = false; if (ok) ok(r); } catch (e) { S.busy = false; paintLayer(); why(e); } }

// ── 메뉴 ──
function vMenu() {
  const all = D.beans.filter((b) => !b.menuHidden || own());
  const on = all.filter((b) => C.phase(b) === "ready" && !b.menuHidden && (num(b.remaining) === null || num(b.remaining) > 0));
  const soon = all.filter((b) => C.phase(b) === "rest" && !b.menuHidden).sort((a, b) => C.readyOn(a).localeCompare(C.readyOn(b)));
  const has = C.TASTE.filter((t) => on.some((b) => C.notes(b).some((n) => C.tasteOf(n) === t)));
  const lands = [...new Set(on.flatMap(C.landsOf))].map((k) => [k, on.filter((b) => C.landsOf(b).includes(k)).length]).sort((a, b) => b[1] - a[1]);
  if (S.taste && !has.some((t) => t.k === S.taste) && !lands.some((l) => l[0] === S.taste)) S.taste = "";
  const show = on.filter((b) => !S.taste || C.landsOf(b).includes(S.taste) || C.notes(b).some((n) => (C.tasteOf(n) || {}).k === S.taste)).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  const chip = (v, l, i) => `<button class="chip" data-a="taste" data-v="${E(v)}" aria-pressed="${S.taste === v}">${i}${E(l)}</button>`;
  const foot = (b) => `<span class="ft">${b.process ? `<span>${E(b.process)}</span>` : ""}${see("rating") && b.rating ? `<span class="st">${E(b.rating)}</span>` : ""}<span>${E(cupTxt(b))}</span></span>`;
  const band = (b) => `<button class="band${b.featured ? " pick" : ""}" ${cvar(b)} data-a="open" data-v="${E(b.id)}">${b.featured ? `<span class="swash"></span><span class="bd">${head(b, 128, 52, 22)}<span class="nmb"><h2 class="fit">${nm(b)}</h2></span>${noteChips(b, 30, 6)}${foot(b)}</span>` : card(b, foot(b))}</button>`;
  const best = show.filter((b) => b.featured), rest = show.filter((b) => !b.featured);
  return `<header class="top"><div><h1 class="brand">${E(D.settings.cafeName || "OZY HOUSE")}</h1><p>${E(D.settings.cafeDesc || "")}</p></div>
    ${isMe() ? `<button class="btn sm" data-a="guest">${S.guest ? "내 화면으로" : "손님 화면"}</button>` : ""}${own() ? `<button class="btn sm sq" data-a="sheet" data-v="settings" aria-label="설정">${ico("gear", 21)}</button>` : ""}
    ${!isMe() ? `<button class="btn sm" data-a="login">로그인</button>` : ""}</header>
  ${on.length > 1 ? `<div class="chips two-rows" role="group" aria-label="맛과 산지로 고르기"><div>${chip("", "전체 " + on.length, "")}${has.map((t) => chip(t.k, t.l, window.noteCategoryIcon(t.cat, 22))).join("")}</div><div>${lands.map(([k, n]) => chip(k, `${k} ${n}`, flag(k))).join("")}</div></div>` : ""}
  ${best.length ? `<h2 class="bands-h">오늘의 추천</h2><div class="bands">${best.map(band).join("")}</div>` : ""}
  ${rest.length ? `<h2 class="bands-h">${best.length ? "다른 원두" : "지금 마실 수 있어요"} <span>${rest.length}</span></h2><div class="bands">${rest.map(band).join("")}</div>` : ""}
  ${!show.length ? `<p class="in mute">지금 마실 수 있는 원두가 없어요.</p>` : ""}
  ${soon.length ? `<section class="sec in"><h2>곧 마실 수 있어요</h2><div class="panel">${soon.map((b) => `<button class="rest" data-a="open" data-v="${E(b.id)}">${tile(b)}<span class="grow"><b>${nm(b)}</b><span class="mute">${land(b, 16)}</span>${noteChips(b, 18, 3)}</span><span class="mute" style="flex:none">${md(C.readyOn(b))}부터</span></button>`).join("")}</div></section>` : ""}`;
}

// 원두 한 줄: 로고, 이름 두 줄, 산지와 양, 남은 양 막대
const beanRow = (b, attr, l, g, bar, end = "") => `<button class="bean${end ? " ckd" : ""}" ${cvar(b)} ${attr}>${tile(b)}<span class="bb"><span class="nmb"><b class="fit">${nm(b)}</b></span><span class="mute">${l}</span><span class="mt num">${bar ? `<span class="bar"><span style="width:${pct(b)}%"></span></span>` : ""}<span>${g}</span></span></span>${end}</button>`;
// ── 원두 ──
function vBeans() {
  const g = { ready: [], rest: [], empty: [], old: [] };
  for (const b of D.beans) g[C.phase(b)].push(b);
  const last = (b) => (C.brewsOf(D.diary, b.id).sort(C.byRecent)[0] || {}).date || b.emptyDate || b.startDate || "";
  g.empty.sort((a, b) => last(b).localeCompare(last(a))); g.old.sort((a, b) => last(b).localeCompare(last(a)));
  g.ready.sort((a, b) => (num(a.remaining) ?? 1e9) - (num(b.remaining) ?? 1e9));
  const used = (b) => { const n = C.brewsOf(D.diary, b.id).length; return `${b.rating ? `<span class="st">${E(b.rating)}</span> ` : ""}${n ? n + "잔 내림" : ""}`; };
  const row = (b) => { const r = num(b.remaining), d = C.daysFrom(b.roastDate), p = C.phase(b), lv = p === "ready" || p === "rest";
    return beanRow(b, `data-a="open" data-v="${E(b.id)}"`, `${land(b, 16)}${lv && d !== null ? (p === "rest" ? ` ${md(C.readyOn(b))}부터` : ` 로스팅 ${d}일째`) : ""}`, lv ? (r !== null ? `${n1(r)}g${cups(b) ? `, ${cups(b)}잔` : ""}` : "") : used(b), lv && r !== null && num(b.totalAmount)); };
  const sum = [...g.ready, ...g.rest].reduce((s, b) => s + (num(b.remaining) || 0), 0);
  const sec = (h, l) => (l.length ? `<section class="sec in"><h2>${h}</h2><div class="panel">${l.map(row).join("")}</div></section>` : "");
  return `<header class="top"><div><h1>원두</h1><p>${g.ready.length + g.rest.length}종, 모두 ${n1(sum)}g 남았어요</p></div><button class="btn main sm" data-a="newBean">원두 추가</button></header>
  <div class="chips">${[["live", "있는 원두"], ["empty", "다 쓴 원두 " + g.empty.length], ...(g.old.length ? [["old", "지난 원두 " + g.old.length]] : [])].map(([k, l]) => `<button class="chip" data-a="list" data-v="${k}" aria-pressed="${S.list === k}">${l}</button>`).join("")}</div>
  ${S.list === "live" ? sec("지금 마시기 좋아요", g.ready) + sec("디개싱 중", g.rest) + (!g.ready.length && !g.rest.length ? `<p class="in mute">원두를 추가하면 메뉴에 올라가요.</p>` : "") : `<div class="in">${g[S.list].length ? `<div class="panel">${g[S.list].map(row).join("")}</div>` : `<p class="mute">아직 없어요.</p>`}</div>`}
  <section class="sec in"><h2>님뽑 라벨</h2><p class="mute">님뽑 백업 파일로 원두 정보를 주고받아요.</p><div class="two" style="margin-top:12px"><label class="btn sm" style="margin:0;color:inherit;position:relative">님뽑에서 가져오기<input type="file" accept=".json,application/json" id="niim" class="over"></label><button class="btn sm" data-a="niimAll">님뽑으로 모두 보내기</button></div></section>`;
}

const logName = (d) => C.bare(d.beanName || (d.cups || []).map((c) => c.beanName).filter(Boolean).join(", ") || "커피");
// 기록 한 줄. name이 있으면 원두를 함께 보여주고, 없으면(원두 상세) 날짜를 앞세운다.
function logRow(d, name) {
  const b = d.brewing || {}, f = C.FEEL.find((x) => x.k === d.feel), o = bean(d.beanId) || { name: d.beanName || "" }, g = C.sumUsed([d]), mine = own();
  const v = [g && `원두 ${n1(g)}g`, num(b.water) && `물 ${n1(num(b.water))}g`, num(b.temp) && n1(num(b.temp)) + "°C", C.secs(b.time) && b.time].filter(Boolean);
  const by = [b.recipeName, b.method, b.grindNote].filter(Boolean).join(", "), say = [f && f.l, d.note].filter(Boolean).join(". ");
  return `<button class="log" ${mine ? `data-a="editLog" data-v="${E(d.id)}"` : "disabled style=opacity:1"}>${name ? tileS(o) : ""}<span class="lb"><span class="t"><b>${name ? E(logName(d)) : `${md(d.date)} ${typeTag(d.brewType)}`}</b><span class="lr">${d.rating ? `<span class="st">${E(d.rating)}</span>` : mine && !say && !d.legacy ? `<u>맛 적기</u>` : ""}</span></span>
    <span class="fx num">${name ? typeTag(d.brewType) : ""}${v.map((x) => `<span>${E(x)}</span>`).join("")}</span>
    ${by ? `<span class="mute">${E(by)}</span>` : ""}${say ? `<span class="nt">${E(say)}</span>` : ""}</span></button>`;
}

function vBean(b) {
  const p = C.phase(b), log = C.brewsOf(D.diary, b.id).sort(C.byRecent), r = num(b.remaining), t = num(b.totalAmount), R = b.recipe || {};
  const info = [["로스터리", b.roaster], ["원산지", [b.origin, b.region].filter(Boolean).join(" ")], ["농장", b.producer], ["품종", b.variety], ["고도", b.altitude], ["가공", b.process], ["로스팅", [b.roastLevel, see("roastDate") && b.roastDate && md(b.roastDate)].filter(Boolean).join(", ")]].filter((x) => x[1]);
  const rec = ["hot", "iced"].map((k) => [k, C.rankRecipes(D.recipes, live(), b.id, k)[0]]).filter((x) => x[1] && x[1].here);
  const oldRec = (k) => { const x = typeof R[k] === "object" && R[k]; return x && (x.pour || x.beans) ? `<p style="margin-top:8px"><b>${typeTxt(k)}</b> ${E([x.beans, x.waterTemp, x.grind, x.pour].filter(Boolean).join(" · "))}</p>` : ""; };
  const rates = log.filter((d) => d.rating);
  return `<article><div class="hero" ${cvar(b)}><button class="back" data-a="back">${ico("back", 18)}${S.tab === "beans" ? "원두" : S.tab === "log" ? "기록" : "메뉴"}</button></div>
  <div class="in info">${head(b, 132, 56, 22)}<h1>${nm(b)}</h1>${noteChips(b, 46, 9, "lg-n")}${b.tagline ? `<p class="tag">${E(b.tagline)}</p>` : ""}</div>
  <div class="in">
    <div class="sec">${own() ? (p === "ready" || p === "rest" ? `<button class="btn main wide" data-a="brewThis" data-v="${E(b.id)}">${ico("dripper")}이 원두로 내리기</button><button class="btn wide" style="margin-top:10px" data-a="niimOne">${ico("tag")}님뽑 라벨 만들기</button>${p === "rest" ? `<p class="mute" style="margin-top:8px">${md(C.readyOn(b))}까지 디개싱 중인 원두예요. 지금 내려도 괜찮아요.</p>` : ""}` : "")
      : p === "ready" ? `<button class="btn main wide" data-a="sheet" data-v="order">이걸로 마실래요</button>` : p === "rest" ? `<p>${md(C.readyOn(b))}부터 마실 수 있어요.</p>` : `<p>다 마신 원두예요.</p>`}</div>
    ${own() && r !== null && p !== "empty" && p !== "old" ? `<div class="sec panel pad"><div class="stats num">${t ? stat(n1(t), "g", "산 양") + stat(n1(Math.max(0, t - r)), "g", "쓴 양") : ""}${stat(n1(r), "g", "남은 양")}</div>${t ? `<div class="bar" ${cvar(b)}><span style="width:${pct(b)}%"></span></div>` : ""}
      <p class="mute" style="margin-top:12px">${r <= 0 ? `남은 원두가 없어요. 아래 "다 썼어요"를 누르면 다 쓴 원두로 옮겨요.` : cups(b) ? `한 잔에 ${n1(doseOf(b))}g씩 쓰면 ${cups(b)}잔 더 내릴 수 있어요.` : "한 잔을 내리기에는 조금 부족해요."}</p></div>` : ""}
    ${(b.rating && see("rating")) || (b.myNote && see("myNote")) ? `<div class="sec"><h2>${b.rating && see("rating") ? `<span class="st">${E(b.rating)}</span>` : "한마디"}</h2>${see("myNote") ? `<p class="say">${E(b.myNote)}</p>` : ""}</div>` : ""}
    <div class="sec"><h2>원두 정보</h2><div class="panel pad"><dl>${info.map((x) => `<dt>${x[0]}</dt><dd>${E(x[1])}</dd>`).join("")}</dl></div></div>
    ${see("recipe") && (rec.length || oldRec("hot") || oldRec("iced")) ? `<div class="sec"><h2>레시피</h2>${rec.length ? rec.map(([k, x]) => `<button class="opt" ${own() ? `data-a="brewThis" data-v="${E(b.id)}" data-t="${k}" data-r="${E(x.id)}"` : "disabled style=opacity:1"}><span><b>${E(x.name)}</b><span class="mute">원두 ${n1(x.dose)}g · 물 ${n1(C.water(x))}g · ${E(x.temp)}${x.ice ? ` · 얼음 ${n1(x.ice)}g` : ""}</span></span>${typeTag(k)}</button>`).join("") : `${R.dripper ? `<p>${E(R.dripper)}</p>` : ""}${oldRec("hot")}${oldRec("iced")}`}</div>` : ""}
    ${(b.guestNotes || []).length ? `<div class="sec"><h2>손님 한마디</h2>${b.guestNotes.map((g) => `<p style="margin-top:8px">${E(g.note || g.text || "")} <span class="mute">${E(g.name || "")}</span></p>`).join("")}</div>` : ""}
    ${see("diary") && log.length ? `<div class="sec"><h2>내린 기록</h2><p class="mute" style="margin:-6px 0 12px">${log.length}잔 내리면서 원두 ${n1(C.sumUsed(log, b.id))}g을 썼어요.${rates.length ? ` 평균 ★ ${n1(rates.reduce((s, d) => s + d.rating, 0) / rates.length)}` : ""}</p><div class="panel">${log.slice(0, 20).map((d) => logRow(d)).join("")}</div></div>` : ""}
    ${own() ? `<div class="sec"><h2>관리</h2>${p === "ready" || p === "rest" ? `<div class="panel"><button class="sw" role="switch" aria-checked="${!b.menuHidden}" data-a="flag" data-v="menuHidden">메뉴에 보이기<u></u></button><button class="sw" role="switch" aria-checked="${!!b.featured}" data-a="flag" data-v="featured">오늘의 추천<u></u></button></div>` : ""}
      <div class="row wrap" style="margin-top:16px"><button class="btn sm" data-a="editBean">정보 수정</button><button class="btn sm" data-a="flag" data-v="status">${p === "ready" || p === "rest" ? "다 썼어요" : "다시 꺼내기"}</button><button class="btn sm danger" data-a="sheet" data-v="delBean">삭제</button></div></div>` : ""}
  </div></article>`;
}

// ── 내리기 ──
function brewNow() {
  const w = S.brew, list = D.beans.filter((b) => ["ready", "rest"].includes(C.phase(b)));
  if (!w.bean || !list.some((b) => b.id === w.bean)) { const l = live().find((d) => list.some((b) => b.id === d.beanId)); w.bean = l ? l.beanId : (list[0] || {}).id || null; }
  const rs = C.rankRecipes(D.recipes, live(), w.bean, w.type);
  const r = rs.find((x) => x.id === w.recipe) || rs[0] || null;
  if (r && w.for !== r.id) { w.dose = r.dose; w.for = r.id; }
  const past = w.bean ? C.brewsOf(live(), w.bean).filter((d) => C.isIced(d) === (w.type === "iced")) : [];
  const same = r ? past.filter((d) => C.usedRecipe(d, r)) : past;
  const grind = ((same.find((d) => d.brewing && d.brewing.grindNote) || {}).brewing || {}).grindNote || (r && r.grind) || "";
  return { list, rs, r, b: bean(w.bean), last: same[0], grind, plan: r && C.plan(r, w.dose) };
}
const pours = (p) => `<ol class="pours num"><li class="ph"><span>시작</span><span>붓는 물</span><span></span><span>저울 눈금</span></li>${p.steps.map((s) => `<li><span>${mmss(s.at)}</span><span>+${s.g}g</span><span class="pb"><i class="was" style="width:${((s.to - s.g) / p.total) * 100}%"></i><i style="left:${((s.to - s.g) / p.total) * 100}%;width:${(s.g / p.total) * 100}%"></i></span><span>${s.to}g</span></li>`).join("")}<li><span>${mmss(p.end)}</span><span class="mute" style="grid-column:2/-1;text-align:start;font-weight:400">다 내려옴</span></li></ol>${p.ice ? `<p class="mute">서버에 얼음 ${p.ice}g을 먼저 담아두세요.</p>` : ""}`;
function vBrew() {
  const w = S.brew, { list, rs, r, b, last, grind, plan: p } = brewNow();
  if (!list.length) return `<header class="top"><h1>내리기</h1></header><p class="in">원두가 있어야 내릴 수 있어요.</p><div class="in sec"><button class="btn main" data-a="newBean">원두 추가</button></div>`;
  const feel = last && C.FEEL.find((f) => f.k === last.feel), left = num(b.remaining);
  const sent = S.sent && bean(S.sent.beanId) ? S.sent : null, href = r && LINK.pour ? C.pourLink(LINK.pour, b, r) : "";
  return `<div ${cvar(b)}><header class="top"><h1>내리기</h1></header><div class="in">
    ${sent ? `<div class="tip" style="margin-bottom:16px"><b>POUR PACER로 보낸 커피</b><p>${E(bean(sent.beanId).name)}, ${E(sent.recipeName)}</p><div class="row wrap" style="margin-top:12px"><button class="btn main sm" data-a="logSent">다 내렸어요, 기록하기</button><button class="btn sm" data-a="dropSent">안 내렸어요</button></div></div>` : ""}
    <button class="band card" data-a="sheet" data-v="pickBean">${card(b, `<span class="ft">${left !== null ? `<span>${n1(left)}g 남음</span>` : ""}<span style="text-decoration:underline;text-underline-offset:4px">원두 바꾸기</span></span>`)}</button>
    <div class="seg" style="margin-top:14px"><button data-a="btype" data-v="hot" aria-pressed="${w.type === "hot"}">핫</button><button data-a="btype" data-v="iced" aria-pressed="${w.type === "iced"}">아이스</button></div>
    ${!r ? `<div class="sec"><p>${typeTxt(w.type)} 레시피가 아직 없어요.</p><button class="btn main" style="margin-top:14px" data-a="newRecipe" data-v="${w.type}">레시피 만들기</button></div>` : `
    <button class="opt" data-a="sheet" data-v="pickRecipe" style="margin-top:14px"><span><b>${E(r.name)}</b><span class="mute">${r.here ? `이 원두로 ${r.here}번 내렸어요` : r.all ? `다른 원두로 ${r.all}번 내렸어요` : "처음 쓰는 레시피예요"}</span></span>${rs.length > 1 ? `<span class="link" style="line-height:44px;flex:none">바꾸기</span>` : ""}</button>
    ${feel ? `<p class="tip" style="margin-top:14px">${E(feel.tip)}.</p>` : ""}
    <div class="panel pad" style="margin-top:10px"><div class="dose"><button data-a="dose" data-v="-0.5" aria-label="원두 0.5g 줄이기">−</button><output class="num">${n1(w.dose)}<small>g</small></output><button data-a="dose" data-v="0.5" aria-label="원두 0.5g 늘리기">+</button></div>
    ${left === null ? "" : left < w.dose ? `<p class="hot" style="text-align:center;margin-top:6px">남은 원두가 ${n1(left)}g이라 부족해요.</p>` : `<p class="mute" style="text-align:center;margin-top:6px">내리고 나면 ${n1(left - w.dose)}g 남아요</p>`}
    <dl style="margin-top:18px;padding-top:18px;border-top:1px solid var(--line)"><dt>물</dt><dd>${p.total}g, ${E(r.temp || "온도 미정")}</dd>${grind ? `<dt>분쇄도</dt><dd>${E(grind)}</dd>` : ""}${r.dripper ? `<dt>드리퍼</dt><dd>${E(r.dripper)}</dd>` : ""}</dl></div>
    ${href ? `<a class="btn main wide big" href="${E(href)}" target="_blank" rel="noopener" data-a="pour">${ico("dripper", 24)}POUR PACER로 내리기</a>` : `<button class="btn main wide big" data-a="sheet" data-v="link">${ico("dripper", 24)}POUR PACER 연결하기</button>`}
    <div class="sec"><h2>붓는 순서</h2><div class="panel pad">${pours(p)}</div></div>
    <button class="link" style="margin-top:6px" data-a="justLog">POUR PACER 없이 기록만 하기</button>`}
  </div></div>`;
}
function finishForm(r, x = {}) { S.f = { date: C.today(), beanId: r.beanId, type: r.type, dose: n1(r.dose), water: r.water ? n1(r.water) : "", time: r.time ? mmss(r.time) : "", grind: r.grind || "", temp: r.temp ?? "", recipeId: r.recipeId || "", recipeName: r.recipeName || "", dripper: r.dripper || "", rating: 0, feel: "", note: "", ...x }; S.sheet = "log"; paintLayer(); }
// POUR PACER가 돌려준 결과로 기록 창을 채운다. 저장은 직접 확인하고 누른다.
function takeInbox() {
  if (!S.inbox || !own() || !D.beans || S.sheet) return;
  let j; const t = S.inbox; S.inbox = null; disk.set("ozy-in", null);
  try { j = C.readPour(t); } catch (_) { return toast("POUR PACER 결과를 읽지 못했어요"); }
  if (j.key && D.diary.some((d) => d.pourKey === j.key)) return toast("이미 저장한 기록이에요");
  const sent = S.sent || {}, b = D.beans.find((x) => String(x.leisiId || "") === j.bean && j.bean) || bean(sent.beanId) || bean(brewNow().b && brewNow().b.id); if (!b) return toast("원두를 먼저 추가해주세요");
  const r = D.recipes.find((x) => [x.id, "ozy-" + x.id, x.id.replace(/^leisi-r-/, "leisi-")].includes(j.recipe)) || D.recipes.find((x) => x.id === sent.recipeId) || {};
  finishForm({ beanId: b.id, type: r.type || sent.type || "hot", dose: j.dose || sent.dose || r.dose || null, water: j.water, time: j.time, temp: j.temp ?? num(r.temp), grind: sent.beanId === b.id ? sent.grind : r.grind, recipeId: r.id, recipeName: r.name || j.recipeName, dripper: r.dripper }, { date: j.date, rating: j.rating, pour: true, pourKey: j.key });
}

// ── 기록 · 레시피 ──
const ym = (m, y) => (m.slice(0, 4) === y ? "" : m.slice(0, 4) + "년 ") + +m.slice(5) + "월";
function vLog() {
  const all = live(), now = C.today().slice(0, 7), y = now.slice(0, 4), old = D.diary.filter((d) => d.legacy).sort(C.byRecent);
  const months = [...new Set([now, ...all.map((d) => (d.date || "").slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m))])].sort().reverse();
  if (!months.includes(S.month)) S.month = now;
  const l = all.filter((d) => (d.date || "").startsWith(S.month)), show = l.slice(0, S.more || 40), M = ym(S.month, y), by = C.usedByBean(l), top = S.allUsed ? by : by.slice(0, 3);
  const have = D.beans.filter((b) => ["ready", "rest"].includes(C.phase(b)) && num(b.remaining) > 0), left = have.reduce((s, b) => s + num(b.remaining), 0);
  const dayTxt = (t) => (t === C.today() ? "오늘" : ((t || "").slice(0, 4) !== y ? (t || "").slice(0, 4) + "년 " : "") + md(t) + wd(t));
  const group = (a, src) => [...new Set(a.map((d) => d.date))].map((t) => { const all = src.filter((x) => x.date === t), g = C.sumUsed(all);
    return `<div class="day"><h3>${dayTxt(t)}</h3><span class="mute num">${all.length}잔${g ? `, 원두 ${n1(g)}g 씀` : ""}</span></div><div class="panel">${a.filter((d) => d.date === t).map((d) => logRow(d, true)).join("")}</div>`; }).join("");
  const use = (x) => { const b = bean(x.id) || { name: x.name }, r = num(b.remaining), p = b.id && C.phase(b), on = p === "ready" || p === "rest";
    return `<button class="use" ${b.id ? `data-a="open" data-v="${E(b.id)}"` : "disabled style=opacity:1"}>${tileS(b)}<span class="grow"><b>${b.name ? nm(b) : "이름 없는 원두"}</b><span class="mute">${on && r !== null ? `지금 ${n1(r)}g 남음` : b.id ? "다 쓴 원두" : ""}</span></span><span class="g num">${n1(x.g)}g<small>${x.n}잔에 씀</small></span></button>`; };
  return `<header class="top"><div><h1>기록</h1><p>지금까지 ${all.length}잔 내렸어요</p></div></header>
  ${months.length > 1 ? `<div class="chips" role="group" aria-label="달 고르기">${months.map((m) => `<button class="chip" data-a="month" data-v="${m}" aria-pressed="${S.month === m}">${m === now ? "이번 달" : ym(m, y)}</button>`).join("")}</div>` : ""}
  <div class="in"><div class="panel pad"><div class="stats num">${stat(l.length, "잔", M + " 커피")}${stat(n1(Math.round(C.sumUsed(l))), "g", M + " 원두")}${stat(new Set(l.map((d) => d.date)).size, "일", "내린 날")}</div></div>
  <button class="tip row sb" style="width:100%;margin-top:10px" data-a="tab" data-v="beans"><span>지금 남은 원두</span><b class="num">${have.length}종, ${n1(left)}g</b></button>
  ${by.length ? `<section class="sec"><h2>${M}에 쓴 원두</h2><div class="panel">${top.map(use).join("")}</div>${by.length > 3 ? `<button class="link" data-a="allUsed">${S.allUsed ? "접기" : `나머지 ${by.length - 3}종 보기`}</button>` : ""}</section>` : ""}
  <section class="sec"><h2>${M}에 내린 커피</h2>${group(show, l) || `<p class="mute">${all.length ? "이 달에는 내린 커피가 없어요." : "커피를 내리면 여기에 쌓여요."}</p>`}${l.length > show.length ? `<button class="btn wide" style="margin-top:20px" data-a="more">${l.length - show.length}잔 더 보기</button>` : ""}</section>
  ${old.length ? `<button class="btn wide" style="margin-top:28px" data-a="oldLog">지난 일기 ${old.length}개 ${S.oldLog ? "접기" : "보기"}</button>${S.oldLog ? group(old, old) : ""}` : ""}</div>`;
}
function vRecipes() {
  // 붓기 막대: 칸의 너비가 그때 붓는 물의 양이다
  const rhythm = (r) => `<span class="rhy num">${r.steps.map((x) => `<i style="flex:${num(x.g) || 1} 1 0">${n1(num(x.g))}</i>`).join("")}</span>`;
  const sec = (k) => { const l = C.rankRecipes(D.recipes, live(), null, k); return l.length ? `<section class="sec in"><h2>${typeTxt(k)}</h2><div class="panel">${l.map((r) => `<button class="rec" data-a="recipe" data-v="${E(r.id)}"><span class="t"><b>${E(r.name)}</b><span class="mute">${r.all ? r.all + "잔 내림" : ""}</span></span><span class="mute num">${E([`원두 ${n1(r.dose)}g`, `물 ${n1(C.water(r))}g`, r.ice && `얼음 ${n1(r.ice)}g`, r.temp, r.dripper].filter(Boolean).join(", "))}</span>${rhythm(r)}</button>`).join("")}</div></section>` : ""; };
  return `<header class="top"><div><h1>레시피</h1><p>${D.recipes.length}개</p></div><button class="btn main sm" data-a="newRecipe" data-v="hot">레시피 만들기</button></header>${sec("hot")}${sec("iced")}${D.recipes.length ? "" : `<p class="in mute">레시피를 만들거나 설정에서 레지피디아 파일을 가져오세요.</p>`}`;
}

// ── 시트 ──
const F = (k, l, o = {}) => `<label for="f-${k}">${l}</label><input id="f-${k}" data-f="${k}" value="${E(S.f[k])}" ${o.n ? 'inputmode="decimal"' : ""} ${o.d ? 'type="date"' : ""} placeholder="${E(o.p || "")}" autocomplete="off">`;
const Tx = (k, l) => `<label for="f-${k}">${l}</label><textarea id="f-${k}" data-f="${k}">${E(S.f[k])}</textarea>`;
const Sel = (k, l, v) => `<label for="f-${k}">${l}</label><select id="f-${k}" data-f="${k}">${[...v, ...(v.includes(S.f[k]) || !S.f[k] ? [] : [S.f[k]])].map((x) => `<option ${S.f[k] === x ? "selected" : ""}>${E(x)}</option>`).join("")}</select>`;
const save = (a, l = "저장", x = "닫기") => `<div class="two" style="margin-top:22px"><button class="btn" data-a="close">${x}</button><button class="btn main" data-a="${a}" ${S.busy ? "disabled" : ""}>${S.busy ? "저장하는 중" : l}</button></div>`;
const stars = () => `<div class="stars" role="group" aria-label="별점">${[1, 2, 3, 4, 5].map((i) => `<button data-a="star" data-v="${i}" class="${i <= S.f.rating ? "on" : ""}" aria-label="${i}점" aria-pressed="${S.f.rating === i}">★</button>`).join("")}</div>`;
const SHEETS = {
  pickBean: () => `<h2>어떤 원두로 내릴까요</h2>${D.beans.filter((b) => ["ready", "rest"].includes(C.phase(b))).map((b) => beanRow(b, `data-a="setBean" data-v="${E(b.id)}"`, `${land(b, 16)}${C.phase(b) === "rest" ? " 디개싱 중" : ""}`, num(b.remaining) !== null ? n1(num(b.remaining)) + "g" : "", num(b.remaining) !== null && num(b.totalAmount))).join("")}`,
  pickRecipe: () => { const { rs, r } = brewNow(); return `<h2>레시피 고르기</h2>${rs.map((x) => `<button class="opt" data-a="setRecipe" data-v="${E(x.id)}" aria-pressed="${r.id === x.id}"><span><b>${E(x.name)}</b><span class="mute">원두 ${n1(x.dose)}g · 물 ${n1(C.water(x))}g · ${E(x.temp || "")}</span></span><span class="mute" style="flex:none">${x.here ? `이 원두 ${x.here}번` : x.all ? `${x.all}번` : ""}</span></button>`).join("")}`; },
  log: () => { const f = S.f, multi = (f.cups || []).length > 1; return `<h2>${f.id ? "기록 자세히" : "맛은 어땠나요"}</h2>${f.id ? `<div class="row" style="margin-bottom:14px">${tileS(f.b)}<span class="grow"><b>${E(f.title)}</b><br><span class="mute">${land(f.b, 16)} ${typeTag(f.type)}</span></span></div>` : `<label for="f-beanId" style="margin-top:0">원두</label><select id="f-beanId" data-f="beanId">${D.beans.filter((b) => b.id === f.beanId || ["ready", "rest"].includes(C.phase(b))).map((b) => `<option value="${E(b.id)}" ${b.id === f.beanId ? "selected" : ""}>${E(b.name)}</option>`).join("")}</select><p style="height:14px"></p>`}${stars()}
    <div class="chips flat" style="margin-top:12px">${C.FEEL.map((x) => `<button class="chip" data-a="feel" data-v="${x.k}" aria-pressed="${f.feel === x.k}">${x.l}</button>`).join("")}</div>${Tx("note", "한마디")}
    ${multi ? `<p class="mute" style="margin-top:14px">여러 잔을 한 번에 적은 기록이라 원두량은 고칠 수 없어요.</p>` : `<div class="g3"><div>${F("dose", "쓴 원두 g", { n: 1 })}</div><div>${F("water", "부은 물 g", { n: 1 })}</div><div>${F("time", "시간", { p: "2:10" })}</div></div>`}
    <div class="g2"><div>${F("grind", "분쇄도")}</div><div>${F("temp", "물 온도 °C", { n: 1 })}</div></div>${F("date", "날짜", { d: 1 })}
    ${f.recipeName ? `<p class="mute" style="margin-top:14px">${E([f.recipeName, f.dripper].filter(Boolean).join(", "))}</p>` : ""}${f.id ? "" : `<p class="mute" style="margin-top:8px">저장하면 쓴 원두만큼 남은 양이 줄어요.</p>`}${f.id && !f.stock ? `<p class="mute" style="margin-top:8px">${f.leisiId ? "레지피디아에서 이미 차감된 기록이라" : "예전 기록이라"} 고쳐도 남은 양은 바뀌지 않아요.</p>` : ""}
    ${save("saveLog", "저장", f.id ? "닫기" : "기록 안 함")}${f.id ? `<button class="link hot" data-a="${f.ask ? "delLog" : "ask"}" ${S.busy ? "disabled" : ""}>${f.ask ? "한 번 더 누르면 지워져요" : "이 기록 지우기"}</button>` : ""}`; },
  bean: () => { const f = S.f; return `<h2>${f.id ? "원두 정보" : "원두 추가"}</h2>${f.id ? "" : `<label class="btn wide" style="margin:0;color:inherit;position:relative">${S.scan ? "사진을 읽고 있어요" : "봉투나 카드 사진으로 채우기"}<input type="file" accept="image/*" id="scan" ${S.scan ? "disabled" : ""} style="position:absolute;inset:0;opacity:0;margin:0;height:100%"></label>`}
    ${F("name", "이름")}<div class="g2"><div>${F("roaster", "로스터")}</div><div>${F("origin", "원산지")}</div><div>${F("region", "지역")}</div><div>${F("producer", "농장")}</div><div>${F("variety", "품종")}</div><div>${F("altitude", "고도")}</div><div>${Sel("process", "가공", ["", "워시드", "내추럴", "허니", "무산소", "카보닉 마세라시옹", "웻헐드"])}</div><div>${Sel("roastLevel", "배전도", ["", "라이트", "미디엄라이트", "미디엄", "미디엄다크", "다크"])}</div></div>
    ${F("flavor", "컵노트", { p: "쉼표로 나눠 적기" })}<div class="g2"><div>${F("roastDate", "로스팅 날짜", { d: 1 })}</div><div>${F("degasDays", "디개싱 일수", { n: 1 })}</div><div>${F("totalAmount", "산 양 g", { n: 1 })}</div><div>${F("remaining", "남은 양 g", { n: 1, p: f.id ? "" : "비우면 산 양" })}</div></div>
    <label>내 별점</label>${stars()}${Tx("myNote", "내 한마디")}${save("saveBean")}`; },
  recipeView: () => { const r = D.recipes.find((x) => x.id === S.f.id); if (!r) return ""; const p = C.plan(r, r.dose); return `<h2>${E(r.name)}</h2><dl><dt>원두</dt><dd>${n1(r.dose)}g ${typeTag(r.type)}</dd><dt>물</dt><dd>${p.total}g, ${E(r.temp || "온도 미정")}</dd>${r.grind ? `<dt>분쇄도</dt><dd>${E(r.grind)}</dd>` : ""}${r.dripper ? `<dt>드리퍼</dt><dd>${E(r.dripper)}</dd>` : ""}${r.by ? `<dt>만든 곳</dt><dd>${E(r.by)}</dd>` : ""}</dl>
    <div style="margin-top:20px">${pours(p)}</div>${r.note ? `<p class="mute" style="white-space:pre-line;margin-top:12px">${E(r.note)}</p>` : ""}
    <button class="btn main wide" style="margin-top:22px" data-a="brewRecipe">이 레시피로 내리기</button><div class="row wrap" style="margin-top:10px"><button class="btn sm" data-a="editRecipe">고치기</button><button class="btn sm" data-a="copyRecipe">복사해서 새로 만들기</button><button class="btn sm danger" data-a="${S.f.ask ? "delRecipe" : "ask"}">${S.f.ask ? "한 번 더 누르면 지워져요" : "지우기"}</button></div>`; },
  recipe: () => { const f = S.f; return `<h2>${f.id ? "레시피 고치기" : "새 레시피"}</h2><div class="seg"><button data-a="ftype" data-v="hot" aria-pressed="${f.type === "hot"}">핫</button><button data-a="ftype" data-v="iced" aria-pressed="${f.type === "iced"}">아이스</button></div>${F("name", "이름")}
    <div class="g2"><div>${F("dose", "원두 g", { n: 1 })}</div><div>${F("temp", "물 온도", { p: "93°C" })}</div><div>${F("grind", "분쇄도")}</div><div>${F("dripper", "드리퍼")}</div></div>
    <h3 style="margin-top:22px">붓는 순서</h3>${f.steps.map((s, i) => `<div class="stp"><div><label for="at${i}">시작 시간</label><input id="at${i}" data-s="${i}" data-k="at" value="${E(s.at)}" placeholder="0:30"></div><div><label for="g${i}">붓는 물 g</label><input id="g${i}" data-s="${i}" data-k="g" inputmode="decimal" value="${E(s.g)}"></div><button class="btn sm" style="padding:0;min-height:48px" data-a="rmStep" data-v="${i}" aria-label="${i + 1}번째 붓기 빼기">✕</button></div>`).join("")}
    <button class="btn sm" style="margin-top:12px" data-a="addStep">붓기 추가</button><div class="g2"><div>${F("end", "다 내려오는 시간", { p: "2:10" })}</div>${f.type === "iced" ? `<div>${F("ice", "얼음 g", { n: 1 })}</div>` : ""}</div>${save("saveRecipe")}`; },
  order: () => `<h2>어떻게 드릴까요</h2><div class="two"><button class="btn" style="min-height:72px" data-a="order" data-v="hot">따뜻하게</button><button class="btn" style="min-height:72px" data-a="order" data-v="iced">아이스로</button></div>`,
  link: () => `<h2>POUR PACER 연결</h2><p>POUR PACER를 열었을 때 주소창에 보이는 주소를 붙여 넣어주세요. 이 기기에만 저장돼요.</p>${F("pour", "POUR PACER 주소", { p: "https://" })}${save("saveLink", "연결")}`,
  niim: () => { const l = S.f.ids.map(bean).filter(Boolean), one = l.length === 1; return `<h2>${one ? "님뽑 라벨 만들기" : `원두 ${l.length}종 보내기`}</h2>${one ? `<div class="band card" ${cvar(l[0])}>${card(l[0], "")}</div>` : ""}
    ${one && LINK.niim ? `<a class="btn main wide big" href="${E(NIIM + "#ozy=" + C.b64(C.toLabel(l[0])))}" target="_blank" rel="noopener" data-a="close">님뽑에서 열기</a><button class="link" data-a="niimFile">파일로 보내기</button>` : `<ol class="how"><li>아래에서 라벨 파일을 받아요.</li><li>님뽑 맨 위 "가져오기"를 눌러 그 파일을 골라요.</li><li>${one ? "편집 화면에 이 원두가 채워져요." : "내 원두 보관함에 모두 들어가요. 이미 있는 원두는 건너뛰어요."}</li></ol><p class="mute" style="margin-top:12px">님뽑에서 편집하던 라벨은 ${one ? "이 원두로" : "첫 번째 원두로"} 바뀌어요.</p>
    <button class="btn main wide big" data-a="niimFile">라벨 파일 받기</button><a class="btn wide" style="margin-top:10px" href="${NIIM}" target="_blank" rel="noopener">님뽑 열기</a>`}`; },
  niimIn: () => { const l = S.f.list, n = l.filter((x) => x.on).length; return `<h2>님뽑에서 가져오기</h2>${l.map((x, i) => beanRow(x.b, `data-a="niimPick" data-v="${i}" role="checkbox" aria-checked="${x.on}"`, E(x.dup ? "이미 있어요" : x.b.roaster || ""), x.b.totalAmount ? n1(x.b.totalAmount) + "g" : "", false, `<span class="ck">${x.on ? ico("check", 20) : ""}</span>`)).join("")}<button class="btn main wide big" data-a="niimSave" ${n && !S.busy ? "" : "disabled"}>${S.busy ? "가져오는 중" : n ? `${n}종 가져오기` : "가져올 원두를 골라주세요"}</button>`; },
  delBean: () => { const b = bean(S.bean); return `<h2>이 원두를 지울까요?</h2><p>${E(b.name)}</p><p class="mute" style="margin-top:8px">원두 정보가 완전히 지워지고 되돌릴 수 없어요. 내린 기록은 남아요. 다 마신 거라면 "다 썼어요"를 쓰세요.</p><div class="two" style="margin-top:22px"><button class="btn" data-a="close">그대로 두기</button><button class="btn danger" data-a="delBean">지우기</button></div>`; },
  settings: () => { const pf = { ...PUBDEF, ...(D.cafe.publicFields || {}) }, i = S.imp, first = !D.beans.some((b) => /^leisi-/.test(b.id)); return `<h2>설정</h2>${F("cafeName", "카페 이름")}${F("cafeDesc", "소개 한 줄")}<button class="btn sm" style="margin-top:12px" data-a="saveCafe">이름 저장</button>
    <h3 style="margin-top:28px">손님에게 보이기</h3>${PUB.map(([k, l]) => `<button class="sw" role="switch" aria-checked="${!!pf[k]}" data-a="pub" data-v="${k}">${l}<u></u></button>`).join("")}
    <h3 style="margin-top:28px">앱 연결</h3>${F("pour", "POUR PACER 주소", { p: "https://" })}<button class="btn sm" style="margin-top:12px" data-a="saveLink">주소 저장</button><button class="sw" style="margin-top:10px;padding-block:8px" role="switch" aria-checked="${!!LINK.niim}" data-a="niimLink"><span>님뽑을 파일 없이 바로 열기<br><span class="mute">님뽑을 업데이트한 뒤에 켜주세요</span></span><u></u></button>
    <h3 style="margin-top:28px">레지피디아 가져오기</h3>${i ? `<p>원두 ${i.beans.length}종, 기록 ${i.brews.length}잔, 레시피 ${(i.recipes || []).length}개가 들어 있어요.</p>${/^\d{4}-\d{2}-\d{2}/.test(i.exportedAt || "") ? `<p class="mute">${md(i.exportedAt.slice(0, 10))}에 뽑은 파일이에요.${(i.discarded || []).length ? ` 버린 커피 ${i.discarded.length}잔은 빼고 가져와요.` : ""}</p>` : ""}${first ? `<p class="mute">지금 있는 원두 ${D.beans.length}종과 일기 ${D.diary.length}개는 지우지 않고 "지난 원두"와 "지난 일기"에 보관해요.</p>` : `<p class="mute">별점과 한마디는 그대로 두고 새 내용만 더해요.</p>`}<button class="btn main wide" style="margin-top:12px" data-a="import" ${S.busy ? "disabled" : ""}>${S.busy ? "가져오는 중" : first ? "새로 시작하기" : "새 내용 가져오기"}</button>` : `<label class="btn wide" style="color:inherit;position:relative;margin-top:8px">파일 고르기<input type="file" accept=".json,application/json" id="imp" style="position:absolute;inset:0;opacity:0;margin:0;height:100%"></label><p class="mute" style="margin-top:8px">POUR PACER와 레지피디아 연동 데이터 파일을 그대로 골라도 돼요.</p>`}
    <div class="row wrap" style="margin-top:28px"><button class="btn sm" data-a="backup">백업 파일 받기</button><button class="btn sm" data-a="logout">로그아웃</button><button class="btn sm" data-a="close">닫기</button></div>`; },
};

// 적던 내용이 있는 창은 바깥을 눌러도 닫히지 않는다
const FORMS = ["log", "bean", "recipe", "niimIn"];

// ── 그리기 ──
function paint() {
  const a = $("#app");
  if (S.none || (S.err && !D.beans)) { a.innerHTML = `<p class="boot">${E(S.err)}</p>`; return; }
  if (!D.beans) return;
  if (!own() && S.tab !== "menu") S.tab = "menu";
  const b = S.bean && bean(S.bean);
  a.innerHTML = `<main class="page">${b ? vBean(b) : { menu: vMenu, beans: vBeans, brew: vBrew, log: vLog, recipes: vRecipes }[S.tab]()}</main>${own() ? `<nav class="nav" aria-label="화면"><div>${TABS.map(([k, l]) => `<button data-a="tab" data-v="${k}" class="${k === "brew" ? "go" : ""}" ${S.tab === k ? 'aria-current="page"' : ""}><i>${ico(TABI[k])}</i>${l}</button>`).join("")}</div></nav>` : ""}`;
  fit();
}
// 이름 칸은 늘 두 줄 높이다. 넘치는 이름만 글자를 줄여 같은 칸에 세 줄로 넣는다.
function fit() { const l = [...document.querySelectorAll(".fit")]; for (const e of l) e.classList.remove("long"); const o = l.filter((e) => e.scrollHeight > e.clientHeight + 2); for (const e of o) e.classList.add("long");
  // 두 줄을 넘는 컵노트는 접고 몇 개가 더 있는지 적는다
  for (const e of document.querySelectorAll(".bands .nts")) { const m = e.lastElementChild, l = [...e.children].slice(0, -1); for (const x of l) x.hidden = false; const cut = () => { m.hidden = +m.dataset.n <= l.length; m.textContent = "+" + (m.dataset.n - l.length); }; cut(); while (l.length > 1 && e.scrollHeight > e.clientHeight + 2) { l.pop().hidden = true; cut(); } }
}
function paintLayer() {
  const l = $("#layer"), sh = l.querySelector(".sheet"), y = sh && sh.dataset.k === S.sheet ? sh.scrollTop : 0;
  document.body.style.overflow = S.sheet || S.slip ? "hidden" : "";
  const sb = S.slip && bean(S.slip.id);
  l.innerHTML = sb ? `<div class="slip" ${cvar(sb)} role="dialog" aria-label="주문 화면"><span class="swash"></span><div><p class="ord">${S.slip.type === "iced" ? "아이스로" : "따뜻하게"} 한 잔</p>${head(sb, 132, 56, 24)}<h1>${nm(sb)}</h1>${noteChips(sb, 46, 9, "lg-n")}<p class="mute" style="margin-bottom:12px">이 화면을 커피 내리는 사람에게 보여주세요.</p><button class="btn main wide" data-a="unslip">닫기</button></div></div>`
    : S.sheet ? `<div class="shade" ${FORMS.includes(S.sheet) ? "" : 'data-a="close"'}></div><div class="sheet" data-k="${S.sheet}" role="dialog" aria-modal="true">${SHEETS[S.sheet]()}</div>` : "";
  if (y) l.querySelector(".sheet").scrollTop = y;
  fit();
}
// 입력 중에 데이터가 바뀌어도 폼을 다시 그리지 않는다
function data() { if (!$("#layer").firstChild) { paint(); takeInbox(); } }
function all() { paintLayer(); paint(); }
function open(sheet, f) { S.sheet = sheet; if (f) S.f = f; S.imp = null; paintLayer(); }
function close() { S.sheet = null; S.f = {}; S.imp = null; S.scan = false; all(); }
function url(push = true) { if (!db.route) return; const q = new URLSearchParams(); if (S.tab !== "menu") q.set("tab", S.tab); if (S.bean) q.set("bean", S.bean); const u = location.pathname + (q.size ? "?" + q : ""); if (push && u !== location.pathname + location.search) history.pushState(null, "", u); }
function readUrl() { const q = new URLSearchParams(location.search), t = q.get("tab"); S.tab = TABS.some((x) => x[0] === t) ? t : "menu"; S.bean = q.get("bean"); }
function go(tab, id = null) { S.tab = tab; S.bean = id; url(); all(); scrollTo(0, 0); }

const beanForm = (b = {}) => ({ id: b.id || "", ...Object.fromEntries(["name", "roaster", "origin", "region", "producer", "variety", "altitude", "process", "roastLevel", "roastDate", "myNote"].map((k) => [k, b[k] || ""])), flavor: C.notes(b).join(", "), degasDays: b.degasDays ?? "", totalAmount: b.totalAmount ?? "", remaining: b.remaining ?? "", rating: +b.rating || 0, recipe: b.recipe || null, tagline: b.tagline || "" });
const recForm = (r) => ({ ...r, dose: n1(r.dose), end: r.end ? mmss(r.end) : "", ice: r.ice || "", steps: r.steps.map((s) => ({ ...s, at: mmss(s.at), g: String(s.g) })) });
const setRecipes = (list, ok) => work(() => db.saveRecipes(list), ok);

const A = {
  tab: (v) => go(v), open: (v) => go(S.tab, v), back: () => (S.bean = null, url(), all(), scrollTo(0, 0)),
  taste: (v) => { S.taste = v; paint(); }, list: (v) => { S.list = v; paint(); }, more: () => { S.more = 9999; paint(); }, month: (v) => { S.month = v; S.more = 0; S.allUsed = false; paint(); }, allUsed: () => { S.allUsed = !S.allUsed; paint(); }, oldLog: () => { S.oldLog = !S.oldLog; paint(); },
  guest: () => { S.guest = !S.guest; go("menu"); }, close, ask: () => { S.f.ask = 1; paintLayer(); },
  login: () => db.login().catch((e) => { if (!/popup-closed|cancelled-popup/.test(e.code || "")) why(e); }), logout: () => { close(); db.logout().catch(why); },
  sheet: (v) => open(v, v === "settings" ? { cafeName: D.settings.cafeName || "", cafeDesc: D.settings.cafeDesc || "", pour: LINK.pour || "" } : v === "link" ? { pour: LINK.pour || "" } : null),
  order: (v) => { S.slip = { id: S.bean, type: v }; S.sheet = null; paintLayer(); }, unslip: () => { S.slip = null; all(); },
  // 원두
  newBean: () => open("bean", beanForm()), editBean: () => open("bean", beanForm(bean(S.bean))),
  saveBean: () => { const f = S.f; if (!f.name.trim()) return toast("원두 이름을 적어주세요");
    const total = num(f.totalAmount), left = num(f.remaining), o = { name: f.name.trim(), flavor: f.flavor.split(",").map((x) => x.trim()).filter(Boolean), rating: f.rating, degasDays: num(f.degasDays), totalAmount: total, remaining: left === null && !f.id ? total : left };
    for (const k of ["roaster", "origin", "region", "producer", "variety", "altitude", "process", "roastLevel", "roastDate", "myNote"]) o[k] = f[k].trim();
    if (!f.id) Object.assign(o, { status: "available", tagline: f.tagline, recipe: f.recipe, createdAt: Date.now() });
    work(() => db.saveBean(f.id, o), () => { close(); toast(f.id ? "고쳤어요" : "원두를 추가했어요"); }); },
  flag: (v) => { const b = bean(S.bean), p = C.phase(b), on = p === "ready" || p === "rest";
    const u = v === "status" ? (on ? { status: "empty", emptyDate: C.today(), featured: false } : { status: "available", emptyDate: "", legacy: false }) : { [v]: !b[v] };
    work(async () => { if (v === "featured" && !b.featured) for (const x of D.beans.filter((x) => x.featured && x.id !== b.id)) await db.saveBean(x.id, { featured: false }); await db.saveBean(b.id, u); }); },
  delBean: () => work(() => db.deleteBean(S.bean), () => { S.bean = null; url(); close(); toast("원두를 지웠어요"); }),
  // 내리기
  brewThis: (v, d) => { S.brew = { bean: v, type: d.t || S.brew.type, recipe: d.r || null, dose: null }; go("brew"); },
  setBean: (v) => { S.brew = { bean: v, type: S.brew.type, recipe: null, dose: null }; close(); }, setRecipe: (v) => { S.brew.recipe = v; close(); },
  btype: (v) => { S.brew.type = v; S.brew.recipe = null; paint(); }, dose: (v) => { S.brew.dose = Math.max(5, Math.min(60, r1(S.brew.dose + +v))); paint(); },
  pour: () => { const { r, b, grind } = brewNow(); S.sent = { beanId: b.id, recipeId: r.id, recipeName: r.name, type: r.type, dose: S.brew.dose, grind, at: Date.now() }; disk.set("ozy-sent", S.sent); setTimeout(paint, 300); },
  dropSent: () => { S.sent = null; disk.set("ozy-sent", null); paint(); },
  logSent: () => { const s = S.sent, r = D.recipes.find((x) => x.id === s.recipeId) || {}; finishForm({ ...s, water: r.steps && C.plan(r, s.dose).total, temp: num(r.temp), dripper: r.dripper }, { pour: true, date: C.today(new Date(s.at)) }); },
  justLog: () => { const { r, b, plan: p, grind } = brewNow(); finishForm({ beanId: b.id, type: r.type, dose: S.brew.dose, water: p.total, grind, temp: num(r.temp), recipeId: r.id, recipeName: r.name, dripper: r.dripper }); },
  saveLink: () => { const t = String(S.f.pour || "").trim(), u = t && C.safeUrl(t); if (t && !u) return toast("https로 시작하는 주소를 넣어주세요"); LINK.pour = u; disk.set("ozy-link", LINK); if (S.sheet === "link") close(); else { paint(); paintLayer(); } toast(u ? "POUR PACER를 연결했어요" : "연결을 지웠어요"); },
  // 님뽑
  niimLink: () => { LINK.niim = !LINK.niim; disk.set("ozy-link", LINK); paintLayer(); },
  niimOne: () => open("niim", { ids: [S.bean] }), niimAll: () => { const l = D.beans.filter((b) => ["ready", "rest"].includes(C.phase(b))).map((b) => b.id); if (!l.length) return toast("보낼 원두가 없어요"); open("niim", { ids: l }); },
  niimFile: () => { const l = S.f.ids.map(bean).filter(Boolean); download(C.labelFile(l), l.length === 1 ? `님뽑-${l[0].name.replace(/[\\/:*?"<>|#]/g, "")}.json` : `님뽑-원두-${C.today()}.json`); toast("라벨 파일을 받았어요"); },
  niimPick: (v) => { const x = S.f.list[v]; x.on = !x.on; paintLayer(); },
  niimSave: () => work(async () => { let n = 0; for (const x of S.f.list) if (x.on) { await db.saveBean("", { ...x.b, rating: 0, myNote: "", tagline: "", status: "available", createdAt: Date.now() }); x.on = false; x.dup = true; n++; } return n; }, (n) => { close(); toast(`원두 ${n}종을 가져왔어요`); }),
  star: (v) => { S.f.rating = S.f.rating === +v ? 0 : +v; paintLayer(); }, feel: (v) => { S.f.feel = S.f.feel === v ? "" : v; paintLayer(); },
  editLog: (v) => { const d = D.diary.find((x) => x.id === v), b = d.brewing || {}; open("log", { id: v, b: bean(d.beanId) || { name: d.beanName || "" }, title: logName(d), dripper: b.method || "", date: d.date || "", beanId: d.beanId || "", type: d.brewType, dose: b.dose ?? "", water: b.water ?? "", time: b.time || "", grind: b.grindNote || "", temp: b.temp ?? "", recipeName: b.recipeName || "", rating: d.rating || 0, feel: d.feel || "", note: d.note || "", cups: d.cups, stock: d.stock, leisiId: d.leisiId, was: d.brewing || {} }); },
  saveLog: () => { const f = S.f, dose = num(f.dose), n = { dose, water: num(f.water), time: String(f.time).trim(), grindNote: f.grind.trim(), temp: num(f.temp) };
    if (!f.date) return toast("날짜를 골라주세요"); if (!f.id && !(dose > 0)) return toast("원두량을 적어주세요");
    const o = { date: f.date, rating: f.rating, feel: f.feel, note: f.note.trim() }; let want = null;
    if (f.id) { o.brewing = { ...f.was, ...n }; o.edited = true; if (f.stock && (f.cups || []).length < 2 && f.beanId && dose !== num(f.was.dose)) want = dose > 0 ? [{ beanId: f.beanId, g: dose }] : []; }
    else { const b = bean(f.beanId); Object.assign(o, { ts: Date.now(), beanId: b.id, beanName: b.name, brewType: f.type, cups: [{ beanId: b.id, beanName: b.name, brewType: f.type }], recipeId: f.recipeId, mood: "☕", ...(f.pour ? { pour: true, pourKey: f.pourKey || "" } : {}), brewing: { method: f.dripper, recipeName: f.recipeName, ...n } }); want = [{ beanId: b.id, g: dose }]; }
    work(() => db.saveBrew(f.id, o, want), (r) => { const left = r.remaining[f.beanId]; S.sheet = null; if (f.pour) { S.sent = null; disk.set("ozy-sent", null); } S.f = {}; if (!f.id) { S.month = f.date.slice(0, 7); go("log"); } else all(); toast(left == null ? "저장했어요" : !left ? "저장했어요. 원두를 다 썼네요" : `저장했어요. ${f.id ? "" : `원두 ${n1(dose)}g을 썼고 `}${n1(left)}g 남았어요`); }); },
  delLog: () => work(() => db.saveBrew(S.f.id, null, []), () => { close(); toast("기록을 지웠어요"); }),
  // 레시피
  recipe: (v) => open("recipeView", { id: v }), ftype: (v) => { S.f.type = v; paintLayer(); },
  newRecipe: (v) => open("recipe", { id: "", type: v, name: "", dose: "15", temp: "93°C", grind: "", dripper: "", end: "2:10", ice: "", steps: [{ at: "0:00", g: "45" }, { at: "0:40", g: "" }] }),
  editRecipe: () => open("recipe", recForm(D.recipes.find((r) => r.id === S.f.id))),
  copyRecipe: () => { const r = recForm(D.recipes.find((r) => r.id === S.f.id)); open("recipe", { ...r, id: "", name: r.name + " 복사본" }); },
  addStep: () => { S.f.steps.push({ at: "", g: "" }); paintLayer(); }, rmStep: (v) => { if (S.f.steps.length > 1) S.f.steps.splice(+v, 1); paintLayer(); },
  brewRecipe: () => { const r = D.recipes.find((x) => x.id === S.f.id); S.brew = { bean: S.brew.bean, type: r.type, recipe: r.id, dose: null }; S.sheet = null; go("brew"); },
  saveRecipe: () => { const f = S.f, steps = f.steps.map((s) => ({ at: C.secs(s.at), g: num(s.g), note: s.note || "" }));
    if (!f.name.trim()) return toast("레시피 이름을 적어주세요"); if (!(num(f.dose) > 0)) return toast("원두량을 적어주세요");
    if (steps.some((s) => s.at === null || !(s.g > 0))) return toast("붓는 시간과 물량을 모두 적어주세요"); steps.sort((a, b) => a.at - b.at);
    if (steps[0].at !== 0) return toast("첫 붓기는 0:00에 시작해야 해요"); if (new Set(steps.map((s) => s.at)).size < steps.length) return toast("같은 시간에 붓는 단계가 두 개 있어요");
    const end = C.secs(f.end) || steps.at(-1).at + 40; if (end <= steps.at(-1).at) return toast("다 내려오는 시간이 마지막 붓기보다 늦어야 해요");
    const o = { id: f.id || "r-" + Date.now().toString(36), name: f.name.trim(), type: f.type, dose: num(f.dose), temp: f.temp.trim(), grind: f.grind.trim(), dripper: f.dripper.trim(), end, ice: f.type === "iced" ? num(f.ice) || 0 : 0, steps, note: f.note || "", by: f.by || "", edited: true };
    setRecipes(f.id ? D.recipes.map((r) => (r.id === f.id ? o : r)) : [...D.recipes, o], () => { S.brew.for = null; close(); toast("레시피를 저장했어요"); }); },
  delRecipe: () => setRecipes(D.recipes.filter((r) => r.id !== S.f.id), () => { close(); toast("레시피를 지웠어요"); }),
  // 설정
  saveCafe: () => work(() => db.saveSettings({ cafeName: S.f.cafeName.trim(), cafeDesc: S.f.cafeDesc.trim() }), () => { paintLayer(); toast("저장했어요"); }),
  pub: (k) => { const pf = { ...PUBDEF, ...(D.cafe.publicFields || {}) }; pf[k] = !pf[k]; work(() => db.savePublic(pf), () => { D.cafe.publicFields = pf; paintLayer(); }); },
  import: () => work(() => db.importLeisi(S.imp, { beans: D.beans, diary: D.all, recipes: D.recipes }), () => { const i = S.imp; close(); toast(`원두 ${i.beans.length}종, 기록 ${i.brews.length}잔을 가져왔어요`); }),
  backup: () => download({ kind: "ozy-backup", v: 2, at: C.today(), beans: D.beans, diary: D.all, recipes: D.recipes }, `ozy-backup-${C.today()}.json`),
};

async function pick(el) {
  const file = el.files[0]; if (!file) return;
  if (el.id === "imp") { try { S.imp = C.readLeisi(JSON.parse(await file.text())); paintLayer(); } catch (_) { toast("레지피디아 가져오기 파일이 아니에요"); el.value = ""; } return; }
  if (el.id === "niim") { el.disabled = true; try { const l = C.fromLabels(JSON.parse(await file.text())); if (!l.length) throw new Error("파일에 원두가 없어요"); const cur = D.beans.filter((b) => !b.legacy); open("niimIn", { list: l.map((b) => { const dup = cur.some((x) => C.sameBean(x, b)); return { b, dup, on: !dup }; }) }); } catch (e) { toast(e instanceof SyntaxError ? "님뽑 백업 파일이 아니에요" : e.message); } el.disabled = false; el.value = ""; return; }
  S.scan = true; const form = S.f; paintLayer();
  try { const p = await db.scan(file); if (S.f === form) { for (const k in p) if (k === "flavor") form.flavor = p.flavor.join(", "); else if (p[k]) form[k] = p[k]; toast("사진에서 읽었어요. 내용을 확인해주세요"); } } catch (e) { why(e); }
  S.scan = false; if (S.f === form) paintLayer();
}

export function start(store) {
  db = store;
  let slug = "ozy";
  if (db.route) { slug = location.pathname.replace(/^\/+|\/+$/g, "").toLowerCase(); if (!slug || slug === "login") { slug = "ozy"; history.replaceState(null, "", "/ozy" + location.search); } const q = new URLSearchParams(location.search), t = q.get("brew"); if (t) { disk.set("ozy-in", t); q.delete("brew"); history.replaceState(null, "", location.pathname + (q.size ? "?" + q : "")); } readUrl(); }
  addEventListener("click", (e) => { const t = e.target.closest("[data-a]"); if (t && !t.disabled && A[t.dataset.a]) A[t.dataset.a](t.dataset.v, t.dataset); });
  addEventListener("input", (e) => { const d = e.target.dataset; if (d.f) S.f[d.f] = e.target.value; else if (d.s) S.f.steps[d.s][d.k] = e.target.value; });
  addEventListener("change", (e) => { if (e.target.type === "file") pick(e.target); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && S.sheet && !S.busy && !FORMS.includes(S.sheet)) close(); });
  addEventListener("resize", fit); if (document.fonts) document.fonts.addEventListener("loadingdone", fit);
  addEventListener("popstate", () => { if (S.sheet) { S.sheet = null; S.f = {}; } readUrl(); all(); });
  S.sent = disk.get("ozy-sent"); if (S.sent && Date.now() - S.sent.at > 432e5) S.sent = null;
  S.inbox = disk.get("ozy-in");
  db.start(slug, {
    beans: (l) => { D.beans = l; data(); }, diary: (l) => { D.all = l; D.diary = l.filter((d) => !d.discarded); data(); }, settings: (s) => { D.settings = s; if (s.cafeName) document.title = s.cafeName; data(); }, recipes: (l) => { D.recipes = l; data(); },
    cafe: (c) => { D.cafe = c; if (!c) { S.none = true; S.err = "없는 주소예요. 주소를 다시 확인해주세요."; } data(); }, user: (u) => { D.user = u; if (u && !isMe()) toast("이 카페의 주인 계정이 아니에요"); if (db.route) readUrl(); data(); },
    error: () => { if (!D.beans) { S.err = "메뉴를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해주세요."; paint(); } },
  });
}
