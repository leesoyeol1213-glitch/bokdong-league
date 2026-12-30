// 리그 오브 복동 규칙. three.js 없이 돌아가고, 같은 씨앗과 입력이면 늘 같은 결과가 나온다(서버에서도 그대로 쓴다).
import { R, HEROES, ITEMS, AUGS, AUG_LV, TIERS, SLOTS, STAR, COST, DT } from './config.js';
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const rand = (w) => { w.seed = (w.seed + 0x6d2b79f5) | 0; let t = Math.imul(w.seed ^ w.seed >>> 15, 1 | w.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const side = (team) => (team ? 1 : -1), homeOf = (h) => ({ x: side(h.team) * (R.homeX + 4.6), z: (h.slot - 1) * 2.8 });
const later = (w) => w.t > R.sunset, MAXLV = R.level.length, ZERO = { hp: 0, atk: 0, pow: 0, cd: 0, ucd: 0, speed: 0, life: 0, less: 0, rate: 0, range: 0, regen: 0, thorn: 0, onhit: 0, burn: 0, heal: 0, build: 0, mob: 0, crowGold: 0, big: 0 };

// ids: 앞의 셋이 0팀, 뒤의 셋이 1팀
export function createMatch({ ids, seed = 1 }) {
  const w = { t: 0, seed: seed | 0, nid: 1, heroes: [], crows: [], shots: [], zones: [], builds: [], events: [], fruits: R.fruit.at.map(([x, z]) => ({ x, z, at: R.fruit.first })), wave: R.waveFirst, winner: -1, why: '', duo: [null, null] };
  w.tiers = TIERS[Math.floor(rand(w) * TIERS.length)];
  ids.forEach((id, i) => { const D = HEROES[id], h = { n: w.nid++, kind: 'hero', i, id, D, team: i < 3 ? 0 : 1, slot: i % 3, x: 0, z: 0, hp: D.hp, max: D.hp, lv: 1, xp: 0, gold: R.gold.start, earned: R.gold.start, items: [], augs: [], due: [], offer: null, rolls: 1, shown: [], S: { ...ZERO }, cd: { a: 0, b: 0, c: 0, u: D.u.cd * 0.4 }, hit: 0, stun: 0, slow: 0, fast: 0, fastK: 0, guard: 0, guardT: 0, less: 0, lessT: 0, inv: 0, boost: 0, boosted: [], rage: 0, hide: 0, dash: null, dead: 0, casts: 0, run: 0, same: 0, sameN: 0, keen: false, echo: null, blows: 0, snow: 0, starAt: 0, againAt: 0, spin: 0, kills: 0, deaths: 0, helps: 0, dealt: 0, healed: 0, built: 0, from: {}, safe: 9, seen: false }; Object.assign(h, homeOf(h)); w.heroes.push(h); });
  for (const team of [0, 1]) { R.towers.forEach((x, order) => w.builds.push({ n: w.nid++, kind: 'tower', team, order, x: side(team) * x, z: 0, hp: R.tower.hp, max: R.tower.hp, hit: 0, heat: 0, last: 0 })); w.builds.push({ n: w.nid++, kind: 'home', team, order: 9, x: side(team) * R.homeX, z: 0, hp: R.home.hp, max: R.home.hp }); }
  for (const h of w.heroes) { h.due.push(0); deal(w, h); } return w;
}

// ---------- 능력치, 아이템, 증강 ----------
export const has = (h, a) => h.augs.includes(a);
export function stat(h) { // 아이템과 증강을 더해 둔다. 바뀔 때만 부른다
  const S = { ...ZERO }, add = (st, k) => { for (const q in st) S[q] += st[q] * k; }; for (const it of h.items) add(ITEMS[it.id].st, STAR[it.n]); for (const a of h.augs) if (AUGS[a].st) add(AUGS[a].st, 1);
  if (h.snow) add({ hp: 0.025, atk: 0.035, pow: 0.035 }, h.snow); S.cd = Math.min(0.45, S.cd); S.less = Math.min(0.45, S.less); h.S = S; const m = h.D.hp * (1 + R.grow * (h.lv - 1)) * (1 + S.hp); if (!h.dead) h.hp = Math.max(1, h.hp + m - h.max); h.max = m; }
export const power = (h) => (1 + R.grow * (h.lv - 1)) * (1 + h.S.pow), attack = (h, build) => (h.D.atk * (1 + R.grow * (h.lv - 1)) + (h.D.role === 'tank' && !build ? h.max * R.heavy : 0)) * (1 + h.S.atk), ran = (h) => Math.min(1, h.run / (h.D.p?.up || 1)), rateOf = (h) => h.D.rate * (1 + h.S.rate + (h.D.p?.rate || 0) * ran(h)) * (h.rage > 0 ? 1 + h.D.u.quick : 1), reachOf = (h) => h.D.range + h.S.range;
// 패시브(D.p). run: 쉬지 않고 움직인 시간(초), same: 같은 상대를 이어서 때린 횟수, keen: 지친 상대가 가까이 있는지
const edge = (by, e) => { const p = by.D.p; return p?.type === 'frame' ? 1 + p.more * clamp((dist(by, e) - p.from) / (p.to - p.from), 0, 1) : p?.type === 'gap' && (e.stun > 0 || e.slow > 0) ? 1 + p.more : 1; };
export const speedOf = (h) => h.D.speed * (1 + h.S.speed + (h.keen ? h.D.p.fast : 0) + (h.D.p?.type === 'stroll' ? h.D.p.fast * ran(h) : 0) + (has(h, 'feet') && h.safe > 3 ? 0.18 : 0)) * (h.slow > 0 ? 0.62 : 1) * (1 + (h.fast > 0 ? h.fastK : 0)) * (h.boost > 0 ? 1 + h.D.u.fast : 1);
export const atShop = (h) => h.dead > 0 || Math.hypot(h.x - side(h.team) * R.homeX, h.z) < R.homeR;
export const starsOf = (h, id) => h.items.find((q) => q.id === id)?.n || 0, costOf = (h, id) => { const n = starsOf(h, id); return n >= 3 || (!n && h.items.length >= SLOTS) ? Infinity : COST[n]; }; // 살 수 없으면 Infinity
export function buy(w, h, id) { if (!ITEMS[id] || !atShop(h)) return false; const c = costOf(h, id); if (h.gold < c) return false; h.gold -= c; const it = h.items.find((q) => q.id === id); if (it) it.n++; else h.items.push({ id, n: 1 }); stat(h); w.events.push({ type: 'buy', i: h.i, id }); return true; }
const echoes = (s) => !['dash', 'hide'].includes(s.type), fits = (h, a) => a !== 'echo' || echoes(h.D.a) || echoes(h.D.b) || echoes(h.D.c);
function deal(w, h, no = []) { // 밀린 증강이 있으면 셋을 펼친다. 안 나온 것부터 내고, 모자라면 전에 나온 것으로 채운다
  if (h.offer || !h.due.length) return; const round = h.due[0], tier = w.tiers[round], all = Object.keys(AUGS).filter((a) => AUGS[a].tier === tier && !h.augs.includes(a) && !no.includes(a) && fits(h, a)), ids = []; for (const L of [all.filter((a) => !h.shown.includes(a)), all.filter((a) => h.shown.includes(a))]) while (ids.length < 3 && L.length) ids.push(L.splice(Math.floor(rand(w) * L.length), 1)[0]); h.shown.push(...ids); h.offer = { round, tier, ids }; }
export function choose(w, h, a) { if (!h.offer?.ids.includes(a)) return false; h.offer = null; h.due.shift(); h.augs.push(a); if (AUGS[a].gold) h.gold += AUGS[a].gold; stat(h); w.events.push({ type: 'aug', i: h.i, id: a }); deal(w, h); return true; }
export function reroll(w, h) { if (!h.offer || h.rolls < 1) return false; const old = h.offer.ids; h.offer = null; deal(w, h, old); h.rolls--; return true; }
const pay = (w, h, n) => { let a = 0; for (const q of w.heroes) if (q.team !== h.team) a += q.lv / 3; for (const q of w.heroes) if (q.team === h.team) a -= q.lv / 3; const g = n * clamp(1 + R.gold.behind * a, 0.8, 1.4); h.gold += g; h.earned += g; };
function gain(w, h, xp) { if (h.lv >= MAXLV) return; let a = 0; for (const q of w.heroes) if (q.team !== h.team) a += q.lv / 3; h.xp += xp * clamp(1 + R.catchUp * (a - h.lv), 0.6, 1.8); while (h.lv < MAXLV && h.xp >= R.level[h.lv]) { h.lv++; stat(h); w.events.push({ type: 'level', i: h.i }); const k = AUG_LV.indexOf(h.lv); if (k > 0) { h.due.push(k); deal(w, h); } } }

// ---------- 누가 누구를 ----------
export const goalOf = (w, team) => w.builds.filter((b) => b.team === team && b.hp > 0).sort((a, b) => a.order - b.order)[0]; // 바깥 장승 → 안쪽 장승 → 창고 순서로만 칠 수 있다
export const open = (w, b) => goalOf(w, b.team) === b;
export const foes = (w, team) => { const L = []; for (const h of w.heroes) if (h.team !== team && !h.dead) L.push(h); for (const q of w.crows) if (q.team !== team && q.hp > 0) L.push(q); return L; };
function look(w) { // 상대 편 눈에 보이는지. 멀면 안 보이고, 수풀이나 숨기 기술은 가까이 와야 보인다
  for (const h of w.heroes) { h.seen = false; if (h.dead) continue; let near = 1e9; for (const q of w.heroes) if (q.team !== h.team && !q.dead) near = Math.min(near, dist(q, h));
    const k = R.bush.findIndex(([x, z]) => Math.hypot(h.x - x, h.z - z) < R.bushR); h.bush = k >= 0;
    if (h.hide > 0) { h.seen = near < 1.8; continue; } if (h.bush && h.safe > 1 && h.loud <= 0) { h.seen = w.heroes.some((q) => q.team !== h.team && !q.dead && (dist(q, h) < 2.4 || Math.hypot(q.x - R.bush[k][0], q.z - R.bush[k][1]) < R.bushR)); continue; }
    h.seen = near < R.sight || w.crows.some((q) => q.team !== h.team && dist(q, h) < 11) || w.builds.some((b) => b.team !== h.team && b.hp > 0 && dist(b, h) < 13); }
}
function near(w, e, team, xp, killer) { const L = w.heroes.filter((h) => h.team === team && !h.dead && (h === killer || dist(h, e) < R.share)); for (const h of L) gain(w, h, xp * [1, 1, 0.75, 0.6][L.length]); return L; }
const mend = (h, n, by) => { const g = Math.min(h.max - h.hp, n); h.hp += g; if (by) by.healed += g; return g; };

// src: basic 기본 공격, skill 기술, aug 증강과 아이템이 덧붙인 것(다른 효과를 다시 부르지 않는다)
export function hurt(w, e, n, by, src = 'skill') {
  if (e.hp <= 0 || e.dead || n <= 0 || e.inv > 0) return; const b = e.kind === 'tower' || e.kind === 'home', hero = by?.kind === 'hero', S = hero ? by.S : ZERO;
  if (hero && src !== 'aug') n *= edge(by, e);
  if (hero && has(by, 'grit')) n *= 1 + 0.45 * clamp((1 - by.hp / by.max - 0.2) / 0.6, 0, 1);
  if (b) { if (!open(w, e)) return; if (e.kind === 'tower' && w.t < R.fort.t) n *= R.fort.k; if (later(w)) n *= R.sunsetHurt; if (hero) { n *= 0.75 * (1 + S.build); by.built += Math.min(n, e.hp); } }
  if (e.kind === 'crow' && hero) n *= 1 + S.mob;
  if (e.kind === 'hero') { if (e.lessT > 0) n *= 1 - e.less; n *= 1 - e.S.less; if (has(e, 'grit')) n *= 1 - 0.28 * clamp((1 - e.hp / e.max - 0.2) / 0.6, 0, 1); if (has(e, 'cover') && e.safe > 6) { e.guard = e.max * 0.2; e.guardT = 5; } if (e.guardT > 0) { const g = Math.min(e.guard, n); e.guard -= g; n -= g; } e.safe = 0; if (hero) { e.from[by.i] = w.t; by.dealt += Math.min(n, e.hp); } }
  if (hero && S.life && !b) mend(by, Math.min(n, e.hp) * S.life * (e.kind === 'crow' ? 0.5 : 1));
  if (e.kind === 'hero' && n >= e.hp && has(e, 'again') && w.t >= e.againAt) { e.hp = e.max * 0.45; e.againAt = w.t + 100; e.inv = 1.2; e.stun = e.slow = 0; w.events.push({ type: 'again', i: e.i }); return; }
  e.hp -= n; if (hero && e.kind === 'hero') w.events.push({ type: 'hurt', i: e.i, by: by.i, n });
  if (e.hp > 0) { if (e.kind === 'hero' && hero && src !== 'aug') { // 덧붙는 효과
      if (src === 'basic') { if (S.onhit) hurt(w, e, e.max * S.onhit, by, 'aug'); if (has(by, 'ice')) e.slow = Math.max(e.slow, 0.7); if (e.S.thorn) hurt(w, by, n * e.S.thorn, e, 'aug'); }
      else { if (S.burn) hurt(w, e, e.max * S.burn, by, 'aug'); if (has(by, 'star') && w.t >= by.starAt) { by.starAt = w.t + 3.5; w.zones.push({ n: w.nid++, x: e.x, z: e.z, wait: 0.75, left: 0, s: { type: 'spot', r: 2.6, wait: 0.75, star: 1 }, pow: 120 * power(by), by, tick: 0, up: 1, src: 'aug' }); } } } return; }
  e.hp = 0; const team = 1 - e.team;
  if (e.kind === 'hero') { // 힘이 다하면 쉼터로 돌아가 잠시 쉰다. 쉬는 동안 가게를 쓴다
    e.dead = e.rest = R.rest(e.lv, w.t); e.deaths++; Object.assign(e, { boost: 0, rage: 0, hide: 0, dash: null, echo: null, guardT: 0, lessT: 0 }); let k = hero ? by : null; if (!k) { let t = -9; for (const i in e.from) if (w.t - e.from[i] < 8 && e.from[i] > t) { t = e.from[i]; k = w.heroes[i]; } } // 장승이 마무리해도 마지막에 때린 사람 몫
    for (const i in e.from) if (w.t - e.from[i] < 8) { const h = w.heroes[i]; if (h === k) { h.kills++; pay(w, h, R.gold.kill + e.lv * 6); } else { h.helps++; pay(w, h, R.gold.help + e.lv * 3); } if (has(h, 'snow') && h.snow < 12) { h.snow++; stat(h); } }
    if (has(e, 'gift')) w.zones.push({ n: w.nid++, x: e.x, z: e.z, wait: 0.55, left: 0, s: { type: 'spot', r: 4.6, wait: 0.55, slow: 1 }, pow: 270 * power(e), by: e, tick: 0, up: 1, src: 'aug' });
    near(w, e, team, R.killXp + e.lv * 12, k); e.from = {}; w.events.push({ type: 'out', i: e.i, by: k ? k.i : -1 });
  } else if (e.kind === 'crow') { const L = near(w, e, team, R.crow.xp * (e.big ? 2 : 1), hero ? by : null); for (const h of L) pay(w, h, (R.gold.near + (h === by ? R.gold.last : 0)) * (e.big ? 2 : 1) * (1 + h.S.crowGold)); if (hero) { w.events.push({ type: 'coin', i: by.i, x: e.x, z: e.z, n: Math.round((R.gold.near + R.gold.last) * (e.big ? 2 : 1) * (1 + by.S.crowGold)) + (by.D.p?.type === 'tidy' ? by.D.p.gold : 0) }); if (by.D.p?.type === 'tidy') { by.gold += by.D.p.gold; by.earned += by.D.p.gold; } if (has(by, 'sickle')) mend(by, by.max * 0.03); } }
  else if (e.kind === 'tower') { for (const h of w.heroes) if (h.team === team) { gain(w, h, 80); pay(w, h, R.gold.tower); } w.events.push({ type: 'tower', team: e.team, n: e.n, order: e.order }); w.firstTower ??= team; } else { w.winner = team; w.why = 'home'; }
}
const daze = (e, s, from) => { if (e.kind !== 'hero' && e.kind !== 'crow') return; if (e.kind === 'hero') { if (e.inv > 0) return; e.stun = Math.max(e.stun, s.stun || 0); e.slow = Math.max(e.slow, s.slow || 0); if (s.stun) e.dash = null; }
  if ((s.push || s.pull) && from && !e.big) { const d = dist(e, from) || 1, m = s.push || -Math.max(0, Math.min(s.pull, d - 1.5)); e.x += (e.x - from.x) / d * m; e.z += (e.z - from.z) / d * m; settle(e); } };
function settle(e) { e.x = clamp(e.x, -R.halfX, R.halfX); const s = Math.max(0, Math.abs(e.x) - (R.halfX - 7)) * 0.7; e.z = clamp(e.z, -(R.halfZ - s), R.halfZ - s); }

// ---------- 기술 ----------
export const placed = (s) => s.type === 'spot' || s.type === 'rain' || (s.type === 'camp' && s.reach); // 겨눈 자리에 놓는 기술
export function cast(w, h, k, tx, tz, echo = false) { // k: 'a' | 'b' | 'c' 기본 기술, 'u' 필살기, (tx, tz): 겨눈 곳
  const s = h.D[k]; if (h.dead || h.stun > 0 || (!echo && h.cd[k] > 0) || (k === 'u' && h.lv < 3) || h.dash) return false;
  let dx = tx - h.x, dz = tz - h.z; const d = Math.hypot(dx, dz) || 1, far = Math.min(d, s.reach || 0); dx /= d; dz /= d; let pow = (s.pow || 0) * power(h), duo = false; const heal = power(h) * (1 + h.S.heal) * (echo ? 0.7 : 1); if (echo) pow *= 0.7;
  const ally = () => w.heroes.filter((q) => q.team === h.team && !q.dead && dist(q, h) < s.reach).sort((a, b) => a.hp / a.max - b.hp / b.max)[0], quick = (q) => { if (s.fast && q.fast < s.t) { q.fast = s.t; q.fastK = s.fast; } };
  const target = s.type === 'finish' ? w.heroes.filter((q) => q.team !== h.team && !q.dead && q.seen && dist(q, h) < s.reach).sort((a, b) => a.hp - b.hp)[0] : null; if (s.type === 'finish' && !target) return false;
  if (k === 'u') { const p = w.duo[h.team]; if (p && p.i !== h.i && w.t - p.t < R.duo.t && dist(w.heroes[p.i], h) < R.duo.r) { pow *= R.duo.more; duo = true; w.events.push({ type: 'duo', i: h.i, j: p.i }); w.duo[h.team] = null; } else w.duo[h.team] = { i: h.i, t: w.t }; }
  const up = duo ? R.duo.more : 1; if (s.type !== 'hide') h.hide = 0;
  if (s.type === 'shot') for (let i = 0; i < (s.n || 1); i++) { const a = (i - ((s.n || 1) - 1) / 2) * (s.fan || 0), c = Math.cos(a), n = Math.sin(a); w.shots.push({ n: w.nid++, x: h.x, z: h.z, dx: dx * c - dz * n, dz: dx * n + dz * c, left: s.reach, s, pow, by: h, k, seen: s.pierce ? [] : null }); }
  else if (s.type === 'dash') { h.dash = { dx, dz, left: far, s, pow, seen: [] }; quick(h); }
  else if (s.type === 'boost') { h.boost = s.t; h.boosted = []; h.pow = pow; }
  else if (s.type === 'rage') { h.rage = s.t; h.lessT = s.t; h.less = s.less; quick(h); mend(h, h.max * 0.12 * up, h); }
  else if (s.type === 'hide') { h.hide = s.t; quick(h); }
  else if (s.type === 'shell') { h.lessT = s.t; h.less = s.less; mend(h, s.heal * heal, h); }
  else if (s.type === 'heal') { const q = ally(); mend(q, s.heal * heal, h); quick(q); w.events.push({ type: 'heal', i: q.i }); }
  else if (s.type === 'guard') { const q = ally(); q.guard = s.shield * heal; q.guardT = s.t; quick(q); }
  else if (s.type === 'tempo') { for (const q of w.heroes) if (q.team === h.team && !q.dead && dist(q, h) < s.r) quick(q); }
  else if (s.type === 'finish') { h.x = target.x - dx * 1.2; h.z = target.z - dz * 1.2; settle(h); hurt(w, target, pow + (target.max - target.hp) * s.lost, h); }
  else { const away = placed(s); w.zones.push({ n: w.nid++, x: away ? h.x + dx * far : h.x, z: away ? h.z + dz * far : h.z, wait: s.wait ?? (s.type === 'rain' ? 0.35 : 0), left: ['rain', 'camp', 'feast'].includes(s.type) ? s.t : 0, s, pow, by: h, tick: 0, up, follow: s.type === 'burst', weak: echo ? 0.7 : 1 }); if (s.cheer) for (const q of w.heroes) if (q.team === h.team && !q.dead && dist(q, h) < s.r) { q.fast = Math.max(q.fast, s.cheerT); q.fastK = s.cheer; } }
  h.hit = Math.max(h.hit, 0.15); h.loud = 1; h.aim = Math.atan2(dz, dx); w.events.push({ type: 'cast', i: h.i, k, echo }); if (echo) return true;
  h.cd[k] = s.cd * (1 - h.S.cd) * (k === 'u' ? 1 - h.S.ucd : 1); if (h.D.p?.type === 'groove' && h.fast < h.D.p.t) { h.fast = h.D.p.t; h.fastK = Math.max(s.fast || 0, h.D.p.fast); } if (has(h, 'hop')) { h.fast = 1.4; h.fastK = 0.35; } if (k !== 'u' && echoes(s) && has(h, 'echo') && ++h.casts % 2 === 0) h.echo = { k, at: w.t + 0.35, x: tx - h.x, z: tz - h.z }; return true;
}
export const thick = (q) => (q.kind === 'tower' ? R.tower.r : q.kind === 'home' ? R.home.r : 0.4);
// 평타. want가 없으면(컴퓨터 선수) 가까운 상대를 저절로 때리고, false면 쉬고, 번호면 그 상대만 때린다
function strike(w, by, dt, list, want) {
  by.hit = Math.max(0, by.hit - dt); if (by.hit > 0 || by.stun > 0 || by.dash || want === false) return; const reach = reachOf(by); let best = null, bd = 1e9; for (const q of list) { if ((q.kind === 'hero' && !q.seen) || (want !== undefined && q.n !== want)) continue; const g = dist(q, by) - thick(q), d = g - (q.kind === 'hero' ? 1.5 : 0); if (g <= reach && d < bd) { bd = d; best = q; } }
  if (!best) return; by.hit = 1 / rateOf(by); by.loud = 1; const was = by.dealt; let n = attack(by, best.kind === 'tower' || best.kind === 'home'); if (by.hide > 0) { n += by.D.b.sneak * power(by); by.hide = 0; } if (by.D.p?.type === 'third') { by.same = by.sameN === best.n ? by.same + 1 : 1; by.sameN = best.n; if (by.same >= 3) { by.same = 0; n *= 1 + by.D.p.more; w.events.push({ type: 'perk', i: by.i, x: best.x, z: best.z }); } } by.aim = Math.atan2(best.z - by.z, best.x - by.x); w.events.push({ type: 'basic', i: by.i, x: best.x, z: best.z, n: best.n, far: by.D.range > 4 }); hurt(w, best, n, by, 'basic');
  if (has(by, 'spark') && ++by.blows % 3 === 0) { const L = foes(w, by.team).filter((e) => dist(e, best) < 6 && (e.kind !== 'hero' || e.seen)).sort((a, b) => (a.kind === 'hero' ? 0 : 1) - (b.kind === 'hero' ? 0 : 1) || dist(a, best) - dist(b, best)).slice(0, 3); for (const e of L) { w.events.push({ type: 'bolt', x: best.x, z: best.z, tx: e.x, tz: e.z }); hurt(w, e, n * 0.45 + 32 * power(by), by, 'aug'); } }
  by.basic = (by.basic || 0) + by.dealt - was;
}

// 늘 켜져 있는 패시브를 한 칸 굴린다
function habit(w, h, p, dt) { const q = h.D.p, going = Math.hypot(p.x || 0, p.z || 0) > 0.05 && h.stun <= 0;
  if (q.type === 'stride') h.run = clamp(h.run + (going ? dt : -dt * q.up / q.down), 0, q.up); else if (q.type === 'stroll') h.run = going && h.safe > q.calm ? Math.min(q.up, h.run + dt) : h.safe <= q.calm ? 0 : Math.max(0, h.run - dt * 2);
  else if (q.type === 'sniff') h.keen = w.heroes.some((e) => e.team !== h.team && !e.dead && e.seen && e.hp < e.max * q.low && dist(e, h) < q.r); else if (q.type === 'kind') for (const e of w.heroes) if (e.team === h.team && e !== h && !e.dead && dist(e, h) < q.r) mend(e, q.heal * power(h) * (1 + h.S.heal) * dt, h);
}

// inputs[i]: { x, z 이동 방향(-1~1), a, b, c, u: [겨눈 x, z] 또는 없음, hit: 평타로 때릴 상대 번호(false면 쉬기, 없으면 저절로), buy: 아이템, aug: 증강, roll: 다시 뽑기 }
export function step(w, inputs, dt = DT) {
  if (w.winner >= 0) return; w.events = []; w.t += dt; look(w);
  w.odd = !w.odd; for (const h of w.odd ? w.heroes : w.heroes.slice().reverse()) { // 먼저 움직이는 쪽이 유리하지 않게 번갈아 처리한다
    const p = inputs[h.i] || {}; if (p.roll) reroll(w, h); if (p.aug) choose(w, h, p.aug); if (p.buy) buy(w, h, p.buy); pay(w, h, R.gold.trickle * dt);
    if (h.dead) { h.dead -= dt; if (h.dead <= 0) { h.dead = 0; h.hp = h.max; Object.assign(h, homeOf(h)); h.stun = h.slow = 0; h.safe = 9; w.events.push({ type: 'back', i: h.i }); } continue; }
    for (const k of ['a', 'b', 'c', 'u']) h.cd[k] = Math.max(0, h.cd[k] - dt); for (const k of ['stun', 'slow', 'fast', 'guardT', 'lessT', 'boost', 'rage', 'hide', 'loud', 'inv']) h[k] = Math.max(0, (h[k] || 0) - dt); h.safe += dt; gain(w, h, R.trickle * dt);
    if (h.D.p) habit(w, h, p, dt);
    if (h.S.regen) mend(h, h.max * h.S.regen * dt); if (h.safe > 6) mend(h, R.regen * h.lv ** 0.5 * dt * 3); if (Math.hypot(h.x - side(h.team) * R.homeX, h.z) < R.homeR && h.safe > 2) mend(h, h.max * R.homeHeal * dt);
    for (const k of ['a', 'b', 'c', 'u']) if (p[k]) cast(w, h, k, p[k][0], p[k][1]); if (h.echo && w.t >= h.echo.at) { const q = h.echo; h.echo = null; cast(w, h, q.k, h.x + q.x, h.z + q.z, true); }
    if (h.dash) { const q = h.dash, m = Math.min(q.left, 22 * dt); h.x += q.dx * m; h.z += q.dz * m; q.left -= m; if (q.pow) for (const e of foes(w, h.team)) if (!q.seen.includes(e.n) && dist(e, h) < 1.5) { q.seen.push(e.n); hurt(w, e, q.pow, h); daze(e, q.s); } if (q.left <= 0) h.dash = null; }
    else if (h.stun <= 0) { const l = Math.hypot(p.x || 0, p.z || 0); if (l > 0.05) { const v = speedOf(h) * Math.min(1, l) * dt / l * (h.hit > 1 / rateOf(h) - 0.12 ? 0.55 : 1); h.x += p.x * v; h.z += p.z * v; } }
    if (h.boost > 0) for (const e of foes(w, h.team)) if (!h.boosted.includes(e.n) && dist(e, h) < h.D.u.r) { h.boosted.push(e.n); hurt(w, e, h.pow, h); daze(e, h.D.u); }
    if (has(h, 'orbit')) { h.spin -= dt; if (h.spin <= 0) { h.spin = 0.7; for (const e of foes(w, h.team)) if (dist(e, h) < 3.1) { w.events.push({ type: 'pop', x: e.x, z: e.z, team: h.team }); hurt(w, e, 44 * power(h), h, 'aug'); } } }
    for (const b of w.builds) if (b.hp > 0) { const r = thick(b) * 0.9 + 0.3, d = dist(b, h); if (d < r) { const k = d < 0.01 ? 0 : (r - d) / d; h.x += (h.x - b.x) * k + (d < 0.01 ? r : 0); h.z += (h.z - b.z) * k; const mx = p.x || 0, mz = p.z || 0, l = Math.hypot(mx, mz); if (l > 0.05 && !h.dash && h.stun <= 0) { const nx = (h.x - b.x) / r, nz = (h.z - b.z) / r, into = -(mx * nx + mz * nz) / l; if (into > 0.3) { const t = mz * nx - mx * nz, g = (Math.abs(t) > 0.02 ? Math.sign(t) : h.slot === 2 ? 1 : -1) * into * speedOf(h) * dt * 0.9; h.x -= nz * g; h.z += nx * g; } } } } settle(h); // 건물에 막히면 옆으로 미끄러진다
    for (const f of w.fruits) if (w.t >= f.at && dist(f, h) < R.fruit.r && h.hp < h.max * 0.97) { f.at = w.t + R.fruit.every; mend(h, h.max * R.fruit.heal); w.events.push({ type: 'heal', i: h.i, eat: 1 }); if (h.D.p?.type === 'fruit') { h.fast = h.D.p.t; h.fastK = h.D.p.fast; w.events.push({ type: 'perk', i: h.i, x: h.x, z: h.z }); } }
    const goal = goalOf(w, 1 - h.team); strike(w, h, dt, goal ? [...foes(w, h.team), goal] : foes(w, h.team), p.hit);
  }
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const a = w.heroes[i], b = w.heroes[j]; if (a.dead || b.dead || a.dash || b.dash || a.boost > 0 || b.boost > 0) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d >= R.body) continue; const m = Math.min(R.body - d, 5 * dt) / 2, u = d > 0.01 ? dx / d : side(b.team), v = d > 0.01 ? dz / d : 0; a.x -= u * m; a.z -= v * m; b.x += u * m; b.z += v * m; settle(a); settle(b); } // 서로 겹쳐 서지 않게 살살 밀어낸다
  for (const s of w.shots) { const m = s.s.v * dt; s.x += s.dx * m; s.z += s.dz * m; s.left -= m; for (const e of foes(w, s.by.team)) if (dist(e, s) < s.s.w + (e.kind === 'hero' ? 0.6 + e.S.big * 0.6 : e.big ? 0.9 : 0.5) && !s.seen?.includes(e.n)) { hurt(w, e, s.pow * (e.kind === 'crow' ? 0.8 : 1), s.by); daze(e, s.s, s.s.pull ? s.by : { x: s.x - s.dx * 3, z: s.z - s.dz * 3 }); w.events.push({ type: 'pop', x: s.x, z: s.z, team: s.by.team }); if (s.seen) s.seen.push(e.n); else { s.left = 0; break; } } } w.shots = w.shots.filter((s) => s.left > 0);
  for (const z of w.zones.slice()) { // 바닥에 깔리는 것들
    if (z.wait > 0) { z.wait -= dt; if (z.follow && !z.by.dead) { z.x = z.by.x; z.z = z.by.z; } if (z.wait > 0) continue; if (z.pow && z.s.type !== 'rain') { w.events.push({ type: 'boom', x: z.x, z: z.z, r: z.s.r, team: z.by.team, star: z.s.star, look: z.s.look }); let many = 0; for (const e of foes(w, z.by.team)) if (dist(e, z) < z.s.r + 0.3) { many++; hurt(w, e, z.pow, z.by, z.src); daze(e, z.s, z); } if (many > 1 && !z.src && z.by.D.p?.type === 'crowd') { for (const k of ['a', 'b', 'c']) z.by.cd[k] = Math.max(0, z.by.cd[k] - z.by.D.p.cut); w.events.push({ type: 'perk', i: z.by.i, x: z.by.x, z: z.by.z }); } if (z.s.heal) for (const h of w.heroes) if (h.team === z.by.team && !h.dead && dist(h, z) < z.s.r + 0.3) { mend(h, z.s.heal * power(z.by) * (1 + z.by.S.heal) * (z.weak || 1), z.by); w.events.push({ type: 'heal', i: h.i }); } } }
    else { z.left -= dt; z.tick -= dt; const beat = z.tick <= 0; if (beat) z.tick = 0.5;
      if (z.s.type === 'rain') { if (beat) { w.events.push({ type: 'boom', x: z.x, z: z.z, r: z.s.r, team: z.by.team, soft: 1 }); for (const e of foes(w, z.by.team)) if (dist(e, z) < z.s.r + 0.3) { hurt(w, e, z.pow, z.by); daze(e, z.s); } if (z.s.heal) for (const h of w.heroes) if (h.team === z.by.team && !h.dead && dist(h, z) < z.s.r + 0.3) mend(h, z.s.heal * power(z.by) * (1 + z.by.S.heal), z.by); } }
      else for (const h of w.heroes) if (h.team === z.by.team && !h.dead && dist(h, z) < z.s.r) { if (z.s.less) { h.less = z.s.less; h.lessT = 0.2; } else if (beat) mend(h, z.s.heal * power(z.by) * (1 + z.by.S.heal) * 0.5 * z.up, z.by); } }
  } w.zones = w.zones.filter((z) => z.wait > 0 || z.left > 0);
  // 허수아비 부대
  if (w.t >= w.wave) { w.wave += R.waveEvery; const late = 1 + w.t / 380; for (const team of [0, 1]) { const add = (k, off, big) => { const hp = R.crow.hp * late * (big ? R.big.hp : 1); w.crows.push({ n: w.nid++, kind: 'crow', team, x: side(team) * (R.homeX - 4 - k * 0.3), z: off, off, hp, max: hp, hit: 0, late: late * (big ? R.big.atk : 1), big }); }; for (let k = 0; k < R.wave; k++) add(k, (k - (R.wave - 1) / 2) * 1.5, false); let n = 0; for (const h of w.heroes) if (h.team === team && has(h, 'chief')) add(4, n++ ? -2.6 : 2.6, true); } }
  for (const q of w.odd ? w.crows : w.crows.slice().reverse()) { if (q.hp <= 0) continue; const goal = goalOf(w, 1 - q.team); if (!goal) break; let to = null, bd = 6.5; for (const e of w.crows) if (e.team !== q.team && e.hp > 0 && Math.abs(e.x - q.x) < bd) { const d = dist(e, q); if (d < bd) { bd = d; to = e; } }
    if (!to && dist(goal, q) - thick(goal) < R.crow.range + 0.5) to = goal; if (!to) for (const e of w.heroes) if (e.team !== q.team && !e.dead && e.seen && dist(e, q) < 3) to = e;
    let gx = goal.x, gz = q.off; if (to) { gx = to.x; gz = to.z; } else for (const b of w.builds) if (b.hp > 0 && b.team === q.team && Math.abs(b.x - q.x) < thick(b) + 1.5 && Math.abs(q.z) < thick(b) + 0.4) { gz = (q.off < 0 ? -1 : 1) * (thick(b) + 1.2); gx = q.x - side(q.team); } // 우리 건물은 옆으로 돌아간다
    const d = Math.hypot(gx - q.x, gz - q.z), reach = to ? R.crow.range + thick(to) - 0.4 : 0.3; if (d > reach) { const v = R.crow.speed * dt / d; q.x += (gx - q.x) * v; q.z += (gz - q.z) * v; } q.hit -= dt; if (to && d <= reach + 0.3 && q.hit <= 0) { q.hit = 1 / R.crow.rate; hurt(w, to, R.crow.atk * q.late * (to === goal ? 1.7 : 1), q); } }
  w.crows = w.crows.filter((q) => q.hp > 0);
  for (const b of w.odd ? w.builds : w.builds.slice().reverse()) if (b.kind === 'tower' && b.hp > 0) { b.hit -= dt; if (b.hit > 0) continue; const L = foes(w, b.team).filter((e) => dist(e, b) < R.tower.range && (e.kind !== 'hero' || e.seen)), e = L.find((q) => q.kind !== 'hero') || L.sort((p, q) => dist(p, b) - dist(q, b))[0]; if (!e) { b.heat = 0; continue; } b.heat = e.n === b.last ? b.heat + 1 : 0; b.last = e.n; b.hit = 1 / R.tower.rate; w.events.push({ type: 'zap', from: b.n, x: e.x, z: e.z, i: e.kind === 'hero' ? e.i : -1 }); hurt(w, e, R.tower.atk * (1 + w.t / 600) * (1 + R.tower.heat * Math.min(5, b.heat)) * (e.kind === 'crow' ? 1.3 : 1), b); }
  if (w.winner < 0 && w.t >= R.night) { const s = [0, 1].map((t) => w.builds.filter((b) => b.team === t).reduce((a, b) => a + b.hp / b.max * (b.kind === 'home' ? 2 : 1), 0)), k = [0, 1].map((t) => w.heroes.filter((h) => h.team === t).reduce((a, h) => a + h.kills, 0)); w.winner = s[0] !== s[1] ? (s[0] > s[1] ? 0 : 1) : k[0] !== k[1] ? (k[0] > k[1] ? 0 : 1) : rand(w) < 0.5 ? 0 : 1; w.why = 'night'; }
}
