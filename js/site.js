/* =========================================================
   岁时中国 · 子页公共交互
   包含：导航、滚动显现、在线视频按需载入、
   节气中国地域切换、共同记录框与影像筛选。
   ========================================================= */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const scenes = window.SeasonScenes;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // 各子页首屏背景轮播图片（均已本地化到 images/web）
  const HERO_GALLERIES = {
    china: [
      { src: "images/web/jiangnan-wuzhen.jpg", label: "江南水乡" },
      { src: "images/web/guilin.jpg", label: "桂林山水" },
      { src: "images/web/pingyao.jpg", label: "晋中古城" },
      { src: "images/web/winter-snow.jpg", label: "北国冬雪" }
    ],
    films: [
      { src: "images/web/picsum-1044.jpg", label: "雾中林间河流" },
      { src: "images/web/autumn-lake.jpg", label: "秋日枫叶" },
      { src: "images/web/summer-lotus.jpg", label: "荷塘夏意" },
      { src: "images/web/winter-snow.jpg", label: "雾凇雪林" }
    ],
    heritage: [
      { src: "images/web/picsum-1021.jpg", label: "雾林山色" },
      { src: "images/web/ancient-books.jpg", label: "古籍书页" },
      { src: "images/web/picsum-1018.jpg", label: "翠岭云雾" },
      { src: "images/web/autumn-lake.jpg", label: "秋叶书香" }
    ],
    presentation: [
      { src: "images/web/picsum-1021.jpg", label: "岁时设计" },
      { src: "images/web/picsum-1018.jpg", label: "山川结构" },
      { src: "images/web/jiangnan-wuzhen.jpg", label: "水乡叙事" },
      { src: "images/web/autumn-lake.jpg", label: "四时流转" }
    ]
  };

  // 子页首屏背景轮播：交叉淡入 + 缓慢推近，可点击指示条切换。
  const setupHeroCarousel = (root, slides) => {
    const scene = $("[data-hero-art]", root);
    if (!scene || !slides || slides.length < 2) return;
    scene.innerHTML = slides.map((slide, index) =>
      `<div class="sub-hero__slide${index === 0 ? " is-active" : ""}" style="background-image:url('${slide.src}')"></div>`
    ).join("");
    const layers = $$(".sub-hero__slide", scene);

    const pager = document.createElement("div");
    pager.className = "hero-pager";
    pager.setAttribute("role", "group");
    pager.setAttribute("aria-label", "首屏背景图轮播");
    const label = document.createElement("span");
    label.className = "hero-pager__label";
    pager.appendChild(label);
    slides.forEach((slide, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `hero-pager__dot${index === 0 ? " is-active" : ""}`;
      button.setAttribute("aria-label", `切换首屏背景：${slide.label}`);
      button.setAttribute("aria-pressed", String(index === 0));
      pager.appendChild(button);
    });
    root.appendChild(pager);
    const buttons = $$(".hero-pager__dot", pager);

    const moteSeeds = [
      [8, 82, 22, -135, 15, 0], [16, 64, -18, -150, 18, 2.4],
      [24, 92, 28, -120, 16, 4.8], [38, 76, 15, -140, 19, 1.2],
      [52, 88, -24, -155, 17, 6.1], [64, 70, 20, -125, 20, 3.2],
      [74, 94, -16, -140, 15, 7.4], [84, 62, 26, -145, 18, 5.2],
      [91, 86, -20, -130, 17, 8.1], [46, 58, 12, -115, 21, 9.3]
    ];
    const motes = document.createElement("div");
    motes.className = "hero-motes";
    motes.setAttribute("aria-hidden", "true");
    motes.innerHTML = moteSeeds.map(([x, y, dx, dy, duration, delay]) =>
      `<i style="--mx:${x}%;--my:${y}%;--mdx:${dx}px;--mdy:${dy}px;--mdur:${duration}s;--mdelay:${delay}s"></i>`
    ).join("");
    root.appendChild(motes);

    let current = 0;
    let timer = 0;
    const interval = 6000;
    const showSlide = (nextIndex) => {
      current = ((nextIndex % slides.length) + slides.length) % slides.length;
      layers.forEach((layer, index) => layer.classList.toggle("is-active", index === current));
      label.textContent = slides[current].label;
      label.classList.remove("is-changing");
      void label.offsetWidth;
      label.classList.add("is-changing");
      buttons.forEach((button, index) => {
        const active = index === current;
        button.setAttribute("aria-pressed", String(active));
        button.classList.remove("is-active");
        if (active) {
          void button.offsetWidth;
          button.classList.add("is-active");
        }
      });
    };
    const schedule = () => {
      window.clearTimeout(timer);
      if (prefersReducedMotion.matches || document.hidden) return;
      timer = window.setTimeout(() => {
        showSlide(current + 1);
        schedule();
      }, interval);
    };

    buttons.forEach((button, index) => {
      button.addEventListener("click", () => {
        showSlide(index);
        schedule();
      });
    });
    document.addEventListener("visibilitychange", schedule);
    if (typeof prefersReducedMotion.addEventListener === "function") {
      prefersReducedMotion.addEventListener("change", schedule);
    }

    const content = $(".sub-hero__content", root);
    let parallaxFrame = 0;
    const updateParallax = () => {
      parallaxFrame = 0;
      if (!content) return;
      if (prefersReducedMotion.matches) {
        content.style.transform = "";
        content.style.opacity = "";
        return;
      }
      const height = root.offsetHeight || window.innerHeight;
      const scrolled = Math.max(0, Math.min(window.scrollY, height));
      content.style.transform = `translate3d(0, ${(scrolled * 0.085).toFixed(1)}px, 0)`;
      content.style.opacity = Math.max(0, 1 - scrolled / (height * 0.94)).toFixed(3);
    };
    const requestParallax = () => {
      if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateParallax);
    };
    window.addEventListener("scroll", requestParallax, { passive: true });
    if (typeof prefersReducedMotion.addEventListener === "function") {
      prefersReducedMotion.addEventListener("change", requestParallax);
    }

    showSlide(0);
    schedule();
    updateParallax();
  };

  // 全站阅读进度与返回顶部按钮。
  const initPageChrome = () => {
    const pageKey = (window.location.pathname.split("/").pop() || "index.html").replace(/\.html$/i, "");
    const pageRails = {
      index: "四时有序",
      china: "一方水土",
      films: "观物取象",
      heritage: "典籍长存",
      presentation: "设计讲解"
    };
    const pageFolios = { index: "壹", china: "贰", films: "叁", heritage: "肆", presentation: "伍" };

    const ambient = document.createElement("div");
    ambient.className = "ambient-wash";
    ambient.setAttribute("aria-hidden", "true");
    ambient.innerHTML = "<i></i><i></i><i></i>";
    document.body.prepend(ambient);

    const rail = document.createElement("aside");
    rail.className = "page-rail";
    rail.setAttribute("aria-hidden", "true");
    rail.innerHTML = `<span class="page-rail__text">${pageRails[pageKey] || pageRails.index}</span><i></i><span class="page-rail__seal">岁</span>`;
    document.body.appendChild(rail);

    const hero = $(".hero, .sub-hero");
    if (hero) {
      const folio = document.createElement("span");
      folio.className = "hero-folio";
      folio.setAttribute("aria-hidden", "true");
      folio.textContent = pageFolios[pageKey] || pageFolios.index;
      hero.appendChild(folio);
      const frame = document.createElement("span");
      frame.className = "hero-frame";
      frame.setAttribute("aria-hidden", "true");
      frame.innerHTML = "<i></i><i></i><i></i><i></i>";
      hero.appendChild(frame);
    }

    const main = $("#main");
    if (main) {
      const sections = Array.from(main.children).filter((element) => element.matches("section"));
      sections.slice(1).forEach((section, index) => {
        const previous = sections[index];
        const darkPair = previous.classList.contains("section--dark") && section.classList.contains("section--dark");
        if (darkPair) {
          previous.classList.add("has-mist-bridge-before");
          section.classList.add("has-mist-bridge");
          const bridge = document.createElement("div");
          bridge.className = "mist-bridge";
          bridge.setAttribute("aria-hidden", "true");
          bridge.innerHTML = "<span></span><span></span><span></span>";
          section.prepend(bridge);
          return;
        }
        const divider = document.createElement("div");
        divider.className = "scroll-divider";
        divider.setAttribute("aria-hidden", "true");
        divider.innerHTML = "<span>岁时</span>";
        main.insertBefore(divider, section);
      });
    }

    // 卡片跟随鼠标的柔和聚光反馈（事件委托兼容动态内容）。
    const spotlightSelector = ".complete-card, .term-card, .film-card, .source-card, .hou-term";
    document.addEventListener("pointermove", (event) => {
      const target = event.target instanceof Element ? event.target.closest(spotlightSelector) : null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
      target.style.setProperty("--my", `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
    }, { passive: true });
    document.addEventListener("pointerout", (event) => {
      const target = event.target instanceof Element ? event.target.closest(spotlightSelector) : null;
      if (target && !target.contains(event.relatedTarget)) {
        target.style.setProperty("--mx", "50%");
        target.style.setProperty("--my", "50%");
      }
    }, { passive: true });

    const backTop = document.createElement("button");
    backTop.type = "button";
    backTop.className = "back-to-top";
    backTop.setAttribute("aria-label", "返回页面顶部");
    backTop.innerHTML = '<span aria-hidden="true">↑</span><small>TOP</small>';
    document.body.appendChild(backTop);

    let frame = 0;
    const update = () => {
      frame = 0;
      backTop.classList.toggle("is-visible", window.scrollY > 520);
    };
    window.addEventListener("scroll", () => {
      if (!frame) frame = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", () => {
      if (!frame) frame = requestAnimationFrame(update);
    }, { passive: true });
    backTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
    });
    update();
  };

  /* ---------------------------------------------------------
     1. 页面公共：场景水合、导航与滚动显现
     --------------------------------------------------------- */
  scenes.hydrateScenes(document);
  $$("[data-hero-gallery]").forEach((hero) => {
    setupHeroCarousel(hero, HERO_GALLERIES[hero.dataset.heroGallery]);
  });
  initPageChrome();

  const header = $("[data-header]");
  if (header) {
    const navToggle = $("[data-nav-toggle]", header);
    const nav = $("[data-nav]", header);
    const updateHeader = () => {
      if (!header.classList.contains("is-solid")) {
        header.classList.toggle("is-scrolled", window.scrollY > 26);
      }
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    if (navToggle && nav) {
      navToggle.addEventListener("click", () => {
        const open = header.classList.toggle("nav-open");
        navToggle.setAttribute("aria-expanded", String(open));
        navToggle.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
      });
      $$("a", nav).forEach((link) => {
        link.addEventListener("click", () => {
          header.classList.remove("nav-open");
          navToggle.setAttribute("aria-expanded", "false");
          navToggle.setAttribute("aria-label", "打开导航");
        });
      });
    }
  }

  const revealItems = $$(".reveal");
  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        instance.unobserve(entry.target);
      });
    }, { threshold: .1, rootMargin: "0px 0px -35px" });
    revealItems.forEach((item) => observer.observe(item));
  }

  /* ---------------------------------------------------------
     2. 在线视频：点击后才载入 iframe，初始页面不发起远程请求
     --------------------------------------------------------- */
  const buildPlayerUrl = (bvid) =>
    `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(bvid)}&page=1&high_quality=1&danmaku=0`;

  const loadInlinePlayer = (shell, bvid, title) => {
    if (!shell || !bvid) return;
    let iframe = $("iframe.player-frame", shell);
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.className = "player-frame";
      iframe.title = title || "节气影像播放器";
      iframe.loading = "lazy";
      iframe.allow = "fullscreen; picture-in-picture; encrypted-media";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      shell.appendChild(iframe);
    }
    iframe.src = buildPlayerUrl(bvid);
    iframe.classList.add("is-ready");
    const poster = $(".player-poster", shell);
    const launch = $("[data-player-launch]", shell);
    if (poster) poster.style.opacity = "0";
    if (launch) launch.hidden = true;
    iframe.addEventListener("load", () => {
      if (poster) poster.style.display = "none";
    }, { once: true });
  };

  $$("[data-inline-player]").forEach((shell) => {
    const launch = $("[data-player-launch]", shell);
    if (!launch) return;
    launch.addEventListener("click", () => loadInlinePlayer(shell, shell.dataset.bvid, shell.dataset.title));
  });

  const modal = $("[data-player-modal]");
  if (modal) {
    const stage = $("[data-player-stage]", modal);
    const titleNode = $("[data-player-title]", modal);
    const externalLink = $("[data-player-link]", modal);
    const closeButton = $("[data-player-close]", modal);
    let lastFocused = null;

    const closePlayerModal = () => {
      if (!modal.classList.contains("is-open")) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      stage.innerHTML = "";
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus({ preventScroll: true });
    };

    const openPlayerModal = (bvid, title, url) => {
      lastFocused = document.activeElement;
      titleNode.textContent = title || "节气影像";
      externalLink.href = url || `https://www.bilibili.com/video/${bvid}/`;
      stage.innerHTML = "";
      const iframe = document.createElement("iframe");
      iframe.src = buildPlayerUrl(bvid);
      iframe.title = title || "节气影像播放器";
      iframe.allow = "fullscreen; picture-in-picture; encrypted-media";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      stage.appendChild(iframe);
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeButton.focus();
    };

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open-player]");
      if (!trigger) return;
      event.preventDefault();
      openPlayerModal(trigger.dataset.bvid, trigger.dataset.title, trigger.dataset.url);
    });

    closeButton.addEventListener("click", closePlayerModal);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closePlayerModal();
    });
    document.addEventListener("keydown", (event) => {
      if (!modal.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closePlayerModal();
        return;
      }
      if (event.key === "Tab") {
        const focusable = $$('button, a[href], iframe, [tabindex]:not([tabindex="-1"])', modal)
          .filter((element) => !element.hidden && element.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------------------------------------------------------
     3. 影像志：类型筛选
     --------------------------------------------------------- */
  const filmFilterButtons = $$("[data-film-filter]");
  const filmCards = $$("[data-film-kind]");
  if (filmFilterButtons.length && filmCards.length) {
    filmFilterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filmFilter;
        filmFilterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
        filmCards.forEach((card) => {
          const kinds = card.dataset.filmKind.split(" ");
          card.classList.toggle("is-hidden", filter !== "all" && !kinds.includes(filter));
        });
      });
    });
  }

  /* ---------------------------------------------------------
     4. 节气中国：地域切换
     --------------------------------------------------------- */
  const ATLAS_DATA = {
    mohe: {
      scene: "mohe",
      coord: "53°N",
      meta: "北纬 53° · 大寒时节 · 黑龙江漠河",
      title: "雪落林海，江河封冻",
      text: "高纬度的冬天漫长而清晰。节气在这里像一条分明的界线：白昼渐长，冰雪却仍守着山林与江面。人们在厚雪与炉火之间，耐心等待春信从更远处抵达。",
      tags: ["北国林海", "漫长冬季", "江面封冻"]
    },
    jinzhong: {
      scene: "jinzhong",
      coord: "37°N",
      meta: "北纬 37° · 岁时流转 · 山西晋中",
      title: "古城藏岁，院落里有四季",
      text: "晋中的城墙、院落与街巷围出踏实的地方生活。节令落在晒秋的谷物、檐下灯笼和田野颜色里，让北方四季显得清晰而有序。",
      tags: ["平遥古城", "晋商院落", "北方冬藏"]
    },
    jiangnan: {
      scene: "jiangnan",
      coord: "30°N",
      meta: "北纬 30° · 春水初生 · 江南水乡",
      title: "水汽先至，春在檐下",
      text: "江南的节气常从极细微处被察觉：河面薄雾、柳梢新绿、檐下细雨和一只早归的燕子。春意不喧哗，却在桥、岸与人家之间悄然铺开，温柔而持久。",
      tags: ["烟雨水巷", "柳色花信", "春茶河鲜"]
    },
    lingnan: {
      scene: "lingnan",
      coord: "25°N",
      meta: "北纬 25° · 山水岭南 · 广西桂林",
      title: "绿意常驻，夏意先行",
      text: "当北方还在春风里，岭南已先一步听见蝉声与骤雨。常绿花木、水塘与湿热空气，让四时转换不靠霜雪标记，而藏在花期、雨量和一顿时令饮食里。",
      tags: ["四季常绿", "骤雨荷塘", "花木时令"]
    }
  };

  const atlasRoot = $("[data-atlas]");
  if (atlasRoot) {
    const image = $("[data-atlas-image]", atlasRoot);
    const meta = $("[data-atlas-meta]", atlasRoot);
    const title = $("[data-atlas-title]", atlasRoot);
    const text = $("[data-atlas-text]", atlasRoot);
    const tags = $("[data-atlas-tags]", atlasRoot);
    const coord = $("[data-atlas-coord]", atlasRoot);
    let current = "mohe";
    let changeTimer = 0;

    const selectRegion = (key, immediate = false) => {
      const data = ATLAS_DATA[key];
      if (!data || (!immediate && key === current)) return;
      current = key;
      $$("[data-atlas-tab]", atlasRoot).forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.atlasTab === key)));
      const uri = scenes.getScene(data.scene, "card");
      if (immediate || prefersReducedMotion.matches) {
        image.style.backgroundImage = `url("${uri}")`;
        image.classList.remove("is-changing");
      } else {
        image.classList.add("is-changing");
        clearTimeout(changeTimer);
        changeTimer = setTimeout(() => {
          image.style.backgroundImage = `url("${uri}")`;
          requestAnimationFrame(() => image.classList.remove("is-changing"));
        }, 170);
      }
      meta.textContent = data.meta;
      title.textContent = data.title;
      text.textContent = data.text;
      tags.innerHTML = data.tags.map((tag) => `<span>${tag}</span>`).join("");
      if (coord) coord.textContent = data.coord;
    };

    $$("[data-atlas-tab]", atlasRoot).forEach((tab) => {
      tab.addEventListener("click", () => selectRegion(tab.dataset.atlasTab));
    });
    selectRegion("mohe", true);
  }

  /* ---------------------------------------------------------
     5. 节气中国：共同记录框
     照片在浏览器内压缩并以 data URL 展示；无后端，
     记录保存在当前浏览器的 localStorage 中。
     --------------------------------------------------------- */
  const recordForm = $("[data-record-form]");
  if (recordForm) {
    const STORAGE_KEY = "suishi-china-records-v1";
    const fileInput = $("[data-record-file]", recordForm);
    const preview = $("[data-upload-preview]", recordForm);
    const statusNode = $("[data-form-status]", recordForm);
    const recordGrid = $("[data-record-grid]");
    const recordCount = $("[data-record-count]");
    const termToScene = {
      lichun: "lichun", yushui: "yushui", jingzhe: "jingzhe", qingming: "qingming", guyu: "guyu",
      lixia: "lixia", xiazhi: "xiazhi", dashu: "dashu", liqiu: "liqiu", chushu: "chushu",
      bailu: "bailu", qiufen: "qiufen", shuangjiang: "shuangjiang", lidong: "lidong",
      daxue: "daxue", dongzhi: "dongzhi", dahan: "dahan"
    };
    const seedRecords = [
      { id: "seed-1", place: "浙江 · 湖州", term: "清明", title: "桑叶初展的清晨", story: "薄雾还没散，阿婆已经在院前采下今年第一把新桑叶。", scene: "jiangnan", image: "" },
      { id: "seed-2", place: "黑龙江 · 漠河", term: "大雪", title: "雪把江面写成一张白纸", story: "零下二十多度的清早，炊烟从木屋升起，林海安静得像刚刚醒来。", scene: "mohe", image: "" },
      { id: "seed-3", place: "山西 · 晋中", term: "霜降", title: "柿子红在院墙外", story: "一场薄霜之后，老院里的柿子挂成小小的红灯笼，秋就要收尾了。", scene: "loess", image: "" },
      { id: "seed-4", place: "广东 · 佛山", term: "立夏", title: "骤雨后的荷塘", story: "午后雷雨来得急，去得也快，水珠在荷叶上滚成一串透亮的夏天。", scene: "lingnan", image: "" }
    ];

    const readSaved = () => {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
      } catch (_) {
        return [];
      }
    };
    let customRecords = readSaved();

    const escapeHtml = (value) => String(value)
      .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;").replaceAll("'", "&#39;");

    const saveRecords = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(customRecords));
        return true;
      } catch (_) {
        return false;
      }
    };

    const renderRecords = () => {
      const allRecords = [...customRecords, ...seedRecords];
      recordCount.textContent = `${allRecords.length} 份记录 · ${customRecords.length} 份来自本机`;
      recordGrid.innerHTML = allRecords.map((record) => {
        const uri = record.image || scenes.getScene(record.scene || termToScene[record.term] || "lichun", "card");
        const isCustom = !record.id.startsWith("seed-");
        return `<article class="record-card">
          <div class="record-card__image" style="background-image:url('${uri}')" role="img" aria-label="${escapeHtml(record.title)}，${escapeHtml(record.place)}"></div>
          ${isCustom ? `<button class="record-card__remove" type="button" data-record-remove="${escapeHtml(record.id)}" aria-label="移除我的记录：${escapeHtml(record.title)}">×</button>` : ""}
          <div class="record-card__copy">
            <small>${escapeHtml(record.term)} · ${escapeHtml(record.place)}${isCustom ? " · 我的记录" : " · 节气样本"}</small>
            <strong>${escapeHtml(record.title)}</strong>
            <p>${escapeHtml(record.story)}</p>
          </div>
        </article>`;
      }).join("");
    };

    const compressImage = (file) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("读取图片失败"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("图片格式无法识别"));
        img.onload = () => {
          const maxWidth = 860;
          const scale = Math.min(1, maxWidth / img.naturalWidth);
          const width = Math.max(1, Math.round(img.naturalWidth * scale));
          const height = Math.max(1, Math.round(img.naturalHeight * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", .74));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    let pendingImage = "";
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        statusNode.textContent = "请选择 JPG、PNG 或 WebP 图片。";
        fileInput.value = "";
        return;
      }
      if (file.size > 12 * 1024 * 1024) {
        statusNode.textContent = "单张图片请控制在 12MB 以内。";
        fileInput.value = "";
        return;
      }
      statusNode.textContent = "正在本地整理照片…";
      try {
        pendingImage = await compressImage(file);
        preview.style.backgroundImage = `url("${pendingImage}")`;
        preview.classList.add("is-visible");
        statusNode.textContent = "照片已在本地准备好，不会上传到服务器。";
      } catch (error) {
        pendingImage = "";
        preview.classList.remove("is-visible");
        statusNode.textContent = error.message;
      }
    });

    recordForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(recordForm);
      const place = String(formData.get("place") || "").trim();
      const term = String(formData.get("term") || "").trim();
      const title = String(formData.get("title") || "").trim();
      const story = String(formData.get("story") || "").trim();
      if (!place || !term || !title || !story) {
        statusNode.textContent = "请补齐地点、节气、标题和一句记录。";
        return;
      }
      if (!pendingImage) {
        statusNode.textContent = "请先选择一张你拍摄的节气照片。";
        fileInput.focus();
        return;
      }
      const record = {
        id: `local-${Date.now()}`,
        place,
        term,
        title,
        story,
        scene: termToScene[term] || "lichun",
        image: pendingImage,
        createdAt: new Date().toISOString()
      };
      customRecords = [record, ...customRecords].slice(0, 6);
      const saved = saveRecords();
      renderRecords();
      recordForm.reset();
      pendingImage = "";
      preview.classList.remove("is-visible");
      statusNode.textContent = saved
        ? "记录已加入共同时令墙，并保存在当前浏览器。"
        : "记录已展示在共同时令墙；浏览器存储空间不足，刷新后可能不会保留。";
    });

    recordGrid.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-record-remove]");
      if (!remove) return;
      customRecords = customRecords.filter((record) => record.id !== remove.dataset.recordRemove);
      saveRecords();
      renderRecords();
      statusNode.textContent = "已移除这份本机记录。";
    });

    renderRecords();
  }
})();
