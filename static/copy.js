/* 页面上的文字（报告页）。{花括号} 里的词会被换成数据里的数字或名字。
   现在只有中文。要加英文版，照这个结构再写一份，在 story.js 里按语言选。

   两条写法上的规矩（11-26 会议定的）：
   1. 报告里不写「你」，一律写店名：{name}。每一句都能用，不用另外传。
      {name} 是店的短名：「Bao Noodle House 包之面」→「包之面」，「Easy Joy Dim Sum & AYCE Hot Pot」→「Easy Joy」。
   2. 不写「对手」，写那一项上领先的那家店：{lead}、{rival}、{big}，每一屏各自算（见 story.js 的 build()）。
   店名是英文时，前后的空格会自动补上，这里不用管。 */
window.COPY = {
  kLoading: '正在检查',
  kReport: '为{name}定制的 AI 曝光报告',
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
    kAi: '客人问 AI，AI 怎么说{name}',
    kMap: '附近的人，在地图上搜不搜得到{name}',
    kPf: '平台和媒体：AI 常看的地方，{name}上了没有',
    kNext: '总结和下一步',
    kPlan: '{name}先做这几件事',
    cvCap: '照片来自{name}的 Google 店铺和客人的评价',
    cvDown: '看 AI 给{name}打了几分',
    planLead: '勾一件打算做的事，看左边的分数怎么变。点开看为什么、怎么做。',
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
    website:     { to: 'r-src', tGood: '官网 AI 读得懂',             tBad: '官网 AI 读不懂',             good: 'AI 回答时用到了{name}的官网',               bad: '{name}的官网，AI 一次都没用上' },
    map:         { to: 'r-map', tGood: '附近的人在地图上搜得到{name}', tBad: '地图上不容易搜到{name}',   good: '{n} 个路口，{top3} 个排进地图前 3',          bad: '{n} 个路口，{out} 个排不进地图前 3' },
    platforms:   { to: 'r-pf',  tGood: '该开的平台基本都开了',       tBad: '还有平台没开',               good: '{n} 个平台，{found} 个上面有{name}',         bad: '{n} 个平台，{miss} 个上面没有{name}' },
    consistency: { to: 'r-pf',  tGood: '各平台的电话、地址都对得上', tBad: '有平台的资料对不上',         good: '核对了 {n} 处电话和地址，都对得上',          bad: '有 {bad} 处电话或地址和 Google 不一样' },
    reputation:  { to: 'rank',  tGood: '客人给的评分高',             tBad: '评价比 AI 常推荐的店少',     good: 'Google 评分 {rating}，{reviews} 条评价',     bad: '{name}有 {reviews} 条评价，AI 常推荐的店有 {med_n} 条' }
  },

  /* 02 AI 怎么说 */
  hAi: '{asked} 次提问，AI 说到{name} <em class="{c}">{rec} 次</em>。',
  lAi: '每个点是一次提问，橙色的点是 AI 推荐了{name}。点一个问题，或者点一个点，看 AI 当时怎么回答。',
  engRec: '推荐',
  qaAll: '看全部 {n} 个问题',
  qClsN: 'AI 推荐 <b>{rec}</b> 次', qClsQ: '{n} 个问题', qClsFoot: '每个问题问 ChatGPT 和 Google AI 各 10 遍。',
  qCls: { dish: '问你的招牌菜', cat: '问你这个品类', broad: '问得更宽一层' },
  qClsNote: { dish: '点名要吃这道菜的客人', cat: '想吃这一类、还没定哪家的客人', broad: '还没想好吃哪一类的客人，下一步可以争取' },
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
  duelAi: '{asked} 次回答里，被 AI 说到的次数',
  duelUnit: '次', duelLead: '领先 {n} 次',
  rankTitle: '被 AI 说到最多的几家店，和它们的 Google 评价', rankTitlePlain: '被 AI 说到最多的几家店',
  /* 排行里店名下面的小标签，和排行下面那句结论（原来「口碑」那一屏并到这里了）。
     {n} 是排行里别的店有几家，{m} 是其中评价比这家店多的有几家，{big} 是评价最多的那家，{x} 是它的评价数是这家店的几倍 */
  rankTag: '{r} 分 · {n} 条评价',
  rankRevAll: '这 {n} 家的 Google 评价都比{name}多。最多的{big}有 {bn} 条，是{name}的 <em>{x} 倍</em>。评价越多，AI 越敢推荐。',
  rankRevSome: '这 {n} 家里，有 {m} 家的 Google 评价比{name}多。最多的{big}有 {bn} 条，是{name}的 <em>{x} 倍</em>。评价越多，AI 越敢推荐。',
  rankRevLead: '{name}的 Google 评价不比这 {n} 家少。评价越多，AI 越敢推荐，这一项要守住。',
  /* 对决下面那句：{lead} 是 AI 说到最多的那家店，{pos} 是这家店在所有被说到的店里排第几 */
  rankBehind: '同样这 {asked} 次回答，<em>{lead}被说到 {count} 次</em>，排第一；{name} {rec} 次，排第 {pos}。',
  rankAhead: '同样这 {asked} 次回答，AI 说到{name}最多，一共 {rec} 次。',

  /* 03 官网对比。{lead} 是官网被 AI 读得最多的那家店；{own} / {rival} 是 AI 读这家店 / 那家店官网的次数；
     {s1} / {s2} 是两家官网的体检总分。这些数都是后端算好的。
     标题和结论按这家店的情况选一句：一次没被读（Zero）、被读得比 {lead} 少（Less）、比 {lead} 多（Lead）、没有可比的店（Solo） */
  kSrcVs: '官网对比：{name} 对 {lead}', kSrcSolo: '{name}的官网',
  hSrcZero: '{lead}的官网 AI 读了 {rival} 次，<em class="r">{name}的官网 0 次</em>。',
  hSrcLess: '{lead}的官网 AI 读了 {rival} 次，<em class="r">{name}的官网只有 {own} 次</em>。',
  hSrcLead: '{name}的官网 AI 读了 <em class="a">{own} 次</em>，比{lead}的 {rival} 次还多。',
  hSrcSolo: 'AI 回答时，读了{name}的官网 <em class="a">{own} 次</em>。',
  lSrc: 'AI 回答「去哪吃」之前会先上网查资料，餐厅自己的官网是它最常读的地方。下面把{name}的官网，和 AI 读得最多的{lead}的官网放在一起看。',
  lSrcSolo: 'AI 回答「去哪吃」之前会先上网查资料，餐厅自己的官网是它最常读的地方。',
  svTheirs: '{lead}的官网',
  svReadsL: 'AI 回答时读了', svScoreL: '官网体检', svScoreU: '分',
  svAsk: '客人问这些时读的', svMore: '等 {n} 个问题',
  svGap: '差 {n} 项', svNone: '全做到', svNull: '这次判不了',
  /* 贴在截图上的标签：后端判「没做到」的项，换一句短的说法。key 是后端 items[].key。这里没写的项，用后端给的名字 */
  svTags: {
    name: '没写店名', address: '没写地址', phone: '没写电话', hours: '没写营业时间', menu: '没有菜单', menu_text: '菜单是图片，AI 读不到', phone_match: '电话和 Google 上不一样', addr_match: '地址和 Google 上不一样',
    schema: '没有给 AI 读的店铺资料', schema_basic: '资料里没填店名、地址、电话', schema_extra: '资料里没填营业时间和菜单', schema_match: '资料和 Google 上对不上', desc: '没写网页简介', title_cat: '标题里没写卖什么', title_place: '标题里没写在哪', robots_ai: '拦住了 AI 的爬虫', noindex: '写了「不许收录」',
    open: '官网打不开', https: '不是安全网址', speed: '打开太慢', bot_open: 'AI 爬虫打不开', text: '首页要等脚本才有字', facts: '首页读不到电话地址', size: '网页太大',
    viewport: '手机上看不了', og_image: '分享出去没有配图'
  },
  svTagAll: '{n} 项全做到', svTagMore: '还有 {n} 项',
  /* 四个方向。key 是后端 groups[].key；n 是名字，s 是一句解释。后端加了新的方向，这里没写也能显示（用后端给的名字） */
  svCmpH: '体检的四个方向，{name}和{lead}一个一个比', svCmpSolo: '体检的四个方向', svItems: '查了这几项',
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
  svSample: '示例数据：这一屏取自新后台 12 月 1 日对这家店的检查，和这一页其余部分不是同一次测的，所以次数对不上。',
  takeZero: 'AI 回答时读了{lead}的官网 {rival} 次，{name}的一次都没读。',
  takeLess: 'AI 回答时读了{lead}的官网 {rival} 次，{name}的只有 {own} 次。',
  takeZeroGood: 'AI 回答时读了{lead}的官网 {rival} 次，{name}的一次都没读。可体检下来{name} {s1} 分、{lead} {s2} 分，官网并不比它差。',
  takeLessGood: 'AI 回答时读了{lead}的官网 {rival} 次，{name}的只有 {own} 次。可体检下来{name} {s1} 分、{lead} {s2} 分，官网并不比它差。',
  takeLead: '{name}的官网，AI 读得比{lead}的还多。',
  takeSolo: '',
  takeWeak: '还能补的是「{g}」，差 {miss} 项。',
  takeFull: '体检的每一项，{name}的官网都做到了。',
  takeGo: '看怎么改',
  siteOwn: '{name}的官网',

  /* 04 地图。{lead} 是排第一次数最多的那家店 */
  hMapAll: '{n} 个路口，{name}<em class="a">都排进了前 3</em>。',
  hMapSome: '{n} 个路口，<em class="r">{out} 个{name}排不进前 3</em>。',
  lMap: '我们站在{name}周围 {n} 个路口，各搜了一次 Google 地图「{kw}」。',
  lMapLead: '排第一最多的是{lead}，{k} 个路口。',
  lMapMine: '{name}在 {k} 个路口排第一，是最多的。',
  cell: '路口 {i}', cellHome: '路口 {i} · {name}门口',
  cellRank: '{name}排第 <em class="{c}">{rank}</em>', cellOut: '<em class="no">没搜到{name}</em>',
  cellAria: '路口 {i}，{name}排第 {rank}', cellAriaOut: '路口 {i}，没搜到{name}',
  homeTag: '{name}在这里',
  mapOpen: '在 Google 地图上核对',
  mapOn: 'Google 地图上的店铺',

  /* 05 平台。{rival} 是拿来比的那家店：AI 推荐最多的那一家 */
  hPfMiss: '<em class="r">{x} 个平台和媒体</em>，{rival}有，{name}没有。',
  hPfOk: '该上的平台和媒体，{name}<em class="a">基本都开了</em>。',
  lPf: '查了 {n} 个平台和媒体。',
  lPfRead: 'AI 回答时，读点评、外卖这类平台 {a} 次，读美食媒体和榜单 {b} 次。',
  lPfDo: '先补红色的。',
  lPfRival: '{rival}是 AI 推荐最多的那家店。',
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
  /* 卡片上第二行的说法。平台说「开没开」，媒体说「写没写到」。y = 有，x = 那家店有这家没有，z = 两家都没有，xSolo = 没有可比的店 */
  chipSt: {
    page:    { y: '已经开了', x: '还没开', z: '两家都没开', xSolo: '还没开' },
    mention: { y: '写到了{name}', x: '还没写到{name}', z: '两家都没写到', xSolo: '还没写到{name}' }
  },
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
  hrsSample: '示例数据',
  hrsSampleNote: '后台现在只核对了电话和地址，还没有营业时间。这里先用示例数据演示，不是这家店的真实结果。',
  napDemo: '这是「资料对不上」的示例样子（网址里带了 ?demo=bad），不是这家店的真实结果。',

  /* 06 总结和下一步 */
  hSum: '{name}有 <em class="a">{g} 个长处</em>，最该补的是<em class="r">{bad}</em>。',
  hSumAllGood: '七个方面{name}<em class="a">都做得不错</em>。',
  sumGood: '做得好的', sumBad: '需要改进的', sumN: '{n} 项', sumOrder: '按影响大小排', sumNone: '这次没有发现明显的短板。',
  short: { ai: 'AI 推荐', media: '媒体', website: '官网', map: '地图', platforms: '平台', consistency: '资料', reputation: '评价数' },
  hNext: '先做这 {n} 件事，预计能到 <em class="a">{to} 分</em>。',
  hNextKeep: '现在要做的，是<em class="a">守住这个分数</em>。',
  why: '为什么', how: '怎么做', gain: '预计 +{n} 分', keep: '守住分数',
  projNow: '{name}现在 {n} 分。勾选右边的事试试。', projGain: '{name}现在 {n} 分，做完预计多 <em>{g} 分</em>。',
  ctaToast: '这里以后接预约表单'
};
