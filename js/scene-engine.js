/* =========================================================
   岁时中国 · 场景图片引擎
   供“节气中国 / 影像志 / 关于遗产”三个子页共用。
   优先返回 images/web 中已下载的网络实景图片；
   未配置实景图的场景以内联 SVG 水彩作为离线回退。
   页面运行时不访问网络。
   ========================================================= */
(() => {
  "use strict";

  const hexToRgb = (hex) => {
    const raw = hex.replace("#", "");
    return [0, 2, 4].map((offset) => parseInt(raw.slice(offset, offset + 2), 16)).join(", ");
  };

  const hashString = (text) => {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  };

  const seededRandom = (seed) => {
    let value = seed >>> 0;
    return () => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return value / 4294967296;
    };
  };

  const CLAMP = (value, min, max) => Math.min(max, Math.max(min, value));

  const PALETTES = {
    springPale: { sky: ["#fbf8ef", "#dfece8"], far: "#9eb6b5", near: "#739291", water: "#d4e2dc", plant: "#879b76", accent: "#e3beb9" },
    springRain: { sky: ["#f5f6f0", "#d7e5e3"], far: "#91aaae", near: "#648587", water: "#cbdcd9", plant: "#799478", accent: "#d9b9b1" },
    springFresh: { sky: ["#faf7ec", "#dbeae0"], far: "#9bb6a6", near: "#6d9280", water: "#d2e4da", plant: "#78996e", accent: "#e6c1b5" },
    springBright: { sky: ["#fcf8ee", "#e1ede2"], far: "#a4b9a5", near: "#79947a", water: "#d6e5d8", plant: "#8a9d6c", accent: "#e7beb6" },
    summerJade: { sky: ["#f4f8ee", "#d4eae2"], far: "#87ada2", near: "#4f8c7d", water: "#c6e1da", plant: "#4f896a", accent: "#e6aaa9" },
    summerDeep: { sky: ["#f1f7ef", "#cde8e3"], far: "#7da9a3", near: "#3e857e", water: "#b8ddd8", plant: "#377b62", accent: "#e7a7a4" },
    summerGold: { sky: ["#fbf7e9", "#d9eae1"], far: "#91afa0", near: "#5d8c77", water: "#cfe3d7", plant: "#7f9861", accent: "#d6ab5e" },
    autumnClear: { sky: ["#faf4e7", "#dce6e6"], far: "#93a9ad", near: "#667f84", water: "#ccdad9", plant: "#b69f66", accent: "#d3aa5c" },
    autumnGold: { sky: ["#fbf3e2", "#e5e4d5"], far: "#a4aaa0", near: "#7c857b", water: "#d4dbd2", plant: "#b99b58", accent: "#c88452" },
    autumnMist: { sky: ["#f5f2e8", "#dbe2df"], far: "#9ca8a4", near: "#707f7e", water: "#cfd9d6", plant: "#ac9868", accent: "#c8975b" },
    winterBlue: { sky: ["#f7f6f1", "#dce7ed"], far: "#98abb7", near: "#6d8797", water: "#cedde4", plant: "#7d958e", accent: "#c6aa74" },
    winterDeep: { sky: ["#f6f5ef", "#d4e1e9"], far: "#8da3b1", near: "#617c8e", water: "#c4d7e0", plant: "#718b8b", accent: "#c5a66e" },
    winterWarm: { sky: ["#faf7ed", "#e1e7e6"], far: "#a0abb0", near: "#768a95", water: "#d4dfe2", plant: "#8a988f", accent: "#c9905e" }
  };

  const scene = (palette, motifs, weather = "mist") => ({
    ...PALETTES[palette],
    motifs,
    weather
  });

  // 子页所需场景（与首页采用同一套视觉语法）
  const TERMS = {
    lichun: {
      slug: "lichun", name: "立春", season: "spring", theme: "#739781", gold: "#c7a45d",
      scene: scene("springPale", ["willow", "blossom", "village", "swallows", "reeds", "egrets"], "mist")
    },
    yushui: {
      slug: "yushui", name: "雨水", season: "spring", theme: "#6d9492", gold: "#bea56a",
      scene: scene("springRain", ["rain", "willow", "blossom", "village", "egrets", "fields"], "rain")
    },
    jingzhe: {
      slug: "jingzhe", name: "惊蛰", season: "spring", theme: "#78976f", gold: "#c7a45a",
      scene: scene("springFresh", ["rain", "blossom", "swallows", "village", "fields"], "rain")
    },
    qingming: {
      slug: "qingming", name: "清明", season: "spring", theme: "#78968a", gold: "#ccb36c",
      scene: scene("springRain", ["rain", "willow", "blossom", "village", "egrets", "fields"], "mist")
    },
    guyu: {
      slug: "guyu", name: "谷雨", season: "spring", theme: "#78916c", gold: "#c89f61",
      scene: scene("springFresh", ["rain", "fields", "blossom", "willow", "village", "egrets"], "rain")
    },
    lixia: {
      slug: "lixia", name: "立夏", season: "summer", theme: "#5f9484", gold: "#c7a45e",
      scene: scene("summerJade", ["sun", "clouds", "lotus", "bamboo", "egrets", "village"], "clear")
    },
    xiazhi: {
      slug: "xiazhi", name: "夏至", season: "summer", theme: "#4f9187", gold: "#d0ab57",
      scene: scene("summerDeep", ["sun", "clouds", "lotus", "bamboo", "egrets"], "clear")
    },
    dashu: {
      slug: "dashu", name: "大暑", season: "summer", theme: "#43887b", gold: "#d3a44d",
      scene: scene("summerDeep", ["sun", "clouds", "rain", "lotus", "bamboo", "egrets"], "rain")
    },
    liqiu: {
      slug: "liqiu", name: "立秋", season: "autumn", theme: "#8a916f", gold: "#c8a65f",
      scene: scene("autumnClear", ["clouds", "reeds", "geese", "leaves", "village", "fields"], "clear")
    },
    chushu: {
      slug: "chushu", name: "处暑", season: "autumn", theme: "#a39a45", gold: "#d4ae54",
      scene: scene("autumnClear", ["sun", "clouds", "reeds", "egrets", "geese", "village"], "clear")
    },
    bailu: {
      slug: "bailu", name: "白露", season: "autumn", theme: "#879282", gold: "#c9a860",
      scene: scene("autumnClear", ["reeds", "egrets", "village", "leaves", "geese"], "mist")
    },
    qiufen: {
      slug: "qiufen", name: "秋分", season: "autumn", theme: "#9a916b", gold: "#cfa95a",
      scene: scene("autumnGold", ["sun", "clouds", "geese", "fields", "village", "leaves"], "clear")
    },
    shuangjiang: {
      slug: "shuangjiang", name: "霜降", season: "autumn", theme: "#9b8265", gold: "#c69352",
      scene: scene("autumnGold", ["persimmon", "leaves", "village", "geese", "reeds"], "frost")
    },
    lidong: {
      slug: "lidong", name: "立冬", season: "winter", theme: "#748a91", gold: "#c8a76a",
      scene: scene("winterBlue", ["village", "pines", "geese", "leaves", "reeds", "snowflakes"], "mist")
    },
    daxue: {
      slug: "daxue", name: "大雪", season: "winter", theme: "#718795", gold: "#c8b184",
      scene: scene("winterDeep", ["snowflakes", "snow", "pines", "roofs", "village"], "snow")
    },
    dongzhi: {
      slug: "dongzhi", name: "冬至", season: "winter", theme: "#738894", gold: "#c9ab6c",
      scene: scene("winterBlue", ["sun", "snow", "pines", "roofs", "village", "snowflakes"], "clear")
    },
    dahan: {
      slug: "dahan", name: "大寒", season: "winter", theme: "#6e8493", gold: "#c3a168",
      scene: scene("winterDeep", ["sun", "snow", "pines", "roofs", "village", "snowflakes"], "clear")
    },
    mohe: {
      slug: "atlas-mohe", name: "漠河", season: "winter", theme: "#718795", gold: "#c8b184",
      scene: scene("winterDeep", ["sun", "snow", "snowflakes", "pines", "roofs", "village"], "snow")
    },
    jinzhong: {
      slug: "atlas-jinzhong", name: "晋中", season: "winter", theme: "#8b816c", gold: "#c79a55",
      scene: scene("winterWarm", ["sun", "clouds", "snow", "roofs", "village", "pines", "fields"], "snow")
    },
    jiangnan: {
      slug: "atlas-jiangnan", name: "江南", season: "spring", theme: "#78968a", gold: "#ccb36c",
      scene: scene("springPale", ["willow", "blossom", "village", "egrets", "reeds", "swallows", "fields"], "mist")
    },
    lingnan: {
      slug: "atlas-lingnan", name: "岭南", season: "summer", theme: "#5f9484", gold: "#c7a45e",
      scene: scene("summerJade", ["sun", "clouds", "rain", "bamboo", "lotus", "egrets", "village"], "rain")
    },
    loess: {
      slug: "atlas-loess", name: "黄土高原", season: "autumn", theme: "#a08c64", gold: "#c89a52",
      scene: scene("autumnGold", ["sun", "clouds", "fields", "persimmon", "village", "geese"], "clear")
    },
    plateau: {
      slug: "atlas-plateau", name: "云贵高原", season: "spring", theme: "#7a927c", gold: "#c6a55c",
      scene: scene("springFresh", ["clouds", "fields", "blossom", "bamboo", "village", "egrets"], "mist")
    },
    "farmer-field": {
      slug: "farmer-field", name: "农人眼里的节气", season: "autumn", theme: "#9a916b", gold: "#cfa95a",
      scene: scene("autumnGold", ["sun", "clouds", "fields", "wheat", "village", "geese", "reeds"], "clear")
    },
    "film-feature": {
      slug: "film-feature", name: "七十二候", season: "spring", theme: "#6f9388", gold: "#c9a45f",
      scene: scene("springPale", ["sun", "clouds", "willow", "blossom", "village", "egrets", "reeds"], "mist")
    },
    "heritage-scholar": {
      slug: "heritage-scholar", name: "文献里的节气", season: "autumn", theme: "#958867", gold: "#c7a15a",
      scene: scene("autumnMist", ["clouds", "reeds", "geese", "village", "chrysanthemum", "leaves"], "mist")
    }
  };

  // 从网络检索后下载到 images/web 的本地实景图片；场景键与图片一一映射。
  const PHOTOS = {
    lichun: "images/web/jiangnan-wuzhen.jpg",
    yushui: "images/web/jiangnan-wuzhen.jpg",
    jingzhe: "images/web/jiangnan-wuzhen.jpg",
    qingming: "images/web/jiangnan-wuzhen.jpg",
    guyu: "images/web/autumn-terrace.jpg",
    lixia: "images/web/guilin.jpg",
    xiazhi: "images/web/summer-lotus.jpg",
    dashu: "images/web/summer-lotus.jpg",
    liqiu: "images/web/autumn-lake.jpg",
    chushu: "images/web/picsum-1044.jpg",
    bailu: "images/web/picsum-1021.jpg",
    qiufen: "images/web/autumn-terrace.jpg",
    shuangjiang: "images/web/picsum-1044.jpg",
    lidong: "images/web/winter-street.jpg",
    daxue: "images/web/winter-snow.jpg",
    dongzhi: "images/web/winter-street.jpg",
    dahan: "images/web/picsum-1036.jpg",
    mohe: "images/web/winter-snow.jpg",
    jinzhong: "images/web/pingyao.jpg",
    jiangnan: "images/web/jiangnan-wuzhen.jpg",
    lingnan: "images/web/guilin.jpg",
    loess: "images/web/loess.jpg",
    plateau: "images/web/alpine-lake.jpg",
    "atlas-mohe": "images/web/winter-snow.jpg",
    "atlas-jinzhong": "images/web/pingyao.jpg",
    "atlas-jiangnan": "images/web/jiangnan-wuzhen.jpg",
    "atlas-lingnan": "images/web/guilin.jpg",
    "atlas-loess": "images/web/loess.jpg",
    "atlas-plateau": "images/web/alpine-lake.jpg",
    "farmer-field": "images/web/farmer.jpg",
    "film-feature": "images/web/picsum-1018.jpg",
    "heritage-scholar": "images/web/picsum-1021.jpg"
  };

  const cache = new Map();
  const svgDataUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s{2,}/g, " ").trim())}`;

  const mountainPath = (random, baseY, amplitude, peaks = 7) => {
    const points = [];
    const segment = 1340 / peaks;
    for (let i = 0; i <= peaks; i += 1) {
      const x = -70 + i * segment;
      const peakWave = Math.sin((i + 0.65) * 2.1) * amplitude;
      const irregular = (random() - 0.5) * amplitude * 1.15;
      const y = baseY - Math.abs(peakWave) * 0.62 - irregular;
      points.push({ x, y });
    }
    let d = `M -80 790 L ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1];
      const next = points[i];
      const c1x = prev.x + segment * 0.42;
      const c1y = prev.y + (random() - 0.5) * amplitude * 0.7;
      const c2x = next.x - segment * 0.42;
      const c2y = next.y + (random() - 0.5) * amplitude * 0.45;
      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
    }
    return `${d} L 1280 790 Z`;
  };

  const reedGroup = (random, colors, variant, side = "left") => {
    const isBg = variant === "bg";
    const count = side === "left" ? (isBg ? 20 : 16) : 9;
    const mirror = side === "left" ? 1 : -1;
    const origin = side === "left" ? -12 : 1212;
    const parts = ['<g opacity=".9">'];
    for (let i = 0; i < count; i += 1) {
      const baseX = origin + mirror * (i * (isBg ? 14 : 11) + random() * 20);
      const reach = (isBg ? 190 : 150) + random() * (isBg ? 150 : 125) + i * 2.2;
      const lean = reach * (0.62 + random() * 0.46);
      const tipX = baseX + mirror * lean;
      const tipY = 735 - (220 + random() * 150 + i * 4);
      const midX = baseX + mirror * lean * 0.26;
      const midY = (735 + tipY) * 0.5 + 16;
      const stemColor = i % 4 === 0 ? colors.gold : colors.plant;
      parts.push(`<path d="M ${baseX.toFixed(1)} 748 Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}" fill="none" stroke="${stemColor}" stroke-width="${(1 + random() * 1.25).toFixed(1)}" stroke-linecap="round" opacity="${(0.55 + random() * 0.28).toFixed(2)}"/>`);
      if (i % 2 === 0) {
        const sx = baseX + mirror * lean * 0.34;
        const sy = midY + 22;
        parts.push(`<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${(sx + mirror * 22).toFixed(1)} ${(sy - 36).toFixed(1)} ${(sx + mirror * (50 + random() * 40)).toFixed(1)} ${(sy - 38 + random() * 32).toFixed(1)}" fill="none" stroke="${colors.plant}" stroke-width="3.2" stroke-linecap="round" opacity=".32"/>`);
      }
      const plumeColor = i % 3 === 0 ? colors.accent : colors.gold;
      parts.push(`<ellipse cx="${(tipX + mirror * 11).toFixed(1)}" cy="${(tipY - 10).toFixed(1)}" rx="${(12 + random() * 8).toFixed(1)}" ry="${(4 + random() * 2.5).toFixed(1)}" fill="${plumeColor}" opacity="${(0.30 + random() * 0.25).toFixed(2)}" transform="rotate(${(mirror * (-28 - random() * 16)).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)})"/>`);
      parts.push(`<ellipse cx="${(tipX + mirror * 21).toFixed(1)}" cy="${(tipY - 16).toFixed(1)}" rx="${(8 + random() * 5).toFixed(1)}" ry="${(3.4 + random() * 2).toFixed(1)}" fill="${plumeColor}" opacity="${(0.24 + random() * 0.22).toFixed(2)}" transform="rotate(${(mirror * -34).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)})"/>`);
    }
    parts.push("</g>");
    return parts.join("");
  };

  const willowGroup = (random, colors, variant) => {
    const isBg = variant === "bg";
    const parts = ['<g opacity=".72"><path d="M -35 92 C 116 62, 240 74, 370 116" fill="none" stroke="#78857b" stroke-width="4.5" stroke-linecap="round" opacity=".55"/><path d="M 65 76 C 84 145, 97 205, 88 302" fill="none" stroke="#7d8b7e" stroke-width="2.3" opacity=".55"/>'];
    for (let i = 0; i < (isBg ? 14 : 11); i += 1) {
      const sx = 18 + i * 25 + random() * 12;
      const sy = 77 + Math.sin(i * 0.5) * 18 + random() * 14;
      const drop = (isBg ? 150 : 115) + random() * 130;
      const sway = (random() - 0.5) * 48;
      parts.push(`<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${(sx + sway * 0.4).toFixed(1)} ${(sy + drop * 0.52).toFixed(1)} ${(sx + sway).toFixed(1)} ${(sy + drop).toFixed(1)}" fill="none" stroke="#7f9781" stroke-width="1.5" stroke-linecap="round" opacity=".62"/>`);
      for (let j = 0; j < 4; j += 1) {
        const ly = sy + drop * (0.28 + j * 0.18);
        const lx = sx + sway * (0.28 + j * 0.18) + (j % 2 ? 5 : -5);
        parts.push(`<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="7" ry="2.4" fill="${j % 3 === 0 ? colors.accent : colors.plant}" opacity="${(0.42 + random() * 0.25).toFixed(2)}" transform="rotate(${j % 2 ? 38 : -38} ${lx.toFixed(1)} ${ly.toFixed(1)})"/>`);
      }
    }
    return `${parts.join("")}</g>`;
  };

  const blossomGroup = (random, colors, variant) => {
    const isBg = variant === "bg";
    const parts = [`<g transform="translate(${isBg ? 1170 : 1115} ${isBg ? 125 : 92}) scale(-1 1)" opacity=".82"><path d="M 0 0 C -72 30, -130 48, -194 96 C -236 128, -276 126, -320 164" fill="none" stroke="#839085" stroke-width="5" stroke-linecap="round" opacity=".58"/><path d="M -116 54 C -110 90, -126 115, -152 148 M -225 112 C -192 134, -172 164, -158 196" fill="none" stroke="#859287" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>`];
    for (let i = 0; i < (isBg ? 38 : 30); i += 1) {
      const t = random();
      let x;
      let y;
      if (i % 3 === 0) { x = -112 - random() * 38; y = 58 + random() * 84; }
      else if (i % 3 === 1) { x = -182 - random() * 48; y = 102 + random() * 76; }
      else { x = -t * 300; y = t * 130 + 10 + random() * 25; }
      const radius = 3.5 + random() * 5.2;
      parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(1)}" fill="${i % 4 === 0 ? "#fff8f0" : colors.accent}" opacity="${(0.48 + random() * 0.3).toFixed(2)}"/>`);
    }
    return `${parts.join("")}</g>`;
  };

  const birdShape = (type, x, y, scale, rotate = 0, color = "#5f706c") => {
    if (type === "swallow") return `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})" opacity=".76"><path d="M -24 6 Q -11 -4 0 2 Q 10 -8 24 -5 Q 11 0 4 8 L 0 5 L -5 11 Q -13 3 -24 6Z" fill="${color}"/></g>`;
    if (type === "goose") return `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})" opacity=".68"><path d="M -23 3 Q -10 -11 0 -2 Q 10 -13 24 -6 Q 10 -6 2 4 L 0 1 L -4 7 Q -12 -3 -23 3Z" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})"><path d="M -31 9 C -25 -10, 2 -19, 26 -5 C 16 8, -8 17, -31 9Z" fill="#fffdf7" stroke="#9caaa6" stroke-width="1.2" opacity=".96"/><path d="M -4 -6 C -28 -28, -34 -5, -13 10 M 2 -5 C 22 -30, 38 -10, 18 7" fill="#fffaf2" stroke="#a2afab" stroke-width="1.15" opacity=".92"/><path d="M 21 -1 C 35 -8, 24 -23, 38 -25 C 45 -26, 47 -20, 43 -18" fill="none" stroke="#fffdf8" stroke-width="4.4" stroke-linecap="round"/><path d="M 43 -22 L 59 -18 L 44 -17Z" fill="#c5a05e"/><circle cx="41" cy="-22" r="1.35" fill="#5d716d"/><path d="M -9 13 L -15 28 M 4 12 L 3 29" stroke="#7f918c" stroke-width="1.2" stroke-linecap="round"/></g>`;
  };

  const villageGroup = (random, colors, variant, snowy, isBg) => {
    const x = isBg ? 842 : 716 + random() * 110;
    const y = isBg ? 456 : 420 + random() * 15;
    const roof = snowy ? "#eef1ef" : "#63777b";
    const roofShade = snowy ? "#cbd8de" : "#53696e";
    const wall = snowy ? "#f7f4ec" : "#f5f0e5";
    const parts = [`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" opacity=".9">`, `<g opacity=".46"><circle cx="157" cy="12" r="24" fill="${snowy ? "#8197a3" : colors.plant}"/><circle cx="180" cy="3" r="31" fill="${snowy ? "#95a9b2" : colors.plant}"/><circle cx="204" cy="18" r="21" fill="${snowy ? "#7c929f" : colors.plant}"/></g>`, `<path d="M -6 58 L -6 112 L 88 112 L 88 58Z" fill="${wall}"/>`, `<path d="M -24 62 L 41 14 L 106 62 Q 42 52 -24 62Z" fill="${roof}"/>`, `<path d="M -11 55 Q 38 32 93 55" fill="none" stroke="${roofShade}" stroke-width="2.5" opacity=".75"/>`, '<rect x="30" y="78" width="18" height="21" rx="1.5" fill="#dfb36c" opacity=".76"/><path d="M39 78v21M30 88.5h18" stroke="#6f807c" stroke-width="1" opacity=".5"/><path d="M 82 75 L 82 112 L 142 112 L 142 75Z" fill="#f5f0e5" opacity=".94"/><path d="M 72 77 L 112 46 L 151 77 Q 111 71 72 77Z" fill="' + roofShade + '"/><rect x="105" y="88" width="13" height="17" rx="1" fill="#d9ac65" opacity=".65"/><path d="M -64 112 C 0 109, 127 114, 206 107" fill="none" stroke="#6f807c" stroke-width="2" opacity=".35"/><path d="M 18 112v19M 51 112v20M 74 112v18" stroke="#6f807c" stroke-width="2" opacity=".34"/><path d="M 5 124h80" stroke="#6f807c" stroke-width="2" opacity=".28"/>', `<g fill="${snowy ? "#748d9b" : colors.plant}" opacity=".5"><ellipse cx="-27" cy="74" rx="25" ry="34"/><ellipse cx="-48" cy="90" rx="18" ry="23"/></g><path d="M -29 116 C -29 98, -28 86, -26 68" fill="none" stroke="#6f7f77" stroke-width="2.3" opacity=".5"/></g>`];
    return parts.join("");
  };

  const pineGroup = (random, variant) => {
    const isBg = variant === "bg";
    const parts = ['<g opacity=".78">'];
    for (let i = 0; i < 3; i += 1) {
      const x = 1082 + (i - 1) * 42 + (random() - 0.5) * 18;
      const top = 320 + i * 36 + random() * 20;
      const scale = isBg ? 1.05 : 0.92;
      parts.push(`<g transform="translate(${x.toFixed(1)} ${top.toFixed(1)}) scale(${scale})"><path d="M 0 -16 L 0 176" stroke="#6e807b" stroke-width="4" stroke-linecap="round"/><path d="M 0 -11 L -45 46 L -18 45 L -64 101 L -27 99 L -78 158 L 78 158 L 27 99 L 64 101 L 18 45 L 45 46 Z" fill="#647f80" opacity=".72"/><path d="M -43 47 Q -17 36 12 46 M -60 101 Q -15 86 34 100 M -73 156 Q 0 137 72 156" fill="none" stroke="#f1f4f0" stroke-width="5" stroke-linecap="round" opacity=".88"/></g>`);
    }
    return `${parts.join("")}</g>`;
  };

  const lotusGroup = (random, colors, variant) => {
    const isBg = variant === "bg";
    const parts = ['<g opacity=".86">'];
    const pads = [
      { x: isBg ? 945 : 900, y: 612, rx: 76, ry: 22 },
      { x: isBg ? 1065 : 1020, y: 648, rx: 92, ry: 25 },
      { x: isBg ? 855 : 810, y: 670, rx: 56, ry: 17 }
    ];
    pads.forEach((pad, index) => parts.push(`<ellipse cx="${pad.x}" cy="${pad.y}" rx="${pad.rx}" ry="${pad.ry}" fill="${colors.plant}" opacity="${0.26 + index * 0.05}"/>`));
    for (let i = 0; i < 4; i += 1) {
      const x = (isBg ? 865 : 820) + i * 58 + random() * 20;
      const y = 574 + (i % 2) * 30 + random() * 12;
      parts.push(`<path d="M ${x.toFixed(1)} ${(y + 70).toFixed(1)} Q ${(x - 6).toFixed(1)} ${(y + 30).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="#678876" stroke-width="2" opacity=".48"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" opacity=".84"><ellipse cx="0" cy="-4" rx="8" ry="18" fill="${colors.accent}" transform="rotate(-28)"/><ellipse cx="0" cy="-4" rx="8" ry="18" fill="#efd0c6"/><ellipse cx="0" cy="-4" rx="8" ry="18" fill="${colors.accent}" transform="rotate(28)"/></g>`);
    }
    return `${parts.join("")}</g>`;
  };

  const bambooGroup = (random, colors, variant) => {
    const isBg = variant === "bg";
    const parts = ['<g opacity=".68">'];
    const origin = isBg ? 1162 : 1130;
    for (let i = 0; i < 5; i += 1) {
      const x = origin - i * 19 - random() * 12;
      const top = 240 + random() * 88;
      parts.push(`<path d="M ${x.toFixed(1)} 742 C ${(x - 8).toFixed(1)} 560, ${(x + 20).toFixed(1)} 420, ${(x - 18).toFixed(1)} ${top.toFixed(1)}" fill="none" stroke="#568373" stroke-width="${(4.4 - i * .42).toFixed(1)}" stroke-linecap="round" opacity=".66"/>`);
      for (let n = 0; n < 5; n += 1) {
        const ny = 690 - n * (64 + i * 3);
        const nx = x - 5 + n * 4;
        parts.push(`<path d="M ${(nx - 2).toFixed(1)} ${ny.toFixed(1)} l ${(n % 2 ? -1 : 1) * (32 + random() * 22)} ${(-14 - random() * 10).toFixed(1)}" fill="none" stroke="#5e8975" stroke-width="1.4" opacity=".62"/><ellipse cx="${(nx - 24).toFixed(1)}" cy="${(ny - 30).toFixed(1)}" rx="24" ry="4.2" fill="${colors.plant}" opacity=".44" transform="rotate(${n % 2 ? -24 : 24} ${(nx - 20).toFixed(1)} ${(ny - 26).toFixed(1)})"/>`);
      }
    }
    return `${parts.join("")}</g>`;
  };

  const fieldGroup = (colors, golden = false) => {
    const main = golden ? "#c5a55d" : colors.plant;
    const light = golden ? "#dfc47e" : "#9fb58a";
    return `<g opacity=".5"><path d="M -30 566 C 150 512, 320 530, 510 594 C 368 620, 138 610, -30 642Z" fill="${main}"/><path d="M -20 628 C 156 576, 320 596, 448 652 C 278 680, 112 676, -20 704Z" fill="${light}"/><path d="M 1208 555 C 1030 528, 894 556, 764 610 C 928 621, 1080 604, 1218 635Z" fill="${light}"/><path d="M 1220 624 C 1072 594, 928 614, 818 664 C 966 674, 1104 670, 1220 702Z" fill="${main}"/><path d="M -20 594 C 142 550, 306 562, 475 607 M -16 664 C 140 620, 268 630, 409 668 M 1214 588 C 1058 560, 906 584, 797 625 M 1216 658 C 1084 630, 962 642, 849 681" fill="none" stroke="#f9f6e9" stroke-width="2" opacity=".36"/></g>`;
  };

  const wheatGroup = (random, colors, variant) => {
    const isBg = variant === "bg";
    const parts = ['<g opacity=".72">'];
    for (let i = 0; i < (isBg ? 22 : 18); i += 1) {
      const x = -8 + i * 18 + random() * 8;
      const top = 560 + random() * 86;
      const bend = (random() - 0.5) * 38;
      parts.push(`<path d="M ${x.toFixed(1)} 752 Q ${(x + bend * .25).toFixed(1)} ${((752 + top) / 2).toFixed(1)} ${(x + bend).toFixed(1)} ${top.toFixed(1)}" fill="none" stroke="#8e9a67" stroke-width="1.7" opacity=".7"/>`);
      for (let j = 0; j < 5; j += 1) {
        const gy = top + j * 9;
        const gx = x + bend * (1 - j * .08);
        parts.push(`<ellipse cx="${(gx - 3.5).toFixed(1)}" cy="${gy.toFixed(1)}" rx="3.1" ry="6.1" fill="${colors.gold}" opacity=".68" transform="rotate(-24 ${gx.toFixed(1)} ${gy.toFixed(1)})"/><ellipse cx="${(gx + 3.5).toFixed(1)}" cy="${(gy + 3).toFixed(1)}" rx="3.1" ry="6.1" fill="${colors.gold}" opacity=".62" transform="rotate(24 ${gx.toFixed(1)} ${gy.toFixed(1)})"/>`);
      }
    }
    return `${parts.join("")}</g>`;
  };

  const branchAccentGroup = (random, colors, type, variant) => {
    const isBg = variant === "bg";
    const parts = [`<g transform="translate(1115 ${type === "persimmon" ? 122 : 136})" opacity=".82"><path d="M 8 -16 C -54 16, -112 44, -168 74 C -216 100, -256 128, -292 176" fill="none" stroke="#768481" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="M -89 42 C -72 78, -80 106, -96 144 M -181 82 C -156 108, -144 138, -134 176" fill="none" stroke="#778683" stroke-width="2.5" stroke-linecap="round" opacity=".58"/>`];
    for (let i = 0; i < (isBg ? 15 : 12); i += 1) {
      const x = -32 - random() * 235;
      const y = 18 + (-x) * 0.45 + (random() - .5) * 64;
      if (type === "persimmon") {
        const r = 8 + random() * 8;
        parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${i % 3 === 0 ? "#d49a57" : "#c9834a"}" opacity="${(0.65 + random() * .2).toFixed(2)}"/>`);
      } else {
        const r = 4.2 + random() * 4.1;
        for (let p = 0; p < 5; p += 1) {
          const a = (Math.PI * 2 * p) / 5;
          parts.push(`<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${(r * .72).toFixed(1)}" fill="${i % 3 === 0 ? "#f4e7e2" : "#d9a6ad"}" opacity=".72"/>`);
        }
        parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * .42).toFixed(1)}" fill="${colors.gold}" opacity=".8"/>`);
      }
    }
    return `${parts.join("")}</g>`;
  };

  const chrysanthemumGroup = (colors, variant) => {
    const isBg = variant === "bg";
    const parts = ['<g opacity=".8">'];
    const bases = isBg ? [{ x: 1050, y: 604 }, { x: 1104, y: 648 }, { x: 990, y: 672 }] : [{ x: 1016, y: 590 }, { x: 1076, y: 634 }, { x: 956, y: 660 }];
    bases.forEach((base, index) => {
      const radius = 17 + index * 1.5;
      parts.push(`<g transform="translate(${base.x} ${base.y})"><path d="M 0 12 Q 3 54 -15 90" fill="none" stroke="#778a78" stroke-width="2.2" opacity=".58"/>`);
      for (let p = 0; p < 12; p += 1) {
        const angle = (Math.PI * 2 * p) / 12 + index;
        const cx = Math.cos(angle) * radius * .62;
        const cy = Math.sin(angle) * radius * .62;
        parts.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(radius * .54).toFixed(1)}" ry="${(radius * .22).toFixed(1)}" fill="${p % 3 === 0 ? "#f3d68d" : "#d7ae58"}" opacity=".68" transform="rotate(${(angle * 180 / Math.PI).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
      }
      parts.push(`<circle r="${(radius * .24).toFixed(1)}" fill="#b78943" opacity=".8"/></g>`);
    });
    return `${parts.join("")}</g>`;
  };

  const buildSvg = (term, variant) => {
    const config = { ...term.scene, gold: term.gold || "#c7a35d" };
    const isBg = variant === "bg";
    const random = seededRandom(hashString(`${term.slug}:${variant}`));
    const offset = isBg ? 28 : 0;
    const waterTop = (isBg ? 548 : 526) + offset * 0.25;
    const motifs = new Set(config.motifs || []);
    const parts = [
      '<rect width="1200" height="750" fill="url(#sky)"/>',
      `<ellipse cx="${isBg ? 790 : 705}" cy="${isBg ? 198 : 162}" rx="410" ry="210" fill="#fffdf7" opacity=".34" filter="url(#cloudBlur)"/>`
    ];

    if (motifs.has("sun")) {
      const sx = term.slug === "dongzhi" || term.slug === "dahan" ? 914 : 892;
      const sy = term.slug === "dongzhi" ? 230 : 154;
      parts.push(`<g opacity="${isBg ? .62 : .76}"><circle cx="${sx}" cy="${sy}" r="82" fill="${config.accent}" opacity=".12" filter="url(#cloudBlur)"/><circle cx="${sx}" cy="${sy}" r="39" fill="#f5e6bd" opacity=".74"/><circle cx="${sx}" cy="${sy}" r="28" fill="#fbf2d7" opacity=".86"/></g>`);
    }
    if (motifs.has("clouds") || config.weather === "mist" || isBg) {
      const cy = isBg ? 228 : 190;
      parts.push(`<g fill="#fffdf8" opacity="${isBg ? .32 : .44}" filter="url(#cloudBlur)"><ellipse cx="600" cy="${cy}" rx="168" ry="34"/><ellipse cx="692" cy="${cy - 18}" rx="98" ry="28"/><ellipse cx="1030" cy="${cy + 54}" rx="140" ry="30"/><ellipse cx="240" cy="${cy + 82}" rx="125" ry="24"/></g>`);
    }
    if (motifs.has("rain")) {
      parts.push('<g stroke="#89a7a6" stroke-width="1.3" stroke-linecap="round" opacity=".26">');
      for (let i = 0; i < 34; i += 1) {
        const x = random() * 1240 - 20;
        const y = 70 + random() * 420;
        parts.push(`<path d="M ${x.toFixed(1)} ${y.toFixed(1)} l -8 ${(15 + random() * 34).toFixed(1)}"/>`);
      }
      parts.push("</g>");
    }

    parts.push(`<path d="${mountainPath(random, 344 + offset, 88, 7)}" fill="${config.far}" opacity=".40" filter="url(#farBlur)"/>`);
    parts.push(`<path d="${mountainPath(random, 416 + offset, 76, 8)}" fill="${config.far}" opacity=".55" filter="url(#midBlur)"/>`);
    parts.push(`<path d="${mountainPath(random, 474 + offset, 62, 7)}" fill="${config.near}" opacity=".48" filter="url(#nearBlur)"/>`);
    parts.push(`<g fill="#fffdf8" opacity="${isBg ? ".54" : ".42"}" filter="url(#mistBlur)"><ellipse cx="320" cy="${486 + offset}" rx="420" ry="48"/><ellipse cx="882" cy="${478 + offset}" rx="390" ry="42"/><ellipse cx="610" cy="${512 + offset}" rx="520" ry="34"/></g>`);
    parts.push(`<path d="M -40 ${waterTop.toFixed(1)} C 180 ${(waterTop - 12).toFixed(1)}, 340 ${(waterTop + 12).toFixed(1)}, 586 ${(waterTop + 3).toFixed(1)} C 820 ${(waterTop - 8).toFixed(1)}, 1038 ${(waterTop + 9).toFixed(1)}, 1240 ${(waterTop - 3).toFixed(1)} L 1240 770 L -40 770 Z" fill="url(#water)"/>`);
    parts.push(`<path d="M -30 ${(waterTop + 15).toFixed(1)} C 220 ${(waterTop + 3).toFixed(1)}, 380 ${(waterTop + 23).toFixed(1)}, 610 ${(waterTop + 13).toFixed(1)} C 832 ${(waterTop + 4).toFixed(1)}, 1010 ${(waterTop + 21).toFixed(1)}, 1230 ${(waterTop + 10).toFixed(1)}" fill="none" stroke="#fffdf6" stroke-width="3" opacity=".28"/>`);
    for (let i = 0; i < 9; i += 1) {
      const y = waterTop + 36 + i * 18 + random() * 8;
      const x1 = 140 + random() * 440;
      const x2 = 590 + random() * 430;
      parts.push(`<path d="M ${x1.toFixed(1)} ${y.toFixed(1)} Q ${((x1 + x2) / 2).toFixed(1)} ${(y + (random() - .5) * 8).toFixed(1)} ${x2.toFixed(1)} ${(y + 1).toFixed(1)}" fill="none" stroke="${config.near}" stroke-width="1.2" stroke-linecap="round" opacity="${(.09 + random() * .10).toFixed(2)}"/>`);
    }

    if (motifs.has("fields")) parts.push(fieldGroup(config, term.season === "autumn"));
    if (motifs.has("wheat")) parts.push(wheatGroup(random, config, variant));
    if (motifs.has("village") || motifs.has("roofs")) parts.push(villageGroup(random, config, variant, term.season === "winter" && motifs.has("roofs"), isBg));
    if (motifs.has("pines")) parts.push(pineGroup(random, variant));
    if (motifs.has("lotus")) parts.push(lotusGroup(random, config, variant));
    if (motifs.has("bamboo")) parts.push(bambooGroup(random, config, variant));
    if (motifs.has("willow")) parts.push(willowGroup(random, config, variant));
    if (motifs.has("blossom")) parts.push(blossomGroup(random, config, variant));
    if (motifs.has("persimmon")) parts.push(branchAccentGroup(random, config, "persimmon", variant));
    if (motifs.has("chrysanthemum")) parts.push(chrysanthemumGroup(config, variant));

    if (motifs.has("egrets")) {
      const birds = isBg ? [[868, 155, 1.13, -12], [992, 108, .88, -4], [1088, 188, .72, 8]] : [[834, 140, 1.06, -10], [964, 96, .82, -3], [1052, 172, .66, 8]];
      birds.forEach(([x, y, scale, rotate]) => parts.push(birdShape("egret", x, y, scale, rotate)));
    }
    if (motifs.has("geese")) {
      const bx = isBg ? 892 : 838;
      const by = isBg ? 138 : 108;
      [[0, 0, .95], [48, -28, .82], [94, -54, .74], [44, 22, .76], [84, 42, .66], [130, -76, .58]].forEach(([dx, dy, scale]) => parts.push(birdShape("goose", bx + dx, by + dy, scale, -7, config.near)));
    }
    if (motifs.has("swallows")) {
      [[812, 124, .9, -10], [884, 166, .72, 8], [942, 104, .62, -3]].forEach(([x, y, scale, rotate]) => parts.push(birdShape("swallow", x, y, scale, rotate, "#60736f")));
    }
    if (motifs.has("reeds")) {
      parts.push(reedGroup(random, config, variant, "left"));
      if (term.season === "autumn" && random() > .28) parts.push(reedGroup(random, config, variant, "right"));
    }
    if (motifs.has("leaves")) {
      parts.push('<g opacity=".64">');
      for (let i = 0; i < 13; i += 1) {
        const x = 760 + random() * 420;
        const y = 150 + random() * 380;
        parts.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(5 + random() * 7).toFixed(1)}" ry="${(2.3 + random() * 2.2).toFixed(1)}" fill="${i % 3 === 0 ? config.accent : i % 3 === 1 ? config.plant : "#c9a35a"}" opacity="${(.34 + random() * .34).toFixed(2)}" transform="rotate(${(random() * 160 - 80).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`);
      }
      parts.push("</g>");
    }
    if (motifs.has("snow")) {
      parts.push('<g fill="#fffefa">');
      for (let i = 0; i < (isBg ? 38 : 30); i += 1) {
        parts.push(`<circle cx="${(random() * 1220 - 10).toFixed(1)}" cy="${(55 + random() * 500).toFixed(1)}" r="${(2.2 + random() * 5.8).toFixed(1)}" opacity="${(.36 + random() * .48).toFixed(2)}"/>`);
      }
      parts.push("</g>");
    }
    if (motifs.has("snowflakes")) {
      parts.push('<g stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity=".7">');
      for (let i = 0; i < 18; i += 1) {
        const x = 80 + random() * 1060;
        const y = 58 + random() * 420;
        const r = 4.5 + random() * 6;
        parts.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(random() * 90).toFixed(1)})"><path d="M ${-r.toFixed(1)} 0H${r.toFixed(1)}M 0 ${-r.toFixed(1)}V${r.toFixed(1)}M ${(-r * .7).toFixed(1)} ${(-r * .7).toFixed(1)}L${(r * .7).toFixed(1)} ${(r * .7).toFixed(1)}M ${(r * .7).toFixed(1)} ${(-r * .7).toFixed(1)}L${(-r * .7).toFixed(1)} ${(r * .7).toFixed(1)}"/></g>`);
      }
      parts.push("</g>");
    }
    parts.push('<rect width="1200" height="750" fill="url(#edgeWash)"/>');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${config.sky[0]}"/><stop offset="1" stop-color="${config.sky[1]}"/></linearGradient><linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${config.water}"/><stop offset="1" stop-color="#edf0e9"/></linearGradient><radialGradient id="edgeWash" cx="50%" cy="48%" r="70%"><stop offset=".62" stop-color="#fffdf8" stop-opacity="0"/><stop offset="1" stop-color="#fffdf8" stop-opacity=".2"/></radialGradient><filter id="farBlur" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="17"/></filter><filter id="midBlur" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="10"/></filter><filter id="nearBlur" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="5.5"/></filter><filter id="cloudBlur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="20"/></filter><filter id="mistBlur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="24"/></filter></defs>${parts.join("")}</svg>`;
  };

  const getScene = (key, variant = "card") => {
    const term = typeof key === "string" ? TERMS[key] : key;
    if (!term) return "";
    if (PHOTOS[term.slug]) return PHOTOS[term.slug];
    const cacheKey = `${term.slug}:${variant}`;
    if (!cache.has(cacheKey)) cache.set(cacheKey, svgDataUrl(buildSvg(term, variant)));
    return cache.get(cacheKey);
  };

  const hydrateScenes = (root = document) => {
    root.querySelectorAll("[data-scene]").forEach((element) => {
      const key = element.dataset.scene;
      const variant = element.dataset.sceneVariant || "card";
      const uri = getScene(key, variant);
      if (uri) element.style.backgroundImage = `url("${uri}")`;
    });
  };

  window.SeasonScenes = { TERMS, PALETTES, getScene, hydrateScenes, hexToRgb };
})();
