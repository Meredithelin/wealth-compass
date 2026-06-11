/* 财富罗盘 · 内容库
 * BOOK   —《有钱人和你想的不一样》(T. Harv Eker) 方法论提炼
 * MASTERS — 投资大师核心观点
 * PATHS  — 赚钱路径库（面向内地大学生，全部合法合规）
 * RULES  — 规则式投资建议引擎
 */

const BOOK = {
  files: [
    { n: 1, title: "人生由我创造", rich: "有钱人相信「我创造我的人生」", poor: "穷人相信「人生发生在我身上」", action: "别抱怨生活费少，列一张「我能控制的事」清单：绩点、技能、记账、副业，从今天的一小时开始。" },
    { n: 2, title: "玩游戏是为了赢", rich: "有钱人玩金钱游戏是为了赢", poor: "穷人玩金钱游戏是为了不要输", action: "给自己定一个进攻型目标（如「毕业前靠技能赚到第一个一万元」），而不只是「这个月别超支」。" },
    { n: 3, title: "致力于变富", rich: "有钱人努力让自己有钱", poor: "穷人一直想着要变有钱，却从不行动", action: "把「想变有钱」变成日历上的事：每周固定 2 小时学投资或打磨可变现技能，无条件执行。" },
    { n: 4, title: "想得够大", rich: "有钱人想得很大", poor: "穷人想得很小", action: "接单别只盯 50 元的小活：同样的时间，做一个能写进简历、可复用的项目，价值翻十倍。" },
    { n: 5, title: "注重机会", rich: "有钱人注重机会", poor: "穷人注重障碍", action: "评估一件事时先写下 3 个机会，再写风险和对策——顺序不要反，但两边都要写。" },
    { n: 6, title: "欣赏富人", rich: "有钱人欣赏其他的有钱人和成功人士", poor: "穷人讨厌有钱的人和成功的人", action: "看到别人赚到钱，把「割韭菜吧」换成「他做对了什么？哪一步我能学？」" },
    { n: 7, title: "和赢家同行", rich: "有钱人与积极的成功人士交往", poor: "穷人与消极的人或不成功的人交往", action: "主动加入卷得健康的圈子：竞赛队、实验室、技术社团，离整天躺平抱怨的群远一点。" },
    { n: 8, title: "乐于推销自己", rich: "有钱人乐意宣传自己和自己的价值", poor: "穷人把推销和宣传看成不好的事", action: "把作品发出去：GitHub、B站、朋友圈。没人知道你会什么，就没人付钱给你。" },
    { n: 9, title: "大于问题", rich: "有钱人让自己大于他们的问题", poor: "穷人让自己小于他们的问题", action: "遇到难单子、难课题别缩：问题不会变小，但你可以变大。解决一个，报价就高一档。" },
    { n: 10, title: "做很棒的接受者", rich: "有钱人是很棒的接受者", poor: "穷人是差劲的接受者", action: "别人付你钱、给你奖学金时不要心虚。你提供了价值，大方收下，然后提供更多价值。" },
    { n: 11, title: "按结果拿酬劳", rich: "有钱人选择根据结果拿酬劳", poor: "穷人选择根据时间拿酬劳", action: "少做纯按小时计费的杂活，多做按项目、按效果计价的事：接单按项目报价，内容按流量分成。" },
    { n: 12, title: "两个都要", rich: "有钱人想着「如何两个都要」", poor: "穷人想着「如何二选一」", action: "「好好学习」和「赚钱」不必二选一：竞赛奖金、科研补助、实习，本身就是两个都要。" },
    { n: 13, title: "专注净值", rich: "有钱人专注于自己的净值", poor: "穷人专注于自己的工作收入", action: "每周打开本站看一次净资产曲线。衡量财富的是净值=收入+储蓄+投资+简化，不是单月进账。" },
    { n: 14, title: "管理好你的钱", rich: "有钱人很会管理他们的钱", poor: "穷人很会搞丢他们的钱", action: "从六罐子开始：收入一到账先按比例分配，再花钱。管钱的习惯比金额重要。" },
    { n: 15, title: "让钱为你工作", rich: "有钱人让钱帮他们辛苦工作", poor: "穷人辛苦工作赚钱", action: "应急金备足后，开一笔每月 100 元起的指数基金定投——金额不重要，让「钱生钱」的系统先转起来。" },
    { n: 16, title: "恐惧中行动", rich: "有钱人就算恐惧也会采取行动", poor: "穷人却让恐惧挡住了行动", action: "市场暴跌时不弃定投，第一次接单时不怕报价。写好计划，然后带着恐惧执行计划。" },
    { n: 17, title: "持续学习成长", rich: "有钱人持续学习成长", poor: "穷人认为他们已经知道一切", action: "每月精读一本财商或专业书。你的收入，只能增长到你成长的程度。" },
  ],
  jars: [
    { key: "NEC", name: "生活必需", pct: 55, desc: "房租饭卡话费等必要开销。超支说明生活方式超过了当前收入，先简化。" },
    { key: "FFA", name: "财务自由", pct: 10, desc: "只进不出的金鹅：只用于投资（定投、理财），本金永远不消费。" },
    { key: "LTSS", name: "长期储蓄", pct: 10, desc: "为大额目标储蓄：换电脑、旅行、应急金，专款专用。" },
    { key: "EDU", name: "教育学习", pct: 10, desc: "投资自己：书、课程、考证、工具。回报率最高的账户。" },
    { key: "PLAY", name: "玩乐享受", pct: 10, desc: "每月必须花掉的快乐钱，犒赏自己，让坚持可持续。" },
    { key: "GIVE", name: "给予捐赠", pct: 5, desc: "捐赠或帮助他人。练习富足心态：你给得起，说明你富足。" },
  ],
  quotes: [
    "你的收入，只能增长到你成长的程度。",
    "如果你想改变果实，你首先必须改变它的根。",
    "金钱是一种结果，财富是一种结果，健康是一种结果。我们活在一个有因有果的世界里。",
    "你做一件事的方式，就是你做所有事情的方式。",
    "大多数人没有得到他们想要的东西，头号原因是：他们不知道自己想要什么。",
    "管理金钱的习惯，比你拥有的金钱数量更重要。",
    "在你证明自己能管好现有的钱之前，你不会得到更多的钱。",
    "注意力放在哪里，能量就流向哪里，结果就出现在哪里。",
    "抱怨是吸引垃圾的磁铁。",
  ],
};

const MASTERS = [
  { name: "沃伦 · 巴菲特", idea: "能力圈与安全边际", quote: "第一条规则：不要亏钱。第二条规则：记住第一条。", tip: "只投你真正理解的东西。对大多数人（包括学生），定投低成本指数基金就是最优解。" },
  { name: "查理 · 芒格", idea: "复利与耐心", quote: "复利的第一条规则：除非万不得已，永远不要打断它。", tip: "攒下第一个 10 万比想象中重要。前期靠储蓄率，后期才靠收益率。" },
  { name: "约翰 · 博格", idea: "低成本指数化", quote: "不要在草堆里找针，把整个草堆买下来。", tip: "费率是确定的，收益是不确定的。选基金先看管理费，宽基指数 + 长期持有。" },
  { name: "本杰明 · 格雷厄姆", idea: "市场先生", quote: "市场短期是投票机，长期是称重机。", tip: "把波动当朋友：市场先生报低价时是机会，不是世界末日。情绪化操作是散户最大亏损来源。" },
  { name: "瑞 · 达利欧", idea: "分散与平衡", quote: "拥有 15 个互不相关的回报流，是投资的圣杯。", tip: "别把净资产押在一种资产上。股、债、现金、少量另类资产的组合，回撤小才拿得住。" },
  { name: "纳瓦尔 · 拉维坎特", idea: "杠杆与睡后收入", quote: "用好代码和媒体这两种无需许可的杠杆，财富在你睡觉时增长。", tip: "对计算机学生最实用：写的代码、做的内容可以零边际成本复制，这是学生最该积累的资产。" },
];

const PATHS = [
  // —— 校园资源 ——
  { category: "校园资源", name: "国家奖学金", desc: "绩点+综测做到专业顶尖，大一开始规划", effort: "高", risk: "低", capital: "0 元", income: "10000 元/年（2024 年起上调，名额也翻倍）", note: "回报率最高的「单子」其实是成绩，越早规划越划算" },
  { category: "校园资源", name: "学业/励志奖学金", desc: "校内各级奖学金，按学期评定", effort: "中", risk: "低", capital: "0 元", income: "1000-6000 元/年（国家励志奖学金 2024 年起为 6000 元）", note: "留意学院通知，很多奖项是申请制，不申请就没有" },
  { category: "校园资源", name: "学科竞赛奖金", desc: "蓝桥杯、ACM、数学建模、电赛等", effort: "高", risk: "低", capital: "0 元", income: "数百至数万元/项", note: "HIT 竞赛氛围浓，奖金+保研加分+简历三收益，从蓝桥杯入门最快" },
  { category: "校园资源", name: "大创/科研补助", desc: "进实验室参与项目，拿大创立项经费", effort: "中", risk: "低", capital: "0 元", income: "项目经费数千元", note: "主动给老师发邮件自荐，大一大二进组完全来得及" },
  { category: "校园资源", name: "助教/勤工俭学", desc: "校内助教、助管、图书馆等岗位", effort: "低", risk: "低", capital: "0 元", income: "20-30 元/时", note: "胜在稳定离宿舍近，适合保底" },
  // —— 技能变现 ——
  { category: "技能变现", name: "编程接单", desc: "程序员客栈、码市、淘宝服务商合作接小单", effort: "中", risk: "中", capital: "0 元", income: "500-5000 元/单", note: "先做小单攒口碑；动手前书面确认需求范围，防止无限改稿" },
  { category: "技能变现", name: "小程序/网站定制", desc: "给小商家做展示站、预约小程序", effort: "高", risk: "中", capital: "0 元", income: "1000-8000 元/单", note: "做一两个模板可重复卖，把按时间收费变成按结果收费" },
  { category: "技能变现", name: "SRC 漏洞挖掘 / CTF", desc: "在补天、漏洞盒子等授权平台提交漏洞，打 CTF 拿奖金", effort: "高", risk: "低", capital: "0 元", income: "单洞数百至数万元", note: "只在授权范围内测试；CTF 奖金+保研履历双收益，网安方向首选" },
  { category: "技能变现", name: "开源赏金/GSoC", desc: "GitHub 赏金任务、Google Summer of Code 暑期项目", effort: "高", risk: "低", capital: "0 元", income: "GSoC 津贴约 1500-3000 美元", note: "GSoC 自 2022 年起不限学生身份（参与者仍以学生为主），履历含金量极高，大二暑期可冲" },
  { category: "技能变现", name: "家教", desc: "数学、物理、编程一对一，深圳需求旺", effort: "中", risk: "低", capital: "0 元", income: "100-300 元/时", note: "编程少儿家教单价高；通过熟人介绍最稳" },
  { category: "技能变现", name: "翻译/字幕", desc: "有道人工翻译等平台接稿", effort: "中", risk: "低", capital: "0 元", income: "千字 80-200 元", note: "英语好就能做，时间灵活但单价有限" },
  { category: "技能变现", name: "PPT/海报设计", desc: "在校内外接演示文稿、海报美化", effort: "低", risk: "低", capital: "0 元", income: "50-500 元/单", note: "毕业答辩季、社团换届季是旺季" },
  { category: "技能变现", name: "视频剪辑接单", desc: "给博主、商家剪短视频", effort: "中", risk: "低", capital: "0 元", income: "100-1000 元/条", note: "剪映就能起步，先给同学博主免费剪两条攒案例" },
  { category: "技能变现", name: "独立开发", desc: "做 App、浏览器插件、工具网站，靠订阅或广告", effort: "高", risk: "中", capital: "0-300 元", income: "0 至上不封顶", note: "周期长，把它当作品集做，赚钱是副产品就不亏" },
  // —— 内容创作 ——
  { category: "内容创作", name: "B站技术区视频", desc: "做课程笔记、技术教程、装机评测类视频", effort: "高", risk: "低", capital: "0 元", income: "万播放几十元起+充电+商单", note: "前 20 期基本没收入，能坚持的人不到一成——这正是机会" },
  { category: "内容创作", name: "公众号/知乎专栏", desc: "写专业领域文章，开流量主和付费咨询", effort: "中", risk: "低", capital: "0 元", income: "月几十至数千元", note: "选定垂直领域深耕，杂谈号已经没有空间" },
  { category: "内容创作", name: "小红书学习账号", desc: "分享学习方法、效率工具、考试经验", effort: "中", risk: "低", capital: "0 元", income: "5000 粉后单条广告数百元", note: "学生身份是天然人设，图文比视频上手快" },
  { category: "内容创作", name: "技术博客/Newsletter", desc: "长期输出技术文章，积累个人品牌", effort: "中", risk: "低", capital: "0 元", income: "直接收入低，间接回报高", note: "最大的回报是实习面试时的信任背书" },
  { category: "内容创作", name: "数字产品", desc: "卖 Notion 模板、笔记、题解、小课程", effort: "中", risk: "低", capital: "0 元", income: "9.9-99 元/份，可复购", note: "一次制作反复销售，是学生能摸到的第一种「睡后收入」" },
  // —— 零工兼职 ——
  { category: "零工兼职", name: "展会/活动兼职", desc: "深圳会展中心活动多，做引导、登记、布展", effort: "低", risk: "低", capital: "0 元", income: "150-300 元/天", note: "认准正规渠道日结，先交钱的都是骗子" },
  { category: "零工兼职", name: "数据标注/AI众包", desc: "在正规众包平台做标注、测评任务", effort: "低", risk: "低", capital: "0 元", income: "15-40 元/时", note: "门槛低单价也低，适合碎片时间，别投入整块时间" },
  { category: "零工兼职", name: "摄影约拍", desc: "毕业季、校园写真约拍", effort: "中", risk: "低", capital: "已有相机则 0 元", income: "200-800 元/单", note: "毕业季一个月能接平时半年的量" },
  // —— 电商闲置 ——
  { category: "电商闲置", name: "闲鱼倒卖", desc: "二手教材、数码产品低买高卖赚信息差", effort: "中", risk: "中", capital: "500 元起", income: "月几百至两千元", note: "从自己懂的品类做起（如电子产品），不懂的品类是别人的信息差" },
  { category: "电商闲置", name: "校园代理", desc: "代理驾校、运营商、考研机构的校园推广", effort: "中", risk: "中", capital: "0 元", income: "按单提成", note: "只做不压货、不交押金的；拉人头交钱的是传销，直接拉黑" },
  // —— 投资理财 ——
  { category: "投资理财", name: "货币基金/余额宝", desc: "应急金和零钱的存放处，随取随用", effort: "低", risk: "低", capital: "1 元起", income: "年化随利率环境浮动，以产品页七日年化为准", note: "它的任务是流动性不是收益，应急金的家" },
  { category: "投资理财", name: "国债逆回购", desc: "证券账户里把闲钱借出去，节假日前利率飙升", effort: "低", risk: "低", capital: "1000 元起", income: "通常略高于货基，月末/节假日前明显走高", note: "月末、季末、长假前下单，几乎无风险的零花钱" },
  { category: "投资理财", name: "指数基金定投", desc: "每月固定金额买入沪深300、中证500或纳指等宽基", effort: "低", risk: "中", capital: "100 元/月起", income: "长期年化预期 5-10%，短期可能亏", note: "用「财务自由罐」的钱，设自动扣款，跌了也不停——这是本站最推荐的一条" },
  { category: "投资理财", name: "可转债打新", desc: "证券账户顶格申购新发可转债", effort: "低", risk: "低", capital: "中签后约 1000 元", income: "单签平均几十至几百元", note: "2022 年新规后，新开户需「2 年交易经验+前 20 日日均资产 10 万元」才能开通申购权限，新开户学生大概率参与不了，先了解再说" },
  { category: "投资理财", name: "银行新客理财", desc: "各银行 App 新客专享短期理财", effort: "低", risk: "低", capital: "100 元起", income: "年化 3% 左右的新客券", note: "薅一次性羊毛，到期记得转走" },
  { category: "投资理财", name: "加密资产定投（小仓位）", desc: "BTC/ETH 小额定期买入", effort: "低", risk: "高", capital: "几十元起", income: "波动极大，可能腰斩", note: "≤净资产 10%，只用亏得起的钱；内地无合规交易渠道，政策与平台风险自担" },
  // —— 长期资本 ——
  { category: "长期资本", name: "大厂实习", desc: "大二暑期开始投递深圳的开发/算法实习", effort: "高", risk: "低", capital: "0 元", income: "200-500 元/天", note: "学生时期单位时间收入最高的合法路径，没有之一" },
  { category: "长期资本", name: "个人项目作品集", desc: "持续维护 GitHub 和两三个拿得出手的项目", effort: "高", risk: "低", capital: "0 元", income: "不直接赚钱，决定实习起薪", note: "面试官只看得见你做过什么，看不见你「学过」什么" },
  { category: "长期资本", name: "证书与语言", desc: "四六级、雅思、驾照，假期集中解决", effort: "中", risk: "低", capital: "数百至数千元", income: "提高未来收入上限", note: "用「教育学习罐」支付，这是回报率最高的账户" },
  { category: "长期资本", name: "高质量圈子", desc: "竞赛队、实验室、技术社团里的同伴与学长", effort: "中", risk: "低", capital: "0 元", income: "内推、信息、合作机会", note: "财富档案 7：与积极成功的人交往。信息差本身就是钱" },
];

/* 建议规则引擎
 * metric 词汇表: crypto_pct / stock_pct / fund_pct / cash_pct / single_asset_pct /
 *   btc_24h_change / emergency_months / savings_rate / net_worth_change_30d / holdings_count
 * severity: danger(红) warn(橙) info(蓝) good(绿)
 */
const RULES = [
  { id: "holdings_none", metric: "holdings_count", op: "==", threshold: 0, severity: "info",
    message: "还没有任何资产记录。把余额宝、银行卡、基金、币都录进来——看清全局是管钱的第一步。",
    principle: "档案14：管理金钱的习惯比金额更重要" },
  { id: "savings_negative", metric: "savings_rate", op: "<", threshold: 0, severity: "danger",
    message: "入不敷出：本月支出大于收入。先回到「生活必需罐」，砍掉非必要订阅和冲动消费。",
    principle: "六罐子：先支付自己，再消费" },
  { id: "emergency_low", metric: "emergency_months", op: "<", threshold: 3, severity: "danger",
    message: "应急资金不足 3 个月支出。先在货币基金里存够 3-6 个月生活费，这是一切投资建议的前提。",
    principle: "档案14：有钱人很会管理他们的钱" },
  { id: "crypto_overweight_danger", metric: "crypto_pct", op: ">", threshold: 30, severity: "danger",
    message: "加密资产占净资产超 30%，一次深跌可能抹掉数月积蓄。建议分批把超出部分移入低波动资产。",
    principle: "玩金钱游戏是为了赢——前提是先留在牌桌上" },
  { id: "crypto_overweight_warn", metric: "crypto_pct", op: ">", threshold: 15, severity: "warn",
    message: "加密仓位偏高（>15%）。学生本金珍贵，建议把币圈仓位控制在净资产 10% 以内，且只用「财务自由罐」的钱。",
    principle: "档案14：管理好你的钱" },
  { id: "concentration", metric: "single_asset_pct", op: ">", threshold: 40, severity: "warn",
    message: "单一资产占比超 40%，集中度过高。再强的「信仰」也不该押上大半净资产，考虑分批分散。",
    principle: "达利欧：互不相关的回报流是投资的圣杯" },
  { id: "stock_heavy", metric: "stock_pct", op: ">", threshold: 60, severity: "warn",
    message: "个股占比超 60%。个股有踩雷风险且波动远大于指数，建议把一部分换成宽基指数基金。",
    principle: "博格：把整个草堆买下来" },
  { id: "cash_squeeze", metric: "cash_pct", op: "<", threshold: 10, severity: "warn",
    message: "现金类占比不足 10%，流动性紧张。留足「生活必需罐」，避免急用钱时被迫在低点卖资产。",
    principle: "格雷厄姆：永远给自己留安全边际" },
  { id: "networth_down", metric: "net_worth_change_30d", op: "<", threshold: -10, severity: "warn",
    message: "近 30 天净资产回撤超 10%。分清是市场波动还是支出失控：是波动就按计划执行，是支出就回到六罐子。",
    principle: "档案16：就算恐惧也按计划行动" },
  { id: "savings_low", metric: "savings_rate", op: "<", threshold: 10, severity: "warn",
    message: "储蓄率低于 10%。试试「先支付自己」：收入到账先按六罐子比例划走，剩下的才是可花的。",
    principle: "六罐子管钱法" },
  { id: "btc_crash", metric: "btc_24h_change", op: "<", threshold: -8, severity: "warn",
    message: "BTC 24 小时跌幅超 8%。纪律提醒：不恐慌割肉、不冲动抄底、不加杠杆，按既定定投计划执行，少看盘。",
    principle: "档案16：恐惧中仍然行动——按计划行动" },
  { id: "btc_pump", metric: "btc_24h_change", op: ">", threshold: 8, severity: "info",
    message: "BTC 24 小时涨幅超 8%。提醒：不追高加仓；若加密占比因上涨超出目标，这正是再平衡的好时机。",
    principle: "档案12：收益与纪律，两个都要" },
  { id: "cash_idle", metric: "cash_pct", op: ">", threshold: 70, severity: "info",
    message: "现金类占比超 70%，安全但长期跑不赢通胀。应急金备足后，可以用一部分开始指数基金定投。",
    principle: "档案15：让钱为你工作" },
  { id: "too_many_holdings", metric: "holdings_count", op: ">", threshold: 15, severity: "info",
    message: "持仓超过 15 个品种，跟踪成本高且属于伪分散。合并同类项，只留你真正理解的。",
    principle: "巴菲特：待在能力圈内" },
  { id: "fund_low", metric: "fund_pct", op: "<", threshold: 5, severity: "info",
    message: "权益基金占比很低。若应急金已备足，可以从每月 100 元的宽基指数定投开始建立长期仓位。",
    principle: "档案3：致力于变富，从行动开始" },
  { id: "emergency_good", metric: "emergency_months", op: ">=", threshold: 6, severity: "good",
    message: "应急资金可覆盖 6 个月以上支出，安全垫扎实。新增储蓄可以更多流向「财务自由罐」。",
    principle: "档案15：让钱为你工作" },
  { id: "savings_great", metric: "savings_rate", op: ">=", threshold: 30, severity: "good",
    message: "储蓄率 ≥ 30%，非常出色。前期靠储蓄率，后期靠收益率——你已经做对了前半句。",
    principle: "芒格：永远不要打断复利" },
  { id: "networth_up", metric: "net_worth_change_30d", op: ">", threshold: 5, severity: "good",
    message: "近 30 天净资产增长超 5%。继续把注意力放在净值曲线而不是单日波动上。",
    principle: "档案13：专注于你的净值" },
];

const WORLDCUP = {
  title: "世界杯 ≠ 第二收入",
  body: "2026 世界杯（6月11日-7月19日）期间你大概率会看到各种「稳赚」赔率分析。冷静三件事：① 博彩赔率里含庄家抽水，长期期望值必然为负，这是数学不是观点；② 内地唯一合法投注渠道是中国体育彩票（竞彩），任何网站/App/群里的盘口都是非法网络赌博，赢了也可能提不出来；③ 如果一定要买着玩，只许用「玩乐罐」的钱、设好上限、当娱乐消费记账——它是消费，永远不要记进投资收益。本站不提供任何赔率或投注建议。",
  principle: "档案2：玩金钱游戏是为了赢，而赌徒的游戏被设计成必输。",
};

const DISCLAIMER = "本站所有提示由预设规则自动生成，仅作理财教育参考，不构成任何投资建议。市场有风险，决策请独立判断。";
