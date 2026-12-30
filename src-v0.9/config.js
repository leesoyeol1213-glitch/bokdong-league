// 손맛과 균형 수치는 전부 여기. 단위: 미터, 초. 0팀은 왼쪽(블루팀), 1팀은 오른쪽(레드팀)
export const HZ = 30, DT = 1 / HZ;
// 외길 하나. 왼쪽 창고(-homeX)에서 오른쪽 창고(+homeX)까지 곧게 이어진다
export const R = {
  halfX: 66, halfZ: 9.5, homeX: 55, towers: [17.5, 37], // 장승: 바깥, 안쪽(가운데에서 떨어진 거리)
  bush: [[-7, -7.4], [7, -7.4], [-7, 7.4], [7, 7.4], [-27.5, -7.4], [27.5, -7.4]], bushR: 2,
  fruit: { at: [[-26.5, 6.8], [26.5, 6.8], [0, -6.8]], first: 60, every: 45, heal: 0.24, r: 1.4 }, // 먹으면 기운이 차는 사과
  sight: 16, body: 1.35, // body: 선수끼리 벌어지는 거리
  sunset: 420, night: 720, sunsetHurt: 6, // 노을: 건물이 약해진다. 밤: 남은 힘으로 판정
  waveFirst: 12, waveEvery: 18, wave: 4,
  crow: { hp: 235, atk: 16, rate: 1, range: 1.8, speed: 4.2, r: 0.5, xp: 26 }, big: { hp: 1.5, atk: 1.1 }, // big: 허수아비 대장이 부르는 덩치
  tower: { hp: 2300, atk: 100, rate: 1.1, range: 8, r: 1.6, heat: 0.35 }, // heat: 같은 상대를 연달아 때릴수록 세진다
  heavy: 0.008, // 탱커의 평타에는 제 최대 체력의 0.8%가 더해진다. 건물에는 빼고(체력 아이템을 사도 딜이 는다)
  fort: { t: 240, k: 0.4 }, // 장승 방패: 처음 4분은 장승이 덜 다친다(허수아비를 잡을 시간)
  home: { hp: 3000, r: 3.2 },
  duo: { t: 3, r: 11, more: 1.3 }, // 합동 필살기: 친구가 쓴 지 몇 초 안에, 가까이서 이어 쓰면 세진다
  level: [0, 110, 260, 480, 770, 1130, 1560, 2060, 2630, 3270], grow: 0.065, killXp: 90, trickle: 2, share: 15, catchUp: 0.22, // catchUp: 상대 평균보다 레벨이 낮으면 더 빨리 큰다
  rest: (lv, t) => 6 + lv * 1 + (t > 420 ? 4 : 0), regen: 3, homeHeal: 0.13, homeR: 9,
  gold: { start: 350, trickle: 3.2, last: 16, near: 9, kill: 130, help: 70, tower: 170, behind: 0.12 }, // last: 직접 마무리한 덤, behind: 뒤진 팀이 더 받는 정도(레벨 차 하나마다)
};
// 아이템: 칸 셋. 같은 것을 다시 사면 별이 늘어난다(셋까지). st는 별 하나의 힘이고 STAR만큼 곱한다
export const SLOTS = 3, STAR = [0, 1, 2, 3.2], COST = [350, 550, 800];
export const ITEMS = {
  honey: { name: '꿀사과', text: '체력이 늘고 저절로 차올라요', st: { hp: 0.09, regen: 0.004 } },
  lid: { name: '무쇠 솥뚜껑', text: '맞아도 덜 아파요', st: { less: 0.055, hp: 0.04 } },
  cushion: { name: '가시 방석', text: '때린 상대에게 되돌려 줘요', st: { hp: 0.07, thorn: 0.08 } },
  glove: { name: '불끈 장갑', text: '때리기가 세져요', st: { atk: 0.13 } },
  fan: { name: '날쌘 부채', text: '더 빨리 때려요', st: { rate: 0.11 } },
  straw: { name: '수정과 빨대', text: '때린 만큼 기운이 차요', st: { life: 0.045, atk: 0.05 } },
  awl: { name: '뾰족 송곳', text: '튼튼한 상대일수록 더 아파요', st: { onhit: 0.006, atk: 0.05 } },
  candy: { name: '별사탕', text: '기술이 세져요', st: { pow: 0.12 } },
  clock: { name: '뻐꾸기시계', text: '기술이 빨리 차요', st: { cd: 0.065, pow: 0.04 } },
  goblin: { name: '도깨비불', text: '기술에 맞은 상대를 더 태워요', st: { burn: 0.014, pow: 0.05 } },
  shoes: { name: '날쌘 운동화', text: '발이 빨라져요', st: { speed: 0.045, cd: 0.03 } },
  wrap: { name: '할머니 보자기', text: '친구를 더 많이 채워요', st: { heal: 0.13, hp: 0.05 } },
  mallet: { name: '떡메', text: '장승과 창고를 더 세게 쳐요', st: { build: 0.16, atk: 0.07 } },
};
// 증강: 시작, 3, 6, 9레벨에 셋 중 하나. tier: s 은, g 금, p 무지개. 한 판의 네 번은 모두에게 같은 등급으로 나온다
export const AUG_LV = [1, 3, 6, 9], TIER = { s: '은', g: '금', p: '무지개' }, TIERS = ['sggp', 'gsgp', 'sgpg', 'gspg', 'spgg', 'psgg'];
export const AUGS = {
  meal: { tier: 's', name: '든든한 아침', text: '체력이 많이 늘어요', st: { hp: 0.18 } },
  spicy: { tier: 's', name: '매운 손맛', text: '때리기가 세져요', st: { atk: 0.18 } },
  pepper: { tier: 's', name: '고춧가루', text: '기술이 세져요', st: { pow: 0.17 } },
  deft: { tier: 's', name: '재빠른 손', text: '기술이 빨리 차요', st: { cd: 0.14 } },
  feet: { tier: 's', name: '가벼운 발', text: '빨라져요. 안 맞고 있으면 더 빨라요', st: { speed: 0.12, cd: 0.04 } },
  purse: { tier: 's', name: '두둑한 주머니', text: '바로 450냥! 허수아비도 돈을 더 줘요', gold: 450, st: { crowGold: 0.4 } },
  sip: { tier: 's', name: '식혜 한 모금', text: '상대를 아프게 한 만큼 기운이 차요', st: { life: 0.08 } },
  sickle: { tier: 's', name: '허수아비 사냥꾼', text: '허수아비에게 훨씬 세고, 잡으면 기운이 차요', st: { mob: 0.6 } },
  echo: { tier: 'g', name: '메아리', text: '기술을 두 번 쓸 때마다 한 번 더 나가요' },
  spark: { tier: 'g', name: '찌릿찌릿', text: '세 번째 때리기마다 번개가 옆으로 튀어요' },
  snow: { tier: 'g', name: '굴러온 눈덩이', text: '상대를 쉬게 할 때마다 계속 세져요' },
  gift: { tier: 'g', name: '마지막 선물', text: '쓰러지면 그 자리에서 펑 터져요' },
  chief: { tier: 'g', name: '허수아비 대장', text: '우리 부대에 덩치가 하나씩 더 와요' },
  hop: { tier: 'g', name: '폴짝 신발', text: '기술을 쓰면 잠깐 아주 빨라져요', st: { cd: 0.06 } },
  cover: { tier: 'g', name: '도시락 뚜껑', text: '싸움이 시작되면 보호막이 생겨요', st: { hp: 0.06 } },
  ice: { tier: 'g', name: '얼음 동동', text: '때린 상대가 느려져요', st: { atk: 0.08 } },
  giant: { tier: 'p', name: '거인', text: '몸집과 체력이 커다래져요', st: { hp: 0.42, atk: 0.1, pow: 0.1, speed: -0.05, big: 0.42 } },
  star: { tier: 'p', name: '별똥별', text: '기술을 맞히면 하늘에서 별이 떨어져요' },
  again: { tier: 'p', name: '벌떡', text: '쓰러질 때 그 자리에서 다시 일어나요', st: { hp: 0.08 } },
  orbit: { tier: 'p', name: '빙글빙글 사과', text: '사과가 둘레를 돌며 상대를 때려요' },
  bowl: { tier: 'p', name: '필살기 곱빼기', text: '필살기가 거의 두 배로 자주 차요', st: { ucd: 0.48, pow: 0.08 } },
  grit: { tier: 'p', name: '오기', text: '지칠수록 세지고 덜 아파요' },
  scope: { tier: 'p', name: '긴 팔', text: '때리는 거리가 확 늘어요', st: { range: 1.7, atk: 0.05 } },
  rich: { tier: 'p', name: '황금 보따리', text: '바로 1,800냥을 받아요', gold: 1800 },
};
export const REC = { tank: ['lid', 'honey', 'cushion', 'shoes', 'clock'], fighter: ['glove', 'lid', 'straw', 'awl', 'honey'], assassin: ['glove', 'candy', 'awl', 'straw', 'goblin'], ranger: ['fan', 'glove', 'straw', 'awl', 'mallet'], mage: ['candy', 'clock', 'goblin', 'honey', 'shoes'], helper: ['wrap', 'clock', 'honey', 'lid', 'shoes'] }; // 역할마다 권하는 순서
// p: 늘 지니는 패시브. 탱커는 역할에, 나머지는 선수(HEROES.*.p)에 있다
export const ROLES = { tank: { name: '탱커', text: '앞에서 버티고 길을 열어요', p: { name: '든든한 주먹', text: '체력이 높을수록 평타가 세져요' } }, fighter: { name: '딜러', text: '붙어서 오래 싸워요' }, assassin: { name: '암살자', text: '파고들어 한 명을 노려요' }, ranger: { name: '원딜', text: '멀리서 계속 때려요' }, mage: { name: '마법사', text: '한꺼번에 크게 터뜨려요' }, helper: { name: '도우미', text: '친구를 살리고 지켜요' } };
// 기본 공격은 자동. 기술 둘(a, b)과 필살기 u. pow는 피해량, heal은 회복량. text는 고르는 화면의 설명
// extra: 친구가 아닌 조연. 고를 수는 있지만 컴퓨터 자리는 친구들이 먼저 채운다
export const HEROES = {
  js: { name: '정석사', hit: '등산화 콕', role: 'tank', hp: 1340, atk: 45, rate: 0.95, range: 2.3, speed: 5.7,
    a: { name: '배낭 휘두르기', text: '둘레를 때리고 밀어내요', type: 'burst', cd: 6.5, pow: 165, r: 3.2, wait: 0.2, push: 3 }, b: { name: '텐트 치기', text: '겨눈 자리에 쳐요. 안에 있으면 덜 아파요', type: 'camp', cd: 14, r: 3.8, t: 4, reach: 5, less: 0.35 }, c: { name: '등산 스틱', text: '앞으로 성큼 찌르고 들어가요', type: 'dash', cd: 9, pow: 118, reach: 5.5, slow: 1 }, u: { name: '산사태 주의', text: '넓게 멈춰 세워요', type: 'burst', cd: 58, pow: 225, r: 5.5, wait: 0.6, stun: 1, slow: 2 } },
  tk: { name: '거북긔', hit: '블록 콩', role: 'tank', hp: 1330, atk: 42, rate: 0.9, range: 2.3, speed: 5.4,
    a: { name: '차곡차곡 블록', text: '빈틈없이 쌓은 탑이 떨어져 멈춰요', type: 'spot', cd: 7, pow: 142, r: 2.3, wait: 0.55, reach: 7, stun: 0.6, look: 'block' }, b: { name: '미리 챙긴 등딱지', text: '이럴 줄 알고! 지친 우리 편을 막아 줘요', type: 'guard', cd: 11, shield: 160, t: 3, reach: 7 }, c: { name: '블록 굴리기', text: '굴러가며 모두 느리게 해요', type: 'shot', cd: 8.5, pow: 120, reach: 8.5, w: 0.95, v: 13, pierce: true, slow: 1.3, look: 'block' }, u: { name: '다 계획이 있지', text: '상대는 느려지고 우리 편은 빨라져요', type: 'burst', cd: 55, pow: 190, r: 6, wait: 0.4, slow: 2.6, cheer: 0.35, cheerT: 4 } },
  og: { name: '옹기', hit: '뚜껑 딱', role: 'tank', hp: 1310, atk: 42, rate: 0.9, range: 2.3, speed: 5.5, extra: true,
    a: { name: '새끼줄 던지기', text: '맞은 상대를 끌어와요', type: 'shot', cd: 9, pow: 130, reach: 9.5, w: 0.75, v: 19, pull: 5.5, stun: 0.3 }, b: { name: '독 안에 쏙', text: '잠깐 아주 단단해져요', type: 'shell', cd: 13, t: 2.6, less: 0.5, heal: 90 }, c: { name: '동치미 국물', text: '겨눈 자리가 미끌미끌 느려져요', type: 'rain', cd: 10, pow: 42, r: 2.7, reach: 7, t: 2.5, slow: 0.6 }, u: { name: '장독 구르기', text: '굴러가며 부딪힌 상대를 멈춰요', type: 'boost', cd: 55, pow: 215, t: 3.2, fast: 0.6, r: 2, stun: 0.8 } },
  bokdong: { name: '임복동', hit: '장갑 펀치', role: 'fighter', hp: 1230, atk: 50, rate: 1.05, range: 2.4, speed: 6.1,
    p: { name: '사과 힘', text: '길가 사과를 먹으면 한동안 빨라져요', type: 'fruit', fast: 0.35, t: 6 },
    a: { name: '사과 던지기', text: '곧게 날아가 맞혀요', type: 'shot', cd: 5.5, pow: 168, reach: 9.5, w: 0.7, v: 20 }, b: { name: '헬멧 박치기', text: '달려들어 잠깐 멈춰요', type: 'dash', cd: 9, pow: 125, reach: 6.5, stun: 0.35 }, c: { name: '사과 상자', text: '겨눈 자리에 쏟아져 느려져요', type: 'spot', cd: 9, pow: 130, r: 2.5, wait: 0.5, reach: 7.5, slow: 1.2 }, u: { name: '사과 부스터', text: '사과 힘으로 달리며 모두 쳐요', type: 'boost', cd: 50, pow: 230, t: 3.4, fast: 0.6, r: 2 } },
  mc: { name: '마충구', hit: '서류철 탁', role: 'fighter', hp: 1140, atk: 49, rate: 1.2, range: 2.4, speed: 6.3,
    p: { name: '멈추지 않는 발', text: '계속 움직이면 평타가 빨라져요', type: 'stride', rate: 0.2, up: 1.5, down: 3 },
    a: { name: '서류 날리기', text: '종이 세 장이 부채꼴로 날아가요', type: 'shot', cd: 5.5, pow: 85, reach: 7, w: 0.6, v: 17, n: 3, fan: 0.24 }, b: { name: '전력 질주', text: '앞으로 달려 나가요', type: 'dash', cd: 7.5, pow: 90, reach: 6.5 }, c: { name: '가방 던지기', text: '맞은 상대를 잠깐 멈춰요', type: 'shot', cd: 10, pow: 110, reach: 8, w: 0.75, v: 17, stun: 0.6 }, u: { name: '오늘도 달린다', text: '훨씬 빨리 때리고 덜 아파요', type: 'rage', cd: 52, t: 5.5, quick: 0.6, less: 0.22, fast: 0.2 } },
  km: { name: '킴리', hit: '죽도 치기', role: 'assassin', hp: 1090, atk: 56, rate: 1.1, range: 2.3, speed: 6.5,
    p: { name: '한 점 집중', text: '같은 상대를 세 번째 때리면 더 아파요', type: 'third', more: 0.5 },
    a: { name: '머리치기', text: '가까운 상대를 크게 때려요', type: 'burst', cd: 5, pow: 185, r: 2.8, wait: 0.15 }, b: { name: '한 걸음', text: '소리 없이 파고들어요', type: 'dash', cd: 7.5, pow: 115, reach: 6 }, c: { name: '기합', text: '앞으로 뻗어 나가 느리게 해요', type: 'shot', cd: 9, pow: 105, reach: 7.5, w: 1, v: 20, pierce: true, slow: 1 }, u: { name: '고요한 한 판', text: '많이 지친 상대일수록 아파요', type: 'finish', cd: 48, pow: 255, lost: 0.28, reach: 4.8 } },
  nr: { name: '누룽지', hit: '앞발 콕', role: 'assassin', extra: true, hp: 1090, atk: 54, rate: 1.35, range: 2, speed: 6.8,
    p: { name: '킁킁', text: '지친 상대가 가까우면 빨라져요', type: 'sniff', low: 0.5, r: 10, fast: 0.2 },
    a: { name: '덥석', text: '뛰어들어 물고 느리게 해요', type: 'dash', cd: 6.5, pow: 190, reach: 5.5, slow: 1.2 }, b: { name: '살금살금', text: '안 보이게 되고, 첫 공격이 아파요', type: 'hide', cd: 13, t: 3, fast: 0.25, sneak: 140 }, c: { name: '멍!', text: '큰 소리로 짖어 모두 느리게 해요', type: 'shot', cd: 9.5, pow: 95, reach: 6.5, w: 1.2, v: 18, pierce: true, slow: 1.1 }, u: { name: '우다다', text: '정신없이 뛰며 모두 들이받아요', type: 'boost', cd: 48, pow: 265, t: 3, fast: 0.65, r: 1.8, slow: 1 } },
  dk: { name: '다크', hit: '자판 탁', role: 'assassin', secret: true, hp: 1120, atk: 56, rate: 1.05, range: 2.4, speed: 6.4,
    p: { name: '빈틈 찾기', text: '멈추거나 느려진 상대는 더 아파요', type: 'gap', more: 0.25 },
    a: { name: '네모 조각', text: '조각이 뚫고 지나가요', type: 'shot', cd: 5.5, pow: 180, reach: 9, w: 0.7, v: 21, pierce: true }, b: { name: '그림자', text: '안 보이게 되고, 첫 공격이 아파요', type: 'hide', cd: 13, t: 2.6, fast: 0.3, sneak: 125 }, c: { name: '버그 심기', text: '겨눈 자리의 상대가 느려져요', type: 'spot', cd: 10, pow: 130, r: 2.4, wait: 0.6, reach: 8, slow: 1.4 }, u: { name: '화면 끄기', text: '많이 지친 상대일수록 아파요', type: 'finish', cd: 50, pow: 265, lost: 0.28, reach: 5.5 } },
  ky: { name: '경키', hit: '사진 날리기', role: 'ranger', hp: 790, atk: 40, rate: 1.1, range: 7, speed: 5.9,
    p: { name: '좋은 구도', text: '멀리서 맞힐수록 아파요', type: 'frame', more: 0.18, from: 3, to: 11 },
    a: { name: '찰칵', text: '아주 멀리 곧게 날아가요', type: 'shot', cd: 6, pow: 135, reach: 12, w: 0.6, v: 26 }, b: { name: '눈부신 플래시', text: '둘레의 상대가 느려져요', type: 'burst', cd: 11, pow: 60, r: 4, wait: 0.1, slow: 1.8 }, c: { name: '명당 찾기', text: '겨눈 쪽으로 구르고 빨라져요', type: 'dash', cd: 9.5, pow: 0, reach: 4.5, fast: 0.25, t: 1.8 }, u: { name: '단체 사진', text: '멀리 큰 원 안을 한꺼번에', type: 'spot', cd: 55, pow: 250, r: 4.5, wait: 0.9, reach: 11 } },
  br: { name: '브라질리언', hit: '조개 던지기', role: 'ranger', hp: 730, atk: 35, rate: 1.2, range: 6.6, speed: 6,
    p: { name: '내 맘대로 리듬', text: '기술을 쓰면 잠깐 빨라져요', type: 'groove', fast: 0.24, t: 2 },
    a: { name: '탬버린 던지기', text: '모두 뚫고 지나가요', type: 'shot', cd: 6, pow: 110, reach: 9.5, w: 0.8, v: 18, pierce: true }, b: { name: '마음대로 스텝', text: '가볍게 미끄러지고 빨라져요', type: 'dash', cd: 8, pow: 0, reach: 4.5, fast: 0.3, t: 2 }, c: { name: '모래성', text: '겨눈 자리에 솟아 잠깐 멈춰요', type: 'spot', cd: 11, pow: 95, r: 2.1, wait: 0.7, reach: 8, stun: 0.6 }, u: { name: '파도 소환', text: '넓은 파도가 밀고 가요', type: 'shot', cd: 52, pow: 200, reach: 16, w: 2.6, v: 13, pierce: true, slow: 1.5, push: 2 } },
  rk: { name: '락둥이', hit: '피크 튕기기', role: 'mage', hp: 900, atk: 33, rate: 0.95, range: 6.2, speed: 5.8,
    p: { name: '관객 호응', text: '둘 이상 맞히면 기술이 빨리 차요', type: 'crowd', cut: 1.2 },
    a: { name: '기타 한 소절', text: '맞으면 느려져요', type: 'shot', cd: 5, pow: 185, reach: 9.5, w: 1, v: 17, slow: 1.2 }, b: { name: '신나는 박자', text: '둘레의 친구가 빨라져요', type: 'tempo', cd: 12, r: 7, t: 3, fast: 0.25 }, c: { name: '스피커 쿵', text: '겨눈 자리에서 둘레로 밀어내요', type: 'spot', cd: 10, pow: 115, r: 2.6, wait: 0.55, reach: 8, push: 2.4 }, u: { name: '앙코르', text: '둘레의 상대가 모두 멈춰요', type: 'burst', cd: 58, pow: 245, r: 5, wait: 0.5, stun: 1.1 } },
  md: { name: '모도', hit: '연필 날리기', role: 'mage', hp: 670, atk: 26, rate: 0.95, range: 6.3, speed: 5.8,
    p: { name: '꼼꼼한 계산', text: '허수아비를 마무리하면 돈을 더 받아요', type: 'tidy', gold: 5 },
    a: { name: '숫자 폭탄', text: '겨눈 자리에 떨어져 터져요', type: 'spot', cd: 4.8, pow: 140, r: 2.4, wait: 0.55, reach: 9 }, b: { name: '커피 한 잔', text: '가장 지친 친구가 힘을 내요', type: 'heal', cd: 11, heal: 75, reach: 7, fast: 0.2, t: 2.5 }, c: { name: '계산기 던지기', text: '맞은 상대를 잠깐 멈춰요', type: 'shot', cd: 10, pow: 90, reach: 9, w: 0.7, v: 18, stun: 0.6 }, u: { name: '결산', text: '큰 원 안을 여러 번 때려요', type: 'rain', cd: 54, pow: 58, r: 4.4, reach: 10, t: 3, slow: 0.4 } },
  hm: { name: '할망', hit: '귤 던지기', role: 'helper', hp: 910, atk: 38, rate: 1, range: 6.3, speed: 5.8,
    p: { name: '넉넉한 인심', text: '가까운 친구가 조금씩 회복돼요', type: 'kind', heal: 8, r: 6 },
    a: { name: '사과 바구니', text: '겨눈 자리의 친구를 채우고 상대는 아파요', type: 'spot', cd: 7, pow: 65, heal: 125, r: 2.7, wait: 0.4, reach: 8 }, b: { name: '소쿠리 씌우기', text: '친구를 감싸 막아 줘요', type: 'guard', cd: 11, shield: 175, t: 3, reach: 8 }, c: { name: '사과 굴리기', text: '굴러가며 모두 느리게 해요', type: 'shot', cd: 9, pow: 80, reach: 9, w: 0.85, v: 15, pierce: true, slow: 1.1, look: 'apple' }, u: { name: '잔칫상', text: '둘레의 모두가 계속 회복해요', type: 'feast', cd: 58, heal: 85, r: 5, t: 4 } },
  gu: { name: '기우기', hit: '도장 쾅', role: 'helper', hp: 890, atk: 38, rate: 1, range: 6.2, speed: 5.8,
    p: { name: '동네 한 바퀴', text: '싸우지 않고 걸으면 점점 빨라져요', type: 'stroll', fast: 0.18, up: 4, calm: 3 },
    a: { name: '동네 몬스터', text: '상대는 느려지고 친구는 기운 나요', type: 'rain', cd: 9.5, pow: 28, heal: 20, r: 2.8, reach: 8.5, t: 2.5, slow: 0.6, look: 'mon' }, b: { name: '같이 걷자', text: '지친 친구를 챙겨 막아 주고 빨라져요', type: 'guard', cd: 10, shield: 140, t: 2.5, fast: 0.25, reach: 8 }, c: { name: '사과볼 던지기', text: '잡았다! 맞은 상대를 잠깐 멈춰요', type: 'shot', cd: 10, pow: 80, reach: 9, w: 0.75, v: 18, stun: 0.6, look: 'apple' }, u: { name: '전설 떴다', text: '커다란 몬스터가 떨어져 멈춰 세워요', type: 'spot', cd: 58, pow: 200, r: 4, wait: 1, reach: 9, stun: 0.9, look: 'boss' } },
};
