/* 官网对比的数据（新后台的真实结果，存了一份在前端）。
   仓里 data/ 下的两份结果是旧后台跑的，没有官网体检。新后台已经有了。这个文件存的是新后台 2026-12-01
   对这两家店的结果，只为了让本机和预览版也能看到「官网对比」这一屏。它和 data/ 里那两份不是同一次测的，页面上不再另外标注（12-05）。data/ 没有动。

   页面的取数顺序（story.js 的 build()）：result.json 里有 site_check 就用真的；没有才用这里的。
   所以接上新后台以后这个文件就用不到了，可以连同 static/sample-sites/ 一起删掉，
   index.html 里对应的 <script> 也一起删。

   字段名和新后台的 result.json 完全一样（只是删掉了页面用不到的）。页面一个数都不自己算：
     leaders.website   { whose: "某某 的官网", domain, count: AI 读了它几次, you: AI 读了这家店的官网几次 }
     site_check        这家店的官网。rival_site_check 是 leaders.website 那家店的官网。两个长得一样：
       final_url / url   官网地址（画在浏览器窗口的地址栏里，点窗口会打开它）
       shots             官网截图，从上到下最多 3 张（新后台给的是 /api/shot?p=<域名>/1-top.jpg 这样的地址）
       ok_fetch / blocked / third_party   打不打得开 / 是不是拦住了自动检查 / 是不是别人的网站（比如只填了 Instagram）
       score             体检总分（圆环里的数）；good / missing = 做到几项 / 还差几项
       notes             后台的备注（比如「这几项判不了」），原样显示在这一屏最下面
       groups[]          四个大方向：内容、给 AI 留的资料、找不找得到、样子。每个有 good / missing 和 items[]
       groups[].items[]  每一小项：name、ok（true 做到 / false 没做到 / null 判不了）、see（后台看到了什么）
     own_site.pages[] / sites[].pages[]   AI 读了官网的哪个页面、是回答哪几个问题时读的（questions 是问题的 id）
     questions[]       问题的 id 和文字，用来把上面的 id 换成一句话 */
window.SAMPLE_SITE_CHECK = {
 "baonoodlehouse.com": {
  "leaders": {
   "website": {
    "domain": "1915lanzhounoodles.com",
    "whose": "1915 Lanzhou Hand Pulled Noodles & Dumplings 的官网",
    "count": 61,
    "you": 1,
    "asked": 200,
    "you_lead": false
   }
  },
  "site_check": {
   "url": "https://www.baonoodlehouse.com/",
   "final_url": "https://www.baonoodlehouse.com/",
   "http": 200,
   "ok_fetch": true,
   "third_party": false,
   "score": 80,
   "good": 20,
   "missing": 5,
   "notes": [
    "截图用的是 7 天内拍过的"
   ],
   "shots": [
    "/static/sample-sites/baonoodlehouse.com-1-top.jpg",
    "/static/sample-sites/baonoodlehouse.com-2-mid.jpg",
    "/static/sample-sites/baonoodlehouse.com-3-bottom.jpg"
   ],
   "groups": [
    {
     "key": "content",
     "name": "内容",
     "good": 8,
     "missing": 0,
     "items": [
      {
       "key": "name",
       "name": "官网上写了店名",
       "ok": true,
       "see": "官网文字里有「Bao Noodle House 包之面」这个店名"
      },
      {
       "key": "address",
       "name": "官网上写了地址",
       "ok": true,
       "see": "官网写的地址：110 Bowery, New York, NY 10013（在首页）"
      },
      {
       "key": "phone",
       "name": "官网上写了电话",
       "ok": true,
       "see": "官网写的电话：646-856-2496（在首页）"
      },
      {
       "key": "hours",
       "name": "官网上写了营业时间",
       "ok": true,
       "see": "官网写的营业时间：Hours: Mon - Tue: 10:30 AM - 9:30 PM（在首页）"
      },
      {
       "key": "menu",
       "name": "官网上有菜单",
       "ok": true,
       "see": "文字菜单：/menu/ 上读到 64 个价格"
      },
      {
       "key": "menu_text",
       "name": "菜单是文字，带价格",
       "ok": true,
       "see": "文字菜单：/menu/ 上读到 64 个价格"
      },
      {
       "key": "phone_match",
       "name": "电话和 Google 上一样",
       "ok": true,
       "see": "官网写 646-856-2496，Google 写 +16468562496，一样"
      },
      {
       "key": "addr_match",
       "name": "地址和 Google 上一样",
       "ok": true,
       "see": "官网写 110 Bowery, New York, NY 10013，Google 写 110 Bowery, New York, NY 10013，一样"
      }
     ]
    },
    {
     "key": "ai",
     "name": "给 AI 留的资料",
     "good": 4,
     "missing": 4,
     "items": [
      {
       "key": "schema",
       "name": "有一份给机器读的店铺资料，并标明是餐厅",
       "ok": false,
       "see": "首页没有这份资料"
      },
      {
       "key": "schema_basic",
       "name": "这份资料里填了店名、地址、电话",
       "ok": false,
       "see": "没有这份资料，所以都没填"
      },
      {
       "key": "schema_extra",
       "name": "这份资料里填了营业时间、菜系、菜单",
       "ok": false,
       "see": "没有这份资料，所以都没填"
      },
      {
       "key": "schema_match",
       "name": "这份资料里的电话、地址和 Google 上一样",
       "ok": null,
       "see": "这次判不了：没有这份资料"
      },
      {
       "key": "desc",
       "name": "写了网页简介",
       "ok": false,
       "see": "没写简介（搜索结果和 AI 少了一句现成的介绍）"
      },
      {
       "key": "title_cat",
       "name": "标题或简介里写了卖什么",
       "ok": true,
       "see": "标题「Bao Noodle House - Chinese Restaurant | Online Order | New Y」或简介里写了 Chinese"
      },
      {
       "key": "title_place",
       "name": "标题或简介里写了在哪个城市或街区",
       "ok": true,
       "see": "标题「Bao Noodle House - Chinese Restaurant | Online Order | New Y」或简介里写了 New York"
      },
      {
       "key": "robots_ai",
       "name": "没有拦住 AI 的爬虫",
       "ok": true,
       "see": "robots 文件没有拦 AI 爬虫"
      },
      {
       "key": "noindex",
       "name": "没有写「不许收录」",
       "ok": true,
       "see": "首页没有写不许收录"
      }
     ]
    },
    {
     "key": "find",
     "name": "找不找得到",
     "good": 7,
     "missing": 0,
     "items": [
      {
       "key": "open",
       "name": "官网能正常打开",
       "ok": true,
       "see": "打开了，返回 200（https://www.baonoodlehouse.com/）"
      },
      {
       "key": "https",
       "name": "用的是安全网址（https）",
       "ok": true,
       "see": "最后停在 https://www.baonoodlehouse.com/"
      },
      {
       "key": "speed",
       "name": "打开够快",
       "ok": true,
       "see": "拿到首页代码用了 0.13 秒"
      },
      {
       "key": "bot_open",
       "name": "AI 爬虫来访时也能打开",
       "ok": true,
       "see": "用 GPTBot 身份打开，返回 200"
      },
      {
       "key": "text",
       "name": "不用等脚本，首页就有正文",
       "ok": true,
       "see": "首页不跑脚本能读到 2303 个字"
      },
      {
       "key": "facts",
       "name": "不用等脚本，首页就有电话、地址、营业时间",
       "ok": true,
       "see": "首页直接读到了电话、地址、营业时间"
      },
      {
       "key": "size",
       "name": "网页代码没有超过 2 MB",
       "ok": true,
       "see": "首页代码 0.18 MB"
      }
     ]
    },
    {
     "key": "look",
     "name": "样子",
     "good": 1,
     "missing": 1,
     "items": [
      {
       "key": "viewport",
       "name": "手机上能正常看",
       "ok": true,
       "see": "首页写了手机适配（width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0）"
      },
      {
       "key": "og_image",
       "name": "分享出去有配图",
       "ok": false,
       "see": "没设分享配图，发到微信 / iMessage / 社交平台只有一行字"
      }
     ]
    }
   ]
  },
  "rival_site_check": {
   "url": "https://1915lanzhounoodles.com",
   "final_url": "https://www.1915lanzhounoodles.com/",
   "http": 200,
   "ok_fetch": true,
   "third_party": false,
   "domain": "1915lanzhounoodles.com",
   "whose": "1915 Lanzhou Hand Pulled Noodles & Dumplings 的官网",
   "score": 71,
   "good": 15,
   "missing": 6,
   "notes": [
    "没有传 Google 上的店铺记录，店名和「跟 Google 一不一样」这几项判不了",
    "截图用的是 7 天内拍过的"
   ],
   "shots": [
    "/static/sample-sites/1915lanzhounoodles.com-1-top.jpg",
    "/static/sample-sites/1915lanzhounoodles.com-2-mid.jpg",
    "/static/sample-sites/1915lanzhounoodles.com-3-bottom.jpg"
   ],
   "groups": [
    {
     "key": "content",
     "name": "内容",
     "good": 4,
     "missing": 1,
     "items": [
      {
       "key": "name",
       "name": "官网上写了店名",
       "ok": null,
       "see": "这次判不了：没有 Google 上的店名可以对"
      },
      {
       "key": "address",
       "name": "官网上写了地址",
       "ok": true,
       "see": "官网写的地址：76 Mott Street,New York,NY 10013（在首页）"
      },
      {
       "key": "phone",
       "name": "官网上写了电话",
       "ok": true,
       "see": "官网写的电话：917-828-7384（在首页）"
      },
      {
       "key": "hours",
       "name": "官网上写了营业时间",
       "ok": true,
       "see": "官网写的营业时间：Mon 10:30 AM - 9:00 PM（在首页）"
      },
      {
       "key": "menu",
       "name": "官网上有菜单",
       "ok": true,
       "see": "有菜单页（/menu/），但没读到带价格的文字，只有 384 个字（多半是图片）"
      },
      {
       "key": "menu_text",
       "name": "菜单是文字，带价格",
       "ok": false,
       "see": "有菜单页（/menu/），但没读到带价格的文字，只有 384 个字（多半是图片）"
      },
      {
       "key": "phone_match",
       "name": "电话和 Google 上一样",
       "ok": null,
       "see": "这次判不了：没有 Google 上的电话可以对"
      },
      {
       "key": "addr_match",
       "name": "地址和 Google 上一样",
       "ok": null,
       "see": "这次判不了：没有 Google 上的地址可以对"
      }
     ]
    },
    {
     "key": "ai",
     "name": "给 AI 留的资料",
     "good": 3,
     "missing": 4,
     "items": [
      {
       "key": "schema",
       "name": "有一份给机器读的店铺资料，并标明是餐厅",
       "ok": false,
       "see": "首页没有这份资料"
      },
      {
       "key": "schema_basic",
       "name": "这份资料里填了店名、地址、电话",
       "ok": false,
       "see": "没有这份资料，所以都没填"
      },
      {
       "key": "schema_extra",
       "name": "这份资料里填了营业时间、菜系、菜单",
       "ok": false,
       "see": "没有这份资料，所以都没填"
      },
      {
       "key": "schema_match",
       "name": "这份资料里的电话、地址和 Google 上一样",
       "ok": null,
       "see": "这次判不了：没有 Google 记录可以对"
      },
      {
       "key": "desc",
       "name": "写了网页简介",
       "ok": false,
       "see": "没写简介（搜索结果和 AI 少了一句现成的介绍）"
      },
      {
       "key": "title_cat",
       "name": "标题或简介里写了卖什么",
       "ok": true,
       "see": "标题「Home - 1915 Lanzhou Hand Pulled Noodles」或简介里写了 Noodles"
      },
      {
       "key": "title_place",
       "name": "标题或简介里写了在哪个城市或街区",
       "ok": null,
       "see": "标题「Home - 1915 Lanzhou Hand Pulled Noodles」和简介里没写城市或街区（这次判不了：不知道这家店在哪个城市）"
      },
      {
       "key": "robots_ai",
       "name": "没有拦住 AI 的爬虫",
       "ok": true,
       "see": "robots 文件没有拦 AI 爬虫"
      },
      {
       "key": "noindex",
       "name": "没有写「不许收录」",
       "ok": true,
       "see": "首页没有写不许收录"
      }
     ]
    },
    {
     "key": "find",
     "name": "找不找得到",
     "good": 7,
     "missing": 0,
     "items": [
      {
       "key": "open",
       "name": "官网能正常打开",
       "ok": true,
       "see": "打开了，返回 200（https://www.1915lanzhounoodles.com/）"
      },
      {
       "key": "https",
       "name": "用的是安全网址（https）",
       "ok": true,
       "see": "最后停在 https://www.1915lanzhounoodles.com/"
      },
      {
       "key": "speed",
       "name": "打开够快",
       "ok": true,
       "see": "拿到首页代码用了 0.58 秒"
      },
      {
       "key": "bot_open",
       "name": "AI 爬虫来访时也能打开",
       "ok": true,
       "see": "用 GPTBot 身份打开，返回 200"
      },
      {
       "key": "text",
       "name": "不用等脚本，首页就有正文",
       "ok": true,
       "see": "首页不跑脚本能读到 2258 个字"
      },
      {
       "key": "facts",
       "name": "不用等脚本，首页就有电话、地址、营业时间",
       "ok": true,
       "see": "首页直接读到了电话、地址、营业时间"
      },
      {
       "key": "size",
       "name": "网页代码没有超过 2 MB",
       "ok": true,
       "see": "首页代码 0.22 MB"
      }
     ]
    },
    {
     "key": "look",
     "name": "样子",
     "good": 1,
     "missing": 1,
     "items": [
      {
       "key": "viewport",
       "name": "手机上能正常看",
       "ok": true,
       "see": "首页写了手机适配（width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0）"
      },
      {
       "key": "og_image",
       "name": "分享出去有配图",
       "ok": false,
       "see": "没设分享配图，发到微信 / iMessage / 社交平台只有一行字"
      }
     ]
    }
   ]
  },
  "own_site": {
   "domain": "baonoodlehouse.com",
   "count": 1,
   "pages": [
    {
     "url": "https://www.baonoodlehouse.com/",
     "count": 1,
     "questions": [
      "Q04"
     ]
    }
   ]
  },
  "sites": [
   {
    "domain": "1915lanzhounoodles.com",
    "count": 61,
    "pages": [
     {
      "url": "https://www.1915lanzhounoodles.com/",
      "count": 61,
      "questions": [
       "Q01",
       "Q04",
       "Q05",
       "Q08",
       "Q09",
       "Q10"
      ]
     }
    ]
   }
  ],
  "questions": [
   {
    "id": "Q01",
    "text": "best noodles in Chinatown",
    "text_zh": "唐人街最好的面条"
   },
   {
    "id": "Q02",
    "text": "best soup dumplings in Chinatown",
    "text_zh": "唐人街哪家的汤包最好"
   },
   {
    "id": "Q03",
    "text": "best dumplings in Chinatown",
    "text_zh": "唐人街最好的饺子"
   },
   {
    "id": "Q04",
    "text": "noodles near me",
    "text_zh": "我附近的面条"
   },
   {
    "id": "Q05",
    "text": "best noodles in New York City",
    "text_zh": "全纽约最好的面条"
   },
   {
    "id": "Q06",
    "text": "where to get peanut noodles in Chinatown",
    "text_zh": "唐人街哪家的花生面最好"
   },
   {
    "id": "Q07",
    "text": "good dumplings spot for lunch in Chinatown",
    "text_zh": "唐人街适合吃午饭的饺子店"
   },
   {
    "id": "Q08",
    "text": "唐人街哪家面条好吃？",
    "text_zh": null
   },
   {
    "id": "Q09",
    "text": "affordable noodles in Chinatown",
    "text_zh": "唐人街便宜又好吃的面条"
   },
   {
    "id": "Q10",
    "text": "纽约哪家面条好吃？",
    "text_zh": null
   }
  ]
 },
 "easyjoybuffet.com": {
  "leaders": {
   "website": {
    "domain": "99favortaste.com",
    "whose": "99 Favor Taste 的官网",
    "count": 50,
    "you": 69,
    "asked": 200,
    "you_lead": true
   }
  },
  "site_check": {
   "url": "http://www.easyjoybuffet.com/",
   "final_url": "https://www.easyjoybuffet.com/",
   "http": 200,
   "ok_fetch": true,
   "third_party": false,
   "score": 100,
   "good": 26,
   "missing": 0,
   "notes": [
    "截图用的是 7 天内拍过的"
   ],
   "shots": [
    "/static/sample-sites/easyjoybuffet.com-1-top.jpg",
    "/static/sample-sites/easyjoybuffet.com-2-mid.jpg",
    "/static/sample-sites/easyjoybuffet.com-3-bottom.jpg"
   ],
   "groups": [
    {
     "key": "content",
     "name": "内容",
     "good": 8,
     "missing": 0,
     "items": [
      {
       "key": "name",
       "name": "官网上写了店名",
       "ok": true,
       "see": "官网文字里有「Easy Joy (Hot Pot, BBQ Skewers, Dim Sum) 意中人火锅烧烤点心」这个店名"
      },
      {
       "key": "address",
       "name": "官网上写了地址",
       "ok": true,
       "see": "官网写的地址：145 Mulberry St, New York, NY 10013（在首页）"
      },
      {
       "key": "phone",
       "name": "官网上写了电话",
       "ok": true,
       "see": "官网写的电话：(929) 243-6130（在首页）"
      },
      {
       "key": "hours",
       "name": "官网上写了营业时间",
       "ok": true,
       "see": "官网写的营业时间：Mon - Sun: 10:00 AM - 10:30 PM（在首页）"
      },
      {
       "key": "menu",
       "name": "官网上有菜单",
       "ok": true,
       "see": "文字菜单：/menu/ 上读到 155 个价格"
      },
      {
       "key": "menu_text",
       "name": "菜单是文字，带价格",
       "ok": true,
       "see": "文字菜单：/menu/ 上读到 155 个价格"
      },
      {
       "key": "phone_match",
       "name": "电话和 Google 上一样",
       "ok": true,
       "see": "官网写 (929) 243-6130、+1-929-243-6130，Google 写 +19292436130，一样"
      },
      {
       "key": "addr_match",
       "name": "地址和 Google 上一样",
       "ok": true,
       "see": "官网写 145 Mulberry St, New York, NY 10013，Google 写 145 Mulberry St, New York, NY 10013，一样"
      }
     ]
    },
    {
     "key": "ai",
     "name": "给 AI 留的资料",
     "good": 9,
     "missing": 0,
     "items": [
      {
       "key": "schema",
       "name": "有一份给机器读的店铺资料，并标明是餐厅",
       "ok": true,
       "see": "首页有这份资料，类型写的是 Restaurant"
      },
      {
       "key": "schema_basic",
       "name": "这份资料里填了店名、地址、电话",
       "ok": true,
       "see": "都填了"
      },
      {
       "key": "schema_extra",
       "name": "这份资料里填了营业时间、菜系、菜单",
       "ok": true,
       "see": "都填了"
      },
      {
       "key": "schema_match",
       "name": "这份资料里的电话、地址和 Google 上一样",
       "ok": true,
       "see": "电话：资料填 +1-929-243-6130，Google 写 +19292436130，一样；地址：资料填 145 Mulberry St, New York, NY, 10013，Google 写 145 Mulberry St, New York, NY 10013，一样"
      },
      {
       "key": "desc",
       "name": "写了网页简介",
       "ok": true,
       "see": "简介：Explore Easy Joy's hot pot, dim sum, BBQ skewers and dumplings menu. Find online"
      },
      {
       "key": "title_cat",
       "name": "标题或简介里写了卖什么",
       "ok": true,
       "see": "标题「Easy Joy | Hot Pot, Dim Sum & BBQ Skewers in Chinatown, NYC」或简介里写了 Hot Pot"
      },
      {
       "key": "title_place",
       "name": "标题或简介里写了在哪个城市或街区",
       "ok": true,
       "see": "标题「Easy Joy | Hot Pot, Dim Sum & BBQ Skewers in Chinatown, NYC」或简介里写了 NYC"
      },
      {
       "key": "robots_ai",
       "name": "没有拦住 AI 的爬虫",
       "ok": true,
       "see": "robots 文件没有拦 AI 爬虫"
      },
      {
       "key": "noindex",
       "name": "没有写「不许收录」",
       "ok": true,
       "see": "首页没有写不许收录"
      }
     ]
    },
    {
     "key": "find",
     "name": "找不找得到",
     "good": 7,
     "missing": 0,
     "items": [
      {
       "key": "open",
       "name": "官网能正常打开",
       "ok": true,
       "see": "打开了，返回 200（https://www.easyjoybuffet.com/）"
      },
      {
       "key": "https",
       "name": "用的是安全网址（https）",
       "ok": true,
       "see": "最后停在 https://www.easyjoybuffet.com/"
      },
      {
       "key": "speed",
       "name": "打开够快",
       "ok": true,
       "see": "拿到首页代码用了 0.15 秒"
      },
      {
       "key": "bot_open",
       "name": "AI 爬虫来访时也能打开",
       "ok": true,
       "see": "用 GPTBot 身份打开，返回 200"
      },
      {
       "key": "text",
       "name": "不用等脚本，首页就有正文",
       "ok": true,
       "see": "首页不跑脚本能读到 6633 个字"
      },
      {
       "key": "facts",
       "name": "不用等脚本，首页就有电话、地址、营业时间",
       "ok": true,
       "see": "首页直接读到了电话、地址、营业时间"
      },
      {
       "key": "size",
       "name": "网页代码没有超过 2 MB",
       "ok": true,
       "see": "首页代码 0.10 MB"
      }
     ]
    },
    {
     "key": "look",
     "name": "样子",
     "good": 2,
     "missing": 0,
     "items": [
      {
       "key": "viewport",
       "name": "手机上能正常看",
       "ok": true,
       "see": "首页写了手机适配（width=device-width,initial-scale=1）"
      },
      {
       "key": "og_image",
       "name": "分享出去有配图",
       "ok": true,
       "see": "分享配图：https://www.easyjoybuffet.com/assets/images/home/share-storefront-1200x628.jpg"
      }
     ]
    }
   ]
  },
  "rival_site_check": {
   "url": "https://99favortaste.com",
   "final_url": "https://www.99favortaste.com/",
   "http": 200,
   "ok_fetch": true,
   "third_party": false,
   "domain": "99favortaste.com",
   "whose": "99 Favor Taste 的官网",
   "score": 91,
   "good": 20,
   "missing": 2,
   "notes": [
    "没有传 Google 上的店铺记录，店名和「跟 Google 一不一样」这几项判不了",
    "截图用的是 7 天内拍过的"
   ],
   "shots": [
    "/static/sample-sites/99favortaste.com-1-top.jpg",
    "/static/sample-sites/99favortaste.com-2-mid.jpg",
    "/static/sample-sites/99favortaste.com-3-bottom.jpg"
   ],
   "groups": [
    {
     "key": "content",
     "name": "内容",
     "good": 5,
     "missing": 0,
     "items": [
      {
       "key": "name",
       "name": "官网上写了店名",
       "ok": null,
       "see": "这次判不了：没有 Google 上的店名可以对"
      },
      {
       "key": "address",
       "name": "官网上写了地址",
       "ok": true,
       "see": "官网写的地址：732 61st Street Brooklyn, NY 11220（在首页）"
      },
      {
       "key": "phone",
       "name": "官网上写了电话",
       "ok": true,
       "see": "官网写的电话：(718) 439-0578（在首页）"
      },
      {
       "key": "hours",
       "name": "官网上写了营业时间",
       "ok": true,
       "see": "官网写的营业时间：Open Hour: Monday - Sunday: 12 pm - 1:00 am（在/locations）"
      },
      {
       "key": "menu",
       "name": "官网上有菜单",
       "ok": true,
       "see": "文字菜单：/locations 上读到 9 个价格"
      },
      {
       "key": "menu_text",
       "name": "菜单是文字，带价格",
       "ok": true,
       "see": "文字菜单：/locations 上读到 9 个价格"
      },
      {
       "key": "phone_match",
       "name": "电话和 Google 上一样",
       "ok": null,
       "see": "这次判不了：没有 Google 上的电话可以对"
      },
      {
       "key": "addr_match",
       "name": "地址和 Google 上一样",
       "ok": null,
       "see": "这次判不了：没有 Google 上的地址可以对"
      }
     ]
    },
    {
     "key": "ai",
     "name": "给 AI 留的资料",
     "good": 7,
     "missing": 1,
     "items": [
      {
       "key": "schema",
       "name": "有一份给机器读的店铺资料，并标明是餐厅",
       "ok": true,
       "see": "首页有这份资料，类型写的是 Restaurant"
      },
      {
       "key": "schema_basic",
       "name": "这份资料里填了店名、地址、电话",
       "ok": true,
       "see": "都填了"
      },
      {
       "key": "schema_extra",
       "name": "这份资料里填了营业时间、菜系、菜单",
       "ok": false,
       "see": "没填：营业时间、菜系、菜单"
      },
      {
       "key": "schema_match",
       "name": "这份资料里的电话、地址和 Google 上一样",
       "ok": null,
       "see": "这次判不了：没有 Google 记录可以对"
      },
      {
       "key": "desc",
       "name": "写了网页简介",
       "ok": true,
       "see": "简介：99 Favor Taste is an All-You-Can-Eat authentic Chinese hot pot and Korean BBQ re"
      },
      {
       "key": "title_cat",
       "name": "标题或简介里写了卖什么",
       "ok": true,
       "see": "标题「HOME | 99 Favor Taste」或简介里写了 Chinese"
      },
      {
       "key": "title_place",
       "name": "标题或简介里写了在哪个城市或街区",
       "ok": true,
       "see": "标题「HOME | 99 Favor Taste」或简介里写了 New York"
      },
      {
       "key": "robots_ai",
       "name": "没有拦住 AI 的爬虫",
       "ok": true,
       "see": "robots 文件没有拦 AI 爬虫"
      },
      {
       "key": "noindex",
       "name": "没有写「不许收录」",
       "ok": true,
       "see": "首页没有写不许收录"
      }
     ]
    },
    {
     "key": "find",
     "name": "找不找得到",
     "good": 6,
     "missing": 1,
     "items": [
      {
       "key": "open",
       "name": "官网能正常打开",
       "ok": true,
       "see": "打开了，返回 200（https://www.99favortaste.com/）"
      },
      {
       "key": "https",
       "name": "用的是安全网址（https）",
       "ok": true,
       "see": "最后停在 https://www.99favortaste.com/"
      },
      {
       "key": "speed",
       "name": "打开够快",
       "ok": true,
       "see": "拿到首页代码用了 0.3 秒"
      },
      {
       "key": "bot_open",
       "name": "AI 爬虫来访时也能打开",
       "ok": true,
       "see": "用 GPTBot 身份打开，返回 200"
      },
      {
       "key": "text",
       "name": "不用等脚本，首页就有正文",
       "ok": true,
       "see": "首页不跑脚本能读到 1708 个字"
      },
      {
       "key": "facts",
       "name": "不用等脚本，首页就有电话、地址、营业时间",
       "ok": false,
       "see": "首页直接读不到：营业时间"
      },
      {
       "key": "size",
       "name": "网页代码没有超过 2 MB",
       "ok": true,
       "see": "首页代码 0.57 MB"
      }
     ]
    },
    {
     "key": "look",
     "name": "样子",
     "good": 2,
     "missing": 0,
     "items": [
      {
       "key": "viewport",
       "name": "手机上能正常看",
       "ok": true,
       "see": "首页写了手机适配（width=device-width, initial-scale=1）"
      },
      {
       "key": "og_image",
       "name": "分享出去有配图",
       "ok": true,
       "see": "分享配图：https://static.wixstatic.com/media/fd016c_2f3357286de94241b4a4a97539a8727b%7Emv2.jpg/v1/fi"
      }
     ]
    }
   ]
  },
  "own_site": {
   "domain": "easyjoybuffet.com",
   "count": 69,
   "pages": [
    {
     "url": "http://www.easyjoybuffet.com/",
     "count": 66,
     "questions": [
      "Q01",
      "Q03",
      "Q04",
      "Q06",
      "Q07",
      "Q08",
      "Q09"
     ]
    },
    {
     "url": "https://www.easyjoybuffet.com/",
     "count": 39,
     "questions": [
      "Q01",
      "Q03",
      "Q04",
      "Q06",
      "Q08",
      "Q09"
     ]
    },
    {
     "url": "https://www.easyjoybuffet.com/faq/",
     "count": 5,
     "questions": [
      "Q09"
     ]
    }
   ]
  },
  "sites": [
   {
    "domain": "99favortaste.com",
    "count": 50,
    "pages": [
     {
      "url": "https://www.99favortaste.com/",
      "count": 44,
      "questions": [
       "Q01",
       "Q04",
       "Q05",
       "Q06",
       "Q08",
       "Q09",
       "Q10"
      ]
     }
    ]
   }
  ],
  "questions": [
   {
    "id": "Q01",
    "text": "best hot pot in Chinatown",
    "text_zh": "唐人街最好的火锅"
   },
   {
    "id": "Q02",
    "text": "best soup dumplings in Chinatown",
    "text_zh": "唐人街哪家的汤包最好"
   },
   {
    "id": "Q03",
    "text": "best bbq skewers in Chinatown",
    "text_zh": "唐人街最好的烧烤串"
   },
   {
    "id": "Q04",
    "text": "hot pot near me",
    "text_zh": "我附近的火锅"
   },
   {
    "id": "Q05",
    "text": "best hot pot in New York City",
    "text_zh": "全纽约最好的火锅"
   },
   {
    "id": "Q06",
    "text": "good hot pot spot to go with friends in Chinatown",
    "text_zh": "唐人街适合和朋友一起去的火锅店"
   },
   {
    "id": "Q07",
    "text": "good dim sum spot for lunch in Chinatown",
    "text_zh": "唐人街适合吃午饭的点心店"
   },
   {
    "id": "Q08",
    "text": "唐人街哪家火锅好吃？",
    "text_zh": null
   },
   {
    "id": "Q09",
    "text": "affordable hot pot in Chinatown",
    "text_zh": "唐人街便宜又好吃的火锅"
   },
   {
    "id": "Q10",
    "text": "纽约哪家火锅好吃？",
    "text_zh": null
   }
  ]
 }
};
