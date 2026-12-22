// Firestore 저장소. 화면(app.js)은 이 객체만 통해 읽고 쓴다.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, doc, getDoc, onSnapshot, addDoc, setDoc, updateDoc, deleteDoc, runTransaction, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { ledger, applyStock, planImport } from "./core.js";

const app = initializeApp({apiKey:"AIzaSyAA_PfyKj3XQd-2Bul-NcuTILNeN2-u0iY",authDomain:"ozy-house.firebaseapp.com",projectId:"ozy-house",storageBucket:"ozy-house.firebasestorage.app",messagingSenderId:"258485203484",appId:"1:258485203484:web:ff7576c9f7f8e3d1b1e5d9"});
const db = getFirestore(app);
const rows = (snap) => snap.docs.map((d) => ({ ...d.data(), id: d.id }));
let auth = null, mod = null, slug = "ozy";

export const store = {
  route: true,
  // on: {beans, diary, settings, recipes, cafe, user, error}
  async start(s, on) {
    slug = s;
    const fail = (e) => { console.error("[store]", e); on.error(e); };
    onSnapshot(collection(db, "beans"), (x) => on.beans(rows(x)), fail);
    onSnapshot(collection(db, "diary"), (x) => on.diary(rows(x)), fail);
    onSnapshot(doc(db, "settings", "admin"), (x) => on.settings(x.exists() ? x.data() : {}), fail);
    onSnapshot(doc(db, "settings", "recipes"), (x) => on.recipes(x.exists() ? x.data().list || [] : []), fail);
    try {
      const c = await getDoc(doc(db, "slugs", slug));
      on.cafe(c.exists() ? c.data() : null);
      mod = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js");
      auth = mod.getAuth(app);
      mod.onAuthStateChanged(auth, (u) => on.user(u ? { uid: u.uid } : null));
    } catch (e) { fail(e); }
  },
  async login() { if (!auth) throw new Error("로그인을 준비하고 있어요. 잠시 뒤 다시 눌러주세요"); await mod.signInWithPopup(auth, new mod.GoogleAuthProvider()); },
  async logout() { await mod.signOut(auth); },

  async saveBean(id, data) {
    if (id) { await updateDoc(doc(db, "beans", id), data); return id; }
    return (await addDoc(collection(db, "beans"), data)).id;
  },
  deleteBean: (id) => deleteDoc(doc(db, "beans", id)),

  // 기록 저장과 원두 잔량을 한 번에 처리한다. data가 null이면 삭제하고 잔량을 되돌린다.
  // want: [{beanId,g}] 이 기록이 써야 할 양. null이면 잔량을 건드리지 않는다.
  saveBrew(id, data, want) {
    const ref = id ? doc(db, "diary", id) : doc(collection(db, "diary"));
    return runTransaction(db, async (tx) => {
      let old = null;
      if (id) { const s = await tx.get(ref); if (!s.exists()) throw new Error("기록을 찾을 수 없어요"); old = s.data(); }
      const before = ledger(old && old.stock), after = data ? (want === null ? before : ledger(want)) : {};
      const beans = {};
      for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) {
        const b = await tx.get(doc(db, "beans", k));
        if (b.exists()) beans[k] = b.data();
      }
      const r = applyStock(beans, before, after);
      for (const k in r.remaining) tx.update(doc(db, "beans", k), { remaining: r.remaining[k] });
      if (!data) tx.delete(ref);
      else {
        const d = { ...data };
        if (want !== null) d.stock = r.stock;
        if (id) tx.update(ref, d); else tx.set(ref, d);
      }
      return { id: ref.id, remaining: r.remaining };
    });
  },
  saveRecipes: (list) => setDoc(doc(db, "settings", "recipes"), { list }),
  saveSettings: (d) => setDoc(doc(db, "settings", "admin"), d, { merge: true }),
  savePublic: (publicFields) => updateDoc(doc(db, "slugs", slug), { publicFields }),

  scan: async (file) => (await import("./scan.js")).scan(file),

  async importLeisi(file, cur) {
    const ops = planImport(file, cur);
    for (let i = 0; i < ops.length; i += 450) {
      const b = writeBatch(db);
      for (const o of ops.slice(i, i + 450)) b.set(doc(db, o.col, o.id), o.data, { merge: true });
      await b.commit();
    }
  },
};
