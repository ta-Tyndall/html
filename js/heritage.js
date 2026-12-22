/* =========================================================
   关于遗产 · 文献阅读室与七十二候
   - 书目切换、字号、专注模式、收藏与复制
   - 四季筛选完整的二十四节气七十二候
   ========================================================= */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /* ---------------------------------------------------------
     1. 文献数据
     古籍选文据通行本整理，标点与分段依现代阅读习惯略作处理。
     --------------------------------------------------------- */
  const BOOKS = [
    {
      id: "yueling-lichun",
      shelfTitle: "月令集解 · 立春",
      category: "月令",
      shelfNote: "元 · 吴澄 · 三候",
      title: "月令七十二候集解 · 立春",
      kicker: "古籍选读 / 月令七十二候",
      meta: "元 · 吴澄 撰 · 立春三候",
      paragraphs: [
        "立春，正月节。立，建始也；五行之气，往者过，来者续，于此而春木之气始至，故谓之立也。",
        "<span class=\"highlight\">东风解冻。</span>冻结于冬，遇春风而解散。不曰春而曰东者，东方属木，木，火母也；然气温，故解冻。",
        "<span class=\"highlight\">蛰虫始振。</span>蛰，藏也；振，动也。密藏之虫，因气至而皆苏动之矣。",
        "<span class=\"highlight\">鱼陟负冰。</span>陟，升也。鱼当盛寒伏水底而遂暖，至正月阳气至，则上游而近冰，故曰负。"
      ],
      note: "<strong>读解：</strong>“立”不是严冬骤止的界线，而是春气开始建立。东风、苏醒的蛰虫与接近冰面的游鱼，共同标记阳气初动。",
      plainText: "立春，正月节。立，建始也；五行之气，往者过，来者续，于此而春木之气始至，故谓之立也。\n\n东风解冻。冻结于冬，遇春风而解散。\n\n蛰虫始振。蛰，藏也；振，动也。密藏之虫，因气至而皆苏动之矣。\n\n鱼陟负冰。陟，升也。鱼当盛寒伏水底而遂暖，至正月阳气至，则上游而近冰，故曰负。"
    },
    {
      id: "yueling-chushu",
      shelfTitle: "月令集解 · 处暑",
      category: "月令",
      shelfNote: "元 · 吴澄 · 三候",
      title: "月令七十二候集解 · 处暑",
      kicker: "古籍选读 / 月令七十二候",
      meta: "元 · 吴澄 撰 · 处暑三候",
      paragraphs: [
        "处暑，七月中。<span class=\"highlight\">处，止也，暑气至此而止矣。</span>",
        "<span class=\"highlight\">鹰乃祭鸟。</span>鹰，义禽也。秋令属金，五行为义，金气肃杀，鹰感其气始捕击诸鸟，然必先祭之，犹人饮食祭先代为之者也。",
        "<span class=\"highlight\">天地始肃。</span>秋者，阴之始，故曰天地始肃。",
        "<span class=\"highlight\">禾乃登。</span>禾者，谷连藁秸之总名。又稻秫苽粱之属皆禾也，成熟曰登。"
      ],
      note: "<strong>读解：</strong>“处”有终止、退藏之意。处暑不是暑热一日尽消，而是天地之气由盛热转向肃清，谷物也渐次成熟。",
      plainText: "处暑，七月中。处，止也，暑气至此而止矣。\n\n鹰乃祭鸟。鹰，义禽也。秋令属金，五行为义，金气肃杀，鹰感其气始捕击诸鸟，然必先祭之，犹人饮食祭先代为之者也。\n\n天地始肃。秋者，阴之始，故曰天地始肃。\n\n禾乃登。禾者，谷连藁秸之总名。又稻秫苽粱之属皆禾也，成熟曰登。"
    },
    {
      id: "huainanzi",
      shelfTitle: "淮南子 · 天文训",
      category: "天文",
      shelfNote: "西汉 · 节气天文",
      title: "淮南子 · 天文训",
      kicker: "古籍选读 / 天文与节气",
      meta: "西汉 · 刘安及门客编撰 · 节气天文",
      paragraphs: [
        "天道曰圆，地道曰方；方者主幽，圆者主明。",
        "<span class=\"highlight\">日行一度，十五日为一节，以生二十四时之变。</span>",
        "斗指子，则冬至，音比黄钟。加十五日指癸，则小寒；加十五日指丑，则大寒。",
        "阳生于子，阴生于午。阴阳相错，四维乃通，或死或生，万物乃成。"
      ],
      note: "<strong>读解：</strong>《天文训》把节气放在太阳运行、斗柄指向与阴阳消长的框架中理解。“十五日为一节”揭示了二十四节气作为时间划分体系的天文基础。",
      plainText: "天道曰圆，地道曰方；方者主幽，圆者主明。\n\n日行一度，十五日为一节，以生二十四时之变。\n\n斗指子，则冬至，音比黄钟。加十五日指癸，则小寒；加十五日指丑，则大寒。\n\n阳生于子，阴生于午。阴阳相错，四维乃通，或死或生，万物乃成。"
    },
    {
      id: "yizhoushu",
      shelfTitle: "逸周书 · 时训解",
      category: "物候",
      shelfNote: "传世文献 · 七十二候",
      title: "逸周书 · 时训解",
      kicker: "古籍选读 / 早期物候记录",
      meta: "传世文献 · 七十二候早期形态",
      paragraphs: [
        "<span class=\"highlight\">立春之日，东风解冻；又五日，蛰虫始振；又五日，鱼上冰。</span>",
        "<span class=\"highlight\">雨水之日，獭祭鱼；又五日，鸿雁来；又五日，草木萌动。</span>",
        "<span class=\"highlight\">惊蛰之日，桃始华；又五日，仓庚鸣；又五日，鹰化为鸠。</span>",
        "春分之日，玄鸟至；又五日，雷乃发声；又五日，始电。"
      ],
      note: "<strong>读解：</strong>《时训解》以“之日”“又五日”的连续体例排列物候，三候一气，构成早期七十二候知识的重要文本形态。",
      plainText: "立春之日，东风解冻；又五日，蛰虫始振；又五日，鱼上冰。\n\n雨水之日，獭祭鱼；又五日，鸿雁来；又五日，草木萌动。\n\n惊蛰之日，桃始华；又五日，仓庚鸣；又五日，鹰化为鸠。\n\n春分之日，玄鸟至；又五日，雷乃发声；又五日，始电。"
    },
    {
      id: "xiaxiaozheng",
      shelfTitle: "夏小正",
      category: "月令",
      shelfNote: "先秦 · 物候农事",
      title: "夏小正 · 正月物候",
      kicker: "古籍选读 / 按月记时",
      meta: "先秦 · 月令体文献 · 正月",
      paragraphs: [
        "正月：<span class=\"highlight\">启蛰；雁北乡；雉震呴；鱼陟负冰；农纬厥耒。</span>",
        "囿有见韭；田鼠出；农率均田；獭献鱼；鹰则为鸠。",
        "农及雪泽；初服于公田；采芸；柳稊；梅、杏、杝桃则华。"
      ],
      note: "<strong>读解：</strong>《夏小正》按月份记录物候、农事与祭祀，是现存较早的月令体文献之一。文字简古，其中名物与句读历代有不同解释。",
      plainText: "正月：启蛰；雁北乡；雉震呴；鱼陟负冰；农纬厥耒。\n\n囿有见韭；田鼠出；农率均田；獭献鱼；鹰则为鸠。\n\n农及雪泽；初服于公田；采芸；柳稊；梅、杏、杝桃则华。"
    },
    {
      id: "liji-yueling",
      shelfTitle: "礼记 · 月令",
      category: "礼制",
      shelfNote: "西汉 · 月令体系",
      title: "礼记 · 月令 · 孟春",
      kicker: "古籍选读 / 礼制与天时",
      meta: "《礼记》 · 孟春之月 · 月令体系",
      paragraphs: [
        "孟春之月，日在营室，昏参中，旦尾中。其日甲乙，其帝大皞，其神句芒。",
        "<span class=\"highlight\">东风解冻，蛰虫始振，鱼上冰，獭祭鱼，鸿雁来。</span>",
        "天子居青阳左个，乘鸾路，驾仓龙，载青旗，衣青衣，服仓玉，食麦与羊，其器疏以达。",
        "是月也，以立春。先立春三日，大史谒之天子曰：某日立春，盛德在木。"
      ],
      note: "<strong>读解：</strong>《礼记·月令》把天文物候、天子政令与四时秩序组织成完整体系。读它不只见节气，也能看见古人如何理解人与自然、政治与生活的关系。",
      plainText: "孟春之月，日在营室，昏参中，旦尾中。其日甲乙，其帝大皞，其神句芒。\n\n东风解冻，蛰虫始振，鱼上冰，獭祭鱼，鸿雁来。\n\n天子居青阳左个，乘鸾路，驾仓龙，载青旗，衣青衣，服仓玉，食麦与羊，其器疏以达。\n\n是月也，以立春。先立春三日，大史谒之天子曰：某日立春，盛德在木。"
    },
    {
      id: "lvshi-chunqiu",
      shelfTitle: "吕氏春秋 · 十二纪",
      category: "月令",
      shelfNote: "战国 · 四时政令",
      title: "吕氏春秋 · 孟春纪",
      kicker: "古籍选读 / 十二纪之首",
      meta: "战国末 · 吕不韦门客编撰 · 孟春纪",
      paragraphs: [
        "孟春之月：日在营室，昏参中，旦尾中。其日甲乙，其帝太皞，其神句芒。",
        "其虫鳞，其音角，律中太蔟，其数八，其味酸，其臭膻，其祀户，祭先脾。",
        "<span class=\"highlight\">东风解冻，蛰虫始振，鱼上冰，獭祭鱼，候雁北。</span>",
        "天子居青阳左个，乘鸾辂，驾苍龙，载青旂，衣青衣，服青玉，食麦与羊，其器疏以达。"
      ],
      note: "<strong>读解：</strong>《吕氏春秋》以十二纪统摄一年十二月，将天象、物候、乐律、政令与生活礼制配入四时。它展示了战国末人对“顺时行事”的系统想象。",
      plainText: "孟春之月：日在营室，昏参中，旦尾中。其日甲乙，其帝太皞，其神句芒。\n\n其虫鳞，其音角，律中太蔟，其数八，其味酸，其臭膻，其祀户，祭先脾。\n\n东风解冻，蛰虫始振，鱼上冰，獭祭鱼，候雁北。\n\n天子居青阳左个，乘鸾辂，驾苍龙，载青旂，衣青衣，服青玉，食麦与羊，其器疏以达。"
    },
    {
      id: "qimin-yaoshu",
      shelfTitle: "齐民要术",
      category: "农书",
      shelfNote: "北魏 · 顺天量地",
      title: "齐民要术 · 种谷",
      kicker: "古籍选读 / 农时与地利",
      meta: "北魏 · 贾思勰 撰 · 中国古代农书",
      paragraphs: [
        "<span class=\"highlight\">顺天时，量地利，则用力少而成功多；任情返道，劳而无获。</span>",
        "凡谷成熟有早晚，苗秆有高下，收实有多少，质性有强弱，米味有美恶，粒实有息耗。",
        "地势有良薄，山泽有异宜。顺天时，量地利，则用力少而成功多；任情返道，劳而无获。"
      ],
      note: "<strong>读解：</strong>《齐民要术》把节气知识落到耕作、选种、轮作与储藏之中。“顺天时，量地利”强调的并非消极等待，而是在理解自然规律后作出更合宜的行动。",
      plainText: "顺天时，量地利，则用力少而成功多；任情返道，劳而无获。\n\n凡谷成熟有早晚，苗秆有高下，收实有多少，质性有强弱，米味有美恶，粒实有息耗。\n\n地势有良薄，山泽有异宜。顺天时，量地利，则用力少而成功多；任情返道，劳而无获。"
    },
    {
      id: "jingchu-suishi",
      shelfTitle: "荆楚岁时记",
      category: "岁时",
      shelfNote: "南朝梁 · 地方风俗",
      title: "荆楚岁时记 · 岁首人日",
      kicker: "古籍选读 / 地方岁时风俗",
      meta: "南朝梁 · 宗懔 撰 · 荆楚节令",
      paragraphs: [
        "正月一日，是三元之日也，谓之端月。<span class=\"highlight\">鸡鸣而起，先于庭前爆竹，以辟山臊恶鬼。</span>",
        "帖画鸡，或斫镂五采及土鸡于户上，悬苇索于其上，插桃符其傍，百鬼畏之。",
        "正月七日为人日。以七种菜为羹；剪彩为人，或镂金薄为人，以贴屏风，亦戴之头鬓。"
      ],
      note: "<strong>读解：</strong>《荆楚岁时记》保存了南朝荆楚地区丰富的岁时风俗。与月令体文献侧重天时政令不同，它把节气与节庆还原为普通人的饮食、装饰与家庭生活。",
      plainText: "正月一日，是三元之日也，谓之端月。鸡鸣而起，先于庭前爆竹，以辟山臊恶鬼。\n\n帖画鸡，或斫镂五采及土鸡于户上，悬苇索于其上，插桃符其傍，百鬼畏之。\n\n正月七日为人日。以七种菜为羹；剪彩为人，或镂金薄为人，以贴屏风，亦戴之头鬓。"
    },
    {
      id: "suishi-guangji",
      shelfTitle: "岁时广记",
      category: "类书",
      shelfNote: "宋 · 岁时民俗汇编",
      title: "岁时广记 · 文献提要",
      kicker: "文献导读 / 岁时民俗类书",
      meta: "南宋 · 陈元靓 编 · 岁时类书",
      paragraphs: [
        "《岁时广记》为南宋陈元靓编纂的岁时民俗类书，按一年节令时序辑录典故、风俗、饮馔、诗文与养生杂事。",
        "全书以岁时节日为纲，广引经史、笔记、诗文与地方风闻，既保留了大量已散佚的文献片段，也呈现出宋代社会丰富的节令生活。",
        "其中关于立春、清明、夏至、冬至等节点的记载，可与月令体文献互相参照：前者重天文物候与政令秩序，后者重民间风俗与地方实践。"
      ],
      note: "<strong>说明：</strong>本卷为《岁时广记》的文献导读与内容提要，并非古籍原篇逐字选录。",
      plainText: "《岁时广记》为南宋陈元靓编纂的岁时民俗类书，按一年节令时序辑录典故、风俗、饮馔、诗文与养生杂事。\n\n全书以岁时节日为纲，广引经史、笔记、诗文与地方风闻，既保留了大量已散佚的文献片段，也呈现出宋代社会丰富的节令生活。\n\n其中关于立春、清明、夏至、冬至等节点的记载，可与月令体文献互相参照。"
    },
    {
      id: "unesco",
      shelfTitle: "人类非遗档案",
      category: "非遗",
      shelfNote: "2016 · 知识体系与实践",
      title: "二十四节气 · 人类非遗档案",
      kicker: "当代档案 / 非物质文化遗产",
      meta: "联合国教科文组织 · 2016 年列入",
      paragraphs: [
        "2016 年 11 月 30 日，联合国教科文组织保护非物质文化遗产政府间委员会第十一届常会审议通过，将中国申报的“<span class=\"highlight\">二十四节气——中国人通过观察太阳周年运动而形成的时间知识体系及其实践</span>”列入人类非物质文化遗产代表作名录。",
        "二十四节气是中国传统历法体系及其相关实践活动的重要组成部分。人们通过观察太阳周年运动，认知一年中时令、气候、物候等方面的变化规律，并据此安排农事、饮食、养生与节庆生活。",
        "这一遗产不仅包含天文、历法与物候知识，也依赖家庭、社区和地方社群的持续实践。农谚、歌谣、节令食俗、手工艺和社区仪式，使节气在日常语言与生活经验中代代相传。",
        "在当代社会，节气仍被用于指导农业生产、健康生活、文化教育与地方文旅实践。保护与传承的重点，是尊重社区主体、维护地方多样性，并让传统时间知识继续回应今天的生活。"
      ],
      note: "<strong>档案说明：</strong>以上为项目概述性文字，综合联合国教科文组织与中国非物质文化遗产网公开资料整理，并非官方文件逐字原文。",
      plainText: "2016 年 11 月 30 日，联合国教科文组织保护非物质文化遗产政府间委员会第十一届常会审议通过，将中国申报的“二十四节气——中国人通过观察太阳周年运动而形成的时间知识体系及其实践”列入人类非物质文化遗产代表作名录。\n\n二十四节气是人们通过观察太阳周年运动，认知时令、气候、物候变化规律并安排生产生活的知识体系与社会实践。"
    }
  ];

  /* ---------------------------------------------------------
     2. 文献阅读室交互
     --------------------------------------------------------- */
  const readerPaper = $("[data-reader-paper]");
  if (readerPaper) {
    const FAVORITES_KEY = "suishi-reader-favorites-v1";
    const reader = $(".reader");
    const readerText = $("[data-reader-text]");
    const readerNote = $("[data-reader-note]");
    const readerKicker = $("[data-reader-kicker]");
    const readerTitle = $("[data-reader-title]");
    const readerMeta = $("[data-reader-meta]");
    const readerCounter = $("[data-reader-counter]");
    const readerProgress = $("[data-reader-progress]");
    const readerStatus = $("[data-reader-status]");
    const copyButton = $("[data-reader-copy]");
    const favoriteButton = $("[data-reader-favorite]");
    const doneButton = $("[data-reader-done]");
    const focusButton = $("[data-reader-focus]");
    const fontButtons = $$("[data-font]");
    let currentId = BOOKS[0].id;
    let fontLevel = 0;

    let favorites = [];
    try {
      const stored = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
      if (Array.isArray(stored)) favorites = stored;
    } catch (_) {
      favorites = [];
    }

    const saveFavorites = () => {
      try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); } catch (_) { /* 忽略存储限制 */ }
    };

    const applyFontLevel = () => {
      readerPaper.classList.toggle("font-large", fontLevel === 1);
      readerPaper.classList.toggle("font-xlarge", fontLevel === 2);
    };

    const bookTabsHost = $("[data-book-tabs]");
    if (bookTabsHost) {
      bookTabsHost.innerHTML = BOOKS.map((book) => `
        <button class="book-tab" type="button" role="tab" aria-selected="false" data-book-tab="${book.id}">
          <span class="book-tab__top">
            <strong>${book.shelfTitle}</strong>
            <em>${book.category || "文献"}</em>
          </span>
          <small>${book.shelfNote || book.meta}</small>
        </button>`).join("");
    }
    const bookCount = $("[data-book-count]");
    if (bookCount) bookCount.textContent = `${BOOKS.length} 卷`;

    const renderBook = (id, announce = false) => {
      const book = BOOKS.find((item) => item.id === id) || BOOKS[0];
      const index = BOOKS.indexOf(book);
      currentId = book.id;
      $$("[data-book-tab]").forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.bookTab === book.id)));
      readerKicker.textContent = book.kicker;
      readerTitle.textContent = book.title;
      readerMeta.textContent = book.meta;
      readerText.innerHTML = book.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("");
      readerNote.innerHTML = book.note;
      const progress = Math.round(((index + 1) / BOOKS.length) * 100);
      readerCounter.textContent = `卷 ${String(index + 1).padStart(2, "0")} / ${String(BOOKS.length).padStart(2, "0")} · 阅读进度 ${progress}%`;
      readerProgress.style.width = `${progress}%`;
      const isFavorite = favorites.includes(book.id);
      favoriteButton.setAttribute("aria-pressed", String(isFavorite));
      favoriteButton.textContent = isFavorite ? "已收藏" : "收藏本卷";
      doneButton.textContent = "标记已读";
      if (announce) {
        readerStatus.textContent = `已切换至《${book.title}》，${book.meta}。`;
      }
    };

    $$("[data-book-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        renderBook(tab.dataset.bookTab, true);
        if (window.innerWidth < 761) reader.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // 文献来源模块的“阅读室展开”按钮：切换对应书目并回到阅读室。
    $$("[data-open-book]").forEach((button) => {
      button.addEventListener("click", () => {
        renderBook(button.dataset.openBook, true);
        const readingRoom = $("#reading-room");
        if (readingRoom) {
          readingRoom.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            block: "start"
          });
        }
      });
    });

    fontButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const direction = button.dataset.font === "large" ? 1 : -1;
        const next = Math.min(2, Math.max(0, fontLevel + direction));
        if (next === fontLevel) return;
        fontLevel = next;
        applyFontLevel();
        readerStatus.textContent = `文献字号已${direction > 0 ? "放大" : "缩小"}，当前为 ${["标准", "较大", "最大"][fontLevel]}字号。`;
      });
    });

    focusButton.addEventListener("click", () => {
      const focused = readerPaper.classList.toggle("is-focus");
      focusButton.setAttribute("aria-pressed", String(focused));
      focusButton.textContent = focused ? "退出专注" : "专注";
      readerStatus.textContent = focused ? "已进入专注阅读模式。" : "已退出专注阅读模式。";
    });

    const fallbackCopy = (text) => {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      let succeeded = false;
      try { succeeded = document.execCommand("copy"); } catch (_) { succeeded = false; }
      textarea.remove();
      return succeeded;
    };

    copyButton.addEventListener("click", async () => {
      const book = BOOKS.find((item) => item.id === currentId) || BOOKS[0];
      const content = `${book.title}\n${book.meta}\n\n${book.plainText}\n\n——岁时中国 · 关于遗产`;
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(content);
          copied = true;
        }
      } catch (_) {
        copied = false;
      }
      if (!copied) copied = fallbackCopy(content);
      copyButton.textContent = copied ? "已复制 ✓" : "复制失败";
      readerStatus.textContent = copied ? `已复制《${book.title}》选文。` : "当前浏览器不允许自动复制，请手动选择正文。";
      setTimeout(() => { copyButton.textContent = "复制本卷"; }, 1600);
    });

    favoriteButton.addEventListener("click", () => {
      const book = BOOKS.find((item) => item.id === currentId) || BOOKS[0];
      const already = favorites.includes(book.id);
      favorites = already ? favorites.filter((id) => id !== book.id) : [...favorites, book.id];
      saveFavorites();
      favoriteButton.setAttribute("aria-pressed", String(!already));
      favoriteButton.textContent = already ? "收藏本卷" : "已收藏";
      readerStatus.textContent = already ? `已取消收藏《${book.title}》。` : `已收藏《${book.title}》。`;
    });

    doneButton.addEventListener("click", () => {
      readerProgress.style.width = "100%";
      doneButton.textContent = "已读 ✓";
      readerStatus.textContent = "本卷已标记为读完。";
    });

    renderBook(currentId);
  }

  /* ---------------------------------------------------------
     3. 七十二候完整数据
     --------------------------------------------------------- */
  const HOU = [
    {
      slug: "lichun", term: "立春", season: "spring", date: "2月3—5日",
      summary: "东风送暖，冰霜渐解，蛰伏的生命开始苏醒，一岁时序由此重新启程。",
      phases: [
        { name: "东风解冻", text: "东风送暖，冰雪开始消融。" },
        { name: "蛰虫始振", text: "蛰伏的虫类感知阳气，渐渐苏醒活动。" },
        { name: "鱼陟负冰", text: "水温回升，鱼儿游向水面，似负薄冰而行。" }
      ]
    },
    {
      slug: "yushui", term: "雨水", season: "spring", date: "2月18—20日",
      summary: "降水由雪转雨，空气渐润，草木在细密春雨里萌发新芽。",
      phases: [
        { name: "獭祭鱼", text: "水獭捕鱼后陈列水边，古人视为春水回暖之象。" },
        { name: "鸿雁来", text: "大雁自南方北归，天空渐见成行候鸟。" },
        { name: "草木萌动", text: "雨水滋润土地，草木新芽开始萌发。" }
      ]
    },
    {
      slug: "jingzhe", term: "惊蛰", season: "spring", date: "3月5—7日",
      summary: "春雷乍动，气温回升，冬眠的虫兽与沉寂的田野一同活跃起来。",
      phases: [
        { name: "桃始华", text: "桃花初开，春色由枝头显明。" },
        { name: "仓庚鸣", text: "黄鹂婉转啼鸣，林间声音渐趋热闹。" },
        { name: "鹰化为鸠", text: "古人观察猛禽渐少、布谷出现，以“化”记时。" }
      ]
    },
    {
      slug: "chunfen", term: "春分", season: "spring", date: "3月20—22日",
      summary: "昼夜长短接近均分，春意行至正中，燕子归来，雷雨与闪电渐增。",
      phases: [
        { name: "玄鸟至", text: "燕子自南方归来，衔泥筑巢。" },
        { name: "雷乃发声", text: "阳气渐盛，春雷开始在空中响起。" },
        { name: "始电", text: "降雨时雷电相伴，闪电初现。" }
      ]
    },
    {
      slug: "qingming", term: "清明", season: "spring", date: "4月4—6日",
      summary: "天气清朗，草木繁茂，桐花初开，雨后天空开始出现彩虹。",
      phases: [
        { name: "桐始华", text: "白桐开花，清朗春景渐入深处。" },
        { name: "田鼠化为鴽", text: "古人见田鼠隐去、鹌鹑增多，以物候记阴阳转换。" },
        { name: "虹始见", text: "雨后空气清润，彩虹开始出现。" }
      ]
    },
    {
      slug: "guyu", term: "谷雨", season: "spring", date: "4月19—21日",
      summary: "春雨润泽百谷，浮萍初生，桑叶渐盛，春播与蚕桑进入关键时节。",
      phases: [
        { name: "萍始生", text: "水温升高，水面浮萍开始生长。" },
        { name: "鸣鸠拂其羽", text: "斑鸠梳理羽毛、频频鸣叫，催促春播。" },
        { name: "戴胜降于桑", text: "戴胜鸟落在桑树上，蚕桑时节渐近。" }
      ]
    },
    {
      slug: "lixia", term: "立夏", season: "summer", date: "5月5—7日",
      summary: "夏意初立，日照增长，蛙鸣、蚯蚓与蔓生瓜果共同标记万物繁盛。",
      phases: [
        { name: "蝼蝈鸣", text: "田间蛙鸣渐起，夏夜开始有声。" },
        { name: "蚯蚓出", text: "土壤温湿，蚯蚓钻出地面。" },
        { name: "王瓜生", text: "王瓜蔓生，草木进入旺盛生长期。" }
      ]
    },
    {
      slug: "xiaoman", term: "小满", season: "summer", date: "5月20—22日",
      summary: "麦粒开始饱满却尚未全熟，田野在“将满未满”的分寸里积蓄力量。",
      phases: [
        { name: "苦菜秀", text: "苦菜抽穗开花，应时野蔬长势正好。" },
        { name: "靡草死", text: "喜阴的细软草类在日照增强后渐渐枯去。" },
        { name: "麦秋至", text: "麦粒趋于饱满，虽在初夏，已近麦收之“秋”。" }
      ]
    },
    {
      slug: "mangzhong", term: "芒种", season: "summer", date: "6月5—7日",
      summary: "有芒之谷忙收忙种，梅雨渐近，田野进入一年中最紧凑的农忙时刻。",
      phases: [
        { name: "螳螂生", text: "去年深秋所产卵孵化，小螳螂破壳而出。" },
        { name: "鵙始鸣", text: "伯劳鸟开始在枝头鸣叫。" },
        { name: "反舌无声", text: "善鸣的反舌鸟渐止啼声，鸟鸣格局随节令转换。" }
      ]
    },
    {
      slug: "xiazhi", term: "夏至", season: "summer", date: "6月21—22日",
      summary: "白昼行至最长，阳气盛极而阴气初生，蝉鸣、鹿角解与半夏生长相应。",
      phases: [
        { name: "鹿角解", text: "鹿角开始脱落，旧角褪去、新角待生。" },
        { name: "蜩始鸣", text: "蝉感阴气初生而振翅鸣叫。" },
        { name: "半夏生", text: "喜阴的半夏在沼泽水田间生长。" }
      ]
    },
    {
      slug: "xiaoshu", term: "小暑", season: "summer", date: "7月6—8日",
      summary: "热风初盛，雷雨渐多，蟋蟀避暑、幼鹰习飞，盛夏生活由此展开。",
      phases: [
        { name: "温风至", text: "风中热意渐浓，夏风不再清凉。" },
        { name: "蟋蟀居宇", text: "蟋蟀避暑，移向庭院墙角阴凉处。" },
        { name: "鹰始鸷", text: "幼鹰学习搏击飞翔，猛禽活动渐频。" }
      ]
    },
    {
      slug: "dashu", term: "大暑", season: "summer", date: "7月22—24日",
      summary: "暑热与湿热达到盛处，萤火、溽土和骤雨构成盛夏最浓烈的物候。",
      phases: [
        { name: "腐草为萤", text: "古人见萤火虫从水边腐草间飞出，留下浪漫想象。" },
        { name: "土润溽暑", text: "土壤湿润，空气闷热，暑气达到盛处。" },
        { name: "大雨时行", text: "雷雨频繁而骤至，为盛夏带来短暂清凉。" }
      ]
    },
    {
      slug: "liqiu", term: "立秋", season: "autumn", date: "8月7—9日",
      summary: "秋意初现，凉风渐起，清晨露水与寒蝉之鸣预告夏色将收。",
      phases: [
        { name: "凉风至", text: "风里开始带凉意，暑热渐有退势。" },
        { name: "白露降", text: "昼夜温差加大，清晨草木间出现露水。" },
        { name: "寒蝉鸣", text: "寒蝉感秋而鸣，声里有季节将转的意味。" }
      ]
    },
    {
      slug: "chushu", term: "处暑", season: "autumn", date: "8月22—24日",
      summary: "暑气至此而止，天地渐见清肃，鹰隼活跃，谷物陆续成熟。",
      phases: [
        { name: "鹰乃祭鸟", text: "鹰开始大量捕猎，古人以“祭鸟”描述秋气肃杀。" },
        { name: "天地始肃", text: "暑气止息，天地间渐有清肃之气。" },
        { name: "禾乃登", text: "稻谷等秋熟作物渐次成熟，迎来收获。" }
      ]
    },
    {
      slug: "bailu", term: "白露", season: "autumn", date: "9月7—9日",
      summary: "昼夜温差加大，露凝而白，鸿雁南飞、燕子归去，秋凉渐深。",
      phases: [
        { name: "鸿雁来", text: "鸿雁南飞，天空出现成群迁徙的身影。" },
        { name: "玄鸟归", text: "燕子南归，告别北方屋檐。" },
        { name: "群鸟养羞", text: "百鸟储藏食物，为越冬早作准备。" }
      ]
    },
    {
      slug: "qiufen", term: "秋分", season: "autumn", date: "9月22—24日",
      summary: "昼夜再次均分，雷声收敛、蛰虫封洞，秋收与秋色同至盛景。",
      phases: [
        { name: "雷始收声", text: "雷雨渐少，天地由喧腾转向安静。" },
        { name: "蛰虫坯户", text: "昆虫用细土封住洞口，准备蛰伏。" },
        { name: "水始涸", text: "降水减少，河湖水位渐渐下降。" }
      ]
    },
    {
      slug: "hanlu", term: "寒露", season: "autumn", date: "10月8—9日",
      summary: "露水由凉转寒，鸿雁南迁、菊花盛放，秋色由明朗走向清冷。",
      phases: [
        { name: "鸿雁来宾", text: "最后一批鸿雁南迁，如客而至。" },
        { name: "雀入大水为蛤", text: "古人见雀鸟隐去、蛤蜊增多，以想象记录物候更替。" },
        { name: "菊有黄华", text: "菊花盛开，深秋有了明亮的金黄。" }
      ]
    },
    {
      slug: "shuangjiang", term: "霜降", season: "autumn", date: "10月23—24日",
      summary: "初霜凝结，草木黄落，蛰虫俯藏，秋天走到最后一程。",
      phases: [
        { name: "豺乃祭兽", text: "豺狼捕猎储食，古人以“祭兽”记秋末肃气。" },
        { name: "草木黄落", text: "草木叶片变黄飘落，大地准备收敛。" },
        { name: "蛰虫咸俯", text: "蛰虫都低头伏藏，进入越冬状态。" }
      ]
    },
    {
      slug: "lidong", term: "立冬", season: "winter", date: "11月7—8日",
      summary: "冬气初立，水面与土地渐次凝结，万物由收转藏，准备度寒。",
      phases: [
        { name: "水始冰", text: "气温降至冰点附近，水面开始结冰。" },
        { name: "地始冻", text: "土地表层渐冻，田野转入冬藏。" },
        { name: "雉入大水为蜃", text: "古人见野鸡隐没、海边大蛤出现，以想象解释季节变化。" }
      ]
    },
    {
      slug: "xiaoxue", term: "小雪", season: "winter", date: "11月22—23日",
      summary: "寒潮渐频，降雪概率增加，天地闭塞，冬日景象逐渐清晰。",
      phases: [
        { name: "虹藏不见", text: "天气转寒，彩虹不再出现。" },
        { name: "天气上升地气下降", text: "天地之气不交，天空高远、地面清寒。" },
        { name: "闭塞而成冬", text: "万物闭藏，冬季格局正式形成。" }
      ]
    },
    {
      slug: "daxue", term: "大雪", season: "winter", date: "12月6—8日",
      summary: "寒意加深，雪量渐丰，鹖鴠不鸣、虎始交、荔挺抽芽，静中已有阳气萌动。",
      phases: [
        { name: "鹖鴠不鸣", text: "寒号鸟不再鸣叫，天地愈显寂静。" },
        { name: "虎始交", text: "阴气盛极而衰，老虎开始求偶。" },
        { name: "荔挺出", text: "马兰草感阳气萌动而抽出新芽。" }
      ]
    },
    {
      slug: "dongzhi", term: "冬至", season: "winter", date: "12月21—23日",
      summary: "白昼最短而阳气始生，蚯蚓蜷结、麋角脱落、泉水微动，寒冬中孕育新循环。",
      phases: [
        { name: "蚯蚓结", text: "蚯蚓蜷曲如结，静待阳气回升。" },
        { name: "麋角解", text: "麋鹿角开始脱落，象征旧去新生。" },
        { name: "水泉动", text: "地底阳气初生，泉水开始流动。" }
      ]
    },
    {
      slug: "xiaohan", term: "小寒", season: "winter", date: "1月5—7日",
      summary: "寒气渐重，雁已北乡、鹊始筑巢、野鸡初鸣，鸟兽先感知春信将近。",
      phases: [
        { name: "雁北乡", text: "大雁感知阳气，开始准备向北迁徙。" },
        { name: "鹊始巢", text: "喜鹊衔枝筑巢，为新春繁育作准备。" },
        { name: "雉始雊", text: "野鸡感到阳气渐生而开始鸣叫。" }
      ]
    },
    {
      slug: "dahan", term: "大寒", season: "winter", date: "1月20—21日",
      summary: "岁寒至极，冰坚水冻，母鸡孵育、征鸟疾飞，万物在严冬深处等待春回。",
      phases: [
        { name: "鸡始乳", text: "母鸡开始孵育小鸡，生命在严寒中蓄势。" },
        { name: "征鸟厉疾", text: "鹰隼盘旋疾飞，捕食以补能量越冬。" },
        { name: "水泽腹坚", text: "水域冰层冻到最厚最坚，岁寒至极。" }
      ]
    }
  ];

  const houWorkbench = $("[data-hou-workbench]");
  if (houWorkbench) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const seasonMeta = {
      spring: { label: "春", title: "春之六章" },
      summer: { label: "夏", title: "夏之六章" },
      autumn: { label: "秋", title: "秋之六章" },
      winter: { label: "冬", title: "冬之六章" }
    };
    const phaseNames = ["初候", "二候", "三候"];
    const summary = $("[data-hou-summary]", houWorkbench);
    const archiveTitle = $("[data-hou-archive-title]", houWorkbench);
    const termList = $("[data-hou-term-list]", houWorkbench);
    const feature = $("[data-hou-feature]", houWorkbench);
    const featureContent = $(".hou-feature__content", feature);
    const featureImage = $("[data-hou-feature-image]", feature);
    const featureIndex = $("[data-hou-feature-index]", feature);
    const featureTerm = $("[data-hou-feature-term]", feature);
    const featureDate = $("[data-hou-feature-date]", feature);
    const featureSummary = $("[data-hou-feature-summary]", feature);
    const phasesHost = $("[data-hou-phases]", feature);
    const seasonButtons = $$("[data-season-filter]", houWorkbench);
    let activeSeason = "spring";
    let imageToken = 0;

    const renderFeature = (index) => {
      const entry = HOU[index];
      const meta = seasonMeta[entry.season];
      featureIndex.textContent = `${String(index + 1).padStart(2, "0")} / 24 · ${meta.label}`;
      featureTerm.textContent = entry.term;
      featureDate.textContent = `${entry.date} · ${entry.phases[0].name}`;
      featureSummary.textContent = entry.summary;
      phasesHost.innerHTML = entry.phases.map((phase, phaseIndex) => `
        <div class="hou-phase">
          <span class="hou-phase__ord">${phaseNames[phaseIndex]} · 0${phaseIndex + 1}</span>
          <strong>${phase.name}</strong>
          <p>${phase.text}</p>
        </div>`).join("");
      featureContent.classList.remove("is-refreshing");
      void featureContent.offsetWidth;
      featureContent.classList.add("is-refreshing");

      const token = ++imageToken;
      featureImage.classList.add("is-changing");
      const applyImage = () => {
        if (token !== imageToken) return;
        const order = String(index + 1).padStart(2, "0");
        featureImage.style.backgroundImage = `url("images/baidu-solar-terms/backgrounds/${order}-${entry.slug}.webp")`;
        requestAnimationFrame(() => featureImage.classList.remove("is-changing"));
      };
      if (prefersReducedMotion.matches) applyImage();
      else window.setTimeout(applyImage, 130);

      $$("[data-hou-select]", termList).forEach((button) => {
        const active = Number(button.dataset.houSelect) === index;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    };

    const renderSeason = (season, selectedIndex = null) => {
      activeSeason = season;
      const meta = seasonMeta[season];
      seasonButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.seasonFilter === season)));
      summary.textContent = `${meta.label} · 六节气 · 十八候`;
      archiveTitle.textContent = meta.title;
      const indices = HOU.map((entry, index) => ({ entry, index }))
        .filter((item) => item.entry.season === season);
      termList.innerHTML = indices.map(({ entry, index }) => `
        <button class="hou-term" id="hou-${entry.slug}" type="button" data-hou-select="${index}" aria-pressed="false">
          <span class="hou-term__top">
            <span class="hou-term__num">${String(index + 1).padStart(2, "0")} / 24</span>
            <span class="hou-term__name">${entry.term}</span>
          </span>
          <span class="hou-term__date">${entry.date}</span>
          <span class="hou-term__phases">${entry.phases.map((phase) => `<span>${phase.name}</span>`).join("")}</span>
        </button>`).join("");
      const firstIndex = indices[0].index;
      const chosen = selectedIndex !== null && HOU[selectedIndex] && HOU[selectedIndex].season === season
        ? selectedIndex
        : firstIndex;
      renderFeature(chosen);
    };

    const selectHashTarget = (scrollToTarget = false) => {
      const match = window.location.hash.match(/^#hou-([a-z]+)$/);
      if (!match) return false;
      const index = HOU.findIndex((entry) => entry.slug === match[1]);
      if (index < 0) return false;
      renderSeason(HOU[index].season, index);
      if (scrollToTarget) {
        window.setTimeout(() => {
          const target = $(`#hou-${match[1]}`, termList);
          if (!target) return;
          target.classList.add("is-anchor-target");
          target.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth", block: "center" });
          window.setTimeout(() => target.classList.remove("is-anchor-target"), 1800);
        }, 160);
      }
      return true;
    };

    termList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-hou-select]");
      if (!button) return;
      renderFeature(Number(button.dataset.houSelect));
    });

    seasonButtons.forEach((button) => {
      button.addEventListener("click", () => renderSeason(button.dataset.seasonFilter));
    });

    if (!selectHashTarget(true)) renderSeason(activeSeason);
    window.addEventListener("hashchange", () => {
      if (!selectHashTarget(true)) renderSeason("spring");
    });
  }
})();
