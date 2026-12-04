/* GEO Check 的加载过场。对着 docs/loading-2026-12-01/LOADING_GUIDE.md 做的（在上游仓库里）。
   老板点开始以后，后台要跑一分钟左右。这段时间不放骨架、不放转圈，放这家店自己的东西，一屏一件事：

     0 找店　　　雷达在转，中间一个地图标记：「正在 Google 地图上找 XX」。一个网址有好几家分店时，在这里让他选一家
     1 店卡　　　镜头从远处一下推到这家店的街区，标记落下来，店卡从标记下面长出来：店名、地址、星级、门头照
     2 官网　　　地图退到后面变虚。画出来的浏览器窗口立起来，里面是官网截图，一道光从上往下扫，
                 两边跳出查到的几项（做到的、还缺的），最后出「做到 N 项 · 还缺 N 项」
     3 评价　　　客人的原话，一摞卡片，一次翻一张；话里提到招牌菜的地方划一道线，右边那道菜跟着亮
     4 路口　　　镜头回到地图，搜索框里打出搜的词，店周围 9 个路口一个个亮起来，写着第几名
     5 平台　　　约 30 个平台的图标排成一面墙，一开始是灰的；一道光扫过去，找到这家店的变成彩色、打一个绿勾
     6 问 AI　　客人的问题一个字一个字打出来，下面 ChatGPT 和 Google AI 各一张卡，回来一条回答亮一格

   换屏的方式是「往前推」：旧的一屏放大、变虚、淡掉，新的一屏从远处推到眼前。最后也是这样推进报告。

   规矩（说明第三节）：
     · 每一步要等它的数据到了才放，放够最短时长再走。
     · 下一步的数据还没到，就先放后面已经到了的那一步，回头再补。
     · 哪一步的数据都没到，就停在当前这一步，画面继续轻轻动着。不放假内容。
     · 后台说「第一版好了」（status = done），当前这一步放完就进报告，没放的步直接跳过。
     · 打开的是一家以前查过的店（第一次读就已经 done）：每一步按短的时长过一遍，右下角可以「直接看报告」。

   一直在的三样东西：左上 7 个步数圆点、顶上一行说明文字、右上角「约 N 秒」（只减不增，不写百分比）。

   这个文件自己不读后台。story.js 负责读，读到什么就喂什么：
     GEO_LOAD.open({ label })      马上进过场（第 0 步）。label 是老板输入的字（本机用 ?sim 看节奏时还会带 speed：几倍速）
     GEO_LOAD.update(d)            后台每回来一次结果（哪怕只有一部分）调一次
     GEO_LOAD.done(d)              第一版好了。返回 Promise，过场收尾、淡出以后才 resolve，然后 story.js 进报告
     GEO_LOAD.choose(list, label)  多家分店：列出来让他点。返回 Promise<选中的 i>
     GEO_LOAD.close()              中途放弃（比如没找到这家店）
   用到的字段都写在每一步的 ready() 和 enter() 里，页面上的字和数全部来自后台的结果，没有编的。 */
(() => {
'use strict';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = window.COPY || {}, L = C.ld || {};
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nf = n => Number(n || 0).toLocaleString('en-US');
const t = (s, v) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => v && v[k] != null ? v[k] : '');
const ic = k => '/static/assets/pf/' + String(k).replace(/^cat_/, '') + '.png';
const now = () => performance.now();
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.5s7.2-6.4 7.2-11.9A7.2 7.2 0 0 0 4.8 9.6c0 5.5 7.2 11.9 7.2 11.9z"/><circle cx="12" cy="9.6" r="2.6"/></svg>';
const CHK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>';
/* Google 的标要放大用，所以用矢量的，不用那张 64 像素的小图 */
const GLOGO = '<svg class="gl" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const ENG = [['chatgpt_web', 'chatgpt', 'ChatGPT'], ['google_aimode', 'google', 'Google AI']];
const host = u => String(u || '').replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
/* 数字从 0 跳到 n（dec = 保留几位小数） */
function count(el, to, ms, delay, dec){
  if (!el) return; const f = v => dec ? v.toFixed(dec) : nf(Math.round(v)); if (RM){ el.textContent = f(to); return; } el.textContent = f(0);
  setTimeout(() => { const t0 = now(); (function g(n){ const p = Math.min(1, (n - t0) / ms); el.textContent = f(to * (1 - Math.pow(1 - p, 3))); if (p < 1 && el.isConnected) requestAnimationFrame(g); })(t0); }, delay || 0);
}
/* 一个字一个字打出来 */
function type(el, text, done){ const id = (el._ty = (el._ty || 0) + 1); el.textContent = ''; if (RM){ el.textContent = text; if (done) done(); return; } let i = 0; const cs = [...text]; (function f(){ if (el._ty !== id || !el.isConnected) return; if (i >= cs.length){ if (done) done(); return; } el.textContent += cs[i++]; setTimeout(f, /[㐀-鿿]/.test(cs[i - 1]) ? 62 : 32); })(); }

/* ---------- 地图：第 1 步镜头推过来以后不撤，第 2、3、5 步退到后面变虚，第 4 步再拉回前面。
   结构：.ld__map（位置和透明度）> .ld__cam（镜头：远近和虚实）> 底图 / 9 个路口 / 一圈一圈的波 / 标记 ---------- */
const Z = 15, TILE = 256, SPAN = 540;   /* 以店为正中，取 540 个地图像素见方（9 个路口都在里面） */
const wx = lng => (lng + 180) / 360 * Math.pow(2, Z) * TILE;
const wy = lat => { const s = Math.sin(lat * Math.PI / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * Math.pow(2, Z) * TILE; };
function tiles(st, span){
  const cx = wx(+st.lng), cy = wy(+st.lat), left = cx - span / 2, top = cy - span / 2, pct = px => (px / span * 100).toFixed(3) + '%'; let h = '';
  for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + span) / TILE); tx++) for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + span) / TILE); ty++)
    h += '<img alt="" src="/api/tile?z=' + Z + '&x=' + tx + '&y=' + ty + '" onerror="this.remove()" style="left:' + pct(tx * TILE - left) + ';top:' + pct(ty * TILE - top) + ';width:' + pct(TILE + 0.6) + '">';
  return h;
}
function mapBuild(st){
  const m = $('#ldMap'); if (m.dataset.for === st.lat + ',' + st.lng) return; m.dataset.for = st.lat + ',' + st.lng;
  m.innerHTML = '<div class="ld__cam"><div class="ld__tiles">' + tiles(st, SPAN) + '</div><b class="ld__ring" aria-hidden="true"></b><div class="ld__pts" id="ldPts"></div><i class="ld__me" aria-hidden="true">' + PIN + '</i></div>';
}
/* 路口在地图上的位置（百分比），以店为正中 */
const cellAt = (st, c) => ({ x: ((wx(+c.lng) - wx(+st.lng)) / SPAN * 100 + 50).toFixed(2) + '%', y: ((wy(+c.lat) - wy(+st.lat)) / SPAN * 100 + 50).toFixed(2) + '%' });

/* ---------- 7 步。ready(d) = 这一步的数据到了没有；min = 最短放几秒（前一个是真在等后台时，后一个是回放时）；
   map = 这一步地图怎么摆（off 没有 / on 在前面 / dim 退到后面变虚 / zoom 拉近） ---------- */
const STEPS = [
  { k: 'find', map: 'off', min: [2.4, 1.4], cap: S => t(L.capFind, { q: esc(S.label) }), ready: () => true,
    enter(box, d, S){ box.innerHTML = '<div class="ldf"><div class="ldf__r" aria-hidden="true"><i></i><i></i><i></i><span></span><b>' + PIN + '</b></div><p>' + t(L.find, { q: '<b>' + esc(S.label) + '</b>' }) + '</p></div>'; } },

  /* store.name / address / rating / review_count / lat / lng；门头照 portrait.photo，没有就 store.image；都没有就不放照片 */
  { k: 'store', map: 'on', min: [7.5, 4.8], cap: () => L.capStore, ready: d => !!(d.store && d.store.name && d.store.lat != null),
    enter(box, d){
      const s = d.store, ph = (d.portrait && d.portrait.photo) || s.image || '', r = +s.rating || 0; mapBuild(s);
      box.innerHTML = '<div class="lds' + (ph ? '' : ' nophoto') + '"><div class="lds__card"><div class="lds__l"><p class="lds__k">' + GLOGO + L.storeK + '</p><h2>' + esc(s.name) + '</h2>' +
        (s.address ? '<p class="lds__a">' + PIN + esc(s.address) + '</p>' : '') +
        (r ? '<p class="lds__r"><b data-n="' + r + '">' + esc(s.rating) + '</b><span class="lds__st" style="--f:' + (Math.min(5, r) / 5 * 100).toFixed(1) + '%">' + STAR.repeat(5) + '<span>' + STAR.repeat(5) + '</span></span>' +
          (s.review_count ? '<span class="lds__n">' + t(L.storeRev, { n: '<em data-n="' + (+s.review_count) + '">' + nf(s.review_count) + '</em>' }) + '</span>' : '') + '</p>' : '') +
        '<p class="lds__w" hidden><i></i>' + L.storeWait + '</p></div>' + (ph ? '<div class="lds__r2"><img src="' + esc(ph) + '" alt=""></div>' : '') + '</div></div>';
      count($('.lds__r b', box), r, 900, 2050, 1); const n = $('.lds__n em', box); if (n) count(n, +n.dataset.n, 1100, 2150);
    },
    /* 评价还没到、只能先停在这一屏时，卡上加一行「正在读评价…」（不放假评论） */
    idle(box, d){ const w = $('.lds__w', box); if (w && !(d.portrait && (d.portrait.quotes || []).length)) w.hidden = false; } },

  /* store.website；site_check.shots[0]、good、missing、third_party、blocked；两边跳出来的几项是 site_check.groups[].items[]（key、name、ok）。
     没有官网就跳过这一步 */
  { k: 'site', map: 'dim', min: [7, 4.6], cap: () => L.capSite, ready: d => !!d.site_check, skip: d => !!(d.store && !d.store.website && !d.site_check),
    enter(box, d){
      const c = d.site_check, dom = host(c.final_url || c.url || (d.store || {}).website), shot = (c.shots || [])[0], blocked = c.blocked || c.ok_fetch === false, miss = +c.missing || 0;
      /* 挑 4 项贴在窗口两边：每个方向先拿一项还缺的（最多 2 项），再拿做到的补满。缺的用 copy.js 里的短说法，做到的用后台的名字
         （只挑短的、正着说的，比如「官网上有菜单」；「没有拦住…」这种绕的不贴） */
      const tags = [], gs = c.groups || [], pick = (ok, max) => gs.forEach(g => { if (tags.length >= max) return; const it = (g.items || []).filter(x => x.ok === ok && !tags.some(y => y.key === x.key) && (ok ? [...String(x.name || '')].length <= 10 && !/没|不/.test(x.name) : true))[0]; if (it) tags.push({ key: it.key, ok, txt: ok ? it.name : ((C.svTags || {})[it.key] || it.name) }); });
      if (!blocked){ pick(false, 2); pick(true, 4); }
      box.innerHTML = '<div class="ldw"><div class="ldw__box"><div class="ldw__win"><span class="ldw__bar"><i></i><i></i><i></i><b>' + esc(dom) + '</b></span><span class="ldw__view' + (shot && !blocked ? '' : ' empty') + '">' +
        (shot && !blocked ? '<img src="' + esc(shot) + '" alt=""><span class="ldw__scan"></span>' : '<em>' + (c.blocked ? L.siteBlocked : L.siteNoShot) + '</em>') + '</span></div>' +
        tags.map((x, i) => '<span class="ldw__t ' + (x.ok ? 'g' : 'm') + (i % 2 ? ' r' : ' l') + '" style="--i:' + i + ';--y:' + [18, 33, 58, 73][i] + '%"><i>' + (x.ok ? CHK : CROSS) + '</i>' + esc(x.txt) + '</span>').join('') + '</div>' +
        (blocked || c.good == null ? '' : '<p class="ldw__n">' + (miss ? '<span class="g">' + CHK + t(L.siteGood, { n: '<b data-n="' + c.good + '">0</b>' }) + '</span><span class="m">' + t(L.siteMiss, { n: '<b data-n="' + miss + '">0</b>' }) + '</span>'
          : '<span class="g">' + CHK + t(L.siteAll, { n: '<b data-n="' + c.good + '">0</b>' }) + '</span>') + '</p>') +
        (c.third_party ? '<p class="ldw__note">' + L.siteThird + '</p>' : '') + '</div>';
      $$('.ldw__n b', box).forEach(b => count(b, +b.dataset.n, 900, RM ? 0 : 2900));
    } },

  /* portrait.quotes[]（zh、text、author、when、rating）、portrait.dishes[]（zh、name、mentions） */
  { k: 'reviews', map: 'dim', min: [8.5, 6.6], cap: () => L.capRev, ready: d => !!(d.portrait && (d.portrait.quotes || []).length),
    enter(box, d, S){
      const P = d.portrait, qs = P.quotes.slice(0, 4), all = P.dishes || [], ds = all.slice(0, 3);
      /* 这句话里提到了哪道招牌菜：划一道线，右边那道菜跟着亮。字是原话，没有改 */
      const mark = q => { let h = esc(q.zh || q.text), hit = -1; for (let i = 0; i < all.length && hit < 0; i++){ const w = esc(q.zh ? all[i].zh : all[i].name); if (!w) continue; const at = q.zh ? h.indexOf(w) : h.toLowerCase().indexOf(w.toLowerCase()); if (at >= 0){ h = h.slice(0, at) + '<mark>' + h.slice(at, at + w.length) + '</mark>' + h.slice(at + w.length); hit = i; } } return { h, hit }; };
      const size = q => { const n = [...String(q.zh || q.text || '')].length / (q.zh ? 1 : 2.2); return n <= 13 ? ' xl' : n <= 26 ? ' lg' : ''; };   /* 话短，字就大 */
      box.innerHTML = '<div class="ldr"><div class="ldr__stack">' + qs.map((q, i) => { const m = mark(q), st = Math.max(1, Math.min(5, Math.round(q.rating || 5)));
        return '<figure class="ldr__c" data-hit="' + m.hit + '" style="--i:' + i + '"><header><span class="ldr__s">' + Array.from({ length: 5 }, (_, k) => '<i class="' + (k < st ? 'on' : '') + '" style="--k:' + k + '">' + STAR + '</i>').join('') + '</span><span class="ldr__g">' + GLOGO + L.revG + '</span></header>' +
          '<blockquote class="' + size(q) + '">' + m.h + '</blockquote>' + (q.zh && q.text ? '<p class="ldr__o">' + esc(q.text) + '</p>' : '') +
          '<figcaption><i>' + esc(String(q.author || '?').charAt(0).toUpperCase()) + '</i><span><b>' + esc(q.author || '') + '</b>' + (q.when ? '<small>' + esc(q.when) + '</small>' : '') + '</span></figcaption></figure>'; }).join('') + '</div>' +
        (ds.length ? '<ul class="ldr__d"><li class="h">' + L.revDish + '</li>' + ds.map((x, i) => '<li data-d="' + i + '" style="--i:' + i + '"><b>' + esc(x.zh || x.name) + '</b><span>' + t(L.revMention, { n: '<em data-n="' + (+x.mentions || 0) + '">0</em>' }) + '</span></li>').join('') + '</ul>' : '') + '</div>';
      $$('.ldr__d em', box).forEach((e, i) => count(e, +e.dataset.n, 900, 900 + i * 160));
      /* 一次一张：前面那张飞走，后面那张顶上来 */
      const cards = $$('.ldr__c', box), chips = $$('.ldr__d li[data-d]', box); let k = 0; const each = Math.max(1.5, (S.dur - .9) / cards.length) * 1000;
      const show = () => { cards.forEach((c, i) => { c.classList.toggle('gone', i < k); c.classList.toggle('cur', i === k); c.style.setProperty('--p', Math.max(0, i - k)); }); chips.forEach(li => li.classList.toggle('hit', li.dataset.d === cards[k].dataset.hit)); };
      show(); S.iv = setInterval(() => { if (k < cards.length - 1){ k++; show(); } }, each);
    } },

  /* grid.keyword、grid.cells[]（lat、lng、rank）。和报告里地图那一屏是同一份数据 */
  { k: 'grid', map: 'zoom', min: [8, 4.8], cap: () => L.capGrid, ready: d => !!(d.grid && (d.grid.cells || []).length && d.store && d.store.lat != null),
    enter(box, d){
      const g = d.grid, s = d.store; mapBuild(s);
      box.innerHTML = '<div class="ldg"><p class="ldg__s">' + GLOGO + '<span id="ldKw"></span><i></i></p></div>';
      $('#ldPts').innerHTML = g.cells.map((c, i) => { const p = cellAt(s, c), r = c.rank; return '<i class="' + (!r || r > 20 ? 'o' : r <= 3 ? 't' : 'm') + (Math.abs(parseFloat(p.x) - 50) < 4 && Math.abs(parseFloat(p.y) - 50) < 4 ? ' c' : '') + '" style="left:' + p.x + ';top:' + p.y + ';--i:' + i + '">' + (r ? t(L.gridRank, { n: r }) : L.gridOut) + '</i>'; }).join('');
      type($('#ldKw'), g.keyword || '', () => $('#ldPts').classList.add('go'));
    },
    leave(){ const p = $('#ldPts'); if (p){ p.classList.remove('go'); p.innerHTML = ''; } } },

  /* platforms.rows[]（key、name、sub、kind、found）。图标用报告平台那一屏的同一套，按 copy.js 的 pfGroups 排先后（点评、媒体、榜单、外卖、社交…） */
  { k: 'pf', map: 'dim', min: [7, 4.6], cap: () => L.capPf, ready: d => !!(d.platforms && (d.platforms.rows || []).length),
    enter(box, d){
      const G = C.pfGroups || [], gi = r => { const i = G.findIndex(x => x.subs.indexOf(r.sub) >= 0); return i < 0 ? 99 : i; };
      const rows = d.platforms.rows.filter(r => !r.error && (r.kind === 'page' || r.kind === 'mention')).map((r, i) => [gi(r), i, r]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
      const found = rows.filter(r => r.found).length, cols = Math.min(12, Math.max(6, Math.ceil(rows.length / 3)));   /* 排成 3 行左右 */
      box.innerHTML = '<div class="ldp"><div class="ldp__wall" style="--c:' + cols + '">' + rows.map(r => '<span class="' + (r.found ? 'y' : '') + '" title="' + esc(r.name) + '"><img src="' + ic(r.key) + '" alt="" onload="if(this.naturalWidth<40)this.classList.add(\'sm\')" onerror="this.style.visibility=\'hidden\'">' + (r.found ? '<i>' + CHK + '</i>' : '') + '</span>').join('') + '<i class="ldp__sweep"></i></div>' +
        '<p class="ldp__n">' + t(L.pfFound, { n: rows.length, m: '<b data-n="' + found + '">0</b>' }) + '</p></div>';
      /* 光从左扫到右。每个图标按自己在墙上的横向位置（--x，0 到 1）定什么时候亮，所以光扫到哪、哪里亮 */
      const wall = $('.ldp__wall', box);
      requestAnimationFrame(() => { if (!wall.isConnected) return; const w = wall.getBoundingClientRect(); $$('span', wall).forEach(s => { const b = s.getBoundingClientRect(); s.style.setProperty('--x', Math.max(0, Math.min(1, (b.left + b.width / 2 - w.left) / (w.width || 1))).toFixed(3)); }); wall.classList.add('go'); });
      count($('.ldp__n b', box), found, 1600, RM ? 0 : 1000);
    } },

  /* questions[].text_zh / text、questions[].engines.chatgpt_web[] / google_aimode[] 里每条的 class（recommend = 推荐了）；
     「已收到 N 条回答」的 N 是 overall.asked（没有就数已经回来的条数）。这一步一直放到第一版好 */
  { k: 'ask', map: 'off', min: [8, 4.8], cap: () => L.capAsk, ready: d => !!(d.questions && d.questions.length), hold: true,
    enter(box, d, S){
      box.innerHTML = '<div class="lda"><p class="lda__q"><span id="ldQ"></span><i></i></p><div class="lda__eng">' + ENG.map((e, i) => '<div class="lda__e" style="--i:' + i + '"><p>' + (e[1] === 'google' ? GLOGO : '<img src="' + ic(e[1]) + '" alt="">') + '<b>' + e[2] + '</b></p><div class="lda__cells" data-e="' + i + '"></div></div>').join('') + '</div>' +
        '<p class="lda__n">' + t(L.askGot, { n: '<b id="ldGot">0</b>' }) + '</p><p class="lda__lg"><span><i class="y"></i>' + L.askYes + '</span><span><i class="n"></i>' + L.askNo + '</span><span><i></i>' + L.askWait + '</span></p></div>';
      S.q = -1; S.q0 = null; const next = () => { const qs = S.d.questions || []; if (!qs.length) return; S.q = (S.q + 1) % qs.length; const q = qs[S.q], b = $('.lda__q', box); if (b && S.q0 != null){ b.classList.remove('swap'); void b.offsetWidth; b.classList.add('swap'); } S.q0 = S.q; type($('#ldQ'), q.text_zh || q.text || ''); this.cells(box, S, true); };
      next(); S.iv = setInterval(next, Math.max(3000, (S.dur - .4) / Math.min(3, d.questions.length) * 1000)); this.update(box, d, S);
    },
    /* 画当前这个问题的小格子：每个 AI 问了几遍就有几格，回来一条亮一格。还没回来的是空心的，轻轻闪，不亮假结果。
       不管一个问题问了 2 遍还是 10 遍，一排格子都在 1 秒左右亮完（--s 是相邻两格隔多少毫秒） */
    cells(box, S, fresh){
      const q = (S.d.questions || [])[S.q]; if (!q) return;
      const runs = ENG.map(e => (((q.engines || {})[e[0]]) || []).filter(r => r.status === 'ok' || r['class'])), slots = Math.max(2, runs[0].length, runs[1].length), step = Math.round(Math.min(150, 900 / slots));
      ENG.forEach((e, i) => { const c = $('.lda__cells[data-e="' + i + '"]', box); if (!c) return; const had = fresh ? 0 : $$('i.on', c).length;
        const sig = S.q + ':' + slots + ':' + runs[i].map(r => r['class'] === 'recommend' ? 'y' : 'n').join(''); if (!fresh && c.dataset.sig === sig) return; c.dataset.sig = sig;   /* 没有新回答就不重画，免得格子跟着闪 */
        c.className = 'lda__cells' + (slots <= 4 ? ' few' : ''); c.style.setProperty('--c', slots <= 6 ? slots : Math.ceil(slots / 2)); c.style.setProperty('--s', step + 'ms');
        c.innerHTML = Array.from({ length: slots }, (_, j) => { const r = runs[i][j]; return '<i class="' + (r ? 'on ' + (r['class'] === 'recommend' ? 'y' : 'n') : '') + '" style="--i:' + (r && j >= had ? (fresh ? j : j - had) : 0) + '">' + (r ? '<b' + (j < had ? ' style="animation:none"' : '') + '></b>' : '') + '</i>'; }).join(''); });
    },
    update(box, d, S){
      const got = (d.overall && d.overall.asked != null) ? d.overall.asked : (d.questions || []).reduce((a, q) => a + ENG.reduce((b, e) => b + (((q.engines || {})[e[0]]) || []).filter(r => r.status === 'ok').length, 0), 0);
      const el = $('#ldGot'); if (el && +el.dataset.v !== got){ const first = el.dataset.v == null; el.dataset.v = got; if (first && got > 9) count(el, got, 900, 500); else { el.textContent = nf(got); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } }
      if (S.q >= 0) this.cells(box, S, false);
    } }
];

/* ---------- 舞台 ---------- */
let el = null, S = null;
function mount(){
  if (el) return; el = document.createElement('div'); el.className = 'ld'; el.id = 'ld'; el.hidden = true; el.setAttribute('role', 'status');
  el.innerHTML = '<div class="ld__glow" aria-hidden="true"><i></i><i></i></div><div class="ld__map" id="ldMap" aria-hidden="true"></div>' +
    '<header class="ld__top"><ol class="ld__dots" id="ldDots" aria-hidden="true"></ol><p class="ld__cap" id="ldCap" aria-live="polite"></p><p class="ld__eta" id="ldEta"></p></header>' +
    '<div class="ld__stage" id="ldStage"></div><button type="button" class="ld__skip" id="ldSkip" hidden>' + (L.skip || '') + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 7l5 5-5 5"/></svg></button>';
  document.body.appendChild(el);
  $('#ldSkip').addEventListener('click', () => { if (S && S.done) end(); });
}
const dur = (st, S) => st.min[S.replay ? 1 : 0] * (RM ? .6 : 1) / (S.replay ? 1 : S.speed);   /* speed 只有本机用 ?sim 看节奏时才不是 1 */
function dots(){
  $('#ldDots').innerHTML = STEPS.map((st, i) => '<li class="' + (i === S.cur ? 'cur' : S.played[i] ? 'done' : S.skipped[i] ? 'skip' : '') + '"' + (i === S.cur ? ' style="--d:' + S.dur + 's"' : '') + '><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="7" pathLength="100"/></svg></li>').join('');
}
function caption(html){
  const c = $('#ldCap'), last = c.lastElementChild; if (last && !last.classList.contains('out') && last.dataset.h === html) return;
  $$('span:not(.out)', c).forEach(o => { o.classList.add('out'); setTimeout(() => o.remove(), RM ? 0 : 500); });   /* 旧字往上滑走 */
  const n = document.createElement('span'); n.dataset.h = html; n.innerHTML = html; c.appendChild(n);
}
function go(i){
  const prev = STEPS[S.cur]; if (prev){ S.played[S.cur] = true; if (prev.leave) prev.leave(); } clearInterval(S.iv); S.iv = null;
  S.cur = i; S.stepT = now(); S.idled = false; const st = STEPS[i]; S.dur = dur(st, S);
  const stage = $('#ldStage'), old = S.box; if (old){ old.classList.add('out'); setTimeout(() => old.remove(), RM ? 0 : 600); }
  const box = document.createElement('section'); box.className = 'ld__sc ld__sc--' + st.k; stage.appendChild(box); S.box = box;
  st.enter(box, S.d, S); void el.offsetWidth;                  /* 先让地图按上一步的样子摆好，再换状态，镜头才会动起来 */
  el.dataset.map = st.map; el.dataset.step = st.k; caption(st.cap(S)); dots();
}
/* 下一步放哪一步：还没放过、不用跳过、数据已经到了的里面，最靠前的那一步 */
function nextStep(){
  for (let i = 1; i < STEPS.length; i++){ const st = STEPS[i]; if (S.played[i] || i === S.cur) continue; if (st.skip && st.skip(S.d)){ S.skipped[i] = true; continue; } if (st.ready(S.d)) return i; }
  return -1;
}
function eta(){
  const used = (now() - S.t0) / 1000; let n;
  if (S.replay){ n = Math.max(0, S.dur - (now() - S.stepT) / 1000); STEPS.forEach((st, i) => { if (i > 0 && i !== S.cur && !S.played[i] && !S.skipped[i] && st.ready(S.d)) n += dur(st, S); }); n = Math.ceil(n); }
  else n = Math.ceil(60 - used * S.speed);
  S.eta = Math.min(S.eta, n);                                  /* 只减不增 */
  const e = $('#ldEta'), txt = S.eta > 0 ? t(L.eta, { n: S.eta }) : L.etaLate; if (e.textContent !== txt) e.textContent = txt;
}
function tick(){
  if (!S || S.ending) return; eta(); if (S.choosing) return;
  const st = STEPS[S.cur], played = (now() - S.stepT) / 1000; if (played < S.dur) return;
  if (S.done && !S.replay) return end();                       /* 第一版好了：当前这一步放完就进报告，没放的直接跳过 */
  const nx = nextStep(); if (nx >= 0) return go(nx);
  if (S.done) return end();                                    /* 回放：能放的都放完了 */
  if (!S.idled){ S.idled = true; if (st.idle) st.idle(S.box, S.d, S); dots(); }   /* 哪一步的数据都没到：停在这一步，画面继续动着 */
}
function end(){
  if (!S || S.ending) return; S.ending = true; clearInterval(S.timer); clearInterval(S.iv); const r = S.resolve;
  el.classList.add('bye'); setTimeout(() => { hide(); if (r) r(); }, RM ? 0 : 700);   /* 整个过场往前推、变虚、淡掉，后面就是报告 */
}
function hide(){ if (S){ clearInterval(S.timer); clearInterval(S.iv); } S = null; if (!el) return; el.hidden = true; el.classList.remove('bye'); el.dataset.map = 'off'; el.dataset.step = ''; document.body.classList.remove('ld-open'); $('#ldStage').innerHTML = ''; $('#ldCap').innerHTML = ''; const m = $('#ldMap'); m.innerHTML = ''; delete m.dataset['for']; $('#ldSkip').hidden = true; }

window.GEO_LOAD = {
  isOpen: () => !!S,
  open(o){
    mount(); if (S) hide();
    S = { label: (o && o.label) || '', speed: (o && o.speed) || 1, t0: now(), d: {}, cur: -1, played: {}, skipped: {}, first: true, done: false, replay: false, eta: 60, resolve: null, box: null, iv: null };
    el.hidden = false; document.body.classList.add('ld-open'); go(0); eta(); S.timer = setInterval(tick, 200);
  },
  update(d){
    if (!S || !d) return;
    if (S.first){ S.first = false; if (d.status === 'done'){ S.replay = true; S.eta = 999; S.dur = dur(STEPS[S.cur], S); $('#ldSkip').hidden = false; } }
    S.d = d; if (d.store && d.store.name && S.cur === 0) caption(t(L.capFound, { q: esc(d.store.name) }));
    const st = STEPS[S.cur]; if (st && st.update && S.box) st.update(S.box, d, S);
  },
  done(d){ if (!S) return Promise.resolve(); this.update(d); S.done = true; return new Promise(r => { S.resolve = r; }); },
  /* 一个网址下面有好几家分店：列出来让他点一家。list 是后台给的 candidates（i、name、address） */
  choose(list, label){
    mount(); if (!S) this.open({ label }); S.choosing = true; if (S.cur !== 0) go(0);
    caption(L.capChoose); el.dataset.map = 'off';
    return new Promise(res => {
      const one = list.length === 1;   /* 只有一家、把握低：问「是这家店吗」，下面可以点「不是这家」（返回 null）。2026-12-04 Fyno 加 */
      S.box.innerHTML = '<div class="ldc"><h2>' + (one ? L.chooseOne : t(L.chooseH, { n: list.length })) + '</h2><div class="ldc__list">' + list.map((c, k) => '<button type="button" data-i="' + esc(c.i != null ? c.i : k + 1) + '" style="--i:' + k + '">' + PIN + '<span><b>' + esc(c.name || '') + '</b><small>' + esc(c.address || '') + '</small></span></button>').join('') + '</div>' + (one ? '<button type="button" class="ldc__no" data-no>' + esc(L.chooseNo) + '</button>' : '') + '</div>';
      S.box.addEventListener('click', e => { if (e.target.closest('[data-no]') && S){ S.choosing = false; return res(null); } const b = e.target.closest('button[data-i]'); if (!b || !S) return; S.choosing = false; res(isNaN(+b.dataset.i) ? b.dataset.i : +b.dataset.i); });
    });
  },
  close(){ hide(); }
};
})();
