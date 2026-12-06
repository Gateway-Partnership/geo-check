/* 页面上的文字（报告页）。{花括号} 里的词会被换成数据里的数字或名字。
   现在只有中文。要加英文版，照这个结构再写一份，在 story.js 里按语言选。

   两条写法上的规矩（11-26 会议定的）：
   1. 报告里不写「你」，一律写店名：{name}。每一句都能用，不用另外传。
      {name} 是店的短名：「Bao Noodle House 包之面」→「包之面」，「Easy Joy Dim Sum & AYCE Hot Pot」→「Easy Joy」。
   2. 不写「对手」，写那一项上领先的那家店：{lead}、{rival}、{big}，每一屏各自算（见 story.js 的 build()）。
   店名是英文时，前后的空格会自动补上，这里不用管。 */
window.COPY = {
  kLoading: '正在检查',
  kReport: '{name}的 AI 曝光报告',
  docTitle: 'GEO Check for {name}',
  phaseFind: '在 Google 地图上找这家店',
  phaseWork: '读评价、查平台、搜地图，同时问 AI',
  phaseGot: '已收到 {n} 个 AI 回答',
  phaseScore: '正在算总分',
  ready: '{name}的报告好了，可以往下看了',
  notFound: '在 Google 地图上没找到这家店，试试输入官网网址。',
  netFail: '网络不太顺，再试一次。',
  pickNoHint: '换成「店名 + 地址」再查一次，比如 Xie Bao 650 9th Ave。',
  band: { low: '要抓紧', mid: '一般', high: '不错' },

  /* 加载过场（static/loading.js）里的字。cap 开头的是顶上那一行说明；{q} 是老板输入的字或者查到的店名；{n}、{m} 是后台给的数 */
  ld: {
    eta: '约 {n} 秒', etaLate: '快好了，正在收尾…', skip: '直接看报告',
    capFind: '正在 Google 地图上找这家店', capFound: '找到了：{q}', capChoose: '找到了好几家',
    find: '正在 Google 地图上找 {q}',
    chooseH: '这个网址下面有 {n} 家店，是哪一家？',
    /* 只找到一家、但不太确定是不是它：问一句，可以点「不是这家」（2026-12-04 Fyno 加） */
    chooseOne: '是这家店吗？', chooseNo: '不是这家',
    capStore: '这是 Google 上的店铺资料', storeK: 'Google 上的店铺', storeRev: '{n} 条 Google 评价', storeWait: '正在读评价…',
    capSite: '正在检查官网', siteGood: '{n} 项做到了', siteMiss: '{n} 项还缺', siteAll: '查了 {n} 项，全部做到了', siteThird: 'Google 上填的网址，不是这家店自己的官网。', siteBlocked: '这个官网拦住了自动检查，这一项这次查不了。', siteNoShot: '官网截图还没拍好',
    capRev: '正在读客人写的 Google 评价', revG: 'Google 评价', revDish: '客人最常提的', revMention: '{n} 人提到',
    capGrid: '站在附近的路口，搜一搜 Google 地图', gridRank: '第 {n} 名', gridOut: '没搜到',
    capPf: '一个一个平台找这家店', pfFound: '{n} 个平台和媒体，找到 {m} 个',
    capAsk: '正在替客人问 AI', askGot: '已收到 {n} 条回答', askYes: '推荐了这家店', askNo: '没提到', askWait: '还在等'
  },

  /* 写在 index.html 里的固定文字（带 data-fx 的那些），数据到了以后换成带店名的 */
  fix: {
    kScore: '{name}的得分',
    kAi: '顾客问 AI，AI 怎么说{name}',
    kMap: 'Google 地图搜索表现',
    kPf: '第三方平台与媒体曝光',
    kNext: '总结和下一步',
    kPlan: '{name}先做这几件事',
    cvCap: '照片来自{name}的 Google 店铺和客人的评价',
    cvDown: '看 AI 给{name}打了几分',
    planLead: '勾一件打算做的事，看左边的分数怎么变。点开看为什么、怎么做。',
    planLeadM: '勾一件打算做的事，看上面的分数怎么变。点开看为什么、怎么做。',   /* 带 M 的是手机上的说法：手机上分数在上面，不在左边 */
    mapHint: '把鼠标放在地图的圆圈上，看那个路口的前 3 名。',
    mapHintM: '点地图上的圆圈，看那个路口的前 3 名。',
    ctH: '这些事，我们可以帮{name}一起做。',
    ctP: '15 分钟，讲清楚{name}先改哪里、怎么改。',
    footL: 'GEO Check for {name}',
    mapNote: '把鼠标放在地图的圆圈上，看那个路口的前 3 名。'
  },
  /* 页脚：这份报告是怎么来的。都是可以核对的数 */
  footR: '{date}问了 AI {asked} 次 · 查了 {pf} 个平台 · 搜了 {cells} 个路口',
  footRNoMap: '{date}问了 AI {asked} 次 · 查了 {pf} 个平台',

  /* 01 得分：一句人话。r = 红色强调，a = 橙色强调 */
  verdictLoved: '客人都夸{name}，<em class="r">AI 却不太认识{name}</em>。',
  verdictUnknown: 'AI 还<em class="r">不太认识</em>{name}。',
  verdictHigh: 'AI 已经认识{name}了，<em class="a">再补几处更稳</em>。',
  here: '{name}在这里',
  toPlan: '看先做哪几件事',
  vitAi: '次提问，AI 推荐了{name}',
  vitMap: '个路口排进地图前 3',
  vitPf: '个平台和媒体上有{name}',
  vitRep: '{n} 条 Google 评价',

  /* 七个方面：tGood / tBad 是标题，good / bad 是带数字的一句话 */
  dims: {
    ai:          { to: 'r-ai',  tGood: 'AI 经常推荐{name}',         tBad: 'AI 很少推荐{name}',         good: '{asked} 次提问，AI 推荐{name} {rec} 次',     bad: '{asked} 次提问，AI 只推荐{name} {rec} 次' },
    media:       { to: 'r-pf',  tGood: '美食媒体写到了{name}',       tBad: '美食媒体和论坛没写到{name}', good: '{n} 个美食媒体和论坛，{found} 个写到{name}', bad: '{n} 个美食媒体和论坛，{miss} 个没写到{name}' },
    website:     { to: 'r-src', tGood: '官网 AI 读得懂',             tBad: '官网 AI 读不懂',             good: 'AI 回答时参考了{name}的官网',               bad: '{name}的官网，AI 一次都没有参考', badSome: '{name}的官网仅被 AI 参考了 {own} 次' },   /* badSome：被参考过、但这一项还是不及格时用；{own} 和第 3 屏是同一个数 */
    map:         { to: 'r-map', tGood: '附近的人在地图上搜得到{name}', tBad: '地图上不容易搜到{name}',   good: '{n} 个路口，{top3} 个排进地图前 3',          bad: '{n} 个路口，{out} 个排不进地图前 3' },
    platforms:   { to: 'r-pf',  tGood: '该开的平台基本都开了',       tBad: '还有平台没开',               good: '{n} 个平台，{found} 个上面有{name}',         bad: '{n} 个平台，{miss} 个上面没有{name}' },
    consistency: { to: 'r-pf',  tGood: '各平台的电话、地址都对得上', tBad: '有平台的资料对不上',         good: '核对了 {n} 处电话和地址，都对得上',          bad: '有 {bad} 处电话或地址和 Google 不一样' },
    reputation:  { to: 'rank',  tGood: '客人给的评分高',             tBad: '评价比 AI 常推荐的店少',     good: 'Google 评分 {rating}，{reviews} 条评价',     bad: '{name}有 {reviews} 条评价，AI 常推荐的店有 {med_n} 条' }
  },

  /* 02 AI 怎么说 */
  hAi: '{asked} 次回答中，AI 推荐了{name} <em class="{c}">{rec} 次</em>。',
  /* 标题下面的一条说明：这次测试是怎么做的。{q} 是问题个数，{asked} 是一共收到几次回答，都是后端的数；
     {eng} 是用了哪几个 AI（ChatGPT 和 Google AI），{each} 在用了两个 AI 时是「分别」 */
  noteAi: '我们模拟真实顾客使用 AI 找餐厅的过程，根据{name}的菜品和地理位置，设计了 <b>{q} 个</b>顾客可能会问的问题。由于 AI 每次给出的答案可能不同，我们在 {eng} 上{each}进行重复测试，共获得 <b>{asked} 次</b>回答，看看{name}有多少次被推荐给顾客。',
  /* 鼠标移到对比那家店的头像上时的说明：为什么和它比。{lead} 是被 AI 推荐次数最多的那家店，{count} 是它被推荐几次。
     这家店自己就是被推荐最多的那一家时，用 tipLeadAhead */
  tipLead: '在本次测试中，{lead}是被 AI 推荐次数最多的餐厅（{count} 次）。因此，我们将它作为对比对象，看看{name}在相同的顾客搜索场景下，与 AI 最常推荐的餐厅还有多大差距。',
  tipLeadAhead: '在本次测试中，{name}是被 AI 推荐次数最多的餐厅（{rec} 次），{lead}紧随其后（{count} 次）。因此，我们将它作为对比对象，看看{name}在相同的顾客搜索场景下领先多少。',
  /* 问题清单上面的一句用法，和每个问题下面那行小字的开头（后台给了 why_zh 才有） */
  lAi: '每个圆点代表一次回答，橙色表示 AI 推荐了{name}。点击任意问题或圆点，查看 AI 当时的回答。',
  qWho: '谁会这么问',
  engRec: '推荐',
  qaAll: '看全部 {n} 个问题',
  qClsN: 'AI 推荐 <b>{rec}</b> 次', qClsQ: '{n} 个问题', qClsFoot: '每个问题问 ChatGPT 和 Google AI 各 10 遍。',
  /* 12-06 ：原来的「问你的招牌菜 / 问你这个品类 / 问得更宽一层」看不懂。改成顾客怎么问，后面带一句这一类里真问过的问题当例子（{ex}） */
  qCls: { dish: '问招牌菜', cat: '问同类餐厅', broad: '问大方向' },
  qClsNote: { dish: '顾客想好了吃哪道菜，比如「{ex}」', cat: '顾客想吃这一类，还没定去哪家，比如「{ex}」', broad: '顾客只想好大方向，还没定吃哪一类，比如「{ex}」' },
  /* 「我附近的…」这种问题：AI 收到的位置是这家店所在的街区。{nb} 是街区中文名 */
  qNear: '在{name}附近问的', qNearTip: '模拟顾客人就在{name}附近（{nb}）时打开 AI 问的：AI 收到的位置是{nb}，不是全纽约。',
  qaLess: '收起',
  tipYes: '推荐了{name}', tipNo: '没提到{name}',
  qcYes: '推荐了{name} · 排第 {pos}',
  qcYesNoPos: '推荐了{name}',
  qcNo: '没提到{name}',
  qcMiss: '名单里没有{name}',
  qcMore: '…',
  qcSrc: '它看了：',
  qcNoSrc: '这次没有列出它看了哪些网站',
  qcNth: '第 {r} 次回答，共 {n} 次',
  /* 第一版只有先回来的几次回答，后面还在接着问：顶部小字、问满后的提示、这一屏底部的说明（2026-12-03 Fyno 加） */
  fillRun: '已问 {n} / {total} 次，还在问',
  fillDone: '{total} 次都问完了，数字已更新',
  aiPart: '这是先回来的 {asked} 次回答，还在接着问。问满 {total} 次后，这里的数字会自动更新。',
  aiVary: 'AI 每次回答都不一样。同样的问题再问一轮，推荐{name}的次数大约在 {lo}–{hi} 次之间，差几次是正常的。',
  aiVaryPlain: 'AI 每次回答都不一样。隔天再查，次数差几次是正常的。',
  /* 一对一的大数字：这家店 对 这一项的第一名 */
  duelAi: '同样 {asked} 次回答，AI 各推荐了几次',
  duelUnit: '次', duelLead: '领先 {n} 次',
  rankTitle: 'AI 最常推荐的几家餐厅，和它们的 Google 评价', rankTitlePlain: 'AI 最常推荐的几家餐厅',
  /* 排行里店名下面的小标签，和排行下面那句结论（原来「口碑」那一屏并到这里了）。
     {n} 是排行里别的店有几家，{m} 是其中评价比这家店多的有几家，{big} 是评价最多的那家，{x} 是它的评价数是这家店的几倍 */
  rankTag: '{r} 分 · {n} 条评价',
  rankRevAll: '这 {n} 家的 Google 评价都比{name}多，最多的{big}有 {bn} 条，是{name}的 <em>{x} 倍</em>。评价越多，AI 越敢推荐。',
  rankRevSome: '这 {n} 家里有 {m} 家的 Google 评价比{name}多，最多的{big}有 {bn} 条，是{name}的 <em>{x} 倍</em>。评价越多，AI 越敢推荐。',
  rankRevLead: '{name}的 Google 评价不比这 {n} 家少。评价越多，AI 越敢推荐，这一项要守住。',
  /* 对决下面那句：{lead} 是 AI 说到最多的那家店，{pos} 是这家店在所有被说到的店里排第几 */
  rankBehind: '<em>AI 推荐最多的是{lead}，{count} 次</em>；{name} {rec} 次，排第 {pos}。',
  rankAhead: '这 {asked} 次回答中，{name}是 AI 推荐次数最多的餐厅，共 {rec} 次。',

  /* 03 官网对比。{lead} 是官网被 AI 读得最多的那家店；{own} / {rival} 是 AI 读这家店 / 那家店官网的次数；
     {s1} / {s2} 是两家官网的体检总分。这些数都是后端算好的。
     标题和结论按这家店的情况选一句：一次没被读（Zero）、被读得比 {lead} 少（Less）、比 {lead} 多（Lead）、没有可比的店（Solo） */
  kSrcVs: '官网对比：{name} 对 {lead}', kSrcSolo: '{name}的官网',
  hSrcZero: '{lead}的官网被 AI 参考了 {rival} 次，<em class="r">而{name}一次都没有</em>。',
  hSrcLess: '{lead}的官网被 AI 参考了 {rival} 次，<em class="r">而{name}仅有 {own} 次</em>。',
  hSrcLead: '{name}的官网被 AI 参考了 <em class="a">{own} 次</em>，比{lead}的 {rival} 次还多。',
  hSrcSolo: '{name}的官网被 AI 参考了 <em class="a">{own} 次</em>。',
  /* 标题下面的一条说明，两段：为什么看官网；为什么和 {lead} 比（12-06：三屏都和同类型里 AI 推荐最多的那一家比）。
     这家店自己被参考得更多时第二段用 noteSrc2Lead；没有可比的店用 noteSrc2Solo */
  noteSrc1: '官网是 AI 获取餐厅信息的重要来源，也是餐厅能够自主优化的信息渠道。但官网上有这些信息，并不意味着 AI 就能准确识别和使用。',
  noteSrc2: '在本次测试中，{lead}是同类型餐厅里被 AI 推荐次数最多的一家，因此我们选取它作为对比对象，从信息完整度、内容呈现方式和 AI 可读性等方面进行分析，找出{name}官网的优化空间，帮助 AI 更准确地了解{name}，从而增加餐厅被顾客发现和选择的机会。',
  noteSrc2Lead: '在本次测试中，{lead}是同类型餐厅里被 AI 推荐次数最多的一家，因此我们选取它作为对比对象，从信息完整度、内容呈现方式和 AI 可读性等方面进行分析，看看{name}官网还有哪些优化空间，帮助 AI 更准确地了解{name}，从而增加餐厅被顾客发现和选择的机会。',
  noteSrc2Solo: '我们从信息完整度、内容呈现方式和 AI 可读性等方面分析{name}的官网，找出优化空间，帮助 AI 更准确地了解{name}，从而增加餐厅被顾客发现和选择的机会。',
  svTheirs: '{lead}的官网',
  svReadsL: 'AI 回答时参考了', svScoreL: '官网体检', svScoreU: '分',
  svAsk: '顾客问到这些问题时参考的', svMore: '等 {n} 个问题',
  svGap: '差 {n} 项', svNone: '全做到', svNull: '这次判不了',
  /* 贴在截图上的标签：后端判「没做到」的项，换一句短的说法。key 是后端 items[].key。这里没写的项，用后端给的名字 */
  svTags: {
    name: '没写店名', address: '没写地址', phone: '没写电话', hours: '没写营业时间', menu: '没有菜单', menu_text: '菜单是图片，AI 读不到', phone_match: '电话和 Google 上不一样', addr_match: '地址和 Google 上不一样',
    schema: '没有给 AI 读的店铺资料', schema_basic: '资料里没填店名、地址、电话', schema_extra: '资料里没填营业时间和菜单', schema_match: '资料和 Google 上对不上', desc: '没写网页简介', title_cat: '标题里没写卖什么', title_place: '标题里没写在哪', robots_ai: '拦住了 AI 的爬虫', noindex: '写了「不许收录」',
    open: '官网打不开', https: '不是安全网址', speed: '打开太慢', bot_open: 'AI 爬虫打不开', text: '首页要等脚本才有字', facts: '首页读不到电话地址', size: '网页太大',
    viewport: '手机上看不了', og_image: '分享出去没有配图'
  },
  svTagAll: '{n} 项全做到', svTagMore: '还有 {n} 项', svTagH: '还差 {n} 项',
  /* 四个方向。key 是后端 groups[].key；n 是名字，s 是一句解释。后端加了新的方向，这里没写也能显示（用后端给的名字） */
  svCmpH: '体检分四个方面，{name}和{lead}一项一项比', svCmpSolo: '体检分四个方面', svItems: '查了这几项',
  svGroups: {
    content: { n: '内容', s: '地址、电话、营业时间、菜单写了没有' },
    ai:      { n: '给 AI 留的资料', s: '写在网页里，专门给 AI 和 Google 读' },
    find:    { n: '找不找得到', s: '打得开、够快、AI 进得来' },
    look:    { n: '样子', s: '手机上能看，分享出去有图' }
  },
  sv_win: '{name}领先', sv_tie: '打平', sv_lose: '{lead}领先',
  svNoShot: '还没有官网截图', svBlocked: '这个官网拦住了自动检查，这次查不了', svDown: '官网这次没打开',
  svThird: 'Google 上填的网址，不是{name}自己的官网。',
  svNoteTh: '关于{lead}的官网：',
  takeZero: 'AI 回答时参考了{lead}的官网 {rival} 次，{name}的一次都没有。',
  takeLess: 'AI 回答时参考了{lead}的官网 {rival} 次，{name}的仅有 {own} 次。',
  takeZeroGood: 'AI 回答时参考了{lead}的官网 {rival} 次，{name}的一次都没有。可体检下来{name} {s1} 分、{lead} {s2} 分，官网并不比它差。',
  takeLessGood: 'AI 回答时参考了{lead}的官网 {rival} 次，{name}的仅有 {own} 次。可体检下来{name} {s1} 分、{lead} {s2} 分，官网并不比它差。',
  takeLead: '{name}的官网，AI 参考的次数比{lead}的还多。',
  takeSolo: '',
  takeWeak: '还能补的是「{g}」，差 {miss} 项。',
  takeFull: '体检的每一项，{name}的官网都做到了。',
  takeGo: '看怎么改',
  siteOwn: '{name}的官网',

  /* 04 地图。{n} 是搜了几个路口，{out} 是其中几个没进前 3，{kw} 是搜的词；{lead} 是排第一次数最多的那家店，{k} 是它在几个位置排第一。都是后端的数 */
  hMapAll: '在周边 {n} 个搜索位置中，{name}<em class="a">全部进入搜索结果前三名</em>。',
  hMapSome: '在周边 {n} 个搜索位置中，<em class="r">{name}有 {out} 个未进入搜索结果前三名</em>。',
  /* 标题下面的一条说明，两段。第一段后面按情况接一句「谁拿第一最多」：别家最多用 noteMapLead，这家店自己最多用 noteMapMine */
  noteMap1: '为了了解{name}在周边潜在顾客中的曝光情况，我们选取餐厅附近的 {n} 个路口作为搜索位置，模拟顾客在 Google 地图上搜索「{kw}」的场景，并记录各家餐厅的搜索排名。',
  noteMapLead: '其中，{lead}获得第一名的次数最多，在 {k} 个位置排名第一。',
  noteMapMine: '其中，{name}获得第一名的次数最多，在 {k} 个位置排名第一。',
  noteMap2: '通过这项测试，我们可以了解{name}在不同地理位置的搜索表现，以及哪些区域还有提升曝光和吸引附近顾客的机会。',
  /* 搜索词的中文（写在英文后面的括号里）。后端给了 grid.keyword_zh 就用后端的；没给才查这张表，表里没有就只写英文 */
  kwZh: { 'soup dumplings': '小笼包', 'dumplings': '饺子', 'noodles': '面', 'hand pulled noodles': '手拉面', 'hot pot': '火锅', 'dim sum': '点心', 'bbq': '烧烤', 'ramen': '拉面', 'sushi': '寿司' },
  cell: '路口 {i}', cellHome: '路口 {i} · {name}门口',
  cellRank: '{name}排第 <em class="{c}">{rank}</em>', cellOut: '<em class="no">没搜到{name}</em>',
  cellAria: '路口 {i}，{name}排第 {rank}', cellAriaOut: '路口 {i}，没搜到{name}',
  homeTag: '{name}在这里',
  mapOpen: '在 Google 地图上核对',
  mapOn: 'Google 地图上的店铺',

  /* 05 平台。{rival} 是拿来比的那家店：AI 推荐最多的那一家 */
  hPfMiss: '{rival}已覆盖的 <em class="r">{x} 个平台和媒体</em>，{name}尚未覆盖。',
  hPfOk: '主要的第三方平台和媒体，{name}<em class="a">基本都已覆盖</em>。',
  /* 标题下面的一条说明，两段。{a} / {b} 是 AI 参考平台 / 媒体的次数，{n} 是一共查了几个平台和媒体，都是后端的数。
     第二段：这家店自己被 AI 推荐得最多时用 notePf2Ahead，没有可比的店用 notePf2Solo；有标红的平台时后面再接 notePfDo */
  notePf1: '除了餐厅官网，第三方平台和美食媒体也是 AI 获取餐厅信息和生成推荐的重要来源。',
  notePfRead: '在本次测试中，AI 参考餐饮点评、外卖等平台共 {a} 次，参考美食媒体及推荐榜单共 {b} 次。',
  notePf2: '我们选取 AI 推荐次数最多的餐厅{rival}作为对比对象，对 {n} 个平台及媒体的覆盖情况进行分析，找出{name}目前缺少的曝光渠道。',
  notePf2Ahead: '我们选取 AI 推荐次数仅次于{name}的餐厅{rival}作为对比对象，对 {n} 个平台及媒体的覆盖情况进行分析，找出{name}目前缺少的曝光渠道。',
  notePf2Solo: '我们对 {n} 个平台及媒体的覆盖情况进行分析，找出{name}目前缺少的曝光渠道。',
  notePfDo: '建议优先关注下方标红的平台和媒体，增加{name}在第三方渠道的曝光机会，让 AI 和潜在顾客更容易发现{name}。',
  pfX: '{rival}有，{name}没有', pfY: '有{name}', pfZ: '两家都没有', pfXSolo: '没有{name}',
  /* 平台按类型分行，一共六类。n 是页面上显示的类名，subs 是归到这一类的后台类型（platforms.rows[].sub）。
     后台加了新的 sub、这里没写的，会单独成一行，用后台的 class 当类名 */
  pfGroups: [
    { n: '点评网站',       subs: ['点评网站', '评分汇总', '社区点评'] },
    { n: '美食媒体和论坛', subs: ['美食媒体', '餐厅指南', '论坛'] },
    { n: '榜单和推荐清单', subs: ['品类榜单', '品类网站', '地图清单', '旅行规划'] },
    { n: '外卖和团餐',     subs: ['外卖平台', '团餐平台'] },
    { n: '社交平台',       subs: ['社交主页', '社交笔记'] },
    { n: '菜单和黄页',     subs: ['菜单网站', '商家黄页'] }
  ],
  pfOther: '其他',
  pfClassN: '{n} 个',
  /* 卡片上只写平台名字：上面那根条已经说了是哪一种，颜色也分开了（绿 = 有，红 = 那家店有这家没有，空心 = 两家都没有），不用每张卡再写一遍 */
  chipAi: 'AI 读了 {n} 次', chipTip: 'AI 回答时读了 {site} {n} 次。',

  /* 05 下半：资料核对 */
  napOkH: '这些平台上的电话和地址，都和 Google 上一样。',
  napOkP: '核对了 {n} 处。AI 在各处看到的说法一致，就更敢推荐{name}。',
  napBadH: '有 {n} 处资料，和 Google 上不一样。',
  napBadP: '核对了 {n} 处。AI 看到两个说法，不知道该信哪个，就不敢推荐。先把下面这几处改掉。',
  napFix: '去 {name} 把{what}改成和 Google 一样：{right}',
  napRef: '以 Google 上的为准',
  napPhone: '电话', napAddr: '地址', napHours: '营业时间', napDiff: '不一样',
  /* 05 下半：营业时间对照 */
  days: [['Monday', '周一'], ['Tuesday', '周二'], ['Wednesday', '周三'], ['Thursday', '周四'], ['Friday', '周五'], ['Saturday', '周六'], ['Sunday', '周日']],
  hrsOkH: '营业时间：核对了 {n} 个平台，都和 Google 上一样。',
  hrsBadH: '营业时间有 {n} 处，和 Google 上不一样。',
  hrsBadP: '客人照着平台上的时间来，可能扑空。去平台上改成和 Google 一样。',
  hrsOn: '平台上写', hrsG: 'Google 上是',
  hrsRest: '其余 {n} 个平台和 Google 一样',
  hrsClosed: '休息', hrs24: '24 小时',
  napDemo: '这是「资料对不上」的示例样子（网址里带了 ?demo=bad），不是这家店的真实结果。',

  /* 06 总结和下一步 */
  hSum: '{name}有 <em class="a">{g} 个长处</em>，最该补的是<em class="r">{bad}</em>。',
  hSumAllGood: '七个方面{name}<em class="a">都做得不错</em>。',
  sumGood: '做得好的', sumBad: '需要改进的', sumN: '{n} 项', sumOrder: '按影响大小排', sumNone: '这次没有发现明显的短板。',
  short: { ai: 'AI 推荐', media: '媒体', website: '官网', map: '地图', platforms: '平台', consistency: '资料', reputation: '评价数' },
  hNext: '先做这 {n} 件事，预计能到 <em class="a">{to} 分</em>。',
  hNextKeep: '现在要做的，是<em class="a">守住这个分数</em>。',
  why: '为什么', how: '怎么做', gain: '预计 +{n} 分', keep: '守住分数',
  projNow: '{name}现在 {n} 分。勾选右边的事试试。', projNowM: '{name}现在 {n} 分。勾选下面的事试试。', projGain: '{name}现在 {n} 分，做完预计多 <em>{g} 分</em>。',
  ctaToast: '这里以后接预约表单'
};
