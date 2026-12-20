(function (global) {
  const LernHub = (global.LernHub = global.LernHub || {});

  const S = "#4a2c2a"; // Warme Toca-Boca-Konturfarbe
  let svgSeq = 0;

  function makePrefix(base, context) {
    if (context && context.svgPrefix) {
      return String(context.svgPrefix).replace(/[^a-zA-Z0-9_-]/g, "");
    }
    svgSeq += 1;
    return "lw-" + String(base || "it").replace(/[^a-zA-Z0-9_-]/g, "") + "-" + svgSeq;
  }

  function svgWrap(viewBox, inner, extraClass) {
    const cls = extraClass ? ` class="${extraClass}"` : "";
    return `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg"${cls} stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`;
  }

  function renderOutfitOverlaySvg(outfitId) {
    if (outfitId === "wizard") {
      return svgWrap(
        "0 0 80 56",
        `<ellipse cx="40" cy="44" rx="34" ry="8" fill="#4338ca" stroke="${S}" stroke-width="2.5"/>
         <path d="M18,43 L40,6 L62,43 Z" fill="#4f46e5" stroke="${S}" stroke-width="2.5"/>
         <path d="M22,37 Q40,43 58,37" fill="none" stroke="#fbbf24" stroke-width="4.5"/>
         <circle cx="40" cy="24" r="4" fill="#fde047"/>`
      );
    }
    if (outfitId === "royal") {
      return svgWrap("0 0 70 50", renderHatOverlay("prop-hat-crown", 35, 30, 1.05));
    }
    if (outfitId === "cool") {
      return svgWrap(
        "0 0 90 36",
        `<rect x="10" y="10" width="30" height="16" rx="7" fill="#1e293b" stroke="${S}" stroke-width="2.5"/>
         <rect x="50" y="10" width="30" height="16" rx="7" fill="#1e293b" stroke="${S}" stroke-width="2.5"/>
         <line x1="40" y1="18" x2="50" y2="18" stroke="${S}" stroke-width="3"/>
         <path d="M16,14 L25,14" stroke="#94a3b8" stroke-width="2.2"/>
         <path d="M56,14 L65,14" stroke="#94a3b8" stroke-width="2.2"/>`
      );
    }
    if (outfitId === "astro") {
      return svgWrap(
        "0 0 92 92",
        `<circle cx="46" cy="46" r="41" fill="rgba(186,230,253,0.2)" stroke="#94a3b8" stroke-width="3.2"/>
         <path d="M22,28 Q35,16 52,18" fill="none" stroke="rgba(255,255,255,0.82)" stroke-width="4"/>`
      );
    }
    return "";
  }

  function renderImageSprite(imgSrc, altText, options) {
    const opt = options || {};
    const st = opt.state || {};
    const cls = ["lw-img-sprite"];
    if (opt.extraClass) cls.push(opt.extraClass);
    if (opt.isThumb) cls.push("is-thumb");
    if (opt.isLamp) cls.push(opt.lampOn ? "is-lamp-on" : "is-lamp-off");
    if (opt.fridgeOpen) cls.push("is-fridge-open");
    if (opt.radioOn) cls.push("is-radio-on");
    if (typeof opt.plantStage === "number") cls.push("lw-plant-stage-" + opt.plantStage);
    if (st.pose === "sleep") cls.push("is-pose-sleep");

    const DEFAULT_ANCHORS = {
      hat: { x: 50, y: 14, w: 42 },
      eyes: { x: 50, y: 36, w: 48 },
      neck: { x: 50, y: 58, w: 40 },
      cape: { x: 50, y: 56, w: 80 },
      hand: { x: 88, y: 54, w: 36 }
    };
    const anchors = opt.anchors || DEFAULT_ANCHORS;
    const baseSrc =
      !opt.isThumb && opt.outfitSprites && st.outfitId && opt.outfitSprites[st.outfitId]
        ? opt.outfitSprites[st.outfitId]
        : imgSrc;

    let behindOverlays = "";
    let overlays = "";
    if (!opt.isThumb) {
      if (st.neckId) {
        const neckMeta = typeof ITEM_MAP !== "undefined" && ITEM_MAP[st.neckId];
        if (neckMeta && neckMeta.imgSrc && neckMeta.behindBody) {
          const cp = anchors.cape || DEFAULT_ANCHORS.cape;
          const adj = neckMeta.wearAdjust || {};
          const cx = cp.x + (adj.xOffset || 0);
          const cy = cp.y + (adj.yOffset || 0);
          const cw = cp.w * (adj.scale || 1);
          behindOverlays += `<span class="lw-cape-overlay" style="left: ${cx}%; top: ${cy}%; width: ${cw}%;"><img src="${neckMeta.imgSrc}" alt="${neckMeta.name}" draggable="false" /></span>`;
        }
      }
      if (opt.outfitOverlay && !st.hatId && !st.glassesId && !st.outfitId) {
        const oSvg = renderOutfitOverlaySvg(opt.outfitOverlay);
        if (oSvg) {
          if (opt.outfitOverlay === "cool") {
            const ep = anchors.eyes || DEFAULT_ANCHORS.eyes;
            overlays += `<span class="lw-outfit-overlay is-glasses" style="left: ${ep.x}%; top: ${ep.y}%; width: ${ep.w}%;">${oSvg}</span>`;
          } else if (opt.outfitOverlay === "astro") {
            const ep = anchors.eyes || DEFAULT_ANCHORS.eyes;
            overlays += `<span class="lw-outfit-overlay is-helmet" style="left: ${ep.x}%; top: ${Math.max(0, ep.y - 24)}%; width: 76%;">${oSvg}</span>`;
          } else {
            const hp = anchors.hat || DEFAULT_ANCHORS.hat;
            overlays += `<span class="lw-outfit-overlay is-hat" style="left: ${hp.x}%; top: ${hp.y}%; width: ${hp.w}%;">${oSvg}</span>`;
          }
        }
      }
      if (st.hatId) {
        const hp = anchors.hat || DEFAULT_ANCHORS.hat;
        const hatMeta = typeof ITEM_MAP !== "undefined" && ITEM_MAP[st.hatId];
        const adj = (hatMeta && hatMeta.wearAdjust) || {};
        const hx = hp.x + (adj.xOffset || 0);
        const hy = hp.y + (adj.yOffset || 0);
        const hw = hp.w * (adj.scale || 1);
        if (hatMeta && hatMeta.imgSrc) {
          overlays += `<span class="lw-hat-overlay" style="left: ${hx}%; top: ${hy}%; width: ${hw}%;"><img src="${hatMeta.imgSrc}" alt="${hatMeta.name}" draggable="false" /></span>`;
        } else {
          const hatSvg = svgWrap("0 0 76 56", renderHatOverlay(st.hatId, 38, 36, 1.12));
          overlays += `<span class="lw-hat-overlay" style="left: ${hx}%; top: ${hy}%; width: ${hw}%;">${hatSvg}</span>`;
        }
      }
      if (st.glassesId) {
        const ep = anchors.eyes || DEFAULT_ANCHORS.eyes;
        const gMeta = typeof ITEM_MAP !== "undefined" && ITEM_MAP[st.glassesId];
        const adj = (gMeta && gMeta.wearAdjust) || {};
        const gx = ep.x + (adj.xOffset || 0);
        const gy = ep.y + (adj.yOffset || 0);
        const gw = ep.w * (adj.scale || 1);
        if (gMeta && gMeta.imgSrc) {
          overlays += `<span class="lw-glasses-overlay" style="left: ${gx}%; top: ${gy}%; width: ${gw}%;"><img src="${gMeta.imgSrc}" alt="${gMeta.name}" draggable="false" /></span>`;
        }
      }
      if (st.neckId) {
        const nMeta = typeof ITEM_MAP !== "undefined" && ITEM_MAP[st.neckId];
        if (nMeta && nMeta.imgSrc && !nMeta.behindBody) {
          const np = anchors.neck || DEFAULT_ANCHORS.neck;
          const adj = nMeta.wearAdjust || {};
          const nx = np.x + (adj.xOffset || 0);
          const ny = np.y + (adj.yOffset || 0);
          const nw = np.w * (adj.scale || 1);
          overlays += `<span class="lw-neck-overlay" style="left: ${nx}%; top: ${ny}%; width: ${nw}%;"><img src="${nMeta.imgSrc}" alt="${nMeta.name}" draggable="false" /></span>`;
        }
      }
      if (st.heldItemId) {
        const hand = anchors.hand || DEFAULT_ANCHORS.hand;
        const heldMeta = typeof ITEM_MAP !== "undefined" && ITEM_MAP[st.heldItemId];
        if (heldMeta && heldMeta.imgSrc) {
          overlays += `<span class="lw-held-overlay" style="left: ${hand.x}%; top: ${hand.y}%; width: ${hand.w}%;"><img src="${heldMeta.imgSrc}" alt="${heldMeta.name}" draggable="false" /></span>`;
        } else {
          const heldSvg = svgWrap("0 0 60 60", renderHeldProp(st.heldItemId, 30, 34));
          overlays += `<span class="lw-held-overlay" style="left: ${hand.x}%; top: ${hand.y}%; width: ${hand.w}%;">${heldSvg}</span>`;
        }
      }
      if (st.pose === "sleep") {
        overlays += `<span class="lw-sleep-badge" aria-hidden="true">💤</span>`;
      }
      if (opt.plantStage === 2) {
        overlays += `<span class="lw-bloom-sparkle" aria-hidden="true">✨</span>`;
      }
      if (opt.fridgeOpen) {
        overlays += `<span class="lw-fridge-peek" aria-hidden="true">🍓🍰🥛</span>`;
      }
      if (typeof opt.easelArt === "number") {
        const motifs = ["🌈", "🌙", "🌸"];
        overlays += `<span class="lw-easel-badge" aria-hidden="true">${motifs[opt.easelArt % 3]}</span>`;
      }
    }

    return `<div class="${cls.join(" ")}">${behindOverlays}<img class="lw-sprite-base" src="${baseSrc}" alt="${altText}" draggable="false" />${overlays}</div>`;
  }

  function resolveAssetSrc(filename) {
    return "assets/img/world/" + filename;
  }

  const CATEGORIES = [
    { id: "characters", label: "Figuren & Tiere", icon: "🦊" },
    { id: "clothes", label: "Kleidung", icon: "👗" },
    { id: "furniture", label: "Möbel", icon: "🛋️" },
    { id: "food", label: "Essen & Trinken", icon: "🍓" },
    { id: "decor", label: "Deko & Natur", icon: "🪴" },
    { id: "toys", label: "Spielsachen", icon: "🎀" }
  ];

  const ROOMS = [
    {
      id: "cozy-room",
      name: "Lumis Haus",
      icon: "🏡",
      price: 0,
      panels: 2,
      zones: [
        { id: "bedroom", label: "Zimmer", icon: "🛏️", panelIndex: 0 },
        { id: "living", label: "Wohnzimmer", icon: "🛋️", panelIndex: 1 }
      ],
      floorMinY: 74,
      floorMaxY: 96,
      rugMinY: 82,
      rugMaxY: 93,
      desc: "Dein gemütliches Puppenhaus mit Kinderzimmer & Wohnzimmer – nach links & rechts scrollbar!"
    },
    {
      id: "garden-cafe",
      name: "Garten",
      icon: "🌿",
      price: 65,
      panels: 2,
      isOutdoor: true,
      bgDay: "assets/img/world/room-garden-day.jpg",
      bgNight: "assets/img/world/room-garden-night.jpg",
      lightsLabelOn: "✨ Lichterkette an",
      lightsLabelOff: "💡 Lichterkette aus",
      dayTip: "Sonniger Tag im Sternen-Garten!",
      nightTip: "Sternennacht im Garten – mach die Lichterkette an!",
      zones: [
        { id: "veranda", label: "Veranda", icon: "🌿", panelIndex: 0 },
        { id: "meadow", label: "Blumenwiese", icon: "🌸", panelIndex: 1 }
      ],
      floorMinY: 73,
      floorMaxY: 96,
      rugMinY: 81,
      rugMaxY: 93,
      desc: "Eine weite sonnige Veranda mit Blumenwiese, Terrasse und Lichterkette – nach links & rechts scrollbar!"
    },
    {
      id: "beach-bay",
      name: "Strand",
      icon: "🏖️",
      price: 75,
      panels: 2,
      isOutdoor: true,
      bgDay: "assets/img/world/room-beach-day.jpg",
      bgNight: "assets/img/world/room-beach-night.jpg",
      lightsLabelOn: "✨ Strandlicht an",
      lightsLabelOff: "💡 Strandlicht aus",
      dayTip: "Urlaubszeit am Sonnen-Strand!",
      nightTip: "Sternennacht am Meer – der Leuchtturm leuchtet!",
      zones: [
        { id: "sand", label: "Sandstrand", icon: "🏖️", panelIndex: 0 },
        { id: "cove", label: "Muschel-Bucht", icon: "🐚", panelIndex: 1 }
      ],
      floorMinY: 72,
      floorMaxY: 96,
      rugMinY: 80,
      rugMaxY: 93,
      desc: "Weiter heller Sandstrand mit Palmen, türkisem Meer & Leuchtturm!"
    },
    {
      id: "magic-forest",
      name: "Zauber-Wald",
      icon: "🌳",
      price: 85,
      panels: 2,
      isOutdoor: true,
      bgDay: "assets/img/world/room-forest-day.jpg",
      bgNight: "assets/img/world/room-forest-night.jpg",
      lightsLabelOn: "🏮 Lampions an",
      lightsLabelOff: "💡 Lampions aus",
      dayTip: "Willkommen im sonnigen Zauber-Wald!",
      nightTip: "Magische Nacht – Lampions & Glühwürmchen funkeln!",
      zones: [
        { id: "treehouse", label: "Baumhaus", icon: "🌳", panelIndex: 0 },
        { id: "clearing", label: "Pilz-Lichtung", icon: "🍄", panelIndex: 1 }
      ],
      floorMinY: 73,
      floorMaxY: 96,
      rugMinY: 81,
      rugMaxY: 93,
      desc: "Holz-Baumhausterrasse mit Feentür, Riesen-Pilzen & Lampions!"
    },
    {
      id: "winter-land",
      name: "Winterland",
      icon: "❄️",
      price: 95,
      panels: 2,
      isOutdoor: true,
      bgDay: "assets/img/world/room-winter-day.jpg",
      bgNight: "assets/img/world/room-winter-night.jpg",
      lightsLabelOn: "✨ Lichter an",
      lightsLabelOff: "💡 Lichter aus",
      dayTip: "Frischer Wintertag im Kuschel-Winterland!",
      nightTip: "Polarlichter am Nachthimmel – wie zauberhaft!",
      zones: [
        { id: "snowwood", label: "Schneewald", icon: "❄️", panelIndex: 0 },
        { id: "pond", label: "Eis-Teich", icon: "⛄", panelIndex: 1 }
      ],
      floorMinY: 73,
      floorMaxY: 96,
      rugMinY: 81,
      rugMaxY: 93,
      desc: "Gemütliche Winter-Veranda mit Schneewald, Eis-Teich & Polarlichtern!"
    }
  ];

  function renderHatOverlay(hatId, cx, cy, scale) {
    if (!hatId) return "";
    const sc = scale || 1;
    const t = `translate(${cx}, ${cy}) scale(${sc})`;
    if (hatId === "prop-hat-party") {
      return `<g transform="${t}">
        <polygon points="-16,8 0,-26 16,8" fill="#f472b6" stroke="${S}" stroke-width="3"/>
        <path d="M-11,-3 L11,-3 M-6,-13 L6,-13" stroke="#fef08a" stroke-width="4"/>
        <circle cx="0" cy="-27" r="5" fill="#fde047" stroke="${S}" stroke-width="2.5"/>
        <path d="M-17,8 Q0,13 17,8" fill="none" stroke="#60a5fa" stroke-width="4"/>
      </g>`;
    }
    if (hatId === "prop-hat-laurel") {
      return `<g transform="${t}">
        <path d="M-24,10 Q-28,-8 -14,-16 M24,10 Q28,-8 14,-16" fill="none" stroke="#15803d" stroke-width="3"/>
        <ellipse cx="-22" cy="4" rx="7" ry="3.8" transform="rotate(-38 -22 4)" fill="#4ade80" stroke="${S}" stroke-width="2.2"/>
        <ellipse cx="-21" cy="-5" rx="7" ry="3.8" transform="rotate(-12 -21 -5)" fill="#86efac" stroke="${S}" stroke-width="2.2"/>
        <ellipse cx="-14" cy="-12" rx="6.5" ry="3.5" transform="rotate(24 -14 -12)" fill="#4ade80" stroke="${S}" stroke-width="2.2"/>
        <ellipse cx="22" cy="4" rx="7" ry="3.8" transform="rotate(38 22 4)" fill="#4ade80" stroke="${S}" stroke-width="2.2"/>
        <ellipse cx="21" cy="-5" rx="7" ry="3.8" transform="rotate(12 21 -5)" fill="#86efac" stroke="${S}" stroke-width="2.2"/>
        <ellipse cx="14" cy="-12" rx="6.5" ry="3.5" transform="rotate(-24 14 -12)" fill="#4ade80" stroke="${S}" stroke-width="2.2"/>
        <circle cx="0" cy="-16" r="4" fill="#fbbf24" stroke="${S}" stroke-width="2"/>
      </g>`;
    }
    if (hatId === "prop-hat-crown") {
      return `<g transform="${t}">
        <path d="M-19,10 L-22,-10 L-9,-1 L0,-16 L9,-1 L22,-10 L19,10 Z" fill="#fbbf24" stroke="${S}" stroke-width="3"/>
        <circle cx="-10" cy="3" r="3" fill="#f43f5e"/>
        <circle cx="0" cy="2" r="3.5" fill="#60a5fa"/>
        <circle cx="10" cy="3" r="3" fill="#34d399"/>
      </g>`;
    }
    return "";
  }

  function renderHeldProp(heldItemId, x, y) {
    if (!heldItemId) return "";
    const t = `translate(${x}, ${y}) scale(0.46)`;
    if (heldItemId === "prop-book") {
      return `<g transform="${t}">
        <rect x="-24" y="-26" width="48" height="54" rx="8" fill="#6366f1" stroke="${S}" stroke-width="5"/>
        <rect x="-15" y="-26" width="6" height="54" fill="#4338ca"/>
        <circle cx="4" cy="-4" r="9" fill="#fde047"/>
      </g>`;
    }
    if (heldItemId === "prop-plushie") {
      return `<g transform="${t}">
        <circle cx="-14" cy="-22" r="9" fill="#f9a8d4" stroke="${S}" stroke-width="4.5"/>
        <circle cx="14" cy="-22" r="9" fill="#f9a8d4" stroke="${S}" stroke-width="4.5"/>
        <circle cx="0" cy="-4" r="21" fill="#fbcfe8" stroke="${S}" stroke-width="4.5"/>
        <circle cx="-7" cy="-6" r="3" fill="${S}"/>
        <circle cx="7" cy="-6" r="3" fill="${S}"/>
        <circle cx="0" cy="2" r="3.5" fill="#f472b6"/>
      </g>`;
    }
    if (heldItemId === "prop-wand") {
      return `<g transform="translate(${x}, ${y - 6}) rotate(-28) scale(0.55)">
        <rect x="-4" y="-10" width="8" height="58" rx="4" fill="#a78bfa" stroke="${S}" stroke-width="4"/>
        <polygon points="0,-36 7,-20 24,-18 11,-7 15,10 0,1 -15,10 -11,-7 -24,-18 -7,-20" fill="#fde047" stroke="${S}" stroke-width="4"/>
      </g>`;
    }
    if (heldItemId === "prop-guitar") {
      return `<g transform="translate(${x}, ${y}) rotate(22) scale(0.52)">
        <rect x="-5" y="-42" width="10" height="38" rx="3" fill="#92400e" stroke="${S}" stroke-width="4"/>
        <ellipse cx="0" cy="14" rx="22" ry="24" fill="#f59e0b" stroke="${S}" stroke-width="4.5"/>
        <circle cx="0" cy="10" r="8" fill="#78350f" stroke="${S}" stroke-width="3"/>
      </g>`;
    }
    if (heldItemId === "prop-tea") {
      return `<g transform="${t}">
        <path d="M-20,-8 Q-20,22 0,22 Q20,22 20,-8 Z" fill="#fef3c7" stroke="${S}" stroke-width="4.5"/>
        <path d="M18,-2 Q30,-2 30,8 Q30,18 18,16" fill="none" stroke="${S}" stroke-width="4.5"/>
        <ellipse cx="0" cy="-8" rx="20" ry="6" fill="#fde68a" stroke="${S}" stroke-width="4"/>
      </g>`;
    }
    return "";
  }

  function renderLumiSvg(state, context) {
    const st = state || {};
    const outfit = (context && context.equippedOutfit) || "classic";
    const pose = st.pose || "idle";
    const pfx = makePrefix("lumi", context);

    const isSleep = pose === "sleep";
    const isSit = pose === "sit";
    const isEat = pose === "eat";

    const bodyShiftY = isSit ? 10 : isSleep ? 14 : 0;
    const armRotate = isEat ? "-42" : isSleep ? "20" : "-18";

    let outfitBack = "";
    let outfitBody = "";
    let outfitHead = "";

    if (outfit === "wizard") {
      outfitBody = `
        <path d="M36,92 Q60,82 84,92 L89,122 Q60,129 31,122 Z" fill="#4f46e5" stroke="${S}" stroke-width="3.2"/>
        <circle cx="48" cy="106" r="3" fill="#fde047"/>
        <circle cx="71" cy="112" r="2.6" fill="#fde047"/>
        <path d="M60,96 L62,101 L67,102 L63,105 L64,110 L60,107 L56,110 L57,105 L53,102 L58,101 Z" fill="#fde047"/>
      `;
      if (!st.hatId) {
        outfitHead = `
          <ellipse cx="60" cy="30" rx="34" ry="8" fill="#4338ca" stroke="${S}" stroke-width="3.2"/>
          <path d="M38,29 L60,-2 L82,29 Z" fill="#4f46e5" stroke="${S}" stroke-width="3.2"/>
          <path d="M40,24 Q60,30 80,24" fill="none" stroke="#fbbf24" stroke-width="4.5"/>
          <circle cx="60" cy="13" r="3.5" fill="#fde047"/>
        `;
      }
    } else if (outfit === "cool") {
      outfitBody = `
        <path d="M38,91 L82,91 L84,121 Q60,126 36,121 Z" fill="#0ea5e9" stroke="${S}" stroke-width="3.2"/>
        <path d="M48,91 L48,122 M72,91 L72,122" stroke="#bae6fd" stroke-width="2.5"/>
        <circle cx="60" cy="106" r="6" fill="#fde047" stroke="${S}" stroke-width="2"/>
      `;
      outfitHead = `
        <rect x="33" y="46" width="24" height="14" rx="6" fill="#1e293b" stroke="${S}" stroke-width="2.8"/>
        <rect x="63" y="46" width="24" height="14" rx="6" fill="#1e293b" stroke="${S}" stroke-width="2.8"/>
        <line x1="57" y1="52" x2="63" y2="52" stroke="${S}" stroke-width="3"/>
        <path d="M38,50 L45,50" stroke="#94a3b8" stroke-width="2"/>
        <path d="M68,50 L75,50" stroke="#94a3b8" stroke-width="2"/>
        ${!st.hatId ? `<path d="M25,52 Q24,18 60,18 Q96,18 95,52" fill="none" stroke="#f43f5e" stroke-width="5"/><rect x="19" y="47" width="11" height="20" rx="5" fill="#f43f5e" stroke="${S}" stroke-width="2.5"/><rect x="90" y="47" width="11" height="20" rx="5" fill="#f43f5e" stroke="${S}" stroke-width="2.5"/>` : ""}
      `;
    } else if (outfit === "astro") {
      outfitBack = `<rect x="36" y="84" width="48" height="32" rx="10" fill="#cbd5e1" stroke="${S}" stroke-width="3"/>`;
      outfitBody = `
        <path d="M35,90 Q60,82 85,90 L86,122 Q60,127 34,122 Z" fill="#f8fafc" stroke="${S}" stroke-width="3.2"/>
        <rect x="49" y="99" width="22" height="13" rx="4" fill="#38bdf8" stroke="${S}" stroke-width="2.2"/>
        <circle cx="55" cy="105" r="2.2" fill="#f43f5e"/>
        <circle cx="65" cy="105" r="2.2" fill="#fde047"/>
      `;
      if (!st.hatId) {
        outfitHead = `<circle cx="60" cy="54" r="39" fill="rgba(186,230,253,0.22)" stroke="#94a3b8" stroke-width="3.2"/>
          <path d="M34,34 Q46,24 62,25" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="3.5"/>`;
      }
    } else if (outfit === "royal") {
      outfitBack = `<path d="M34,88 L18,128 L102,128 L86,88 Z" fill="#be123c" stroke="${S}" stroke-width="3"/>`;
      outfitBody = `
        <path d="M37,90 Q60,84 83,90 L85,121 Q60,127 35,121 Z" fill="#7c3aed" stroke="${S}" stroke-width="3.2"/>
        <path d="M40,90 Q60,99 80,90" fill="none" stroke="#f8fafc" stroke-width="7"/>
        <circle cx="60" cy="96" r="4" fill="#fbbf24" stroke="${S}" stroke-width="1.8"/>
      `;
      if (!st.hatId) {
        outfitHead = renderHatOverlay("prop-hat-crown", 60, 17, 0.92);
      }
    } else {
      // classic scarf
      outfitBody = `
        <path d="M38,85 Q60,96 82,85 Q84,96 60,98 Q36,96 38,85 Z" fill="#4f46e5" stroke="${S}" stroke-width="3"/>
        <rect x="64" y="92" width="13" height="22" rx="4" transform="rotate(-10 64 92)" fill="#4f46e5" stroke="${S}" stroke-width="3"/>
        <circle cx="58" cy="93" r="4.5" fill="#fbbf24" stroke="${S}" stroke-width="2"/>
      `;
    }

    const eyesSvg =
      outfit === "cool"
        ? ""
        : isSleep
          ? `<path d="M43,53 Q49,58 55,53" fill="none" stroke="${S}" stroke-width="3"/>
             <path d="M65,53 Q71,58 77,53" fill="none" stroke="${S}" stroke-width="3"/>`
          : `<circle cx="48" cy="53" r="5" fill="${S}"/>
             <circle cx="46.5" cy="51.2" r="1.8" fill="#ffffff"/>
             <circle cx="72" cy="53" r="5" fill="${S}"/>
             <circle cx="70.5" cy="51.2" r="1.8" fill="#ffffff"/>`;

    const mouthSvg = isEat
      ? `<circle cx="60" cy="68" r="5.5" fill="#e11d48" stroke="${S}" stroke-width="2.2"/>`
      : isSleep
        ? `<path d="M56,67 Q60,70 64,67" fill="none" stroke="${S}" stroke-width="2.6"/>`
        : `<path d="M53,65 Q60,73 67,65" fill="none" stroke="${S}" stroke-width="2.8"/>`;

    const feetSvg = isSit
      ? `<ellipse cx="47" cy="126" rx="11" ry="7" fill="#c2410c" stroke="${S}" stroke-width="3"/>
         <ellipse cx="73" cy="126" rx="11" ry="7" fill="#c2410c" stroke="${S}" stroke-width="3"/>`
      : `<rect x="42" y="114" width="13" height="20" rx="6.5" fill="#f97316" stroke="${S}" stroke-width="3"/>
         <rect x="65" y="114" width="13" height="20" rx="6.5" fill="#f97316" stroke="${S}" stroke-width="3"/>
         <ellipse cx="48.5" cy="133" rx="9" ry="5" fill="#c2410c" stroke="${S}" stroke-width="2.5"/>
         <ellipse cx="71.5" cy="133" rx="9" ry="5" fill="#c2410c" stroke="${S}" stroke-width="2.5"/>`;

    return svgWrap(
      "0 0 120 144",
      `<defs>
        <linearGradient id="${pfx}-fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fb923c"/>
          <stop offset="100%" stop-color="#ea580c"/>
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="136" rx="34" ry="7" fill="rgba(74,44,42,0.14)"/>
      <g transform="translate(0, ${bodyShiftY})">
        <!-- Fluffy tail -->
        <path d="M35,108 Q6,112 10,76 Q14,58 29,68 Q22,88 40,98 Z" fill="url(#${pfx}-fur)" stroke="${S}" stroke-width="3.2"/>
        <path d="M10,76 Q14,58 26,66 Q20,76 13,83 Z" fill="#fef3c7" stroke="${S}" stroke-width="2.2"/>
        ${outfitBack}
        <!-- Feet -->
        ${feetSvg}
        <!-- Left Arm -->
        <ellipse cx="33" cy="100" rx="8" ry="15" transform="rotate(24 33 100)" fill="#f97316" stroke="${S}" stroke-width="3"/>
        <!-- Body -->
        <ellipse cx="60" cy="103" rx="25" ry="26" fill="url(#${pfx}-fur)" stroke="${S}" stroke-width="3.2"/>
        <ellipse cx="60" cy="106" rx="15" ry="17" fill="#fef3c7"/>
        ${outfitBody}
        <!-- Right Arm -->
        <ellipse cx="87" cy="99" rx="8" ry="15" transform="rotate(${armRotate} 87 99)" fill="#f97316" stroke="${S}" stroke-width="3"/>
        <!-- Ears -->
        <path d="M27,36 L30,10 L49,26 Z" fill="#f97316" stroke="${S}" stroke-width="3.2"/>
        <path d="M33,31 L34,17 L45,27 Z" fill="#fef3c7"/>
        <path d="M93,36 L90,10 L71,26 Z" fill="#f97316" stroke="${S}" stroke-width="3.2"/>
        <path d="M87,31 L86,17 L75,27 Z" fill="#fef3c7"/>
        <!-- Head -->
        <path d="M23,56 Q23,24 60,24 Q97,24 97,56 Q97,84 60,84 Q23,84 23,56 Z" fill="url(#${pfx}-fur)" stroke="${S}" stroke-width="3.2"/>
        <!-- Cheeks & Cream muzzle -->
        <path d="M24,57 Q34,53 45,59 Q60,55 75,59 Q86,53 96,57 Q95,83 60,83 Q25,83 24,57 Z" fill="#fef3c7"/>
        <ellipse cx="36" cy="63" rx="6.5" ry="4" fill="#fca5a5" opacity="0.7"/>
        <ellipse cx="84" cy="63" rx="6.5" ry="4" fill="#fca5a5" opacity="0.7"/>
        ${eyesSvg}
        <!-- Nose & Mouth -->
        <ellipse cx="60" cy="60" rx="5.5" ry="4" fill="${S}"/>
        ${mouthSvg}
        ${outfitHead}
        ${renderHatOverlay(st.hatId, 60, 18, 1)}
        ${renderHeldProp(st.heldItemId, 96, 98)}
      </g>`
    );
  }

  function renderFinnSvg(state, context) {
    const st = state || {};
    const pose = st.pose || "idle";
    const isSleep = pose === "sleep";
    const isSit = pose === "sit";
    const isEat = pose === "eat";
    const pfx = makePrefix("finn", context);

    const shiftY = isSit ? 10 : isSleep ? 13 : 0;
    const eyes = isSleep
      ? `<path d="M44,54 Q50,59 55,54" fill="none" stroke="${S}" stroke-width="3"/><path d="M65,54 Q70,59 76,54" fill="none" stroke="${S}" stroke-width="3"/>`
      : `<circle cx="48" cy="53" r="4.8" fill="${S}"/><circle cx="46.6" cy="51.3" r="1.7" fill="#fff"/>
         <circle cx="72" cy="53" r="4.8" fill="${S}"/><circle cx="70.6" cy="51.3" r="1.7" fill="#fff"/>`;

    return svgWrap(
      "0 0 120 144",
      `<defs>
        <linearGradient id="${pfx}-fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c08457"/>
          <stop offset="100%" stop-color="#9a643d"/>
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="136" rx="34" ry="7" fill="rgba(74,44,42,0.14)"/>
      <g transform="translate(0, ${shiftY})">
        ${
          isSit
            ? `<ellipse cx="46" cy="126" rx="11" ry="7" fill="#7c4a26" stroke="${S}" stroke-width="3"/>
               <ellipse cx="74" cy="126" rx="11" ry="7" fill="#7c4a26" stroke="${S}" stroke-width="3"/>`
            : `<rect x="42" y="114" width="14" height="20" rx="7" fill="#9a643d" stroke="${S}" stroke-width="3"/>
               <rect x="64" y="114" width="14" height="20" rx="7" fill="#9a643d" stroke="${S}" stroke-width="3"/>`
        }
        <ellipse cx="32" cy="100" rx="9" ry="15" transform="rotate(24 32 100)" fill="#a97149" stroke="${S}" stroke-width="3"/>
        <ellipse cx="60" cy="103" rx="28" ry="26" fill="url(#${pfx}-fur)" stroke="${S}" stroke-width="3.2"/>
        <!-- Mint sweater -->
        <path d="M35,88 Q60,96 85,88 L86,118 Q60,124 34,118 Z" fill="#6ee7b7" stroke="${S}" stroke-width="3"/>
        <path d="M52,96 L60,104 L68,96" fill="none" stroke="#059669" stroke-width="3"/>
        <ellipse cx="88" cy="99" rx="9" ry="15" transform="rotate(${isEat ? "-40" : "-18"} 88 99)" fill="#a97149" stroke="${S}" stroke-width="3"/>
        <!-- Round bear ears -->
        <circle cx="33" cy="27" r="12" fill="#a97149" stroke="${S}" stroke-width="3.2"/>
        <circle cx="33" cy="27" r="6" fill="#f3d5b5"/>
        <circle cx="87" cy="27" r="12" fill="#a97149" stroke="${S}" stroke-width="3.2"/>
        <circle cx="87" cy="27" r="6" fill="#f3d5b5"/>
        <!-- Head -->
        <circle cx="60" cy="54" r="34" fill="url(#${pfx}-fur)" stroke="${S}" stroke-width="3.2"/>
        <ellipse cx="60" cy="64" rx="15" ry="11" fill="#f3d5b5" stroke="${S}" stroke-width="2.2"/>
        <ellipse cx="37" cy="62" rx="6" ry="3.8" fill="#fca5a5" opacity="0.65"/>
        <ellipse cx="83" cy="62" rx="6" ry="3.8" fill="#fca5a5" opacity="0.65"/>
        ${eyes}
        <ellipse cx="60" cy="60" rx="5.5" ry="4" fill="${S}"/>
        ${isEat ? `<circle cx="60" cy="69" r="5" fill="#e11d48" stroke="${S}" stroke-width="2"/>` : `<path d="M54,66 Q60,72 66,66" fill="none" stroke="${S}" stroke-width="2.6"/>`}
        ${renderHatOverlay(st.hatId, 60, 15, 0.95)}
        ${renderHeldProp(st.heldItemId, 96, 98)}
      </g>`
    );
  }

  function renderMochiSvg(state) {
    const st = state || {};
    const isSleep = st.pose === "sleep";
    const isEat = st.pose === "eat";
    return svgWrap(
      "0 0 96 108",
      `<ellipse cx="48" cy="100" rx="26" ry="6" fill="rgba(74,44,42,0.14)"/>
      <!-- Bunny Ears -->
      <ellipse cx="34" cy="26" rx="9" ry="22" transform="rotate(-10 34 26)" fill="#fff7ed" stroke="${S}" stroke-width="3"/>
      <ellipse cx="34" cy="28" rx="4.5" ry="14" transform="rotate(-10 34 28)" fill="#fbcfe8"/>
      <ellipse cx="62" cy="26" rx="9" ry="22" transform="rotate(10 62 26)" fill="#fff7ed" stroke="${S}" stroke-width="3"/>
      <ellipse cx="62" cy="28" rx="4.5" ry="14" transform="rotate(10 62 28)" fill="#fbcfe8"/>
      <!-- Body -->
      <ellipse cx="48" cy="79" rx="24" ry="20" fill="#fff7ed" stroke="${S}" stroke-width="3"/>
      <ellipse cx="48" cy="82" rx="14" ry="12" fill="#ffffff"/>
      <circle cx="24" cy="86" r="8" fill="#ffffff" stroke="${S}" stroke-width="2.8"/>
      <!-- Head -->
      <ellipse cx="48" cy="54" rx="24" ry="20" fill="#fff7ed" stroke="${S}" stroke-width="3"/>
      <ellipse cx="31" cy="59" rx="5" ry="3.2" fill="#f9a8d4" opacity="0.75"/>
      <ellipse cx="65" cy="59" rx="5" ry="3.2" fill="#f9a8d4" opacity="0.75"/>
      ${
        isSleep
          ? `<path d="M35,51 Q40,55 44,51" fill="none" stroke="${S}" stroke-width="2.8"/><path d="M52,51 Q56,55 61,51" fill="none" stroke="${S}" stroke-width="2.8"/>`
          : `<circle cx="39" cy="51" r="3.8" fill="${S}"/><circle cx="57" cy="51" r="3.8" fill="${S}"/>`
      }
      <circle cx="48" cy="56" r="3.2" fill="#f472b6"/>
      ${isEat ? `<circle cx="48" cy="63" r="4.2" fill="#fb7185" stroke="${S}" stroke-width="2"/>` : `<path d="M44,61 Q48,65 52,61" fill="none" stroke="${S}" stroke-width="2.2"/>`}
      ${renderHatOverlay(st.hatId, 48, 30, 0.72)}`
    );
  }

  function renderOwlSvg(state) {
    const st = state || {};
    const isSleep = st.pose === "sleep";
    return svgWrap(
      "0 0 96 104",
      `<ellipse cx="48" cy="96" rx="24" ry="5.5" fill="rgba(74,44,42,0.14)"/>
      <!-- Feet -->
      <path d="M36,92 L36,97 M40,92 L41,97 M56,92 L55,97 M60,92 L60,97" stroke="#f59e0b" stroke-width="4.5"/>
      <!-- Wings -->
      <ellipse cx="22" cy="63" rx="10" ry="18" transform="rotate(14 22 63)" fill="#7c3aed" stroke="${S}" stroke-width="3"/>
      <ellipse cx="74" cy="63" rx="10" ry="18" transform="rotate(-14 74 63)" fill="#7c3aed" stroke="${S}" stroke-width="3"/>
      <!-- Body -->
      <path d="M22,42 L26,20 L40,28 L56,28 L70,20 L74,42 Q78,92 48,92 Q18,92 22,42 Z" fill="#8b5cf6" stroke="${S}" stroke-width="3.2"/>
      <ellipse cx="48" cy="70" rx="18" ry="17" fill="#ede9fe"/>
      <path d="M40,66 Q43,69 46,66 M50,66 Q53,69 56,66 M45,75 Q48,78 51,75" fill="none" stroke="#a78bfa" stroke-width="2.5"/>
      <!-- Face disks -->
      <circle cx="37" cy="46" r="11" fill="#ffffff" stroke="${S}" stroke-width="2.6"/>
      <circle cx="59" cy="46" r="11" fill="#ffffff" stroke="${S}" stroke-width="2.6"/>
      ${
        isSleep
          ? `<path d="M32,46 Q37,51 42,46" fill="none" stroke="${S}" stroke-width="2.8"/><path d="M54,46 Q59,51 64,46" fill="none" stroke="${S}" stroke-width="2.8"/>`
          : `<circle cx="38" cy="46" r="4.5" fill="${S}"/><circle cx="36.8" cy="44.2" r="1.6" fill="#fff"/>
             <circle cx="58" cy="46" r="4.5" fill="${S}"/><circle cx="56.8" cy="44.2" r="1.6" fill="#fff"/>`
      }
      <polygon points="44,50 52,50 48,58" fill="#fbbf24" stroke="${S}" stroke-width="2.4"/>
      ${renderHatOverlay(st.hatId, 48, 22, 0.72)}`
    );
  }

  function renderCorgiSvg(state) {
    const st = state || {};
    const isSleep = st.pose === "sleep";
    const isEat = st.pose === "eat";
    return svgWrap(
      "0 0 112 96",
      `<ellipse cx="56" cy="88" rx="34" ry="6" fill="rgba(74,44,42,0.14)"/>
      <!-- Cute butt & stubby tail -->
      <circle cx="88" cy="60" r="8" fill="#fef3c7" stroke="${S}" stroke-width="2.8"/>
      <!-- Legs -->
      <rect x="30" y="68" width="11" height="19" rx="5" fill="#fef3c7" stroke="${S}" stroke-width="2.8"/>
      <rect x="66" y="68" width="11" height="19" rx="5" fill="#fef3c7" stroke="${S}" stroke-width="2.8"/>
      <!-- Body -->
      <rect x="24" y="46" width="64" height="32" rx="16" fill="#f59e0b" stroke="${S}" stroke-width="3"/>
      <ellipse cx="56" cy="68" rx="26" ry="9" fill="#fef3c7"/>
      <!-- Ears -->
      <path d="M18,34 L16,12 L34,26 Z" fill="#f59e0b" stroke="${S}" stroke-width="3"/>
      <path d="M21,29 L20,18 L29,25 Z" fill="#fecaca"/>
      <path d="M56,34 L58,12 L40,26 Z" fill="#f59e0b" stroke="${S}" stroke-width="3"/>
      <path d="M53,29 L54,18 L45,25 Z" fill="#fecaca"/>
      <!-- Head -->
      <ellipse cx="37" cy="44" rx="24" ry="20" fill="#f59e0b" stroke="${S}" stroke-width="3"/>
      <path d="M21,46 Q37,39 53,46 Q53,63 37,63 Q21,63 21,46 Z" fill="#fef3c7"/>
      ${
        isSleep
          ? `<path d="M25,42 Q30,46 34,42" fill="none" stroke="${S}" stroke-width="2.6"/><path d="M40,42 Q44,46 49,42" fill="none" stroke="${S}" stroke-width="2.6"/>`
          : `<circle cx="29" cy="42" r="3.8" fill="${S}"/><circle cx="45" cy="42" r="3.8" fill="${S}"/>`
      }
      <ellipse cx="37" cy="48" rx="4.5" ry="3.2" fill="${S}"/>
      ${isEat ? `<circle cx="37" cy="56" r="4" fill="#fb7185" stroke="${S}" stroke-width="2"/>` : `<path d="M33,54 Q37,58 41,54" fill="none" stroke="${S}" stroke-width="2.3"/><ellipse cx="37" cy="57" rx="3.2" ry="4" fill="#fb7185"/>`}
      <!-- Red British collar -->
      <rect x="26" y="59" width="24" height="6" rx="3" fill="#ef4444" stroke="${S}" stroke-width="2"/>
      ${renderHatOverlay(st.hatId, 37, 21, 0.7)}`
    );
  }

  function renderCatSvg(state) {
    const st = state || {};
    const isSleep = st.pose === "sleep";
    return svgWrap(
      "0 0 100 104",
      `<ellipse cx="50" cy="96" rx="28" ry="6" fill="rgba(74,44,42,0.14)"/>
      <!-- Curled tail -->
      <path d="M70,82 Q93,80 90,54 Q88,45 81,48 Q83,68 65,73" fill="none" stroke="#475569" stroke-width="9"/>
      <path d="M70,82 Q93,80 90,54 Q88,45 81,48 Q83,68 65,73" fill="none" stroke="${S}" stroke-width="2.5"/>
      <!-- Body -->
      <ellipse cx="48" cy="74" rx="24" ry="22" fill="#64748b" stroke="${S}" stroke-width="3"/>
      <ellipse cx="48" cy="78" rx="13" ry="14" fill="#f1f5f9"/>
      <!-- Ears -->
      <path d="M24,38 L24,14 L42,27 Z" fill="#64748b" stroke="${S}" stroke-width="3"/>
      <path d="M28,33 L28,20 L38,28 Z" fill="#fbcfe8"/>
      <path d="M72,38 L72,14 L54,27 Z" fill="#64748b" stroke="${S}" stroke-width="3"/>
      <path d="M68,33 L68,20 L58,28 Z" fill="#fbcfe8"/>
      <!-- Head -->
      <ellipse cx="48" cy="46" rx="25" ry="21" fill="#64748b" stroke="${S}" stroke-width="3"/>
      <circle cx="48" cy="34" r="3.5" fill="#fde047"/>
      ${
        isSleep
          ? `<path d="M34,45 Q39,49 43,45" fill="none" stroke="#f8fafc" stroke-width="2.8"/><path d="M53,45 Q57,49 62,45" fill="none" stroke="#f8fafc" stroke-width="2.8"/>`
          : `<circle cx="38" cy="45" r="4.5" fill="#fde047" stroke="${S}" stroke-width="1.8"/><circle cx="38" cy="45" r="2.2" fill="${S}"/>
             <circle cx="58" cy="45" r="4.5" fill="#fde047" stroke="${S}" stroke-width="1.8"/><circle cx="58" cy="45" r="2.2" fill="${S}"/>`
      }
      <polygon points="45,51 51,51 48,55" fill="#f9a8d4"/>
      <path d="M21,50 L31,52 M21,56 L31,55 M75,50 L65,52 M75,56 L65,55" stroke="#e2e8f0" stroke-width="2"/>
      ${renderHatOverlay(st.hatId, 48, 22, 0.72)}`
    );
  }

  const ITEMS = [
    // === Figuren & Tiere ===
    {
      id: "char-lumi",
      name: "Lumi",
      category: "characters",
      price: 0,
      width: 14,
      layer: "actor",
      imgSrc: "assets/img/world/char-lumi.png",
      tags: ["character", "hold-owner", "wear-owner", "outfit-owner"],
      anchors: {
        hat: { x: 54, y: 14, w: 42 },
        eyes: { x: 54, y: 37, w: 56 },
        neck: { x: 54, y: 58, w: 40 },
        cape: { x: 54, y: 49, w: 94 },
        hand: { x: 88, y: 54, w: 36 }
      },
      outfitSprites: {
        "outfit-lumi-pajama": "assets/img/world/char-lumi-pajama.png",
        "outfit-lumi-wizard": "assets/img/world/char-lumi-wizard.png",
        "outfit-lumi-raincoat": "assets/img/world/char-lumi-raincoat.png",
        "outfit-lumi-dress": "assets/img/world/char-lumi-dress.png"
      },
      desc: "Dein kleiner Lern-Fuchs – trägt Outfits, Hüte & Accessoires!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        const outfit = (context && context.equippedOutfit) || "classic";
        return renderImageSprite(resolveAssetSrc("char-lumi.png"), "Lumi", {
          state: state,
          isThumb: isThumb,
          outfitOverlay: outfit !== "classic" ? outfit : null,
          anchors: this.anchors,
          outfitSprites: this.outfitSprites
        });
      }
    },
    {
      id: "char-finn",
      name: "Bär Finn",
      category: "characters",
      price: 38,
      width: 14.5,
      layer: "actor",
      imgSrc: "assets/img/world/char-finn.png",
      tags: ["character", "hold-owner", "wear-owner", "outfit-owner"],
      anchors: {
        hat: { x: 49, y: 10, w: 44 },
        eyes: { x: 49, y: 32, w: 58 },
        neck: { x: 48, y: 54, w: 44 },
        cape: { x: 50, y: 47, w: 96 },
        hand: { x: 89, y: 51, w: 36 }
      },
      outfitSprites: {
        "outfit-lumi-pajama": "assets/img/world/char-finn-pajama.png",
        "outfit-lumi-wizard": "assets/img/world/char-finn-wizard.png",
        "outfit-lumi-raincoat": "assets/img/world/char-finn-raincoat.png",
        "outfit-lumi-dress": "assets/img/world/char-finn-dress.png"
      },
      desc: "Lumis gemütlicher Freund – trägt alle Outfits, Hüte & Accessoires!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/char-finn.png", "Bär Finn", {
          state: state,
          isThumb: isThumb,
          anchors: this.anchors,
          outfitSprites: this.outfitSprites
        });
      }
    },
    {
      id: "char-pipo",
      name: "Pinguin Pipo",
      category: "characters",
      price: 40,
      width: 13.8,
      layer: "actor",
      imgSrc: "assets/img/world/char-pipo.png",
      tags: ["character", "hold-owner", "wear-owner", "outfit-owner"],
      anchors: {
        hat: { x: 52, y: 10, w: 42 },
        eyes: { x: 53, y: 34, w: 58 },
        neck: { x: 52, y: 56, w: 40 },
        cape: { x: 52, y: 45, w: 96 },
        hand: { x: 11, y: 65, w: 36 }
      },
      outfitSprites: {
        "outfit-lumi-pajama": "assets/img/world/char-pipo-pajama.png",
        "outfit-lumi-wizard": "assets/img/world/char-pipo-wizard.png",
        "outfit-lumi-raincoat": "assets/img/world/char-pipo-raincoat.png",
        "outfit-lumi-dress": "assets/img/world/char-pipo-dress.png"
      },
      desc: "Kuscheliger Eisblau-Pinguin – liebt das Winterland & den Strand!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/char-pipo.png", "Pinguin Pipo", {
          state: state,
          isThumb: isThumb,
          anchors: this.anchors,
          outfitSprites: this.outfitSprites
        });
      }
    },
    {
      id: "char-stella",
      name: "Einhorn Stella",
      category: "characters",
      price: 48,
      width: 14.4,
      layer: "actor",
      imgSrc: "assets/img/world/char-stella.png",
      tags: ["character", "hold-owner", "wear-owner", "outfit-owner"],
      anchors: {
        hat: { x: 48, y: 10, w: 40 },
        eyes: { x: 45, y: 35, w: 56 },
        neck: { x: 48, y: 56, w: 40 },
        cape: { x: 49, y: 48, w: 94 },
        hand: { x: 46, y: 64, w: 36 }
      },
      outfitSprites: {
        "outfit-lumi-pajama": "assets/img/world/char-stella-pajama.png",
        "outfit-lumi-wizard": "assets/img/world/char-stella-wizard.png",
        "outfit-lumi-raincoat": "assets/img/world/char-stella-raincoat.png",
        "outfit-lumi-dress": "assets/img/world/char-stella-dress.png"
      },
      desc: "Zauberhaftes Plüsch-Einhorn mit goldenem Horn & Pastell-Mähne!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/char-stella.png", "Einhorn Stella", {
          state: state,
          isThumb: isThumb,
          anchors: this.anchors,
          outfitSprites: this.outfitSprites
        });
      }
    },
    {
      id: "char-mila",
      name: "Rehkitz Mila",
      category: "characters",
      price: 44,
      width: 14.2,
      layer: "actor",
      imgSrc: "assets/img/world/char-mila.png",
      tags: ["character", "hold-owner", "wear-owner", "outfit-owner"],
      anchors: {
        hat: { x: 47, y: 12, w: 40 },
        eyes: { x: 48, y: 39, w: 56 },
        neck: { x: 49, y: 58, w: 38 },
        cape: { x: 50, y: 48, w: 92 },
        hand: { x: 20, y: 69, w: 34 }
      },
      outfitSprites: {
        "outfit-lumi-pajama": "assets/img/world/char-mila-pajama.png",
        "outfit-lumi-wizard": "assets/img/world/char-mila-wizard.png",
        "outfit-lumi-raincoat": "assets/img/world/char-mila-raincoat.png",
        "outfit-lumi-dress": "assets/img/world/char-mila-dress.png"
      },
      desc: "Sanfte Wald-Freundin – liebt den Zauber-Wald und alle Outfits!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/char-mila.png", "Rehkitz Mila", {
          state: state,
          isThumb: isThumb,
          anchors: this.anchors,
          outfitSprites: this.outfitSprites
        });
      }
    },
    {
      id: "char-momo",
      name: "Panda Momo",
      category: "characters",
      price: 42,
      width: 14.4,
      layer: "actor",
      imgSrc: "assets/img/world/char-momo.png",
      tags: ["character", "hold-owner", "wear-owner", "outfit-owner"],
      anchors: {
        hat: { x: 49, y: 10, w: 42 },
        eyes: { x: 50, y: 35, w: 58 },
        neck: { x: 52, y: 56, w: 40 },
        cape: { x: 52, y: 48, w: 94 },
        hand: { x: 10, y: 51, w: 35 }
      },
      outfitSprites: {
        "outfit-lumi-pajama": "assets/img/world/char-momo-pajama.png",
        "outfit-lumi-wizard": "assets/img/world/char-momo-wizard.png",
        "outfit-lumi-raincoat": "assets/img/world/char-momo-raincoat.png",
        "outfit-lumi-dress": "assets/img/world/char-momo-dress.png"
      },
      desc: "Gemütlicher Kuschel-Panda im Pfirsich-Pulli – bereit für Abenteuer!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/char-momo.png", "Panda Momo", {
          state: state,
          isThumb: isThumb,
          anchors: this.anchors,
          outfitSprites: this.outfitSprites
        });
      }
    },
    {
      id: "char-drago",
      name: "Drache Fips",
      category: "characters",
      price: 46,
      width: 14.8,
      layer: "actor",
      imgSrc: "assets/img/world/char-drago.png",
      tags: ["character", "hold-owner", "wear-owner", "outfit-owner"],
      anchors: {
        hat: { x: 45, y: 12.5, w: 40 },
        eyes: { x: 42, y: 28, w: 60 },
        neck: { x: 39, y: 50.5, w: 39 },
        cape: { x: 43, y: 47, w: 96 },
        hand: { x: 13, y: 61, w: 34 }
      },
      outfitSprites: {
        "outfit-lumi-pajama": "assets/img/world/char-drago-pajama.png",
        "outfit-lumi-wizard": "assets/img/world/char-drago-wizard.png",
        "outfit-lumi-raincoat": "assets/img/world/char-drago-raincoat.png",
        "outfit-lumi-dress": "assets/img/world/char-drago-dress.png"
      },
      desc: "Lustiger grüner Plüsch-Drache – immer für Quatsch & Abenteuer zu haben!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/char-drago.png", "Drache Fips", {
          state: state,
          isThumb: isThumb,
          anchors: this.anchors,
          outfitSprites: this.outfitSprites
        });
      }
    },
    {
      id: "pet-mochi",
      name: "Häschen Mochi",
      category: "characters",
      price: 0,
      width: 9.8,
      layer: "actor",
      imgSrc: "assets/img/world/pet-mochi.png",
      tags: ["pet", "wear-owner", "outfit-owner"],
      anchors: {
        hat: { x: 45, y: 26, w: 44 },
        eyes: { x: 39, y: 48, w: 54 },
        neck: { x: 40, y: 69, w: 40 },
        cape: { x: 48, y: 56, w: 98 }
      },
      outfitSprites: {
        "outfit-lumi-pajama": "assets/img/world/pet-mochi-pajama.png",
        "outfit-lumi-wizard": "assets/img/world/pet-mochi-wizard.png",
        "outfit-lumi-raincoat": "assets/img/world/pet-mochi-raincoat.png",
        "outfit-lumi-dress": "assets/img/world/pet-mochi-dress.png"
      },
      desc: "Liebt Möhren über alles – und trägt auch alle Outfits!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite(resolveAssetSrc("pet-mochi.png"), "Häschen Mochi", {
          state: state,
          isThumb: isThumb,
          anchors: this.anchors,
          outfitSprites: this.outfitSprites
        });
      }
    },
    {
      id: "pet-owl",
      name: "Eule Pip",
      category: "characters",
      price: 0,
      giftOnly: true,
      width: 10,
      layer: "actor",
      imgSrc: "assets/img/world/pet-owl.png",
      tags: ["pet", "wear-owner", "outfit-owner"],
      anchors: {
        hat: { x: 49, y: 9, w: 44 },
        eyes: { x: 47, y: 34, w: 58 },
        neck: { x: 48, y: 58, w: 44 },
        cape: { x: 49, y: 43, w: 102 }
      },
      outfitSprites: {
        "outfit-lumi-pajama": "assets/img/world/pet-owl-pajama.png",
        "outfit-lumi-wizard": "assets/img/world/pet-owl-wizard.png",
        "outfit-lumi-raincoat": "assets/img/world/pet-owl-raincoat.png",
        "outfit-lumi-dress": "assets/img/world/pet-owl-dress.png"
      },
      desc: "Schlaue kleine Eule – sieht in jedem Outfit zauberhaft aus!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/pet-owl.png", "Eule Pip", {
          state: state,
          isThumb: isThumb,
          anchors: this.anchors,
          outfitSprites: this.outfitSprites
        });
      }
    },
    {
      id: "pet-corgi",
      name: "Corgi Biscuit",
      category: "characters",
      price: 42,
      width: 11.2,
      layer: "actor",
      imgSrc: "assets/img/world/pet-corgi.png",
      tags: ["pet", "wear-owner", "outfit-owner"],
      anchors: {
        hat: { x: 46, y: 15, w: 44 },
        eyes: { x: 43, y: 39, w: 55 },
        neck: { x: 43, y: 66, w: 42 },
        cape: { x: 48, y: 52, w: 102 }
      },
      outfitSprites: {
        "outfit-lumi-pajama": "assets/img/world/pet-corgi-pajama.png",
        "outfit-lumi-wizard": "assets/img/world/pet-corgi-wizard.png",
        "outfit-lumi-raincoat": "assets/img/world/pet-corgi-raincoat.png",
        "outfit-lumi-dress": "assets/img/world/pet-corgi-dress.png"
      },
      desc: "Ein fröhlicher kleiner Hund aus London – bereit zum Verkleiden!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/pet-corgi.png", "Corgi Biscuit", {
          state: state,
          isThumb: isThumb,
          anchors: this.anchors,
          outfitSprites: this.outfitSprites
        });
      }
    },
    {
      id: "pet-cat",
      name: "Katze Luna",
      category: "characters",
      price: 45,
      width: 10.6,
      layer: "actor",
      imgSrc: "assets/img/world/pet-cat.png",
      tags: ["pet", "wear-owner", "outfit-owner"],
      anchors: {
        hat: { x: 51, y: 13, w: 44 },
        eyes: { x: 50, y: 42, w: 58 },
        neck: { x: 50, y: 67, w: 40 },
        cape: { x: 51, y: 52, w: 98 }
      },
      outfitSprites: {
        "outfit-lumi-pajama": "assets/img/world/pet-cat-pajama.png",
        "outfit-lumi-wizard": "assets/img/world/pet-cat-wizard.png",
        "outfit-lumi-raincoat": "assets/img/world/pet-cat-raincoat.png",
        "outfit-lumi-dress": "assets/img/world/pet-cat-dress.png"
      },
      desc: "Funkelnde Mond-Katze – trägt alle Outfits mit Stil!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/pet-cat.png", "Katze Luna", {
          state: state,
          isThumb: isThumb,
          anchors: this.anchors,
          outfitSprites: this.outfitSprites
        });
      }
    },

    // === Möbel ===
    {
      id: "furn-bed",
      name: "Wolken-Bett",
      category: "furniture",
      price: 0,
      width: 24,
      layer: "furniture",
      imgSrc: "assets/img/world/furn-bed.png",
      tags: ["sleep", "surface"],
      surface: { xMin: 0.2, xMax: 0.8, yRatio: 0.56 },
      desc: "Ziehe Lumi oder ein Haustier hierher zum Schlafen.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite(resolveAssetSrc("furn-bed.png"), "Wolken-Bett", {
          state: state,
          isThumb: isThumb
        });
      }
    },
    {
      id: "furn-rug",
      name: "Sternen-Teppich",
      category: "furniture",
      price: 0,
      width: 34,
      layer: "floor",
      imgSrc: "assets/img/world/furn-rug.png",
      tags: ["floor"],
      desc: "Macht jedes Zimmer sofort kuschelig warm.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/furn-rug.png", "Sternen-Teppich", {
          state: state,
          isThumb: isThumb
        });
      }
    },
    {
      id: "furn-table",
      name: "Holztisch",
      category: "furniture",
      price: 0,
      width: 21,
      layer: "furniture",
      imgSrc: "assets/img/world/furn-table.png",
      tags: ["surface"],
      surface: { xMin: 0.15, xMax: 0.85, yRatio: 0.28 },
      desc: "Perfekt für Snacks, Tee und Bücher.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite(resolveAssetSrc("furn-table.png"), "Holztisch", {
          state: state,
          isThumb: isThumb
        });
      }
    },
    {
      id: "furn-lamp",
      name: "Stehlampe",
      category: "furniture",
      price: 0,
      width: 11.5,
      layer: "furniture",
      imgSrc: "assets/img/world/furn-lamp.png",
      tags: ["toggle", "light", "placeable-on-surface"],
      desc: "Antippen zum An- und Ausschalten!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        const on = !(state && state.on === false);
        return renderImageSprite(resolveAssetSrc("furn-lamp.png"), "Stehlampe", {
          state: state,
          isThumb: isThumb,
          isLamp: true,
          lampOn: on
        });
      }
    },
    {
      id: "furn-bookshelf",
      name: "Bücherregal",
      category: "furniture",
      price: 0,
      width: 19,
      layer: "furniture",
      imgSrc: "assets/img/world/furn-bookshelf.png",
      tags: ["sparkle", "surface"],
      surface: { xMin: 0.14, xMax: 0.86, yRatio: 0.08 },
      desc: "Antippen – hier funkelt immer ein neues Wissen!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite(resolveAssetSrc("furn-bookshelf.png"), "Bücherregal", {
          state: state,
          isThumb: isThumb
        });
      }
    },
    {
      id: "furn-sofa",
      name: "Kuschel-Sofa",
      category: "furniture",
      price: 26,
      width: 24,
      layer: "furniture",
      imgSrc: "assets/img/world/furn-sofa.png",
      tags: ["seat", "surface"],
      surface: { xMin: 0.18, xMax: 0.82, yRatio: 0.6 },
      desc: "Ziehe eine Figur darauf zum Hinsetzen.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/furn-sofa.png", "Kuschel-Sofa", {
          state: state,
          isThumb: isThumb
        });
      }
    },
    {
      id: "furn-fridge",
      name: "Pastell-Kühlschrank",
      category: "furniture",
      price: 30,
      width: 14,
      layer: "furniture",
      imgSrc: "assets/img/world/furn-fridge.png",
      tags: ["toggle", "surface"],
      surface: { xMin: 0.2, xMax: 0.8, yRatio: 0.07 },
      desc: "Antippen zum Öffnen – voller leckerer Snacks!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        const open = Boolean(state && state.open);
        return renderImageSprite("assets/img/world/furn-fridge.png", "Pastell-Kühlschrank", {
          state: state,
          isThumb: isThumb,
          fridgeOpen: open
        });
      }
    },
    {
      id: "furn-easel",
      name: "Mal-Staffelei",
      category: "furniture",
      price: 24,
      width: 14.5,
      layer: "furniture",
      imgSrc: "assets/img/world/furn-easel.png",
      tags: ["cycle"],
      desc: "Antippen, um zwischen 3 Kunstwerken zu wechseln!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        const idx = (state && typeof state.art === "number" ? state.art : 0) % 3;
        return renderImageSprite("assets/img/world/furn-easel.png", "Mal-Staffelei", {
          state: state,
          isThumb: isThumb,
          easelArt: idx
        });
      }
    },
    {
      id: "furn-tent",
      name: "Sternen-Tipi",
      category: "furniture",
      price: 32,
      width: 23,
      layer: "furniture",
      imgSrc: "assets/img/world/furn-tent.png",
      tags: ["toggle", "light"],
      desc: "Antippen für gemütliche Tipi-Lichterkette!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        const on = !(state && state.on === false);
        return renderImageSprite("assets/img/world/furn-tent.png", "Sternen-Tipi", {
          state: state,
          isThumb: isThumb,
          isLamp: true,
          lampOn: on
        });
      }
    },
    {
      id: "furn-bench",
      name: "Garten-Bank",
      category: "furniture",
      price: 22,
      width: 22,
      layer: "furniture",
      imgSrc: "assets/img/world/furn-bench.png",
      tags: ["seat", "surface"],
      surface: { xMin: 0.16, xMax: 0.84, yRatio: 0.6 },
      desc: "Gemütlicher Platz zum Ausruhen.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/furn-bench.png", "Garten-Bank", {
          state: state,
          isThumb: isThumb
        });
      }
    },

    // === Essen & Trinken ===
    {
      id: "prop-apple",
      name: "Knack-Apfel",
      category: "food",
      price: 0,
      width: 6.5,
      layer: "prop",
      imgSrc: "assets/img/world/prop-apple.png",
      tags: ["food"],
      desc: "Ziehe ihn auf Lumi, Finn oder ein Tier zum Füttern!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-apple.png", "Knack-Apfel", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-cupcake",
      name: "Cupcake",
      category: "food",
      price: 0,
      width: 6.8,
      layer: "prop",
      imgSrc: "assets/img/world/prop-cupcake.png",
      tags: ["food"],
      desc: "Süße Belohnung nach dem Lernen!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-cupcake.png", "Cupcake", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-tea",
      name: "Teekanne",
      category: "food",
      price: 10,
      width: 9,
      layer: "prop",
      imgSrc: "assets/img/world/prop-tea.png",
      tags: ["food", "holdable"],
      desc: "Englische Tea-Time! Kann auch gehalten werden.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-tea.png", "Teekanne", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-pizza",
      name: "Pizza-Stück",
      category: "food",
      price: 12,
      width: 7.8,
      layer: "prop",
      imgSrc: "assets/img/world/prop-pizza.png",
      tags: ["food"],
      desc: "Lecker heiß und knusprig!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-pizza.png", "Pizza-Stück", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-icecream",
      name: "Eiswaffel",
      category: "food",
      price: 10,
      width: 6.4,
      layer: "prop",
      imgSrc: "assets/img/world/prop-icecream.png",
      tags: ["food"],
      desc: "Erdbeer und Mint – erfrischend lecker!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-icecream.png", "Eiswaffel", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-carrot",
      name: "Möhre",
      category: "food",
      price: 8,
      width: 6.8,
      layer: "prop",
      imgSrc: "assets/img/world/prop-carrot.png",
      tags: ["food", "carrot"],
      desc: "Häschen Mochis allerliebster Snack!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-carrot.png", "Möhre", { state: state, isThumb: isThumb });
      }
    },

    // === Deko & Natur ===
    {
      id: "furn-plant",
      name: "Wunder-Pflanze",
      category: "decor",
      price: 0,
      width: 12,
      layer: "furniture",
      imgSrc: "assets/img/world/furn-plant.png",
      tags: ["plant", "placeable-on-surface"],
      desc: "Mit der Gießkanne gießen, damit sie aufblüht!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        const stage = state && typeof state.stage === "number" ? state.stage : 0;
        return renderImageSprite(resolveAssetSrc("furn-plant.png"), "Wunder-Pflanze", {
          state: state,
          isThumb: isThumb,
          plantStage: stage
        });
      }
    },
    {
      id: "prop-watering-can",
      name: "Gießkanne",
      category: "decor",
      price: 0,
      width: 10.5,
      layer: "prop",
      imgSrc: "assets/img/world/prop-watering-can.png",
      tags: ["water"],
      desc: "Ziehe sie auf die Pflanze, damit sie wächst!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-watering-can.png", "Gießkanne", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-radio",
      name: "Musikbox",
      category: "decor",
      price: 0,
      width: 10.5,
      layer: "prop",
      imgSrc: "assets/img/world/prop-radio.png",
      tags: ["music", "toggle"],
      desc: "Antippen für eine kleine Melodie!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        const on = Boolean(state && state.on);
        return renderImageSprite("assets/img/world/prop-radio.png", "Musikbox", {
          state: state,
          isThumb: isThumb,
          radioOn: on
        });
      }
    },
    {
      id: "prop-globe",
      name: "Globus",
      category: "decor",
      price: 16,
      width: 9.8,
      layer: "prop",
      imgSrc: "assets/img/world/prop-globe.png",
      tags: ["sparkle"],
      desc: "Antippen für kleine Weltentdecker-Funken.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-globe.png", "Globus", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-telescope",
      name: "Teleskop",
      category: "decor",
      price: 22,
      width: 13.5,
      layer: "furniture",
      imgSrc: "assets/img/world/prop-telescope.png",
      tags: ["sparkle"],
      desc: "Schau damit nachts in den Sternenhimmel!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-telescope.png", "Teleskop", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-pillar",
      name: "Römer-Säule",
      category: "decor",
      price: 18,
      width: 9.5,
      layer: "furniture",
      imgSrc: "assets/img/world/prop-pillar.png",
      tags: ["sparkle"],
      desc: "Echte Latein-Deko direkt aus dem alten Rom.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-pillar.png", "Römer-Säule", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-lamp-london",
      name: "London-Lampe",
      category: "decor",
      price: 22,
      width: 10.5,
      layer: "furniture",
      imgSrc: "assets/img/world/prop-lamp-london.png",
      tags: ["toggle", "light"],
      desc: "Leuchtet wie eine rote Telefonzelle!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        const on = !(state && state.on === false);
        return renderImageSprite("assets/img/world/prop-lamp-london.png", "London-Lampe", {
          state: state,
          isThumb: isThumb,
          isLamp: true,
          lampOn: on
        });
      }
    },

    // === Spielsachen & Hüte ===
    {
      id: "prop-book",
      name: "Zauberbuch",
      category: "toys",
      price: 0,
      width: 7.4,
      layer: "prop",
      imgSrc: "assets/img/world/prop-book.png",
      tags: ["holdable", "sparkle"],
      desc: "Ziehe es auf Lumi oder Finn zum Halten!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-book.png", "Zauberbuch", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-plushie",
      name: "Kuschel-Hase",
      category: "toys",
      price: 0,
      width: 7.4,
      layer: "prop",
      imgSrc: "assets/img/world/prop-plushie.png",
      tags: ["holdable"],
      desc: "Ein weicher Freund zum Mitnehmen.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-plushie.png", "Kuschel-Hase", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "furn-wardrobe",
      name: "Kleiderschrank",
      category: "furniture",
      price: 0,
      width: 19.5,
      layer: "furniture",
      imgSrc: "assets/img/world/furn-wardrobe.png",
      tags: ["wardrobe", "surface"],
      surface: { xMin: 0.16, xMax: 0.84, yRatio: 0.08 },
      desc: "Antippen, um Outfits & Accessoires im Dock zu öffnen!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/furn-wardrobe.png", "Kleiderschrank", {
          state: state,
          isThumb: isThumb
        });
      }
    },
    {
      id: "prop-hat-party",
      name: "Party-Hut",
      category: "clothes",
      price: 0,
      width: 6.8,
      layer: "prop",
      imgSrc: "assets/img/world/prop-hat-party.png",
      tags: ["hat"],
      wearAdjust: { yOffset: 1, scale: 0.94 },
      desc: "Ziehe ihn auf den Kopf von Lumi oder einem Tier!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-hat-party.png", "Party-Hut", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-hat-laurel",
      name: "Lorbeerkranz",
      category: "clothes",
      price: 20,
      width: 8,
      layer: "prop",
      imgSrc: "assets/img/world/prop-hat-laurel.png",
      tags: ["hat"],
      wearAdjust: { yOffset: 4, scale: 1.04 },
      desc: "Sieger-Kranz aus dem alten Rom!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-hat-laurel.png", "Lorbeerkranz", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-hat-crown",
      name: "Gold-Krone",
      category: "clothes",
      price: 24,
      width: 7.4,
      layer: "prop",
      imgSrc: "assets/img/world/prop-hat-crown.png",
      tags: ["hat"],
      wearAdjust: { yOffset: 2, scale: 0.96 },
      desc: "Für echte Lern-Champions.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-hat-crown.png", "Gold-Krone", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "acc-glasses-star",
      name: "Sternen-Brille",
      category: "clothes",
      price: 0,
      width: 7.8,
      layer: "prop",
      imgSrc: "assets/img/world/acc-glasses-star.png",
      tags: ["glasses"],
      desc: "Ziehe sie auf Lumi oder ein Tier für echte Star-Laune!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/acc-glasses-star.png", "Sternen-Brille", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "acc-glasses-round",
      name: "Schlaue Brille",
      category: "clothes",
      price: 18,
      width: 7.8,
      layer: "prop",
      imgSrc: "assets/img/world/acc-glasses-round.png",
      tags: ["glasses"],
      desc: "Goldene runde Brille für kleine Zauberer & Forscher.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/acc-glasses-round.png", "Schlaue Brille", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "acc-neck-bow",
      name: "Plüsch-Fliege",
      category: "clothes",
      price: 0,
      width: 6.8,
      layer: "prop",
      imgSrc: "assets/img/world/acc-neck-bow.png",
      tags: ["neck"],
      desc: "Kuschelige Schleife mit goldenem Stern für alle Freunde.",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/acc-neck-bow.png", "Plüsch-Fliege", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "acc-cape-star",
      name: "Sternen-Umhang",
      category: "clothes",
      price: 28,
      width: 8.6,
      layer: "prop",
      imgSrc: "assets/img/world/acc-cape-star.png",
      tags: ["neck"],
      behindBody: true,
      desc: "Magischer Samt-Umhang – weht cool hinter der Figur!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/acc-cape-star.png", "Sternen-Umhang", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "outfit-lumi-pajama",
      name: "Sternen-Pyjama",
      category: "clothes",
      price: 0,
      width: 9,
      layer: "prop",
      imgSrc: "assets/img/world/outfit-hanger-pajama.png",
      tags: ["outfit"],
      desc: "Auf Lumi oder einen Freund ziehen für einen gemütlichen Schlafanzug!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/outfit-hanger-pajama.png", "Sternen-Pyjama", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "outfit-lumi-wizard",
      name: "Zauberer-Robe",
      category: "clothes",
      price: 40,
      width: 9,
      layer: "prop",
      imgSrc: "assets/img/world/outfit-hanger-wizard.png",
      tags: ["outfit"],
      desc: "Auf Lumi oder einen Freund ziehen für magische Lern-Abenteuer!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/outfit-hanger-wizard.png", "Zauberer-Robe", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "outfit-lumi-raincoat",
      name: "Regenmantel",
      category: "clothes",
      price: 34,
      width: 9,
      layer: "prop",
      imgSrc: "assets/img/world/outfit-hanger-raincoat.png",
      tags: ["outfit"],
      desc: "Sonnengelber Plüsch-Mantel – passt allen deinen Freunden!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/outfit-hanger-raincoat.png", "Regenmantel", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "outfit-lumi-dress",
      name: "Festtags-Kleid",
      category: "clothes",
      price: 44,
      width: 9,
      layer: "prop",
      imgSrc: "assets/img/world/outfit-hanger-dress.png",
      tags: ["outfit"],
      desc: "Rosa Strick- und Tüll-Kleid mit zarter Schleife – für alle Freunde!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/outfit-hanger-dress.png", "Festtags-Kleid", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-wand",
      name: "Zauberstab",
      category: "toys",
      price: 26,
      width: 6.8,
      layer: "prop",
      imgSrc: "assets/img/world/prop-wand.png",
      tags: ["wand", "holdable", "sparkle"],
      desc: "Ziehe ihn auf ein beliebiges Ding für Sternen-Magie!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-wand.png", "Zauberstab", { state: state, isThumb: isThumb });
      }
    },
    {
      id: "prop-guitar",
      name: "Ukulele",
      category: "toys",
      price: 22,
      width: 7.4,
      layer: "prop",
      imgSrc: "assets/img/world/prop-guitar.png",
      tags: ["music", "holdable"],
      desc: "Antippen für einen fröhlichen Akkord!",
      renderSvg(state, context) {
        const isThumb = Boolean(context && context.svgPrefix && /^(dk|sh)-/.test(context.svgPrefix));
        return renderImageSprite("assets/img/world/prop-guitar.png", "Ukulele", { state: state, isThumb: isThumb });
      }
    }
  ];

  const ITEM_MAP = {};
  ITEMS.forEach((item) => {
    ITEM_MAP[item.id] = item;
  });

  const ROOM_MAP = {};
  ROOMS.forEach((room) => {
    ROOM_MAP[room.id] = room;
  });

  function renderRoomBackgroundSvg(roomId, roomState, context) {
    const st = roomState || {};
    const isNight = st.timeOfDay === "night";
    const lightsOn = st.fairyLights !== false;
    const pfx = "lw-bg-" + String(roomId || "room").replace(/[^a-zA-Z0-9_-]/g, "");

    const roomMeta = ROOM_MAP[roomId];
    if (roomMeta && roomMeta.isOutdoor) {
      const bgOutdoor = isNight ? roomMeta.bgNight : roomMeta.bgDay;
      return `<div class="lw-bg-photo-wrap lw-garden-wrap">
        <img src="${bgOutdoor}" alt="${roomMeta.name}" class="lw-bg-photo" draggable="false" />
        <div class="lw-fairy-glow ${lightsOn ? "is-on" : ""}"></div>
      </div>`;
    }

    // Photo Backdrop: cozy-room ("Lumis Haus" — 2-panel dollhouse strip)
    const isNightPhoto = isNight;
    const cozySrc = resolveAssetSrc(isNightPhoto ? "room-cozy-night.jpg" : "room-cozy-day.jpg");
    const livingSrc = resolveAssetSrc(isNightPhoto ? "room-living-night.jpg" : "room-living-day.jpg");
    const pillLabel = isNightPhoto ? "🌙 Nacht" : "☀️ Tag";
    return `<div class="lw-bg-strip lw-bg-strip-2">
      <div class="lw-bg-panel" data-panel-index="0">
        <img src="${cozySrc}" alt="Lumis Zimmer" class="lw-bg-photo" draggable="false" />
        <button type="button" class="lw-window-hotspot" data-room-action="toggle-time" data-panel-index="0" title="Tippen für Tag / Nacht">
          <span class="lw-window-pill">${pillLabel}</span>
        </button>
      </div>
      <div class="lw-bg-panel" data-panel-index="1">
        <img src="${livingSrc}" alt="Wohnzimmer" class="lw-bg-photo" draggable="false" />
        <button type="button" class="lw-window-hotspot lw-window-living" data-room-action="toggle-time" data-panel-index="1" title="Tippen für Tag / Nacht">
          <span class="lw-window-pill">${pillLabel}</span>
        </button>
      </div>
      <div class="lw-room-divider" aria-hidden="true"></div>
    </div>`;
  }

  LernHub.WorldCatalog = {
    CATEGORIES: CATEGORIES,
    ROOMS: ROOMS,
    ITEMS: ITEMS,
    resolveAssetSrc: resolveAssetSrc,
    getItem(id) {
      return ITEM_MAP[id] || null;
    },
    getRoom(id) {
      return ROOM_MAP[id] || null;
    },
    getItemsByCategory(catId) {
      return ITEMS.filter((it) => it.category === catId);
    },
    renderRoomBackgroundSvg: renderRoomBackgroundSvg
  };
})(typeof window !== "undefined" ? window : globalThis);
