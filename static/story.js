/* GEO Check 页面逻辑。
   两个页面：首页（#v-home）和报告（#v-report）。加载过程就在报告页上演，不是单独一页。
   数据怎么来（和旧版一样）：
     POST /api/check {url}      → {key} 或 {error}
     GET  /api/result?key=<店>  → 那家店的 result.json；status 不是 done 就每 1.5 秒再读一次
     GET  /api/tile?z=&x=&y=    → 地图底图
   网址：/#k=<店>  直接打开那家店的报告；加 ?static 跳过加载动画。 */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NARROW = matchMedia('(max-width: 900px)');   /* 手机和平板竖屏的宽度。和 story.css 最后 r22 那一段的 900px 是同一个数 */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ic = k => '/static/assets/pf/' + k + '.png';
const EX_KEY = 'baonoodlehouse.com';
const STATIC = /[?&]static\b/.test(location.search);
let view = '';
const api = (path, body) => fetch(path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined).then(r => r.json());

/* =====================================================================
   首页
   ===================================================================== */
/* ---------- 分段控件 ---------- */
function segSet(seg, val, key){
  const btns = [...seg.querySelectorAll('button')];
  btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset[key] === val)));
  const on = btns.find(b => b.dataset[key] === val), th = seg.querySelector('.thumb');
  if (on && th){ if (getComputedStyle(seg).flexDirection === 'column'){ th.style.height = on.offsetHeight + 'px'; th.style.transform = 'translateY(' + on.offsetTop + 'px)'; } else { th.style.height = ''; th.style.width = on.offsetWidth + 'px'; th.style.transform = 'translateX(' + on.offsetLeft + 'px)'; } }
}

/* ---------- 骨架波浪：每块骨架截取同一条横跨容器的光带，光从右往左一整道扫过去 ---------- */
function setWave(root){
  if (!root) return;
  const r = root.getBoundingClientRect();
  root.querySelectorAll('.sk').forEach(el => {
    const b = el.getBoundingClientRect();
    el.style.setProperty('--x', (b.left - r.left) + 'px');
    el.style.setProperty('--W', r.width + 'px');
    el.style.setProperty('--y', Math.round((b.top - r.top) * .35));
  });
}

/* ---------- 平台滚动带 + 平台格子 ---------- */
const PF1 = [['google','Google 地图','点评'],['yelp','Yelp','点评'],['tripadvisor','Tripadvisor','点评'],['ubereats','Uber Eats','外卖'],['doordash','DoorDash','外卖'],['grubhub','Grubhub','外卖'],['instagram','Instagram','社交'],['tiktok','TikTok','社交'],['reddit','Reddit','社交'],['xiaohongshu','小红书','社交'],['restaurantguru','Restaurant Guru','点评']];
const PF2 = [['eater','Eater','媒体'],['infatuation','The Infatuation','媒体'],['michelin','MICHELIN Guide','媒体'],['timeout','Time Out','媒体'],['seamless','Seamless','外卖'],['fantuan','饭团外卖','外卖'],['hungrypanda','熊猫外卖','外卖'],['facebook','Facebook','社交'],['wanderlog','Wanderlog','媒体'],['yellowpages','Yellow Pages','点评'],['menupages','MenuPages','媒体'],['ezcater','ezCater','团餐']];
function fill(ul, list){
  const one = list.map(p => '<li><img class="pi" src="' + ic(p[0]) + '" alt="">' + p[1] + '<em>' + p[2] + '</em></li>').join('');
  ul.innerHTML = one + one.replace(/<li>/g, '<li class="dup" aria-hidden="true">');
}
fill($('#mq1'), PF1); fill($('#mq2'), PF2);
const GRID = [['google','Google 地图',1],['yelp','Yelp',1],['eater','Eater',0],['ubereats','Uber Eats',1],['infatuation','The Infatuation',0],['instagram','Instagram',1],['reddit','Reddit',0],['doordash','DoorDash',1],['tripadvisor','Tripadvisor',1],['timeout','Time Out',0],['tiktok','TikTok',1],['grubhub','Grubhub',1]];
$('#pgrid').innerHTML = GRID.map((p, i) => '<div class="pf' + (p[2] ? '' : ' x') + '" style="--i:' + i + '"><img class="pi" src="' + ic(p[0]) + '" alt=""><div><b>' + p[1] + '</b><span>' + (p[2] ? '有你' : '没有你 · 对手有') + '</span></div></div>').join('');
document.querySelectorAll('img[data-pf]').forEach(i => { i.src = ic(i.dataset.pf); });

/* ---------- 问 AI 演示：打字 → 发送 → 骨架闪 → 名单出现 → 删掉 → 下一个 ---------- */
const QS = [
  { en:'best soup dumplings near me', zh:'客人在问：附近哪家汤包好吃', list:['Lucky Bowl','@','Pell St. Kitchen','Canal Noodle Co.'] },
  { en:'late night noodles in Chinatown', zh:'客人在问：唐人街哪里能吃宵夜面', list:['Canal Noodle Co.','Golden Reed','Lucky Bowl',null] },
  { en:'where to take my parents for dim sum', zh:'客人在问：带爸妈去哪吃早茶', list:['Jade Pavilion','Pell St. Kitchen','Golden Reed','@'] },
  { en:'cheap eats near Bowery under $20', zh:'客人在问：Bowery 附近 20 美元以内吃什么', list:['@','Lucky Bowl','Mott & Co.','Canal Noodle Co.'] }
];
const chat = $('#chat'), typed = $('#typed'), comp = $('#composer'), gloss = $('#gloss'), verdict = $('#verdict'), input = $('#q');
const rows = [...$('#ans').children];
let chatTok = 0;
const cleanName = v => v.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
function myName(){ const v = input.value.trim(); return v ? cleanName(v) : '你的店'; }
function clearRows(){ rows.forEach(li => li.classList.remove('on', 'is-you', 'is-miss')); verdict.classList.remove('on'); }
async function showAnswer(q, tok){
  chat.classList.add('waving', 'thinking'); setWave(chat);
  await sleep(RM ? 0 : 950); if (tok !== chatTok) return;
  chat.classList.remove('waving', 'thinking');
  let pos = 0;
  for (let i = 0; i < rows.length; i++){
    const li = rows[i], v = q.list[i];
    li.querySelector('.nm').textContent = v === '@' ? myName() : v === null ? '名单里没有你' : v;
    li.querySelector('.n').textContent = v === null ? '–' : String(i + 1);
    li.classList.toggle('is-you', v === '@'); li.classList.toggle('is-miss', v === null);
    if (v === '@') pos = i + 1;
    li.classList.add('on');
    await sleep(RM ? 0 : 110); if (tok !== chatTok) return;
  }
  verdict.textContent = pos ? '推荐了你 · 第 ' + pos : '没推荐你';
  verdict.className = 'verdict on ' + (pos ? 'good' : 'bad');
}
async function chatLoop(){
  const tok = ++chatTok; let i = 0;
  while (tok === chatTok){
    const q = QS[i % QS.length]; i++;
    await sleep(RM ? 300 : 700); if (tok !== chatTok) return;
    gloss.textContent = q.zh; gloss.classList.add('on');
    comp.classList.add('typing');
    if (RM) typed.textContent = q.en;
    else for (const ch of q.en){ typed.textContent += ch; await sleep(34 + Math.random() * 55 + (ch === ' ' ? 40 : 0)); if (tok !== chatTok) return; }
    comp.classList.remove('typing'); comp.classList.add('armed');
    await sleep(RM ? 200 : 650); if (tok !== chatTok) return;
    comp.classList.add('sent'); setTimeout(() => comp.classList.remove('sent'), 220);
    await showAnswer(q, tok); if (tok !== chatTok) return;
    await sleep(RM ? 4000 : 2900); if (tok !== chatTok) return;
    clearRows(); gloss.classList.remove('on'); comp.classList.remove('armed'); comp.classList.add('typing');
    if (RM) typed.textContent = '';
    else while (typed.textContent.length){ typed.textContent = typed.textContent.slice(0, -1); await sleep(16); if (tok !== chatTok) return; }
    comp.classList.remove('typing');
  }
}
function stopChat(){ chatTok++; chat.classList.remove('waving', 'thinking'); clearRows(); typed.textContent = ''; gloss.classList.remove('on'); comp.className = 'composer'; }
input.addEventListener('input', () => rows.forEach(li => { if (li.classList.contains('is-you')) li.querySelector('.nm').textContent = myName(); }));

/* ---------- 报告展台：目录高亮滑过去，卡片一叠一叠往前换；4 秒一换，鼠标放上去暂停 ---------- */
const tocItems = [...document.querySelectorAll('.toc button')], cards = [...document.querySelectorAll('.card')], hl = $('.toc .hl'), toc = $('.toc');
let cur = 0, timer = null, hovering = false;
function placeHL(){ const b = tocItems[cur]; hl.style.width = b.offsetWidth + 'px'; hl.style.height = b.offsetHeight + 'px'; hl.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)'; }
function showCard(i){
  const prev = cur, n = cards.length; cur = i;
  tocItems.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); });
  cards.forEach((c, k) => {
    const d = (k - i + n) % n;
    c.classList.remove('s0', 's1', 's2', 'out');
    if (d === 0) c.classList.add('s0'); else if (d === 1) c.classList.add('s1'); else if (d === 2) c.classList.add('s2'); else if (k === prev) c.classList.add('out');
  });
  placeHL();
  if (toc.scrollWidth > toc.clientWidth) toc.scrollTo({ left: tocItems[i].offsetLeft - 16, behavior: RM ? 'auto' : 'smooth' });
}
function arm(){ clearInterval(timer); if (RM) return; timer = setInterval(() => { if (!hovering && view === 'home' && !document.hidden) showCard((cur + 1) % cards.length); }, 4000); }
tocItems.forEach((b, k) => b.addEventListener('click', () => { showCard(k); arm(); }));
$('#showBody').addEventListener('mouseenter', () => { hovering = true; });
$('#showBody').addEventListener('mouseleave', () => { hovering = false; });

/* =====================================================================
   报告页
   数据：/api/result?key=<店> 读回来的 result.json（字段说明见各 render 函数）。
   流程：读数据 → build() 整理成页面要用的样子 → 每一屏各自 render → 加载动画一屏一屏亮出来。
   ===================================================================== */
const T = window.COPY, rpEl = $('#rp'), prog = $('#prog');
/* G：每一句都能用的词。name = 这家店的短名，rival = 平台那一屏拿来比的店。build() 里填。 */
let G = {};
const CJK = /[\u3400-\u9fff\uf900-\ufaff]/, LAT = /[A-Za-z0-9]/;
/* 英文或数字紧挨着中文时补一个空格：「夸Easy Joy」→「夸 Easy Joy」 */
const pad = (prev, v, next) => { v = String(v); return (prev && CJK.test(prev) && LAT.test(v.charAt(0)) ? ' ' : '') + v + (next && CJK.test(next) && LAT.test(v.charAt(v.length - 1)) ? ' ' : ''); };
/* 把 {词} 换成值。先在 v 里找，找不到再用 G 里的（所以 {name} 哪一句都能直接写） */
const t = (s, v) => { s = String(s); return s.replace(/\{(\w+)\}/g, (m, k, off) => { const x = v && v[k] != null ? v[k] : G[k]; if (x == null) return ''; return pad(s.slice(0, off).replace(/(<[^>]*>)+$/, '').slice(-1), x, s.slice(off + m.length).replace(/^(<[^>]*>)+/, '').charAt(0)); }); };
const plain = s => { const d = document.createElement('i'); d.innerHTML = s; return d.textContent; };
/* 报告里怎么称呼一家店。有中文名用中文名：「Bao Noodle House 包之面」→「包之面」。
   没有中文名：去掉括号和「 - 分店」；自己这家店再去掉后面的品类词：「Easy Joy Dim Sum & AYCE Hot Pot」→「Easy Joy」。
   后台以后可以直接给 store.short_name，有就用它，不用猜。 */
const TAIL = /\s+(?:hand[- ]?pulled|dim sum|ayce|all you can eat|hot ?pot|korean|bbq|barbecue|restaurant|noodles?|dumplings?|kitchen|buffet|cafe|bistro|grill|house|cuisine|sushi|ramen)\b.*$/i;
function shortName(n, own){
  n = String(n || '').replace(/\s*[（(][^）)]*[）)]\s*/g, ' ').split(/\s+[-–|·]\s+/)[0].trim();
  const zh = n.match(/[\u4e00-\u9fff]{2,}/); if (zh) return zh[0];
  if (own || n.length > 24){ const cut = n.replace(TAIL, '').trim();   /* 别家店只有名字太长时才裁：「1915 Lanzhou Hand Pulled Noodles & Dumplings」→「1915 Lanzhou」 */ if (cut.split(/\s+/).length >= 2) return cut; }
  return n;
}
/* 后台写好的句子里也有「你」（比如「先做这几件事」）。数据不改，只在显示的时候换成店名 */
const noYou = s => String(s == null ? '' : s).replace(/你自己(?=能|可以)/g, '自己').replace(/你(?:们|自己)?(?:的?店铺?|家店)?(的)?/g, (m, de, off, str) => de ? pad(str.charAt(off - 1), G.raw, '的') + '的' : pad(str.charAt(off - 1), G.raw, str.charAt(off + m.length)));
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nf = n => Number(n || 0).toLocaleString('en-US');
const CHK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const BANG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v8M12 18h.01"/></svg>';
const ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const GO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 7l5 5-5 5"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>';
const pfIcon = k => ic(String(k).replace(/^cat_/, ''));
const ENG = [['chatgpt_web', 'chatgpt', 'ChatGPT'], ['google_aimode', 'google', 'Google AI']];
let M = null, KEY = '';

/* ---------- 把 result.json 整理成页面要用的样子 ---------- */
function build(d){
  const st = d.store || {}, por = d.portrait || {}, dim = {};
  ((d.score || {}).dims || []).forEach(x => { if (x.score != null) dim[x.key] = x; });
  const nDims = Object.keys(dim).length || 1, total = (d.score || {}).total || 0;
  /* 店名：报告里不写「你」，每一句都写这家店的短名 */
  const name = st.short_name || shortName(st.name, true), rp = d.rival_platforms || {};
  G = { raw: name, name: esc(name), rival: rp.name ? esc(shortName(rp.name)) : '' };
  const qm = d.questions_meta || {}; G.nb = esc(qm.neighborhood_zh || qm.neighborhood || (d.place || {}).nb || '');

  /* 问题：每个问题、每个 AI 问了几遍，哪几遍推荐了这家店 */
  const qs = (d.questions || []).map(q => {
    const runs = ENG.map(e => (((q.engines || {})[e[0]]) || []).filter(r => r.status === 'ok'));
    const all = runs[0].concat(runs[1]);
    return { zh: q.text_zh || q.text, en: q.text_zh ? q.text : '', why: noYou(q.why_zh || ''), runs, klass: q.klass || '', near: q.category === 'near_me', asked: all.length, rec: all.filter(r => r['class'] === 'recommend').length };
  }).filter(q => q.asked);
  /* 12-06：问题分三类显示，先放老板已经站住的（招牌菜），再到品类，最后是往上一层的大类。12-06 之前的报告没有 klass，照旧不分组 */
  if (qs.length && qs.every(q => q.klass)) qs.sort((a, b) => QCLS.indexOf(a.klass) - QCLS.indexOf(b.klass));
  const eng = ENG.map((e, i) => ({ n: qs.reduce((a, q) => a + q.runs[i].length, 0), rec: qs.reduce((a, q) => a + q.runs[i].filter(r => r['class'] === 'recommend').length, 0) }));
  const asked = eng[0].n + eng[1].n, rec = eng[0].rec + eng[1].rec;

  /* 别的店：AI 回答里出现最多的几家，说到最多的排最前。评分和评价数是后台查到的，没查到就不显示，不编。
     报告里不泛泛地写「对手」，每一屏都写那一项上领先的那家店：
       AI 怎么说 → rivals[0]（被说到最多）　AI 看哪里 → siteLead（官网被读得最多）
       地图 → 排第一次数最多的（renderMap 里算）　平台 → rival_platforms 那一家　评价数 → 排行里评价最多的那家（renderQA 里算） */
  const rivals = (d.rivals || []).map(r => ({ name: r.name, short: shortName(r.name), count: r.count || 0, rating: r.rating, reviews: r.review_count })).sort((a, b) => b.count - a.count);
  const siteLead = (d.sites || []).filter(s => s.kind === 'rival').sort((a, b) => b.count - a.count).map(s => ({ name: shortName(String(s.kind_zh || '').replace(/\s*的官网$/, '') || s.name || s.domain), domain: s.domain, count: s.count }))[0] || null;
  /* 官网对比：这家店的官网（site_check）对 官网被 AI 读得最多的那家店的官网（rival_site_check）。
     谁是「读得最多的那家」、两边各被读了几次，看 leaders.website。
     新后台的 result.json 里这三样都有。仓里 data/ 下的两份旧结果没有，就用 static/sample-site-check.js
     里存的那一份（新后台 12-01 对这两家店的真实结果）。连这一份也没有时，退回去用 sites / own_site 里的次数，只比次数。
     这里只是把后端的数整理成页面好用的样子，分数、做到几项、差几项都是后端算好的，前端不自己算。 */
  const SS = (window.SAMPLE_SITE_CHECK || {})[d.key], siteSample = !d.site_check && !!SS, sc = d.site_check || (SS && SS.site_check) || null, rsc = d.rival_site_check || (SS && SS.rival_site_check) || null, lw = ((siteSample ? SS.leaders : d.leaders) || {}).website || null;
  const host = u => String(u || '').replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
  /* 问题的 id → 文字；AI 读官网时记的是问题 id */
  const qText = {}; ((siteSample ? SS.questions : d.questions) || []).forEach(q => { if (q.id) qText[q.id] = q.text_zh || q.text; });
  const siteSide = (c, dom, pg) => { const g = {}; ((c || {}).groups || []).forEach(x => { g[x.key] = { name: x.name, good: x.good || 0, missing: x.missing || 0, items: (x.items || []).map(i => ({ key: i.key, name: i.name, ok: i.ok, see: i.see || '' })) }; });
    const ids = []; (pg || []).forEach(p => (p.questions || []).forEach(q => { if (ids.indexOf(q) < 0) ids.push(q); }));   /* AI 是回答哪几个问题时读了这个官网 */
    return { has: !!c, ok: !!c && c.ok_fetch !== false && !c.blocked, blocked: !!(c && c.blocked), third: !!(c && c.third_party), url: c ? (c.final_url || c.url) : (dom ? 'https://' + dom : ''), domain: dom || host(c && (c.final_url || c.url)), shots: ((c || {}).shots || []).slice(0, 3),
      score: c && c.score != null ? c.score : null, good: c ? c.good : null, missing: c ? c.missing : null, notes: (c && c.notes) || [], groups: g, order: ((c || {}).groups || []).map(x => x.key), qs: ids.map(q => qText[q]).filter(Boolean) }; };
  const rivalDom = (rsc && rsc.domain) || (lw && lw.domain) || (siteLead && siteLead.domain) || '';
  const site = { sample: siteSample, hasLead: !!(lw || siteLead), lead: lw ? shortName(String(lw.whose || '').replace(/\s*的官网$/, '') || lw.domain) : siteLead ? siteLead.name : '',
    own: lw ? (lw.you || 0) : ((d.own_site || {}).count || 0), rival: lw ? (lw.count || 0) : siteLead ? siteLead.count : 0,
    me: siteSide(sc, host(st.website) || (d.own_site || {}).domain, ((siteSample ? SS.own_site : d.own_site) || {}).pages),
    them: siteSide(rsc, rivalDom, ((((siteSample ? SS.sites : d.sites) || []).filter(s => s.domain === rivalDom)[0]) || {}).pages) };

  /* 平台：y = 有这家店，x = 拿来比的那家有、这家没有，z = 两家都没有 */
  const rf = rp.found || {}, hasRival = !!rp.name;
  /* 每个平台再带两样：kind（page = 店里自己能开的平台，mention = 要别人来写的媒体、榜单）和 ai（AI 回答时读了这个网站几次，
     从 sites 里按域名对；榜单那几行和媒体是同一个域名，次数只记在媒体那一行上） */
  const aiOf = dom => { const s = (d.sites || []).filter(x => dom && (x.domain === dom || String(x.domain).endsWith('.' + dom)))[0]; return s ? s.count || 0 : 0; };
  const srcN = k => (((d.source_groups || []).filter(g => g.kind === k)[0]) || {}).count || 0;
  const pf = (((d.platforms || {}).rows) || []).filter(r => !r.error && !r.unsure && (r.kind === 'page' || r.kind === 'mention')).map(r => ({ key: r.key, name: String(r.name).replace(' 地图', ' 地图'), sub: r.sub, kind: r.kind, cls: r['class'] || '', domain: r.domain, ai: /^cat_/.test(r.key) ? 0 : aiOf(r.domain), cat: r.found ? 'y' : (!hasRival || rf[r.key]) ? 'x' : 'z' }));
  const nap = (((d.platforms || {}).rows) || []).filter(r => !r.error && !r.base && (r.phone_ok != null || r.addr_ok != null || r.hours_ok != null)).map(r => ({ key: r.key, name: r.name, phone_ok: r.phone_ok, addr_ok: r.addr_ok, hours_ok: r.hours_ok }));
  /* 营业时间：Google 上的（store.hours）对比各平台上的（platforms.rows[].hours）。两边都是后端真的读到的才比；
     后端没给，这一块就不显示。原来没有时拿 static/sample-hours.js 里编的示例补上、再标「示例数据」，12-05 去掉了：报告里只放真的 */
  const toMap = a => { const o = {}; (a || []).forEach(x => { o[x.day] = hNorm(x.hours); }); return o; }, hRef = toMap(st.hours);
  const hRows = !Object.keys(hRef).length ? [] : (((d.platforms || {}).rows) || []).filter(r => !r.error && !r.base && r.found && r.hours && r.hours.length).map(r => {
    const days = toMap(r.hours);
    return { key: r.key, name: r.name, days, diff: T.days.filter(x => days[x[0]] != null && days[x[0]] !== hRef[x[0]]).map(x => x[0]) };
  });
  const pfN = { y: pf.filter(p => p.cat === 'y').length, x: pf.filter(p => p.cat === 'x').length, z: pf.filter(p => p.cat === 'z').length };

  /* 七个方面 → 做得好的 / 要改进的（带一句有数字的话） */
  const facts = k => { const f = Object.assign({}, (dim[k] || {}).facts || {}); f.miss = (f.n || 0) - (f.found || 0); f.out = (f.n || 0) - (f.top3 || 0); f.bad = (f.bad || []).length; f.rating = st.rating; f.reviews = nf(st.review_count); f.med_n = nf(f.med_n); f.asked = asked; f.rec = rec; f.own = nf(site.own); return f; };
  const dims = Object.keys(dim).filter(k => T.dims[k]).map(k => { const good = dim[k].score >= 60, c = T.dims[k]; return { key: k, score: dim[k].score, good, to: c.to, title: plain(t(good ? c.tGood : c.tBad)), line: plain(t(good ? c.good : (k === 'website' && site.own && c.badSome) || c.bad, facts(k))) }; });   /* 官网：被参考过几次就写几次（和第 3 屏同一个数），不写「一次都没有」 */
  const ORDER = ['ai', 'reputation', 'map', 'website', 'media', 'platforms', 'consistency'];
  const good = dims.filter(x => x.good).sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key)), bad = dims.filter(x => !x.good).sort((a, b) => a.score - b.score);

  /* 行动：每件事大概能加几分。数据里没有这个数，这里按「把对应那一项补到 70 分」估算 */
  const GAIN = { media: 'media', dish: 'website', engine: 'ai', site: 'website', website: 'website', platforms: 'platforms', map: 'map', reviews: 'reputation' };
  const actions = (d.actions || []).map(a => { const x = dim[GAIN[a.id]]; return { id: a.id, title: noYou(a.title), see: noYou(a.see), do: noYou(a['do']), gain: x && x.score < 70 ? Math.max(1, Math.round((70 - x.score) / nDims)) : 0 }; });

  const groups = (d.source_groups || []).slice(), own = groups.filter(g => g.kind === 'own')[0] || { count: 0, names: [] };
  return {
    key: d.key, name, date: d.asked_on, store: st, total, siteLead, site, aiPos: 1 + rivals.filter(r => r.count > rec).length, nap, demoBad: !!d._demoBad, hours: { ref: hRef, rows: hRows }, dim, dims, good, bad, qs, eng, asked, rec, rivals, pf, pfN, pfClasses: ((d.platforms || {}).classes || []).slice(), pfRead: { page: srcN('claimable'), mention: srcN('editorial') }, rivalName: rp.name ? shortName(rp.name) : '', actions,
    photos: [por.photo].concat(por.photos || []).filter(Boolean).slice(0, 4), dishes: (por.dishes || []).slice(0, 3), quote: (por.quotes || [])[0],
    groups: groups.filter(g => g.kind !== 'own').sort((a, b) => b.count - a.count), own, srcTotal: groups.reduce((a, g) => a + (g.count || 0), 0), sites: (d.sites || []).slice(0, 8), grid: d.grid || null,
    fill: d.fill || null, range: (d.overall || {}).rate_range || null,   /* 第一版还在问 / 问满后的范围（2026-12-03 Fyno 加） */
    verdict: t(total >= 76 ? T.verdictHigh : (st.rating >= 4.5 ? T.verdictLoved : T.verdictUnknown))
  };
}

/* ---------- 标题打字：字先全部排好占住位置，再一个一个显出来 ---------- */
function tySet(h, html){
  const walk = (node, cls) => [...node.childNodes].map(n => n.nodeType === 3 ? [...n.nodeValue].map(ch => '<span class="ch' + cls + '">' + esc(ch) + '</span>').join('') : n.tagName === 'BR' ? '<br>' : walk(n, n.classList && n.classList.contains('r') ? ' r' : n.classList && n.classList.contains('a') ? ' a' : cls)).join('');
  const tmp = document.createElement('div'); tmp.innerHTML = html;
  h.setAttribute('aria-label', tmp.textContent); h.innerHTML = walk(tmp, ''); h._c = [...h.querySelectorAll('.ch')]; h._tok = (h._tok || 0) + 1;
}
async function tyRun(h){
  if (!h || !h._c) return; const tok = ++h._tok, cs = h._c;
  cs.forEach(c => c.classList.remove('on')); const old = h.querySelector('.cr'); if (old) old.remove();
  if (RM){ cs.forEach(c => c.classList.add('on')); return; }
  const cr = document.createElement('i'); cr.className = 'cr'; cr.setAttribute('aria-hidden', 'true'); h.appendChild(cr); h.classList.add('typing');
  for (const c of cs){
    c.classList.add('on'); cr.style.cssText = 'left:' + (c.offsetLeft + c.offsetWidth) + 'px;top:' + (c.offsetTop + c.offsetHeight * .1) + 'px;height:' + (c.offsetHeight * .8) + 'px';
    await sleep(/[⺀-￿]/.test(c.textContent) ? 34 : 16); if (tok !== h._tok) return;
  }
  h.classList.remove('typing'); await sleep(1600); if (tok === h._tok) cr.remove();
}

/* ---------- 封面 ---------- */
const phs = $$('.rp-ph'), lb = $('#lb'), lbImg = $('#lbImg');
/* 封面钉在原地，得分那一屏滑上来盖住它；往下滚的时候封面稍微缩小、变淡 */
const cv = $('#r-cover'); let cvH = 1;
function cvFit(){ cvH = cv.offsetHeight || 1; cv.style.setProperty('--cv-top', Math.min(0, innerHeight - cvH) + 'px'); cvScroll(); }
function cvScroll(){ if (view !== 'report' || RM) return; const lead = Math.max(0, cvH - innerHeight);   /* 封面比屏幕高出来的那一截（手机上）：这一截滚完、封面钉住以后才开始缩小变淡 */
  cv.style.setProperty('--cvp', Math.max(0, Math.min(1, (scrollY - lead) / ((cvH - lead) * .85))).toFixed(3)); }
addEventListener('scroll', cvScroll, { passive: true }); addEventListener('resize', cvFit);
if ('ResizeObserver' in window) new ResizeObserver(cvFit).observe(cv);   /* 照片、评价后到，封面会变高：高度一变就重新量 */
/* 大照片跟着鼠标微微倾斜，高光也跟着走；小照片和评分反方向动一点，有前后层次 */
const cvR = $('.cv__r');
if (!RM){
  cvR.addEventListener('mousemove', e => { const r = cvR.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; cvR.style.setProperty('--ry', ((x - .5) * 9).toFixed(2)); cvR.style.setProperty('--rx', ((.5 - y) * 7).toFixed(2)); cvR.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); cvR.style.setProperty('--gy', (y * 100).toFixed(1) + '%'); cvR.style.setProperty('--go', 1); });
  cvR.addEventListener('mouseleave', () => { ['--ry', '--rx'].forEach(k => cvR.style.setProperty(k, 0)); cvR.style.setProperty('--go', 0); });
  /* 封面：一团橙色的光跟着鼠标走（.cv__glow），鼠标在封面上时亮一些 */
  cv.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); cv.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); cv.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px'); cv.classList.add('lit'); });
  cv.addEventListener('mouseleave', () => cv.classList.remove('lit'));
  /* 深色屏和橙色屏：一团光跟着鼠标走 */
  $$('.scn--deep, .scn--orange').forEach(s => s.addEventListener('mousemove', e => { const r = s.getBoundingClientRect(); s.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); s.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px'); }));
}
function renderCover(){
  const s = M.store, h = $('#rName');
  h.classList.toggle('long', String(s.name).length > 22); tySet(h, esc(s.name));
  $('#rMeta').innerHTML = PIN + '<span>' + esc(s.address) + '</span>';
  $('#rBadge').innerHTML = '<img class="pi" src="' + ic('google') + '" alt="Google">' + STAR + '<b>' + esc(s.rating) + '</b><span>' + nf(s.review_count) + ' 条评价</span>';
  phs.forEach((b, i) => { const im = b.querySelector('img'); b.hidden = !M.photos[i]; if (M.photos[i]){ im.src = M.photos[i]; im.alt = s.name + ' 的照片 ' + (i + 1); } });
  $('.cv__r').hidden = !M.photos.length;
  const q = M.quote;
  $('#rSay').innerHTML = !M.dishes.length ? '' : '<p class="cv__lab"><img class="pi" src="' + ic('google') + '" alt="">Google 评价里，客人最常提的</p><ul class="cv__dish">' + M.dishes.map(x => '<li><strong>' + x.mentions + '<small>条评价提到</small></strong><b>' + esc(x.zh || x.name) + '</b><em>' + esc(x.zh ? x.name : '') + '</em></li>').join('') + '</ul>' +
    (q ? '<blockquote class="cv__q">' + esc(q.text) + (q.zh ? '<small>' + esc(q.zh) + '</small>' : '') + '<cite>' + (q.rating >= 4 ? '<span>' + '★★★★★'.slice(0, Math.round(q.rating)) + '</span>' : '') + esc(q.author || '') + ' · Google 评价</cite></blockquote>' : '');
}
const phoneFmt = s => { const m = /^1?(\d{3})(\d{3})(\d{4})$/.exec(String(s || '').replace(/\D/g, '')); return m ? '(' + m[1] + ') ' + m[2] + '-' + m[3] : String(s || ''); };
const hNorm = s => { s = String(s || '').replace(/[\u202f\u00a0]/g, ' ').trim(); if (/^closed$/i.test(s)) return T.hrsClosed; if (/24 hours/i.test(s)) return T.hrs24; return s.replace(/(\d{1,2})(?::(\d\d))?\s*(AM|PM)/gi, (_, h, m, ap) => { h = +h % 12 + (/pm/i.test(ap) ? 12 : 0); return (h < 10 ? '0' : '') + h + ':' + (m || '00'); }).replace(/\s*[–-]\s*/g, '–'); };
const dateZh = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? m[1] + ' 年 ' + (+m[2]) + ' 月 ' + (+m[3]) + ' 日' : ''; };

/* ---------- 01 得分 ---------- */
function renderScore(){
  const s = M.total, band = s < 50 ? 'low' : s < 76 ? 'mid' : 'high';
  tySet($('#hScore'), M.verdict);
  const pts = (M.bad.length ? M.good.slice(0, 1) : M.good.slice(0, 3)).map(x => ['ok', x.line]).concat(M.bad.slice(0, 2).map(x => ['no', x.line]));
  $('#sc').innerHTML = '<div class="sc__l"><p class="sc__n"><b data-count="' + s + '">' + s + '</b><span>/ 100</span><em>' + T.band[band] + '</em></p><div class="sc__bar" style="--p:' + s + '%" data-skb><i class="z1"></i><i class="z2"></i><i class="z3"></i><b><em>' + t(T.here) + '</em></b></div><p class="sc__ax"><span>' + T.band.low + '</span><span>' + T.band.mid + '</span><span>' + T.band.high + '</span></p></div>' +
    '<div class="sc__r"><ul class="sc__pts">' + pts.map((p, i) => '<li class="' + p[0] + '" style="--i:' + i + '"><i>' + (p[0] === 'ok' ? CHK : BANG) + '</i><span>' + esc(p[1]) + '</span></li>').join('') + '</ul><a class="btn rise d3" href="#r-plan" data-goto>' + T.toPlan + GO + '</a></div>';
  const g = M.grid, cells = (g && g.cells) || [], top3 = cells.filter(c => c.rank && c.rank <= 3).length, n20 = M.asked ? Math.round(M.rec / M.asked * 20) : 0, logos = M.pf.filter(p => p.cat === 'y').slice(0, 7);
  $('#vit').innerHTML =
    '<a href="#r-ai" data-goto style="--k:0"><div class="vit__g"><div class="vg-dots">' + Array.from({ length: 20 }, (_, i) => '<i class="' + (i < n20 ? 'y' : '') + '" style="--i:' + i + '"></i>').join('') + '</div></div><p>' + M.rec + '<small>/ ' + M.asked + '</small></p><span>' + t(T.vitAi) + '</span>' + ARR + '</a>' +
    '<a href="#r-map" data-goto style="--k:1"><div class="vit__g"><div class="vg-grid">' + cells.map((c, i) => '<i class="' + (!c.rank ? '' : c.rank <= 3 ? 't' : c.rank <= 10 ? 'm' : '') + '" style="--i:' + (i + 6) + '"></i>').join('') + '</div></div><p>' + top3 + '<small>/ ' + cells.length + '</small></p><span>个路口排进地图前 3</span>' + ARR + '</a>' +
    '<a href="#r-pf" data-goto style="--k:2"><div class="vit__g"><div class="vg-logos">' + logos.map(p => '<img src="' + pfIcon(p.key) + '" alt="">').join('') + '</div></div><p>' + M.pfN.y + '<small>/ ' + M.pf.length + '</small></p><span>' + t(T.vitPf) + '</span>' + ARR + '</a>' +
    '<a href="#rank" data-goto style="--k:3"><div class="vit__g"><span class="stars" style="--v:' + (M.store.rating / 5 * 100).toFixed(1) + '%"><i>★★★★★</i><i>★★★★★</i></span></div><p>' + esc(M.store.rating) + '<small>分</small></p><span>' + nf(M.store.review_count) + ' 条 Google 评价</span>' + ARR + '</a>';
}

/* ---------- 一对一：这家店 对 这一项的第一名 ----------
   两个大数字面对面，两家各一个首字母的圆头像（这家店橙色，对手棕色），下面一条「拔河」的横条：橙色是这家店占的份额，滚到眼前时从一半一半滑到真实比例。
   o = { label: 在比什么, me: 这家店的数, them: 第一名的数, name: 第一名的名字, note: 下面那句话（可以没有）, tip: 鼠标移到第一名头像上的说明（可以没有） } */
function duel(box, o){
  box.hidden = !o; if (!o) return;
  const a = +o.me || 0, b = +o.them || 0, share = Math.max(3, Math.min(97, Math.round(a / (a + b || 1) * 100))), ini = s => esc((String(s).match(/[A-Za-z\u4e00-\u9fff]/) || [String(s).charAt(0)])[0].toUpperCase());
  const tag = a === b ? '' : '<em class="duel__tag">' + t(T.duelLead, { n: nf(Math.abs(a - b)) }) + '</em>';
  box.className = 'duel ' + (a >= b ? 'win' : 'lose'); box.style.setProperty('--a', share + '%'); box.classList.remove('in');
  box.innerHTML = '<p class="duel__k">' + o.label + '</p><div class="duel__row">' +
    '<div class="duel__s me"><div><span>' + G.name + (a > b ? tag : '') + '</span><p><b data-to="' + a + '">0</b><small>' + T.duelUnit + '</small></p></div></div>' +
    '<em class="duel__vs" aria-hidden="true">VS</em>' +
    '<div class="duel__s them"><div><span>' + (b > a ? tag : '') + esc(o.name) + (o.tip ? '<i class="duel__why" role="button" tabindex="0" aria-label="为什么和这家比" data-tipw data-tip="' + esc(o.tip) + '">?</i>' : '') + '</span><p><b data-to="' + b + '">0</b><small>' + T.duelUnit + '</small></p></div></div></div>' +
    '<div class="duel__bar" data-skb><i></i><i></i></div>' + (o.note ? '<p class="duel__n">' + o.note + '</p>' : '');
}

/* 标题下面的一条说明：这一屏是怎么测的、为什么和那家店比。paras 是一段或两段话，文字在 copy.js 的 note 开头那几条 */
function note(box, paras){
  box.innerHTML = '<i aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2M12 7.8h.01"/></svg></i><div>' + paras.filter(Boolean).map(p => '<p>' + p + '</p>').join('') + '</div>';
}
/* 一句话的结论条：尽量排成一行。放不下就把字缩小一点（最多缩到八成）；还放不下才换行，换行时两行尽量一样长，不会只掉一个字下来 */
function lineFit(el){
  const sp = el && el.querySelector('span'); if (!sp || !el.offsetParent) return; el.style.fontSize = ''; el.classList.add('one');
  const base = parseFloat(getComputedStyle(el).fontSize), over = () => sp.scrollWidth > sp.clientWidth + 1; let fs = base;
  while (over() && fs > base * .8){ fs -= .5; el.style.fontSize = fs + 'px'; }
  if (over()){ el.classList.remove('one'); el.style.fontSize = ''; }
}

/* ---------- 02 AI 怎么说：问题 + 点阵 + 重放回答 ---------- */
let qSel = { q: 0, e: 0, r: 0 }, qTok = 0;
function qPick(k){ const q = M.qs[k]; for (let e = 1; e >= 0; e--){ const r = q.runs[e].findIndex(x => x['class'] === 'recommend'); if (r >= 0) return { q: k, e, r }; } return { q: k, e: q.runs[1].length ? 1 : 0, r: 0 }; }
const QCLS = ['dish', 'cat', 'broad'];
function renderQA(){
  const grouped = M.qs.length > 0 && M.qs.every(q => q.klass);
  const dense = Math.max.apply(null, M.qs.map(q => Math.max(q.runs[0].length, q.runs[1].length)).concat([0])) > 4, LIM = grouped ? 99 : 8;
  const cls = grouped ? QCLS.map(k => { const g = M.qs.filter(q => q.klass === k); return { k, n: g.length, ex: g.length ? g[0].zh : '', asked: g.reduce((a, q) => a + q.asked, 0), rec: g.reduce((a, q) => a + q.rec, 0) }; }).filter(c => c.n) : [];
  const clsHtml = cls.length ? '<div class="qa__cls">' + cls.map(c => '<div class="qa__c qa__c--' + c.k + '"><span class="l">' + t(T.qCls[c.k]) + '</span><span class="bar"><i style="width:' + Math.max(4, Math.round(100 * c.rec / (c.asked || 1))) + '%"></i></span><span class="n">' + t(T.qClsN, { rec: c.rec }) + '</span><small>' + t(T.qClsQ, { n: c.n }) + ' · ' + t(T.qClsNote[c.k], { ex: esc(c.ex) }) + '</small></div>').join('') + '<p class="qa__clsf">' + t(T.qClsFoot) + '</p></div>' : '';
  tySet($('#hAi'), t(T.hAi, { asked: M.asked, rec: M.rec, c: M.rec / (M.asked || 1) < .5 ? 'r' : 'a' })); 
  const used = ENG.filter((e, i) => M.eng[i].n).map(e => e[2]);   /* 这次真的问过的 AI */
  note($('#noteAi'), [t(T.noteAi, { q: M.qs.length, asked: nf(M.asked), eng: used.join(' 和 '), each: used.length > 1 ? '分别' : '' })]);
  const qa = $('#qa'); qa.className = 'qa' + (dense ? ' qa--dense' : '');
  qa.innerHTML = '<div class="qa__l"><p class="qa__eng">' + ENG.map((e, i) => '<span class="' + (M.eng[i].rec ? '' : 'zero') + '"><img class="pi" src="' + ic(e[1]) + '" alt="">' + e[2] + ' ' + t(T.engRec) + ' <b>' + M.eng[i].rec + '</b> / ' + M.eng[i].n + ' 次</span>').join('') + '</p><p class="qa__hint">' + t(T.lAi) + '</p>' + clsHtml + '<ol class="qa__list" id="qlist">' +
    M.qs.map((q, k) => { let n = 0; return (grouped && (k === 0 || M.qs[k - 1].klass !== q.klass) ? '<li class="qa__grp">' + t(T.qCls[q.klass]) + '</li>' : '') + '<li class="' + (k >= LIM ? 'more' : '') + (q.klass === 'broad' ? ' q--broad' : '') + '"><button type="button" data-q="' + k + '"' + (q.why && q.en ? ' title="' + esc(q.en) + '"' : '') + '><span class="t">' + esc(q.zh) + (q.near && G.nb ? ' <span class="qnear" data-tipw data-tip="' + esc(t(T.qNearTip, { nb: G.nb })) + '">' + PIN + t(T.qNear) + '</span>' : '') + '</span>' + (q.why ? '<small><b>' + T.qWho + '</b>' + esc(q.why) + '</small>' : q.en ? '<small>' + esc(q.en) + '</small>' : '<small></small>') + '<span class="dots">' + ENG.map((e, i) => '<span class="g"><img class="pi" src="' + ic(e[1]) + '" alt="' + e[2] + '">' + q.runs[i].map((r, j) => { const hit = r['class'] === 'recommend'; return '<i class="' + (hit ? 'y' : '') + '" data-e="' + i + '" data-r="' + j + '" style="--i:' + (k * 4 + n++) + '" data-tip="' + e[2] + ' · 第 ' + (j + 1) + ' 次 · ' + (hit ? '<b>' + t(T.tipYes) + '</b>' + (r.position ? '，排第 ' + r.position : '') : t(T.tipNo)) + '"></i>'; }).join('') + '</span>').join('') + '</span><em class="' + (q.rec ? '' : 'zero') + '">' + q.rec + ' / ' + q.asked + '</em></button></li>'; }).join('') +
    '</ol>' + (M.qs.length > LIM ? '<button type="button" class="qa__more" id="qaMore">' + t(T.qaAll, { n: M.qs.length }) + '</button>' : '') + '</div><div class="qa__r"><div class="qc-w"><div class="qc" id="qc" aria-live="polite"></div></div></div>';
  qSel = qPick(0); qShow(false);
  /* 排行 */
  const rows = M.rivals.slice(0, 4).map(r => [r.short, r.count, 0, r.rating, r.reviews]).concat([[M.name, M.rec, 1, M.store.rating, M.store.review_count]]).sort((a, b) => b[1] - a[1]), max = Math.max.apply(null, rows.map(r => r[1]).concat([1])), lead = rows[0];
  /* 开头先来一对一：这家店 对 被 AI 说到最多的那家店。那句结论放在对决下面，排行只留柱子 */
  const L1 = M.rivals[0], say = lead[2] ? t(T.rankAhead, { asked: M.asked, rec: M.rec }) : t(T.rankBehind, { asked: M.asked, lead: esc(lead[0]), count: lead[1], rec: M.rec, pos: M.aiPos });
  duel($('#duelAi'), L1 && { label: t(T.duelAi, { asked: M.asked }), me: M.rec, them: L1.count, name: L1.short, note: say, tip: L1 && t(M.rec > L1.count ? T.tipLeadAhead : T.tipLead, { lead: esc(L1.short), count: nf(L1.count), rec: nf(M.rec) }) });
  /* 排行里每家店名字下面一个小标签：Google 评分 · 评价数（后台查到了才有）。下面一句结论：AI 常说到的店，评价是不是更多。
     这就是原来「口碑」那一屏想说的全部，所以那一屏去掉了 */
  const tag = r => r[3] && r[4] ? '<small>' + STAR + t(T.rankTag, { r: Number(r[3]).toFixed(1), n: nf(r[4]) }) + '</small>' : '';
  const mine = M.store.review_count || 0, others = rows.filter(r => !r[2] && r[4]), more = others.filter(r => r[4] > mine), big = others.slice().sort((a, b) => b[4] - a[4])[0], x = big && mine ? big[4] / mine : 0;
  const rev = !others.length || !mine ? '' : !more.length ? t(T.rankRevLead, { n: others.length }) :
    t(more.length === others.length ? T.rankRevAll : T.rankRevSome, { n: others.length, m: more.length, big: esc(big[0]), bn: nf(big[4]), x: x >= 10 ? Math.round(x) : String(Math.round(x * 10) / 10) });
  $('#rank').innerHTML = '<h3>' + (others.length ? T.rankTitle : T.rankTitlePlain) + '</h3><div class="rank__rows">' + rows.map((r, i) => '<div class="' + (r[2] ? 'me' : '') + '"><span><em>' + esc(r[0]) + '</em>' + tag(r) + '</span><i style="--w:' + Math.max(2, Math.round(r[1] / max * 100)) + '%;--i:' + i + '"></i><b data-to="' + r[1] + '">0</b></div>').join('') + '</div>' + (rev ? '<p class="rank__say">' + STAR + '<span>' + rev + '</span></p>' : '');
  $('#rank').classList.remove('in');
  /* 底部说明：还在问 → 这是先回来的几次；问完了 → AI 每次回答不一样（有范围写范围：rate_range 是比例，乘上提问次数）。2026-12-03 Fyno 加 */
  const F = M.fill, R = M.range;
  $('#aiNote').innerHTML = F && F.running ? t(T.aiPart, { asked: M.asked, total: F.target }) : R && M.asked >= 50 ? t(T.aiVary, { lo: Math.round(R[0] * M.asked), hi: Math.round(R[1] * M.asked) }) : t(T.aiVaryPlain);
}
/* 手机上：重放回答的那块面板挪到选中的那个问题下面，像手风琴一样在原地展开；电脑上还在右边 */
function qaDock(){
  const r = $('#qa .qa__r'), on = $('#qlist button.on'); if (!r) return;
  const host = NARROW.matches && on ? on.parentElement : $('#qa'); if (r.parentElement !== host) host.appendChild(r);
}
async function qShow(anim){
  const tok = ++qTok, q = M.qs[qSel.q], run = q.runs[qSel.e][qSel.r], e = ENG[qSel.e], qc = $('#qc'); if (!run) return;
  $$('#qlist button').forEach(b => b.classList.toggle('on', +b.dataset.q === qSel.q)); qaDock();
  $$('#qlist .dots i').forEach(i => i.classList.toggle('sel', +i.closest('button').dataset.q === qSel.q && +i.dataset.e === qSel.e && +i.dataset.r === qSel.r));
  const hit = run['class'] === 'recommend', names = run.names || [], pos = hit ? (run.position || 0) : 0;
  let show = names.slice(0, 6).map((n, i) => [i + 1, n]); if (pos > 6) show = show.slice(0, 5).concat([[pos, names[pos - 1]]]);
  const rest = names.length - show.length, src = (run.cited_domains || []).slice(0, 5);
  qc.innerHTML = '<p class="qc__q"><span id="qcQ"></span></p><p class="qc__who"><span><img class="pi" src="' + ic(e[1]) + '" alt="">' + e[2] + '<small>' + t(T.qcNth, { r: qSel.r + 1, n: q.runs[qSel.e].length }) + '</small></span><span class="qc__v ' + (hit ? 'good' : 'bad') + '">' + (hit ? (pos ? t(T.qcYes, { pos }) : t(T.qcYesNoPos)) : t(T.qcNo)) + '</span></p><ol class="ans">' +
    show.map(r => '<li class="' + (r[0] === pos ? 'is-you' : '') + '"><span class="n">' + r[0] + '</span><span class="line"><span class="nm">' + esc(r[1]) + '</span></span><span class="you">' + G.name + '</span></li>').join('') +
    (rest > 0 ? '<li class="more on"><span class="nm" style="opacity:1;filter:none;transform:none">' + t(T.qcMore, { n: rest }) + '</span></li>' : '') +
    (hit ? '' : '<li class="is-miss"><span class="n">–</span><span class="line"><span class="nm">' + t(T.qcMiss) + '</span></span></li>') +
    '</ol><p class="qc__src">' + (src.length ? T.qcSrc + src.map(s => '<span>' + esc(s) + '</span>').join('') : T.qcNoSrc) + '</p>';
  const text = q.en || q.zh, el = $('#qcQ'), lis = $$('#qc .ans li:not(.more)');
  if (!anim || RM){ el.textContent = text; lis.forEach(li => li.classList.add('on')); return; }
  for (const ch of text){ el.textContent += ch; await sleep(/[⺀-￿]/.test(ch) ? 38 : 20); if (tok !== qTok) return; }
  await sleep(260); if (tok !== qTok) return;
  for (const li of lis){ li.classList.add('on'); await sleep(90); if (tok !== qTok) return; }
}
/* 自动轮播：选中那一行底下的进度条走完，就换到下一题（只在前 5 题里转）。鼠标放上去暂停，点一下就停 */
let qAutoTok = 0;
function qNext(tok){
  const qa = $('#qa'); if (tok !== qAutoTok || !qa.classList.contains('auto')) return;
  const r = qa.getBoundingClientRect(); if (document.hidden || r.bottom < 0 || r.top > innerHeight){ setTimeout(() => qNext(tok), 1500); return; }
  qSel = qPick((qSel.q + 1) % Math.min(5, M.qs.length)); qShow(true);
}
function qAuto(on){ qAutoTok++; $('#qa').classList.toggle('auto', !!on && !RM && M.qs.length > 1); }
$('#qa').addEventListener('animationend', e => { if (e.animationName === 'qProg') qNext(qAutoTok); });
$('#qa').addEventListener('click', e => {
  qAuto(false);
  const more = e.target.closest('#qaMore'); if (more){ const on = $('#qa').classList.toggle('all'); more.textContent = on ? T.qaLess : t(T.qaAll, { n: M.qs.length });
    const cur = $('#qlist button.on'); if (!on && NARROW.matches && cur && !cur.offsetParent){ qSel = qPick(0); qShow(false); }   /* 手机上收起时，选中的那一题被收走了：回到第一题 */
    return; }
  const dot = e.target.closest('.dots i'), b = e.target.closest('#qlist button'); if (!b) return;
  const y0 = b.getBoundingClientRect().top;
  qSel = dot ? { q: +b.dataset.q, e: +dot.dataset.e, r: +dot.dataset.r } : qPick(+b.dataset.q); qShow(true);
  /* 手机上：上面那一题的面板收走以后，点的这一题会往上跳。把页面跟着挪同样的距离，手指下面还是这一题 */
  if (NARROW.matches){ const dy = b.getBoundingClientRect().top - y0; if (dy) scrollBy({ top: dy, behavior: 'instant' }); }
});

/* ---------- 03 官网对比 ----------
   这家店的官网 对 官网被 AI 读得最多的那家店的官网。上面两个画出来的浏览器窗口，里面是官网截图；
   截图左下角一个小标写着还差几项，点开是「没做到」的几项；窗口下面是 AI 读了几次和体检总分；再下面是四个方向的牌，可以一张一张展开看。
   数据在 M.site（build() 里整理）。字段说明见 static/sample-site-check.js 开头和 docs/redesign-notes.md。 */
function renderSrc(){
  const S = M.site, me = S.me, th = S.them, v = { own: nf(S.own), rival: nf(S.rival), lead: esc(S.lead), s1: me.score, s2: th.score };
  /* 标题按这家店的情况选一句：没有可比的店 / 一次没被读 / 被读得比那家少 / 比那家多 */
  const mode = !S.hasLead ? 'Solo' : !S.own ? 'Zero' : S.own < S.rival ? 'Less' : 'Lead';
  $('#kSrc').innerHTML = t(S.hasLead ? T.kSrcVs : T.kSrcSolo, v);
  tySet($('#hSrc'), t(T['hSrc' + mode], v));
  note($('#noteSrc'), [t(T.noteSrc1), t(mode === 'Solo' ? T.noteSrc2Solo : mode === 'Lead' ? T.noteSrc2Lead : T.noteSrc2, v)]);
  const ini = s => esc((String(s).match(/[^\s\d!-\/:-@\[-`{-~]/) || [String(s).charAt(0)])[0].toUpperCase());
  const avMe = '<i class="av me">' + ini(M.name) + '</i>', avTh = '<i class="av">' + ini(S.lead) + '</i>';
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>', OUT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L16 8M9 8h7v7"/></svg>';

  /* 截图左下角的一个小标：「还差 N 项」。点一下展开成小卡，列出后端判「没做到」的最前面 3 条，多的写「还有 N 项」；再点一下收回去。
     鼠标放到某一条上看后端看到了什么。一项都不差，就是一个绿色的「N 项全做到」，点不开。 */
  const tags = s => {
    if (!s.has || !s.shots.length) return '';
    const miss = []; s.order.forEach(k => s.groups[k].items.forEach(i => { if (i.ok === false) miss.push(i); }));
    if (!miss.length) return '<span class="sv__miss ok"><b>' + CHK + t(T.svTagAll, { n: s.good }) + '</b></span>';
    const show = miss.slice(0, 3), more = miss.length - show.length;
    return '<span class="sv__miss" role="button" tabindex="0" aria-expanded="false"><b>' + t(T.svTagH, { n: miss.length }) + '<svg class="sv__cv" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14.5l6-6 6 6"/></svg></b><span class="sv__ml">' + show.map((i, k) => '<span class="sv__tag" style="--i:' + k + '" data-tip="' + esc('<b>' + esc(i.name) + '</b>' + (i.see ? '<br>' + esc(i.see) : '')) + '">' + X + (T.svTags[i.key] || esc(i.name)) + '</span>').join('') +
      (more > 0 ? '<em>' + t(T.svTagMore, { n: more }) + '</em>' : '') + '</span></span>';
  };
  /* 一个画出来的浏览器窗口：三个小圆点 + 地址栏里的网址 + 里面的官网截图（最多 3 张，从上到下接起来，自己慢慢往下滚）。
     点窗口会在新标签页打开真的官网。没有截图时窗口里写一句为什么。 */
  const win = (s, cls) => '<figure class="sv__f ' + cls + '"><' + (s.url ? 'a href="' + esc(s.url) + '" target="_blank" rel="noopener"' : 'div') + ' class="sv__win" data-skb>' +
    '<span class="sv__bar"><i></i><i></i><i></i><b>' + esc(s.domain || '') + '</b>' + (s.url ? OUT : '') + '</span>' +
    '<span class="sv__view' + (s.shots.length ? '' : ' empty') + '">' + (s.shots.length ? '<span class="sv__film">' + s.shots.map(u => '<img src="' + esc(u) + '" alt="">').join('') + '</span><span class="sv__scan"></span>' + tags(s) : '<em>' + (s.blocked ? T.svBlocked : s.has && !s.ok ? T.svDown : T.svNoShot) + '</em>') + '</span>' +
    '</' + (s.url ? 'a' : 'div') + '></figure>';
  /* 窗口下面：是谁的官网、AI 回答时读了几次（大数字）、体检总分（圆环，后端的 score）、是回答哪几个问题时读的 */
  const ring = (n, cls) => '<span class="sv__ring ' + cls + '" style="--p:' + Math.max(0, Math.min(100, n)) + '"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="43" pathLength="100"/></svg><span><b data-to="' + n + '">0</b><small>' + T.svScoreU + '</small></span></span>';
  const stat = (s, cls, name, av, n, lose) => '<div class="sv__st ' + cls + '"><p class="sv__who">' + av + '<b>' + name + '</b></p><div class="sv__nums">' +
    '<p class="sv__n' + (lose ? ' lose' : '') + '"><small>' + T.svReadsL + '</small><span><b data-to="' + n + '">0</b><em>' + T.duelUnit + '</em></span></p>' +
    (s.score != null ? '<p class="sv__sc"><small>' + T.svScoreL + (s.missing != null ? ' · ' + (s.missing ? t(T.svGap, { n: s.missing }) : T.svNone) : '') + '</small>' + ring(s.score, cls) + '</p>' : '') + '</div>' +
    (s.qs.length ? '<p class="sv__ask"><small>' + T.svAsk + '</small>' + s.qs.slice(0, 3).map(q => '<span>' + esc(q) + '</span>').join('') + (s.qs.length > 3 ? '<em>' + t(T.svMore, { n: s.qs.length }) + '</em>' : '') + '</p>' : '') + '</div>';

  /* 四个方向：一排牌，鼠标移到哪张哪张展开。收着的时候只说结论（谁领先、各差几项）；
     展开以后列出这个方向的每一项，两家各自做到没有。领先 / 打平 / 落后只看后端给的「差几项」谁少。 */
  const keys = me.order.length ? me.order : th.order, gap = g => !g ? '–' : g.missing ? t(T.svGap, { n: g.missing }) : T.svNone;
  const mark = ok => ok === true ? '<i class="y">' + CHK + '</i>' : ok === false ? '<i class="n">' + X + '</i>' : '<i class="u" title="' + T.svNull + '">?</i>';
  const weak = keys.map(k => [k, me.groups[k]]).filter(x => x[1] && x[1].missing).sort((a, b) => b[1].missing - a[1].missing)[0];
  const open = weak ? weak[0] : (keys.filter(k => th.groups[k] && th.groups[k].missing)[0] || keys[0]);
  const panel = k => {
    const a = me.groups[k], b = th.groups[k], c = T.svGroups[k] || {}, vd = !a || !b ? '' : a.missing < b.missing ? 'win' : a.missing > b.missing ? 'lose' : 'tie', bi = {}, ai = {};
    ((a || {}).items || []).forEach(x => { ai[x.key] = x; }); ((b || {}).items || []).forEach(x => { bi[x.key] = x; });
    return '<div class="sv__p ' + vd + (k === open ? ' on' : '') + '" data-p="' + k + '" tabindex="0" role="button" aria-expanded="' + (k === open) + '"><div class="sv__ph"><h3>' + (c.n || esc((a || b).name)) + '</h3><p>' + (c.s || '') + '</p>' +
      (vd ? '<em class="sv__v">' + t(T['sv_' + vd], v) + '</em>' : '') + '<div class="sv__pn">' + (a ? '<span>' + avMe + '<b>' + gap(a) + '</b></span>' : '') + (b ? '<span>' + avTh + '<b>' + gap(b) + '</b></span>' : '') + '</div></div>' +
      '<div class="sv__pl"><p class="sv__plh">' + (a ? avMe : '') + (b ? avTh : '') + '<span>' + T.svItems + '</span></p><ul>' + ((a || b).items).map(x => { const p = ai[x.key], q = bi[x.key];
        const tip = [p && p.see ? '<b>' + G.name + '</b>：' + esc(p.see) : '', q && q.see ? '<b>' + esc(S.lead) + '</b>：' + esc(q.see) : ''].filter(Boolean).join('<br><br>');
        return '<li data-tip="' + esc(tip) + '">' + (a ? mark(p ? p.ok : null) : '') + (b ? mark(q ? q.ok : null) : '') + '<span>' + esc(x.name) + '</span></li>'; }).join('') + '</ul></div></div>';
  };

  $('#sv').className = 'sv' + (S.hasLead ? '' : ' solo');
  $('#sv').innerHTML = '<div class="sv__top">' + win(me, 'me') + (S.hasLead ? '<em class="duel__vs" aria-hidden="true">VS</em>' + win(th, 'them') : '') + '</div>' +
    '<div class="sv__sts" data-io>' + stat(me, 'me', t(T.siteOwn), avMe, S.own, S.hasLead && S.own < S.rival) + (S.hasLead ? stat(th, 'them', t(T.svTheirs, v), avTh, S.rival, false) : '') + '</div>' +
    (keys.length ? '<div class="sv__cmp"><p class="sv__cmph">' + t(S.hasLead ? T.svCmpH : T.svCmpSolo, v) + '</p><div class="sv__acc">' + keys.map(panel).join('') + '</div></div>' : '');

  /* 一句结论，按这家店的情况写。分数和项数都是后端的原数。后端的备注（比如「这几项判不了」）原样放在最下面 */
  const good = me.score != null && th.score != null && me.score >= th.score, tk = 'take' + mode + ((mode === 'Zero' || mode === 'Less') && good ? 'Good' : '');
  const say = t(T[tk], v) + (!me.has || !keys.length ? '' : weak ? t(T.takeWeak, { g: (T.svGroups[weak[0]] || {}).n || esc(weak[1].name), miss: weak[1].missing }) : t(T.takeFull));
  $('#tSrc').hidden = !say; $('#tSrc').innerHTML = '<span>' + say + '</span><a href="#r-plan" data-goto>' + T.takeGo + '</a>';
  const notes = th.notes.filter(n => /判不了/.test(n)).map(n => t(T.svNoteTh, v) + esc(n)).concat(me.third ? [t(T.svThird)] : []);
  $('#svNote').hidden = !notes.length; $('#svNote').innerHTML = notes.map(n => '<span>' + n + '</span>').join('');

}
/* 四个方向的牌：鼠标移到哪张，哪张展开（点一下、用键盘选中也行） */
function svOpen(p){ if (!p || p.classList.contains('on')) return; const y0 = p.getBoundingClientRect().top;
  $$('#sv .sv__p').forEach(x => { const on = x === p; x.classList.toggle('on', on); x.setAttribute('aria-expanded', String(on)); });
  /* 手机上四条竖着排：上面那条收起来，点的这条会往上跳，页面跟着挪回来 */
  if (NARROW.matches){ const dy = p.getBoundingClientRect().top - y0; if (dy) scrollBy({ top: dy, behavior: 'instant' }); } }
['mouseover', 'click', 'focusin'].forEach(ev => $('#sv').addEventListener(ev, e => svOpen(e.target.closest('.sv__p'))));
/* 截图左下角的小标：点一下展开 / 收起。它在窗口那个链接里面，所以要拦住，不然会跳去官网 */
function svMiss(e){ const m = e.target.closest('.sv__miss'); if (!m) return; e.preventDefault(); if (m.classList.contains('ok')) return;
  if (m.classList.contains('open') && e.target.closest('.sv__tag')) return;   /* 展开以后点里面的某一条：是看那一条的说明（手机上只能点），不收起 */
  m.setAttribute('aria-expanded', String(m.classList.toggle('open'))); }
$('#sv').addEventListener('click', svMiss);
$('#sv').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('sv__miss')) svMiss(e); });

/* ---------- 04 地图：店和 9 个路口按经纬度落在真实底图上（底图瓦片走 /api/tile） ---------- */
const Z = 15, TILE = 256;
const wx = lng => (lng + 180) / 360 * Math.pow(2, Z) * TILE;
const wy = lat => { const s = Math.sin(lat * Math.PI / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * Math.pow(2, Z) * TILE; };
let mapCell = () => {};
function renderMap(){
  const g = M.grid, m = $('#rmap'), sec = $('#r-map'); sec.hidden = !(g && g.cells && g.cells.length); if (sec.hidden) return;
  const cells = g.cells, xs = cells.map(c => wx(+c.lng)), ys = cells.map(c => wy(+c.lat)), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
  const V = Math.max(x1 - x0, y1 - y0) * 1.42, left = (x0 + x1) / 2 - V / 2, top = (y0 + y1) / 2 - V / 2, pct = px => (px / V * 100).toFixed(3) + '%';
  const sx = wx(+M.store.lng) - left, sy = wy(+M.store.lat) - top, n = cells.length, top3 = cells.filter(c => c.rank && c.rank <= 3).length;
  const street = String(M.store.address || '').split(',')[0].trim();   /* 门牌和街名：145 Mulberry St */
  let home = 0, best = 1e9; cells.forEach((c, i) => { const dd = Math.hypot(xs[i] - left - sx, ys[i] - top - sy); if (dd < best){ best = dd; home = i; } });
  const order = cells.map((c, i) => [i, Math.hypot(xs[i] - left - sx, ys[i] - top - sy)]).sort((a, b) => a[1] - b[1]).map(v => v[0]);
  let tiles = '';
  for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + V) / TILE); tx++) for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + V) / TILE); ty++)
    tiles += '<img class="tl" alt="" src="/api/tile?z=' + Z + '&x=' + tx + '&y=' + ty + '" style="left:' + pct(tx * TILE - left) + ';top:' + pct(ty * TILE - top) + ';width:' + pct(TILE + 0.6) + '">';
  m.style.setProperty('--sx', pct(sx)); m.style.setProperty('--sy', pct(sy));
  m.innerHTML = tiles + '<span class="rp-scan" style="left:' + pct(sx) + ';top:' + pct(sy) + '"></span>' +
    cells.map((c, i) => '<button type="button" class="rp-pt ' + (!c.rank ? '' : c.rank <= 3 ? 't' : c.rank <= 10 ? 'm' : '') + (i === home ? ' sel' : '') + '" data-c="' + i + '" style="left:' + pct(xs[i] - left) + ';top:' + pct(ys[i] - top) + ';--i:' + order.indexOf(i) + '" aria-label="' + (c.rank ? t(T.cellAria, { i: i + 1, rank: c.rank }) : t(T.cellAriaOut, { i: i + 1 })) + '">' + (c.rank || '–') + '</button>').join('') +
    '<i class="rp-pin' + (best / V < .05 ? ' over' : '') + '" style="left:' + pct(sx) + ';top:' + pct(sy) + '"><svg viewBox="0 0 32 42" aria-hidden="true"><path d="M16 40.5S29.5 26.6 29.5 15.5a13.5 13.5 0 0 0-27 0C2.5 26.6 16 40.5 16 40.5Z"/><circle cx="16" cy="15.5" r="5.4"/></svg></i>' +
    '<span class="rp-home' + (sy / V > .72 ? ' up' : '') + '" style="left:' + pct(sx) + ';top:' + pct(sy) + '"><b>' + t(T.homeTag) + '</b>' + (street ? '<small>' + PIN + esc(street) + '</small>' : '') + '</span><span class="rp-credit">底图 © OpenStreetMap · CARTO</span>';
  mapCell = (i, anim) => {
    const c = cells[i], el = $('#rcell');
    const body = '<p>' + t(i === home ? T.cellHome : T.cell, { i: i + 1 }) + '</p><h3>' + (c.rank ? t(T.cellRank, { rank: c.rank, c: c.rank <= 3 ? '' : 'no' }) : t(T.cellOut)) + '</h3><ol>' + (c.top || []).slice(0, 3).map((nm, k) => '<li class="' + (c.rank === k + 1 ? 'me' : '') + '"><span>' + (k + 1) + '</span><b>' + esc(nm) + '</b></li>').join('') + '</ol>';
    if (!anim){ el.innerHTML = body; return; }
    el.classList.add('swap'); setTimeout(() => { el.innerHTML = body; el.classList.remove('swap'); }, 200);
  };
  mapCell(home, false); m.classList.remove('ready');
  tySet($('#hMap'), top3 === n ? t(T.hMapAll, { n }) : t(T.hMapSome, { n, out: n - top3 })); /* 排第一次数最多的是谁：自己最多就说自己，否则写出那家店的名字 */
  const firsts = {}; cells.forEach(c => { if (c.rank !== 1 && c.top && c.top[0]) firsts[c.top[0]] = (firsts[c.top[0]] || 0) + 1; });
  const lead = Object.keys(firsts).sort((a, b) => firsts[b] - firsts[a])[0], mine = cells.filter(c => c.rank === 1).length;
  const kwZh = g.keyword_zh || T.kwZh[String(g.keyword || '').trim().toLowerCase()], kw = esc(g.keyword || '') + (kwZh ? '（' + esc(kwZh) + '）' : '');
  note($('#noteMap'), [t(T.noteMap1, { n, kw }) + (mine && mine >= (firsts[lead] || 0) ? t(T.noteMapMine, { k: mine }) : lead && firsts[lead] > 1 ? t(T.noteMapLead, { lead: esc(shortName(lead)), k: firsts[lead] }) : ''), t(T.noteMap2)]);
  /* 地图旁边的店卡：照片、全名、地址，能点去 Google 地图核对 */
  const pic = M.store.image || M.photos[0], sc = $('#rstore');
  sc.innerHTML = (pic ? '<img src="' + esc(pic) + '" alt="">' : '') + '<div><b>' + esc(M.store.name) + '</b><span>' + PIN + esc(M.store.address || '') + '</span></div>' + (M.store.maps_url ? '<a href="' + esc(M.store.maps_url) + '" target="_blank" rel="noopener"><img class="pi" src="' + ic('google') + '" alt="">' + T.mapOpen + GO + '</a>' : '');
}
function mapPick(e){ const b = e.target.closest('.rp-pt'); if (!b || b.classList.contains('sel')) return; $$('#rmap .rp-pt').forEach(x => x.classList.toggle('sel', x === b)); mapCell(+b.dataset.c, true); }
$('#rmap').addEventListener('click', mapPick); $('#rmap').addEventListener('mouseover', mapPick);
$('#rmap').addEventListener('mouseenter', () => $('#rmap').classList.add('ready'));   /* 鼠标一进地图，就不再等出场动画 */

/* ---------- 05 平台 ---------- */
function chips(f, anim){
  /* 按类型分行：左边是类型名，右边是这一类的平台。每个平台的类型是后台给的 sub（点评网站、美食媒体、外卖平台……），
     copy.js 的 pfGroups 把它们归成六类。归不进去的，用后台的 class 当类名。
     AI 读过的排前面，卡片右上角标「AI 读了 N 次」 */
  const c = $('#chips'), list = M.pf.filter(p => p.cat === f), order = T.pfGroups.map(g => g.n);
  const gOf = p => { const g = T.pfGroups.filter(x => x.subs.indexOf(p.sub) >= 0)[0]; return g ? g.n : (p.cls || T.pfOther); };
  list.forEach(p => { if (order.indexOf(gOf(p)) < 0) order.push(gOf(p)); });
  /* 卡片上只有图标和名字。是哪一种，上面那根条和卡片的颜色已经说了 */
  const one = (p, i) => '<div class="rp-chip ' + f + '" style="--i:' + i + '"' + (p.ai ? ' data-tip="' + esc(t(T.chipTip, { site: esc(p.name), n: p.ai })) + '"' : '') + '><img class="pi" src="' + pfIcon(p.key) + '" alt="" onerror="this.style.visibility=\'hidden\'"><b>' + esc(p.name) + '</b>' + (p.ai ? '<em class="ai">' + t(T.chipAi, { n: p.ai }) + '</em>' : '') + '</div>';
  let n = 0;
  const html = order.map(k => { const xs = list.filter(p => gOf(p) === k).sort((a, b) => b.ai - a.ai); return !xs.length ? '' :
    '<div class="rp-cg"><p class="rp-cgh"><b>' + esc(k) + '</b><span>' + t(T.pfClassN, { n: xs.length }) + '</span></p><div class="rp-chips__g">' + xs.map(p => one(p, n++)).join('') + '</div></div>'; }).join('');
  if (!anim){ c.innerHTML = html; return; }
  c.classList.add('swap'); setTimeout(() => { c.innerHTML = html; c.classList.remove('swap'); }, RM ? 0 : 200);
}
function renderPf(){
  const N = M.pfN, first = N.x ? 'x' : 'y', con = M.dim.consistency;
  tySet($('#hPf'), N.x && M.rivalName ? t(T.hPfMiss, { x: N.x }) : t(T.hPfOk)); 
  const ahead = M.rivals[0] && M.rec > M.rivals[0].count;   /* 这家店自己就是被 AI 推荐最多的 */
  note($('#notePf'), [t(T.notePf1) + (M.pfRead.page || M.pfRead.mention ? t(T.notePfRead, { a: nf(M.pfRead.page), b: nf(M.pfRead.mention) }) : ''),
    t(!M.rivalName ? T.notePf2Solo : ahead ? T.notePf2Ahead : T.notePf2, { n: M.pf.length }) + (N.x ? t(T.notePfDo) : '')]);
  /* 一根能点的条：一段一个按钮，宽度按个数。绿 = 有这家店，红 = 那家店有、这家没有，空心 = 两家都没有。点哪一段，下面就只看哪一种 */
  $('#pfseg').innerHTML = [['y', t(T.pfY)], ['x', t(M.rivalName ? T.pfX : T.pfXSolo)], ['z', T.pfZ]].filter(k => N[k[0]]).map((k, i) => '<button type="button" class="' + k[0] + '" data-f="' + k[0] + '" aria-pressed="' + (k[0] === first) + '" style="flex-grow:' + N[k[0]] + ';--i:' + i + '"><span>' + k[1] + '</span><b>' + N[k[0]] + '</b></button>').join('');
  chips(first, false);
  /* 资料核对。每个平台有 phone_ok / addr_ok（以后还可以有 hours_ok）：true = 和 Google 一样，false = 不一样，没有 = 没法核对 */
  const FIELDS = [['phone_ok', T.napPhone, phoneFmt(M.store.phone)], ['addr_ok', T.napAddr, M.store.address], ['hours_ok', T.napHours, '']].filter(f => M.nap.some(r => r[f[0]] != null));
  const rows = M.nap.map(r => ({ r, bad: FIELDS.filter(f => r[f[0]] === false) })).sort((a, b) => b.bad.length - a.bad.length), nBad = rows.reduce((a, x) => a + x.bad.length, 0), nAll = M.nap.reduce((a, r) => a + FIELDS.filter(f => r[f[0]] != null).length, 0), nap = $('#nap');
  nap.hidden = !rows.length; nap.className = 'nap rise' + (nBad ? ' bad' : '');
  nap.innerHTML = '<div class="nap__h"><i>' + (nBad ? BANG : CHK) + '</i><div><h3>' + (nBad ? t(T.napBadH, { n: nBad }) : T.napOkH) + '</h3><p>' + t(nBad ? T.napBadP : T.napOkP, { n: nAll }) + '</p></div></div>' +
    (nBad ? '<ul class="nap__fix">' + rows.filter(x => x.bad.length).map(x => x.bad.map(f => '<li>' + t(T.napFix, { name: esc(x.r.name), what: f[1], right: esc(f[2] || '') }) + '</li>').join('')).join('') + '</ul>' : '') +
    '<p class="nap__ref"><img class="pi" src="' + ic('google') + '" alt="">' + T.napRef + FIELDS.filter(f => f[2]).map(f => '<span>' + f[1] + ' ' + esc(f[2]) + '</span>').join('') + '</p>' +
    '<ul class="nap__grid">' + rows.map((x, i) => '<li class="' + (x.bad.length ? 'bad' : '') + '" style="--i:' + i + '"><img class="pi" src="' + pfIcon(x.r.key) + '" alt=""><b>' + esc(x.r.name) + '</b>' + FIELDS.filter(f => x.r[f[0]] != null).map(f => '<span class="' + (x.r[f[0]] ? '' : 'x') + '">' + f[1] + (x.r[f[0]] ? '' : T.napDiff) + '</span>').join('') + '</li>').join('') + '</ul>' +
    (M.demoBad ? '<p class="note">' + T.napDemo + '</p>' : '');
  /* 营业时间：只列出和 Google 不一样的地方，一样的平台用一句话带过 */
  const HR = M.hours, hrs = $('#hrs'), dayZh = k => T.days.filter(x => x[0] === k)[0][1];
  hrs.hidden = !HR.rows.length;
  if (HR.rows.length){
    /* 同一个平台上，写错成同一个时间、正确时间也相同的几天，合成一行：周五、周六 */
    const lines = []; HR.rows.forEach(r => { const by = {}; r.diff.forEach(k => { const id = r.days[k] + '|' + HR.ref[k]; (by[id] = by[id] || { r, mine: r.days[k], right: HR.ref[k], days: [] }).days.push(dayZh(k)); }); Object.keys(by).forEach(id => lines.push(by[id])); });
    const same = HR.rows.filter(r => !r.diff.length), nDiff = HR.rows.reduce((a, r) => a + r.diff.length, 0);
    hrs.className = 'nap hrs rise d2' + (nDiff ? ' bad' : '');
    hrs.innerHTML = '<div class="nap__h"><i>' + (nDiff ? BANG : CHK) + '</i><div><h3>' + (nDiff ? t(T.hrsBadH, { n: nDiff }) : t(T.hrsOkH, { n: HR.rows.length })) + '</h3>' + (nDiff ? '<p>' + T.hrsBadP + '</p>' : '') + '</div></div>' +
      (nDiff ? '<ul class="hrs__list">' + lines.map((x, i) => '<li style="--i:' + i + '"><span class="hrs__n"><img class="pi" src="' + pfIcon(x.r.key) + '" alt="">' + esc(x.r.name) + '</span><b>' + x.days.join('、') + '</b><span class="hrs__v x"><small>' + T.hrsOn + '</small>' + esc(x.mine) + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 7l5 5-5 5"/></svg><span class="hrs__v"><small>' + T.hrsG + '</small>' + esc(x.right) + '</span></li>').join('') + '</ul>' : '') +
      (nDiff && same.length ? '<p class="hrs__rest">' + same.slice(0, 6).map(r => '<img class="pi" src="' + pfIcon(r.key) + '" alt="' + esc(r.name) + '">').join('') + t(T.hrsRest, { n: same.length }) + '</p>' : '');
  }
}
$('#pfseg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; segSet($('#pfseg'), b.dataset.f, 'f'); chips(b.dataset.f, true); });

/* ---------- 07 总结和下一步 ---------- */
let proj = 0;
function renderSum(){
  const row = (x, i) => '<a href="#' + x.to + '" data-goto style="--i:' + i + '"><span><b>' + esc(x.title) + '</b><small>' + esc(x.line) + '</small></span>' + ARR + '</a>', bad = M.bad.slice(0, 4);
  tySet($('#hSum'), bad.length ? t(T.hSum, { g: M.good.length, bad: bad.slice(0, 3).map(x => T['short'][x.key] || x.title).join('、') }) : t(T.hSumAllGood));
  $('#sum').innerHTML = '<div class="rp-sumc"><h3><i>' + CHK + '</i>' + T.sumGood + '<span>' + t(T.sumN, { n: M.good.length }) + '</span></h3>' + M.good.map(row).join('') + '</div><div class="rp-sumc bad"><h3><i>' + BANG + '</i>' + T.sumBad + '<span>' + T.sumOrder + '</span></h3>' + (bad.length ? bad.map(row).join('') : '<p class="none">' + T.sumNone + '</p>') + '</div>';
  /* 行动计划 */
  const gain = M.actions.reduce((a, x) => a + x.gain, 0);
  tySet($('#hNext'), gain ? t(T.hNext, { n: M.actions.length, to: Math.min(100, M.total + gain) }) : T.hNextKeep);
  $('#acts').innerHTML = M.actions.map((a, i) => '<div class="rp-act' + (i ? '' : ' open') + '" data-a="' + i + '"><div class="rp-act__h" role="button" tabindex="0" aria-expanded="' + !i + '"><span class="rp-chk" role="checkbox" aria-checked="false" tabindex="0" aria-label="标为要做">' + CHK + '</span><h3>' + esc(a.title) + '</h3><span class="g">' + (a.gain ? t(T.gain, { n: a.gain }) : a.id === 'keep' ? T.keep : '') + '</span>' + CHEV + '</div><div class="rp-act__b"><div><div class="rp-act__in"><p><b>' + T.why + '</b>' + esc(a.see) + '</p><p><b>' + T.how + '</b>' + esc(a['do']) + '</p></div></div></div></div>').join('');
  $$('#acts .rp-act').forEach(x => x.classList.remove('done')); proj = M.total; $('#projBase').style.width = M.total + '%'; $('#projBar').style.left = M.total + '%'; projUpdate(true);
}
function projUpdate(now){
  const gain = $$('#acts .rp-act.done').reduce((a, x) => a + M.actions[+x.dataset.a].gain, 0), to = Math.min(100, M.total + gain), el = $('#projN'), from = proj, t0 = performance.now(), dur = now || RM ? 0 : 700; proj = to;
  (function f(n){ const p = dur ? Math.min(1, (n - t0) / dur) : 1; el.innerHTML = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))) + '<small>/ 100</small>'; if (p < 1) requestAnimationFrame(f); })(t0);
  $('#projBar').style.width = (to - M.total) + '%';
  $('#projFrom').innerHTML = gain ? t(T.projGain, { n: M.total, g: to - M.total }) : t(NARROW.matches ? T.projNowM : T.projNow, { n: M.total });
}
function flyGain(from, n){
  const to = $('#projN'); if (RM || !n || !from.animate) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), el = document.createElement('span'); el.className = 'fly'; el.textContent = '+' + n; document.body.appendChild(el);
  el.animate([{ transform: 'translate(' + a.left + 'px,' + (a.top - 6) + 'px) scale(1)', opacity: 1 }, { transform: 'translate(' + (a.left + (b.left + b.width * .3 - a.left) * .5) + 'px,' + (Math.min(a.top, b.top) - 40) + 'px) scale(1.5)', opacity: 1, offset: .55 }, { transform: 'translate(' + (b.left + b.width * .3) + 'px,' + (b.top + b.height * .3) + 'px) scale(.8)', opacity: 0 }], { duration: 850, easing: 'cubic-bezier(.3,.6,.2,1)' }).onfinish = () => el.remove();
  to.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }, { transform: 'scale(1)' }], { duration: 620, delay: 560, easing: 'ease-out' });
}
$('#acts').addEventListener('click', e => {
  const ck = e.target.closest('.rp-chk'), card = e.target.closest('.rp-act'); if (!card) return;
  if (ck){ const on = !card.classList.contains('done'); card.classList.toggle('done', on); ck.setAttribute('aria-checked', String(on)); if (on) flyGain(ck, M.actions[+card.dataset.a].gain); projUpdate(); return; }
  if (e.target.closest('.rp-act__h')){ const o = !card.classList.contains('open'); card.classList.toggle('open', o); card.querySelector('.rp-act__h').setAttribute('aria-expanded', String(o)); }
});
$('#acts').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.rp-chk, .rp-act__h')){ e.preventDefault(); e.target.click(); } });

/* ---------- 目录条 + 进入动画 + 数字跳动 + 提示框 ---------- */
const RS = $$('.scn[data-rail]'), rail = $('#rail'), rhl = rail.querySelector('.hl');
rail.insertAdjacentHTML('beforeend', RS.map(r => '<a href="#' + r.id + '"><i></i>' + r.dataset.rail + '</a>').join(''));
const rLinks = $$('a', rail); let rCur = -1;
function rSet(i){
  if (i === rCur) return; rCur = i; rLinks.forEach((a, k) => a.classList.toggle('on', k === i));
  const a = rLinks[i]; if (!a){ rhl.style.opacity = 0; return; } rhl.style.opacity = ''; rhl.style.width = a.offsetWidth + 'px'; rhl.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  if (rail.scrollWidth > rail.clientWidth + 1) rail.scrollTo({ left: a.offsetLeft - (rail.clientWidth - a.offsetWidth) / 2, behavior: RM ? 'auto' : 'smooth' });   /* 手机上目录条放不下时：选中的那一格滑到中间 */
}
function rSpy(){
  if (view !== 'report') return; let i = -1; const line = innerHeight * .35;
  RS.forEach((r, k) => { if (!r.hidden && r.getBoundingClientRect().top <= line) i = k; });
  rSet(i);
  /* 保险：万一有一屏已经在眼前、却还没亮起来（比如直接跳到它中间），这里补一次 */
  $$('.scn', rpEl).forEach(sc => { if (sc.hidden || sc.classList.contains('in') || sc.classList.contains('is-wait')) return; const r = sc.getBoundingClientRect(); if (r.top < innerHeight * .86 && r.bottom > 0) sceneIn(sc); });
}
addEventListener('scroll', rSpy, { passive: true });
document.addEventListener('click', e => { const a = e.target.closest('#rail a, [data-goto]'); if (!a) return; e.preventDefault(); const el = document.getElementById(a.getAttribute('href').slice(1)); if (el) el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); });
function sceneIn(s){ if (s.classList.contains('in')) return; s.classList.add('in'); $$('[data-io]', s).forEach(ioWatch); $$('.ty', s).forEach(tyRun); countIn(s); if (s.id === 'r-ai') setTimeout(() => { qShow(true); qAuto(true); }, RM ? 0 : 700); if (s.id === 'r-map') setTimeout(() => $('#rmap').classList.add('ready'), RM ? 0 : 2600); }
const rio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ rio.unobserve(en.target); sceneIn(en.target); } }), { threshold: .06, rootMargin: '0px 0px -14% 0px' }) : null;
function countIn(root){
  $$('[data-count]', root || rpEl).forEach(el => { const to = +el.dataset.count, t0 = performance.now(), dur = RM ? 0 : 1400; (function f(now){ const p = dur ? Math.min(1, (now - t0) / dur) : 1; el.textContent = nf(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(f); })(t0); });
}
/* 一屏里靠下的小块（[data-to] 的数字）：滚到它自己才开始动，条和数字一起长 */
function countTo(el, to, ms, delay){ if (RM){ el.textContent = nf(to); return; } setTimeout(() => { const t0 = performance.now(); (function f(now){ const p = Math.min(1, (now - t0) / ms); el.textContent = nf(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(f); })(t0); }, delay); }
function blockIn(el){ el.classList.add('in'); $$('[data-to]', el).forEach((b, i) => countTo(b, +b.dataset.to, 1100, i * 90 + 200)); }
const bio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ bio.unobserve(en.target); blockIn(en.target._io || en.target); } }), { threshold: .35 }) : null;
/* 手机上有的块是 display:contents（自己没有盒子，观察不到），就改成观察它的第一个子元素，看到了再让整块动起来 */
function ioWatch(el){ if (!bio) return blockIn(el); const box = el.getClientRects().length ? el : el.firstElementChild; if (!box) return blockIn(el); box._io = el; bio.observe(box); }
const tip = $('#rpTip');
function tipShow(el){
  const r = el.getBoundingClientRect(); tip.classList.toggle('wide', el.hasAttribute('data-tipw')); tip.innerHTML = el.dataset.tip;
  const hw = tip.offsetWidth / 2 + 8, below = r.top - tip.offsetHeight - 14 < 64;   /* 左右按提示框自己的宽度夹在屏幕里；上面放不下（会被顶栏挡住）就放到下面 */
  tip.classList.toggle('below', below);
  tip.style.left = Math.min(innerWidth - hw, Math.max(hw, r.left + r.width / 2)) + 'px'; tip.style.top = (below ? r.bottom : r.top) + 'px'; tip.classList.add('on');
}
document.addEventListener('mouseover', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) tipShow(el); });
document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('[data-tip]')) tip.classList.remove('on'); });
/* 手机上没有「鼠标移上去」：点一下出说明，点别处收起 */
document.addEventListener('click', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) tipShow(el); else tip.classList.remove('on'); });
addEventListener('scroll', () => tip.classList.remove('on'), { passive: true });
function toast(msg){
  let el = $('#toast'); if (!el){ el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('on'); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove('on'), 2400);
}

/* ---------- 加载 ----------
   加载过场是单独一个文件：static/loading.js（一屏一件事，放的都是这家店自己的东西）。
   这里只管读后台、把读到的喂给它，见下面「查一家店」那一段。以前那套灰色骨架已经拿掉了。 */
let loadTok = 0;
function kSet(a, b){ const k = $('#rK'), w = $('#rWhen'); k.innerHTML = a; if (w.textContent !== b){ w.textContent = b; w.classList.remove('kin'); void w.offsetWidth; w.classList.add('kin'); } }

/* ---------- 打开一份报告 ---------- */
/* 写在 index.html 里的固定文字（带 data-fx 的）换成带店名的；抬头变成「GEO Check for 店名」；页脚写上这份报告是怎么来的 */
const HOME_TITLE = document.title;
function fixText(){
  $$('[data-fx]').forEach(el => { const k = el.dataset.fx; el.innerHTML = t((NARROW.matches && T.fix[k + 'M']) || T.fix[k]); });   /* 手机上另有说法的（「左边」→「上面」），用带 M 的那一条 */
  document.title = plain(t(T.docTitle));
  /* 抬头的小图：后台给了 store.icon 或 store.logo 就用，没有就用店的照片 */
  const pic = M.store.icon || M.store.logo || M.store.image || M.photos[0], im = $('#brandPic');
  $('#brandName').textContent = M.name; im.hidden = !pic; if (pic) im.src = pic; $('#brandFor').hidden = false;
  const cells = ((M.grid || {}).cells || []).length, dt = dateZh(M.date);
  $('#footR').innerHTML = t(cells ? T.footR : T.footRNoMap, { date: dt ? dt + '，' : '', asked: M.asked, pf: M.pf.length, cells });
}
/* 大标题尽量排成一行：先按一行排，放不下就把字缩小一点；缩到 62% 还放不下，才允许换行 */
function hFit(h){
  if (!h || !h.offsetParent) return; h.style.fontSize = ''; h.classList.add('one');
  const box = h.parentElement.clientWidth, w = h.scrollWidth; if (w <= box) return;
  const base = parseFloat(getComputedStyle(h).fontSize), k = box / w;
  if (k >= (NARROW.matches ? .84 : .62)){ let fs = Math.floor(base * k * 10) / 10; h.style.fontSize = fs + 'px'; for (let i = 0; i < 6 && h.scrollWidth > box; i++){ fs = Math.floor(fs * .985 * 10) / 10; h.style.fontSize = fs + 'px'; } } else { h.classList.remove('one'); h.style.fontSize = Math.round(base * .78) + 'px'; }
}
const hFitAll = () => { $$('.scn h2.ty', rpEl).forEach(hFit); $$('.rank__say', rpEl).forEach(lineFit); };
/* 窗口在手机宽度和电脑宽度之间来回变（转屏、拖窗口）：文字、面板位置、标题大小跟着换 */
NARROW.addEventListener('change', () => { if (view !== 'report' || !M) return; fixText(); projUpdate(true); qaDock(); cvFit(); hFitAll(); });
function renderAll(d){
  M = build(d); fixText();
  renderCover(); renderScore(); renderQA(); renderSrc(); renderMap(); renderPf(); renderSum(); hFitAll();
  const ps = $('#pfseg [aria-pressed="true"]'); if (ps) segSet($('#pfseg'), ps.dataset.f, 'f');
}
function showReport(d){
  renderAll(d); window.scrollTo(0, 0); rCur = -1; tyRun($('#rName')); cvFit(); loadTok++; prog.hidden = true;
  $$('.scn', rpEl).forEach(s => { s.classList.remove('in'); if (rio){ rio.unobserve(s); rio.observe(s); } else sceneIn(s); });
  kSet(t(T.kReport), whenTxt()); requestAnimationFrame(rSpy);
}
/* 顶部小字：还在接着问时写「已问 n / 总数」，问完了写日期（2026-12-03 Fyno 加） */
function whenTxt(){ const F = M.fill; return F && F.running ? t(T.fillRun, { n: F.asked || 0, total: F.target }) : dateZh(M.date); }
/* 进了报告以后后台还在接着问（fill.running），次数会从几十涨到两百左右。数涨了就把报告重新画一遍：
   已经看过的屏直接摆成放完的样子，不重播动画，也不动老板现在滚到的位置 */
function refresh(d){
  const y = scrollY; renderAll(d);
  $$('.scn.in', rpEl).forEach(s => { $$('.ty', s).forEach(h => (h._c || []).forEach(c => c.classList.add('on'))); $$('[data-io]', s).forEach(blockIn); countIn(s); });
  ($('#rName')._c || []).forEach(c => c.classList.add('on')); kSet(t(T.kReport), whenTxt()); window.scrollTo(0, y); rCur = -1; rSpy();
}

/* ---------- 照片：点一下放大，左右键翻 ---------- */
let lbI = 0, lbFrom = null;
const lbList = () => phs.filter(b => !b.hidden);
function lbShow(i){ const L = lbList(); lbI = (i + L.length) % L.length; const im = L[lbI].querySelector('img'); lbImg.src = im.src; lbImg.alt = im.alt; $('#lbN').textContent = (lbI + 1) + ' / ' + L.length + ' · 来自 Google'; lbImg.classList.remove('in'); void lbImg.offsetWidth; lbImg.classList.add('in'); }
function lbOpen(i, from){ lbFrom = from; lb.hidden = false; lbShow(i); requestAnimationFrame(() => lb.classList.add('on')); lb.querySelector('.lb__x').focus(); }
function lbClose(){ lb.classList.remove('on'); setTimeout(() => { lb.hidden = true; }, RM ? 0 : 300); if (lbFrom) lbFrom.focus(); }
document.addEventListener('click', e => {
  const p = e.target.closest('.rp-ph'); if (p && !p.classList.contains('is-wait')) return lbOpen(lbList().indexOf(p), p);
  if (lb.hidden) return;
  const b = e.target.closest('[data-lb]'); if (b) return b.dataset.lb === 'x' ? lbClose() : lbShow(lbI + +b.dataset.lb);
  if (e.target === lb) lbClose();
});
document.addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowLeft') lbShow(lbI - 1); else if (e.key === 'ArrowRight') lbShow(lbI + 1); });

/* =====================================================================
   页面切换
   ===================================================================== */
/* 首页的大字：随滚动一个字一个字变深 */
function lightPrep(h){
  const walk = (node, cls) => [...node.childNodes].map(n => n.nodeType === 3 ? [...n.nodeValue].map(ch => '<span class="ch' + cls + '">' + (ch === ' ' ? '&nbsp;' : esc(ch)) + '</span>').join('') : walk(n, n.classList && n.classList.contains('r') ? ' r' : n.classList && n.classList.contains('a') ? ' a' : cls)).join('');
  const tmp = document.createElement('div'); tmp.innerHTML = h.innerHTML; h.innerHTML = walk(tmp, ''); h._c = $$('.ch', h); h._k = -1;
}
function lightAll(){
  $$('[data-light]').forEach(h => {
    if (!h._c || !h.offsetParent) return; const r = h.getBoundingClientRect();
    const p = RM ? 1 : Math.max(0, Math.min(1, (innerHeight * .92 - r.top) / (innerHeight * .4))), k = Math.round(p * h._c.length);
    if (k !== h._k){ h._k = k; h._c.forEach((c, i) => c.classList.toggle('lit', i < k)); }
  });
}
$$('[data-light]').forEach(lightPrep);
const gio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ gio.unobserve(en.target); blockIn(en.target); } }), { threshold: .18 }) : null;
$$('.gx, [data-rv]').forEach(g => gio ? gio.observe(g) : blockIn(g));
/* 首页的鼠标交互：首屏有一团光跟着走、右边面板微微转；展台和行动区里的光也跟着鼠标 */
if (!RM){
  const home = $('#v-home'), aura = $('.aura'), hero = $('.hero'), chatEl = $('#chat');
  home.addEventListener('mousemove', e => { const r = aura.getBoundingClientRect(); aura.style.setProperty('--mx', (e.clientX - r.left) + 'px'); aura.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  hero.addEventListener('mousemove', e => { const r = hero.getBoundingClientRect(); chatEl.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * -7).toFixed(2)); chatEl.style.setProperty('--rx', (((e.clientY - r.top) / r.height - .5) * 10).toFixed(2)); });
  hero.addEventListener('mouseleave', () => { chatEl.style.setProperty('--ry', 0); chatEl.style.setProperty('--rx', 0); });
  $$('.stage, .cta').forEach(el => el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%'); el.style.setProperty('--ry', ((x - .5) * 5).toFixed(2)); el.style.setProperty('--rx', ((.5 - y) * 4).toFixed(2)); }));
  $('.stage').addEventListener('mouseleave', () => { const s = $('.stage'); s.style.setProperty('--ry', 0); s.style.setProperty('--rx', 0); });
}
document.addEventListener('click', e => { const a = e.target.closest('[data-jump]'); if (!a) return; e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); });

function setHash(h){ try { history.replaceState(null, '', h || (location.pathname + location.search)); } catch (e) {} }
/* 打开一家店的报告时「新加一页」历史记录（不是改写当前这页）：这样浏览器的返回键、手机的返回手势会回到我们的首页，而不是离开网站。
   直接从分享链接（/#k=店）进来的：先在底下垫一页首页，返回同样回首页。（2026-11-30 的修补，原样并进来） */
function pushHash(h){ try { if (location.hash !== h) history.pushState({ geo: 1 }, '', h); } catch (e) { setHash(h); } }
function homeUnder(){ try { if (/[#&]k=/.test(location.hash) && !(history.state && history.state.geo)){ const h = location.hash; history.replaceState({ geo: 0 }, '', location.pathname + location.search); history.pushState({ geo: 1 }, '', h); } } catch (e) {} }
function backHome(){ if (history.state && history.state.geo === 1) history.back(); else goHome(); }   /* 上一页就是我们的首页：退回去（不堆历史）；否则直接回首页 */
function go(v){
  view = v; $('#v-home').hidden = v !== 'home'; $('#v-report').hidden = v === 'home'; document.body.classList.toggle('is-report', v === 'report');
  const sec = $(v === 'home' ? '#v-home' : '#v-report'); sec.classList.remove('view'); void sec.offsetWidth; sec.classList.add('view');
  window.scrollTo(0, 0);
}
function goHome(){ loadTok++; openTok++; KEY = ''; LD.close(); $('#brandFor').hidden = true; document.title = HOME_TITLE; prog.hidden = true; const hv = $('#v-home'); hv.classList.add('intro'); setTimeout(() => hv.classList.remove('intro'), 2400);   /* 首屏的字依次升上来，只在进首页时放一次 */ go('home'); setHash(''); showCard(0); arm(); chatLoop(); requestAnimationFrame(lightAll); }

/* ---------- 查一家店：马上进过场，数据到一块放一块 ----------
   流程：POST /api/check 拿到查询编号（key）→ 每 1.5 秒 GET /api/result?key= 读一次 → 读到什么就喂给过场（LD.update）
   → status 变成 done（第一版好了）→ 过场收尾（LD.done）→ 进报告 → 后台还在接着问就每 4 秒再读，数涨了重画（refresh）。
   后台回 status = choose：这个网址下面有好几家分店，让老板点一家，带上 pick 再提交一次。
   网址加 ?static：不放过场，直接进报告。网址加 ?sim：本机的结果是一次就读全的，用它假装「一块一块到」，方便看过场的节奏（?sim=4 是 4 倍速）。 */
const LD = window.GEO_LOAD, SIM = (() => { const m = /[?&]sim(?:=([\d.]+))?(?:&|$)/.exec(location.search); return m ? Math.max(.25, +(m[1] || 1)) : 0; })();
let openTok = 0;
const prep = (d, key) => {
  d.key = d.key || key; d.asked_on = d.asked_on || String(d.updated_at || '').slice(0, 10);
  if (/[?&]demo=bad\b/.test(location.search)){ const rs = (((d.platforms || {}).rows) || []).filter(r => !r.base); const a = rs.filter(r => r.phone_ok === true)[0], b = rs.filter(r => r.addr_ok === true && r !== a)[0]; if (a) a.phone_ok = false; if (b) b.addr_ok = false; d._demoBad = true; }
  return d;
};
/* 给过场用的数据。仓里两份旧结果没有官网体检，过场「看官网」那一步就用示例那一份（和报告第 3 屏一样）；新后台的结果里本来就有，不会走到这里 */
const forLoad = (d, key) => { const SS = (window.SAMPLE_SITE_CHECK || {})[key]; return !d || d.site_check || !SS ? d : Object.assign({}, d, { site_check: SS.site_check }); };
/* ?sim：按说明里量过的时间（店 5 秒、官网 7 秒、评价 21 秒、路口 28 秒、平台 30 秒、AI 回答 32 秒起、第一版 60 秒），从完整的结果里一点一点放出来 */
function simAt(full, sec){
  if (sec >= 60) return full;
  const p = { key: full.key, status: 'running', input_url: full.input_url };
  if (sec >= 5) p.store = full.store;
  if (sec >= 7 && full.site_check) p.site_check = full.site_check;
  if (sec >= 21){ p.portrait = full.portrait; p.questions = (full.questions || []).map(q => Object.assign({}, q, { engines: {} })); }
  if (sec >= 28) p.grid = full.grid;
  if (sec >= 30) p.platforms = full.platforms;
  if (sec >= 32){ const f = Math.min(1, (sec - 32) / 26); let n = 0; p.questions = (full.questions || []).map(q => { const e = {}; Object.keys(q.engines || {}).forEach(k => { e[k] = q.engines[k].slice(0, Math.ceil(q.engines[k].length * f)); n += e[k].filter(r => r.status === 'ok').length; }); return Object.assign({}, q, { engines: e }); }); p.overall = { asked: n }; }
  return p;
}
const onMap = cs => (cs || []).filter(c => c.place_id);
function fail(msg, soft){ LD.close(); if (view !== 'home') goHome(); hintErr(msg); if (soft){ $('#hint').className = 'hint'; input.focus(); } }   /* soft：老板点了「不是这家」，不是出错 */
function enter(key, d){ stopChat(); clearInterval(timer); KEY = key; go('report'); pushHash('#k=' + encodeURIComponent(key)); showReport(d); }
async function watch(key, tok, o){
  const get = () => api('/api/result?key=' + encodeURIComponent(key)).catch(() => null);
  let d = await get(), miss = 0; const sim = SIM && o.loading && d && d.status === 'done' ? { full: forLoad(d, key), t0: performance.now() } : null;
  for (;;){
    if (tok !== openTok) return;
    const cur = sim ? simAt(sim.full, (performance.now() - sim.t0) / 1000 * SIM) : d;
    if (!cur){ if (++miss > 4) return fail(T.netFail); }                                    /* 偶尔读不到：再试几次 */
    else if (cur.error || cur.status === 'not_found' || cur.status === 'error') return fail(cur.status ? T.notFound : (cur.error || T.notFound));
    else if (cur.status === 'choose'){ const cs = onMap(cur.candidates); if (!o.loading || !cs.length) return fail(T.notFound); const i = await LD.choose(cs, o.url || key); if (tok !== openTok) return; if (i == null) return fail(T.pickNoHint, true); return check(o.url || cur.input_url || key, i); }
    else { miss = 0; if (o.loading) LD.update(sim ? cur : forLoad(cur, key)); if (cur.status === 'done' && cur.store){ d = cur; break; } }
    await sleep(sim ? Math.max(250, 1500 / SIM) : 1500); if (tok !== openTok) return;
    if (!sim) d = await get();
  }
  if (o.loading) await LD.done(forLoad(d, key));                                            /* 过场收尾、淡出以后再进报告 */
  if (tok !== openTok) return;
  enter(key, prep(d, key)); if (d.fill && d.fill.running) follow(key, tok, d);
}
/* 进了报告以后，后台还在接着问：每 4 秒读一次，数涨了就重画 */
async function follow(key, tok, d0){
  const sig = d => JSON.stringify(d.overall || {}) + '|' + ((d.score || {}).total) + '|' + JSON.stringify(d.fill || {}); let last = sig(d0);
  for (;;){
    await sleep(4000); if (tok !== openTok || KEY !== key || view !== 'report') return;
    const d = await api('/api/result?key=' + encodeURIComponent(key)).catch(() => null); if (!d || d.status !== 'done' || !d.store) continue;
    if (sig(d) !== last){ last = sig(d); if (tok !== openTok || KEY !== key) return; refresh(prep(d, key)); }
    if (!(d.fill && d.fill.running)){ toast(t(T.fillDone, { total: M.asked })); return; }   /* 问满了说一声（2026-12-03 Fyno 加） */
  }
}
/* 从输入框提交：先进过场（1 秒内离开首页），再去要查询编号 */
async function check(url, pick){
  const tok = ++openTok; LD.open({ label: url, speed: SIM || 1 });
  let j = null; try { j = await api('/api/check', pick != null ? { url, pick } : { url }); } catch (e) {}
  if (tok !== openTok) return;
  /* 后端在这里回的名单装在 j.choose 里（server.py branch_route），地图上没找到的候选（没有 place_id）不列。2026-12-04 Fyno 对齐后端 */
  if (j && j.status === 'choose'){ const cs = onMap((j.choose || j).candidates); if (!cs.length) return fail(T.notFound); const i = await LD.choose(cs, url); if (tok !== openTok) return; if (i == null) return fail(T.pickNoHint, true); return check(url, i); }
  if (!j || j.error || !j.key) return fail((j && j.error) || T.netFail);
  return watch(j.key, tok, { url, loading: true });
}
/* 直接打开一家店（分享链接、首页上的「试试这两家」）。label 是过场第一屏上写的名字 */
function openKey(key, loading, label){ const tok = ++openTok, ld = !!loading && !STATIC; if (ld) LD.open({ label: label || key, speed: SIM || 1 }); return watch(key, tok, { loading: ld }); }
function hintReset(){ const h = $('#hint'); h.className = 'hint'; h.innerHTML = '<span>免费</span><span>约 1 分钟</span><span>只替你问，不改你的任何资料</span>'; }
function hintErr(msg){ const h = $('#hint'); h.className = 'hint err'; h.textContent = msg; }
$('#ask').addEventListener('submit', e => {
  e.preventDefault(); const form = $('#ask'), v = input.value.trim();
  if (!v){ form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake'); hintErr('先输入店名或官网，比如 baonoodlehouse.com'); input.focus(); return; }
  check(v);
});
input.addEventListener('input', () => { if ($('#hint').classList.contains('err')) hintReset(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (b) openKey(b.dataset.try, true, b.textContent.trim()); });
document.addEventListener('click', e => {
  const a = e.target.closest('#toDemo,#other,#toHow,#toGeo,#ctaBtn,#rCta,#rAgain,#toHome'); if (!a) return;
  e.preventDefault();
  if (a.id === 'toGeo' || a.id === 'toHow'){ if (view !== 'home') goHome(); setTimeout(() => $(a.id === 'toGeo' ? '#geo' : '#how').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }), 60); return; }
  if (a.id === 'ctaBtn'){ window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); setTimeout(() => input.focus({ preventScroll: true }), RM ? 0 : 500); return; }
  if (a.id === 'toDemo') return openKey(EX_KEY, true, 'Bao Noodle House');
  if (a.id === 'rCta') return toast(T.ctaToast);
  if (a.id === 'toHome'){ if (view === 'home') window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); else backHome(); return; }   /* 左上角「GEO Check」点回首页 */
  if (a.id === 'other' || a.id === 'rAgain'){ backHome(); setTimeout(() => { input.value = ''; input.focus(); }, 120); }
});
addEventListener('scroll', () => { if (view === 'home') lightAll(); }, { passive: true });
addEventListener('resize', () => {
  placeHL();
  if (view !== 'report') return;
  hFitAll(); rCur = -1; rSpy(); const pf = $('#pfseg [aria-pressed="true"]'); if (pf) segSet($('#pfseg'), pf.dataset.f, 'f');
});
/* 按网址决定先看哪一页：/#k=<店> 直接开报告，否则是首页 */
function route(){
  const m = /[#&]k=([^&]+)/.exec(location.hash), key = m ? decodeURIComponent(m[1]) : '';
  if (key){ if (key !== KEY) openKey(key, true); }
  else if (view !== 'home' || LD.isOpen()) goHome();
}
addEventListener('hashchange', route); addEventListener('popstate', route); homeUnder();
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(route);
})();
