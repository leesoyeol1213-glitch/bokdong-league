// 스킬 보기의 내용: 숫자 설명(config.js에서 바로 뽑는다)과 시연 장면. 화면 없이도 돌아서 시험할 수 있다
import { R, HEROES, ROLES } from './config.js'; import { createMatch, step, stat, buy, reachOf, rateOf, speedOf, attack } from './rules.js';
const passive = (id) => HEROES[id].p || ROLES[HEROES[id].role].p;
export const keysOf = (id) => [...(passive(id) ? ['p'] : []), 'h', 'a', 'b', 'c', 'u'];
export const KIND = { p: '패시브', h: '평타', a: '기술 1', b: '기술 2', c: '기술 3', u: '필살기' };
export const about = (id, k) => { const D = HEROES[id]; return k === 'p' ? passive(id) : k === 'h' ? { name: D.hit, text: D.range > 4 ? '멀리서 때려요' : '바로 앞을 때려요' } : D[k]; };
const LV = (k) => (k === 'u' ? 3 : 1), pct = (n) => `${Math.round(n * 1000) / 10}%`;

// 설명표: [이름, 값]. 피해와 회복은 처음 배웠을 때(기술 1레벨, 필살기 3레벨)의 값
export function facts(id, k) {
  const D = HEROES[id], L = [], add = (n, v) => L.push([n, v]);
  if (k === 'p' && D.p) { const p = D.p, t = p.type;
    if (t === 'fruit') { add('달리기', `+${pct(p.fast)}`); add('이어지는 시간', `${p.t}초`); add('사과 자리', '길가 세 곳'); } if (t === 'stride') { add('평타 빠르기', `최대 +${pct(p.rate)}`); add('가득 차기까지', `${p.up}초 움직이기`); add('멈추면', '천천히 줄어요'); }
    if (t === 'third') { add('세 번째 평타', `+${pct(p.more)}`); add('상대가 바뀌면', '처음부터 다시'); } if (t === 'sniff') { add('달리기', `+${pct(p.fast)}`); add('지친 상대', `체력 ${pct(p.low)} 아래`); add('거리', `${p.r}m 안`); }
    if (t === 'gap') { add('피해', `+${pct(p.more)}`); add('언제', '멈추거나 느려진 상대'); } if (t === 'frame') { add('피해', `최대 +${pct(p.more)}`); add('거리', `${p.from}m부터 늘어 ${p.to}m에서 최대`); }
    if (t === 'groove') { add('달리기', `+${pct(p.fast)}`); add('이어지는 시간', `${p.t}초`); add('언제', '어떤 기술이든 쓸 때'); } if (t === 'crowd') { add('기술 1, 2, 3', `${p.cut}초 빨리 차요`); add('언제', '한 번에 둘 이상 맞힐 때'); }
    if (t === 'tidy') { add('마무리한 돈', `+${p.gold}냥`); add('언제', '마지막 한 대를 때릴 때'); } if (t === 'kind') { add('회복', `1초마다 ${p.heal}`); add('둘레', `${p.r}m`); add('나에게는', '없어요'); } if (t === 'stroll') { add('달리기', `최대 +${pct(p.fast)}`); add('가득 차기까지', `${p.up}초 걷기`); add('맞거나 때리면', `${p.calm}초 쉬었다가`); }
    return L; }
  if (k === 'p') { const hp = D.hp; add('덤으로 붙는 피해', `최대 체력의 ${pct(R.heavy)}`); add('1레벨이면', `${Math.round(D.atk)} + ${Math.round(hp * R.heavy)}`); add('키우는 법', '체력 아이템'); add('장승과 창고에는', '덤 없음'); return L; }
  if (k === 'h') { add('피해', Math.round(D.atk + (D.role === 'tank' ? D.hp * R.heavy : 0))); add('빠르기', `1초에 ${D.rate}번`); add('거리', `${D.range}m`); return L; }
  const s = D[k], g = 1 + R.grow * (LV(k) - 1), v = (n) => Math.round(n * g), beat = s.type === 'rain' ? '0.5초마다 ' : '';
  if (s.pow) add('피해', `${beat}${v(s.pow)}${s.n ? ` × ${s.n}장` : ''}`); if (s.lost) add('지친 만큼', `잃은 체력의 ${pct(s.lost)} 더`); if (s.sneak) add('숨어서 첫 평타', `피해 +${v(s.sneak)}`);
  if (s.heal) add('회복', s.type === 'feast' ? `1초마다 ${v(s.heal)}` : `${beat}${v(s.heal)}`); if (s.type === 'rage') add('회복', '최대 체력의 12%'); if (s.shield) add('막아 주기', `${v(s.shield)}, ${s.t}초`); if (s.less) add('받는 피해', `-${pct(s.less)}`); if (s.quick) add('평타 빠르기', `+${pct(s.quick)}`);
  if (s.stun) add('멈추기', `${s.stun}초`); if (s.slow) add('느리게', `${s.slow}초`); if (s.push) add('밀어내기', `${s.push}m`); if (s.pull) add('끌어오기', `${s.pull}m`); if (s.fast) add('달리기', `+${pct(s.fast)}`); if (s.cheer) add('우리 편 달리기', `+${pct(s.cheer)}, ${s.cheerT}초`); if (s.pierce) add('뚫기', '여럿을 한 번에');
  if (s.t && !s.shield) add('이어지는 시간', `${s.t}초`); if (s.reach) add(s.type === 'dash' ? '나아가는 거리' : '거리', `${s.reach}m`); if (s.r) add('둘레', `${s.r}m`); add('다시 쓰기까지', `${s.cd}초`); return L;
}

const trioAt = (x, r) => [[x - r * 0.55, 0], [x + r * 0.45, -r * 0.74], [x + r * 0.45, r * 0.74]];
// 장면: me, foes, pals는 [x, z, 남은 체력 비율]. at초에 aim으로 기술을 쓴다. hit: 내가 때릴지, foeHit: 상대가 때리는 우리 편, go(t): 움직일 방향
const lap = (h, end = 6.2) => { h.way = h.x > end ? -1 : h.x < -end ? 1 : h.way || 1; return [h.way, 0]; }, rest = [0, 0]; // lap: 무대 안에서 왔다 갔다 달리기
export function scene(id, k) {
  const D = HEROES[id], near = (r) => Math.min(6, r), base = { me: [-3.2, 0], foes: [], pals: [], at: 1, len: 3.6, aim: [3, 0] };
  const lone = { ...base, at: 99 }, melee = Math.min(D.range - 0.25, 6.4), now = (n) => Math.round(n), P = k === 'p' && D.p;
  if (P) { const t = P.type; // cap: 무대 아래에 적는 말
    if (t === 'fruit') return { ...lone, me: [-6, 0, 0.6], go: (q, h) => lap(h), fruit: [0, 0], len: 6, cap: (h) => (h.fast > 0 ? '사과 냠! 빨라졌어요' : '길가 사과를 향해') };
    if (t === 'stride') return { ...lone, me: [-6, 0], foes: [[5.2, 0]], go: () => [1, 0], hit: 0.6, len: 5.6, cap: (h) => `평타 1초에 ${rateOf(h).toFixed(2)}번` };
    if (t === 'third') return { ...lone, me: [-melee / 2, 0], foes: [[melee / 2, 0]], hit: true, len: 6.2, cap: (h) => (h.blow3 ? '셋! 더 아파요' : ['때려 볼까요', '하나', '둘'][h.same] || '') };
    if (t === 'sniff') return { ...lone, me: [-6.2, 0], foes: [[7.6, -0.6, 0.35]], go: (q, h) => lap(h, 5.2), len: 5, cap: (h) => (h.keen ? '지친 상대 냄새! 빨라졌어요' : '킁킁') };
    if (t === 'frame') return { ...lone, me: [-3.6, 0], foes: [[3.1, 1], [-0.6, -1]], hit: true, turn: 3.2, len: 6.4, cap: (h, w) => (w.t < 3.2 ? '가까이서 맞히면 보통' : '멀리서 맞히면 더 아파요') };
    if (t === 'groove') return { ...base, use: 'c', me: [-6, 0], foes: trioAt(1.5, 1.6), go: (q, h) => lap(h), aim: [1.6, 0], at: 1.2, len: 4.4, cap: (h) => (h.fast > 0 ? '기술을 쓰니 빨라졌어요' : '보통 걸음') };
    if (t === 'crowd') return { ...base, use: 'c', foes: trioAt(2.2, 2.2), aim: [2.3, 0], at: 1.4, len: 4.2, cool: { a: 5 }, cap: (h) => `기술 1 다시 쓰기까지 ${h.cd.a.toFixed(1)}초` };
    if (t === 'tidy') return { ...lone, me: [-3, 0], crows: [2.4, 4.4, 6.4], hit: true, len: 5.4, cap: () => '마무리할 때마다 덤' };
    if (t === 'kind') return { ...lone, me: [-1.4, 0], pals: [[1, 0.4, 0.3]], len: 5, cap: (h, w) => `친구 체력 ${now(w.heroes[1].hp)}` };
    if (t === 'stroll') return { ...lone, me: [-6, 0], go: (q, h) => lap(h), len: 7, cap: (h) => `걸음 빠르기 +${now((speedOf(h) / h.D.speed - 1) * 100)}%` };
    return { ...base, use: 'c', me: [-melee / 2, 0], foes: [[melee / 2, 0]], hit: true, aim: [melee / 2, 0], at: 2, len: 5.6, cap: (h, w) => (w.heroes[3].slow > 0 ? '느려졌어요! 빈틈이에요' : '보통 때') }; } // gap
  if (k === 'h' || k === 'p') { const d = Math.min(D.range - 0.25, 6.4); return { ...base, me: [-d / 2, 0], foes: [[d / 2, 0]], hit: true, at: 99, len: k === 'p' ? 7 : 4.2, eat: k === 'p' ? 3.4 : 0, cap: k === 'p' ? (h) => (h.items.length ? `체력 아이템을 사면! 평타 ${now(attack(h))}` : `처음에는 평타 ${now(attack(h))}`) : null }; }
  const s = D[k], x0 = -3.2, trio = trioAt, t = s.type;
  if (t === 'shot') { const d = near(s.reach * (s.n ? 0.8 : 0.62)), n = s.n ? [-1, 0, 1].map((i) => [x0 + d * Math.cos(i * s.fan), d * Math.sin(i * s.fan) * 1.15]) : s.pierce ? [[x0 + d - 1.6, 0], [x0 + d + 0.8, 0.35]] : [[x0 + d, 0]]; return { ...base, me: [x0, 0], foes: n, aim: [x0 + d, 0], len: 3.4 }; }
  if (t === 'dash') return s.pow ? { ...base, foes: [[x0 + s.reach * 0.62, 0]], aim: [x0 + s.reach, 0], len: 3 } : { ...base, me: [4.4, 0], foes: [[6.4, 0]], aim: [-6, 0], go: (q, h) => (q > 1.25 && h.x > -6 ? [-1, 0] : rest), len: 3.4 }; // 피해가 없으면 빠져나오는 기술
  if (t === 'burst') { const r = s.r * 0.62; return { ...base, me: [0, 0], foes: [[r, 0], [-r * 0.6, -r * 0.8], [-r * 0.6, r * 0.8]].map(([x, z]) => [x, z * Math.min(1, 2.6 / Math.abs(z || 1))]), pals: s.cheer ? [[-4.8, 1.2]] : [], palGo: (q, h) => (s.cheer && q > 1.1 ? lap(h) : rest), aim: [r, 0], len: 3.6 }; }
  if (t === 'spot' || t === 'rain') { const d = near(s.reach * 0.7), x = x0 + d; return { ...base, foes: trio(x, Math.min(s.r, 2.8)), pals: s.heal ? [[x - s.r * 0.35, 1.7, 0.4]] : [], aim: [x + 0.1, 0], len: 1 + (s.wait || 0.35) + (t === 'rain' ? s.t : 0) + 1.5 }; }
  if (t === 'camp') return { ...base, me: [0, 0.5], pals: [[-2.6, 1.2]], foes: [[2.1, 0.5]], foeHit: 'me', aim: [-1, -1.2], at: 2, len: 6 };
  if (t === 'shell') return { ...base, me: [-1, 0, 0.6], foes: [[1.2, 0]], foeHit: 'me', at: 2, len: 5 };
  if (t === 'guard' || t === 'heal') return { ...base, pals: [[0.6, 0, 0.45]], foes: t === 'guard' ? [[2.7, 0]] : [], foeHit: t === 'guard' ? 'pal' : '', palGo: (q, h) => (s.fast && t === 'heal' && q > 1.4 ? lap(h) : rest), aim: [0.6, 0], len: t === 'guard' ? 4.6 : 3.4 };
  if (t === 'tempo') return { ...base, me: [-6, 0], pals: [[-6, -1.7], [-6, 1.7]], go: (q, h) => lap(h), palGo: (q, h) => lap(h), aim: [0, 0], at: 1.6, len: 4.8 };
  if (t === 'feast') return { ...base, me: [0, 0, 0.4], pals: [[-2.2, 1.2, 0.3], [2.2, 1.2, 0.35]], aim: [0, 0], len: 5.4 };
  if (t === 'hide') return { ...base, me: [-5, 0], foes: [[3, 0]], hit: 2.2, go: (q) => (q > 1.2 ? [1, 0] : rest), len: 4.6 };
  if (t === 'finish') return { ...base, me: [-2, 0], foes: [[1.8, 0, 0.45]], aim: [1.8, 0], len: 3 };
  if (t === 'rage') return { ...base, me: [-1, 0, 0.6], foes: [[1.1, 0]], hit: true, at: 2.2, len: 6.2 };
  return { ...base, me: [-6, 0], foes: [[-1.5, 0.3], [1.2, -0.4], [3.8, 0.2]], aim: [6, 0], go: (q, h) => (q < 1.1 ? rest : lap(h)), len: 1.1 + s.t + 0.9 }; // boost: 달리며 부딪히기
}

// 무대의 규칙 쪽. 0번 나, 1~2번 친구, 3~5번 상대
export function createStage(id) {
  const pal = ['bokdong', 'hm'].map((q, i) => (q === id ? ['mc', 'rk'][i] : q)), foe = ['mc', 'km', 'tk'].map((q, i) => (q === id ? ['bokdong', 'js', 'og'][i] : q)), w = createMatch({ ids: [id, ...pal, ...foe], seed: 3 }), first = w.nid, me = w.heroes[0], spots = w.fruits.map((f) => ({ ...f })); let k = 'h', C = scene(id, k), mem = {}, fed = false; w.wave = Infinity;
  const reset = () => { w.t = 0; w.nid = first; w.odd = false; w.shots.length = 0; w.zones.length = 0; w.crows.length = 0; w.events = []; w.fruits.forEach((f, i) => Object.assign(f, spots[i], { at: 1e9 }, C.fruit && !i ? { x: C.fruit[0], z: C.fruit[1], at: 0 } : {})); w.duo = [null, null]; w.winner = -1; mem = {}; fed = false;
    w.heroes.forEach((h, i) => { const at = i === 0 ? C.me : i < 3 ? C.pals[i - 1] : C.foes[i - 3]; Object.assign(h, { lv: i ? 1 : LV(k), xp: 0, items: [], augs: [], offer: null, due: [], cd: { a: 0, b: 0, c: 0, u: 0, ...(i ? {} : C.cool) }, run: 0, same: 0, sameN: 0, keen: false, blow3: 0, gold: 0, hit: 0, stun: 0, slow: 0, fast: 0, guard: 0, guardT: 0, less: 0, lessT: 0, inv: 0, boost: 0, boosted: [], rage: 0, hide: 0, dash: null, echo: null, from: {}, safe: 0, loud: 1, aim: undefined, way: 0, dead: 0 }); stat(h); h.hp = h.max * (at?.[2] ?? 1); h.x = h.px = at ? at[0] : i < 3 ? -40 : 40; h.z = h.pz = at ? at[1] : 0; if (!at) h.dead = 1e9; }); for (const x of C.crows || []) w.crows.push({ n: w.nid++, kind: 'crow', team: 1, x, z: 0, off: 0, hp: me.D.atk * 0.8, max: R.crow.hp, hit: 9, late: 1, big: false }); };
  const tick = () => { // 한 칸(1/30초). 한 바퀴가 끝나면 true
    const q = w.t, inp = w.heroes.map(() => ({ hit: false })), say = (o, v) => { if (v) { o.x = v[0]; o.z = v[1]; } }; if (C.go) say(inp[0], C.go(q, me)); if (C.palGo) for (const i of [1, 2]) say(inp[i], C.palGo(q, w.heroes[i]));
    if (C.hit && q >= (C.hit === true ? 0.4 : C.hit)) { const e = C.crows ? w.crows[0] : w.heroes[C.turn && q < C.turn ? 4 : 3]; inp[0].hit = e ? e.n : false; if (e && Math.hypot(me.x - e.x, me.z - e.z) < reachOf(me)) inp[0].x = inp[0].z = 0; } if (C.foeHit && q > 0.3) inp[3].hit = w.heroes[C.foeHit === 'me' ? 0 : 1].n;
    if (q >= C.at && !mem.used) { mem.used = true; inp[0][C.use || k] = C.aim; } if (C.eat && q >= C.eat && !fed) { fed = true; me.dead = 1; me.gold = 1e6; for (const it of ['honey', 'cushion', 'lid']) for (let n = 0; n < 3; n++) buy(w, me, it); me.dead = 0; me.hp = me.max; }
    step(w, inp); me.blow3 = w.events.some((e) => e.type === 'perk' && e.i === 0) ? 0.6 : Math.max(0, me.blow3 - 1 / 30); return w.t >= C.len; };
  return { w, me, reset, tick, get scene() { return C; }, cap: () => C.cap?.(me, w) || '', perk: () => me.blow3 > 0 || me.fast > 0 || me.keen || fed || me.run > 0, play(n) { k = n; C = scene(id, k); reset(); }, aim: () => { const s = me.D[C.use || k]; return s?.cd && w.t < C.at && w.t > C.at - 0.75 && !['boost', 'rage', 'hide', 'shell'].includes(s.type) ? { s, x: C.aim[0], z: C.aim[1] } : null; } };
}
