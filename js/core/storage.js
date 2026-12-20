(function (global) {
  const LernHub = (global.LernHub = global.LernHub || {});

  const STORAGE_KEY = "lernhub_progress_v2";
  const LEGACY_STORAGE_KEY = "lernhub_progress_v1";

  const LEVELS = [
    { threshold: 0, level: 1, title: "Sternen-Starter" },
    { threshold: 15, level: 2, title: "Wort-Entdecker" },
    { threshold: 40, level: 3, title: "Satz-Baumeister" },
    { threshold: 80, level: 4, title: "Grammatik-Profi" },
    { threshold: 140, level: 5, title: "Sprach-Champion" },
    { threshold: 220, level: 6, title: "Super-Stern" }
  ];

  const BADGES = [
    { id: "first-round", icon: "🚀", title: "Erster Schritt", desc: "Erste Runde erfolgreich beendet" },
    { id: "streak-5", icon: "🔥", title: "Heißer Lauf", desc: "5 Aufgaben am Stück richtig gelöst" },
    { id: "streak-10", icon: "⚡", title: "Unaufhaltsam", desc: "10 Aufgaben am Stück richtig gelöst" },
    { id: "perfect-round", icon: "💯", title: "Fehlerfrei!", desc: "100 % in einer ganzen Runde erreicht" },
    { id: "stars-25", icon: "⭐", title: "Sternen-Sammler", desc: "25 Sterne gesammelt" },
    { id: "stars-100", icon: "🌟", title: "Sternen-Meister", desc: "100 Sterne gesammelt" },
    { id: "mistake-crusher", icon: "🎯", title: "Fehler-Bezwinger", desc: "Eine „Zweite Chance“-Aufgabe geknackt" },
    { id: "daily-goal", icon: "🏆", title: "Tages-Champion", desc: "Das Tagesziel erreicht" },
    { id: "fashion-fan", icon: "🎨", title: "Lumi-Stylist", desc: "Erstes Outfit oder neuen Rahmen freigeschaltet" },
    { id: "cheatsheet-reader", icon: "📖", title: "Schlauer Fuchs", desc: "Einen Grammatik-Spickzettel genutzt" },
    { id: "world-visitor", icon: "🏡", title: "Welt-Entdecker", desc: "Lumis Welt zum ersten Mal besucht" },
    { id: "world-decorator", icon: "🛋️", title: "Raum-Designer", desc: "Erstes Item für Lumis Welt gekauft" }
  ];

  const WORLD_STARTER_ITEMS = [
    "char-lumi",
    "pet-mochi",
    "furn-bed",
    "furn-rug",
    "furn-table",
    "furn-lamp",
    "furn-bookshelf",
    "furn-plant",
    "prop-apple",
    "prop-cupcake",
    "prop-book",
    "prop-watering-can",
    "prop-radio",
    "prop-plushie",
    "prop-hat-party",
    "acc-glasses-star",
    "acc-neck-bow",
    "outfit-lumi-pajama",
    "furn-wardrobe"
  ];

  const WORLD_GIFT_POOL = [
    "pet-owl",
    "pet-corgi",
    "prop-hat-laurel",
    "prop-wand",
    "prop-telescope",
    "pet-cat",
    "prop-tea",
    "furn-tent",
    "prop-lamp-london",
    "prop-pillar",
    "outfit-lumi-wizard",
    "acc-cape-star",
    "char-pipo",
    "char-mila",
    "char-drago"
  ];

  const WORLD_GIFT_LABELS = {
    "pet-owl": { title: "Ein gefiederter Freund!", subtitle: "Pip die Eule möchte einziehen." },
    "pet-corgi": { title: "Englisch-Überraschung!", subtitle: "Biscuit der Corgi wedelt schon." },
    "prop-hat-laurel": { title: "Römer-Schatz!", subtitle: "Ein echter Lorbeerkranz für Lumi." },
    "prop-wand": { title: "Magisches Paket!", subtitle: "Ein funkelnder Sternen-Zauberstab." },
    "prop-telescope": { title: "Sternen-Entdeckung!", subtitle: "Ein Teleskop für Nacht-Abenteuer." },
    "pet-cat": { title: "Miau-Paket!", subtitle: "Luna die Katze schnurrt schon." },
    "prop-tea": { title: "Tea-Time-Gruß!", subtitle: "Eine gemütliche Teekanne." },
    "furn-tent": { title: "Gemütliches Zelt!", subtitle: "Ein Tipi mit Lichterkette." },
    "prop-lamp-london": { title: "London-Lampe!", subtitle: "Leuchtet wie eine rote Telefonzelle." },
    "prop-pillar": { title: "Antike Deko!", subtitle: "Eine kleine Römer-Säule." },
    "outfit-lumi-wizard": { title: "Zauberer-Robe!", subtitle: "Ein magisches Outfit für Lumi & Freunde!" },
    "acc-cape-star": { title: "Sternen-Umhang!", subtitle: "Passt allen deinen Freunden!" },
    "char-pipo": { title: "Winter-Überraschung!", subtitle: "Pinguin Pipo watschelt fröhlich herbei!" },
    "char-mila": { title: "Wald-Freundin!", subtitle: "Rehkitz Mila möchte einziehen!" },
    "char-drago": { title: "Drachen-Post!", subtitle: "Drache Fips flattert fröhlich herbei!" }
  };

  function cloneJson(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createDefaultRoomPlacements(roomId) {
    if (roomId === "garden-cafe") {
      return [
        { uid: "gc-table-1", itemId: "furn-table", x: 52, y: 78, flipped: false, state: {} },
        { uid: "gc-plant-1", itemId: "furn-plant", x: 22, y: 76, flipped: false, state: { stage: 1 } },
        { uid: "gc-lumi-1", itemId: "char-lumi", x: 38, y: 85, flipped: false, state: { pose: "idle", hatId: null, heldItemId: null } },
        { uid: "gc-apple-1", itemId: "prop-apple", x: 49, y: 68, flipped: false, state: { onSurfaceUid: "gc-table-1" } },
        { uid: "gc-can-1", itemId: "prop-watering-can", x: 76, y: 84, flipped: false, state: {} }
      ];
    }
    if (roomId === "beach-bay") {
      return [
        { uid: "bb-rug-1", itemId: "furn-rug", x: 48, y: 88, flipped: false, state: {} },
        { uid: "bb-lumi-1", itemId: "char-lumi", x: 42, y: 86, flipped: false, state: { pose: "idle", hatId: null, heldItemId: null } },
        { uid: "bb-glasses-1", itemId: "acc-glasses-star", x: 58, y: 88, flipped: false, state: {} },
        { uid: "bb-radio-1", itemId: "prop-radio", x: 28, y: 84, flipped: false, state: { on: false } },
        { uid: "bb-cupcake-1", itemId: "prop-cupcake", x: 142, y: 84, flipped: false, state: {} }
      ];
    }
    if (roomId === "magic-forest") {
      return [
        { uid: "mf-table-1", itemId: "furn-table", x: 56, y: 82, flipped: false, state: {} },
        { uid: "mf-lumi-1", itemId: "char-lumi", x: 36, y: 86, flipped: false, state: { pose: "idle", hatId: null, heldItemId: null } },
        { uid: "mf-mochi-1", itemId: "pet-mochi", x: 74, y: 88, flipped: false, state: { pose: "idle", hatId: null } },
        { uid: "mf-lamp-1", itemId: "furn-lamp", x: 18, y: 80, flipped: false, state: { on: true } },
        { uid: "mf-book-1", itemId: "prop-book", x: 56, y: 71, flipped: false, state: { onSurfaceUid: "mf-table-1" } }
      ];
    }
    if (roomId === "winter-land") {
      return [
        { uid: "wl-rug-1", itemId: "furn-rug", x: 50, y: 87, flipped: false, state: {} },
        { uid: "wl-lumi-1", itemId: "char-lumi", x: 38, y: 86, flipped: false, state: { pose: "idle", hatId: null, heldItemId: null } },
        { uid: "wl-mochi-1", itemId: "pet-mochi", x: 64, y: 88, flipped: false, state: { pose: "idle", hatId: null } },
        { uid: "wl-lamp-1", itemId: "furn-lamp", x: 16, y: 80, flipped: false, state: { on: true } },
        { uid: "wl-plushie-1", itemId: "prop-plushie", x: 146, y: 86, flipped: false, state: {} }
      ];
    }
    return [
      { uid: "cr-rug-1", itemId: "furn-rug", x: 50, y: 88, flipped: false, state: {} },
      { uid: "cr-bed-1", itemId: "furn-bed", x: 20, y: 80, flipped: false, state: {} },
      { uid: "cr-bookshelf-1", itemId: "furn-bookshelf", x: 80, y: 78, flipped: false, state: {} },
      { uid: "cr-table-1", itemId: "furn-table", x: 52, y: 82, flipped: false, state: {} },
      { uid: "cr-lamp-1", itemId: "furn-lamp", x: 9, y: 79, flipped: false, state: { on: true } },
      { uid: "cr-plant-1", itemId: "furn-plant", x: 92, y: 85, flipped: false, state: { stage: 0 } },
      { uid: "cr-radio-1", itemId: "prop-radio", x: 80, y: 55, flipped: false, state: { on: false, onSurfaceUid: "cr-bookshelf-1" } },
      { uid: "cr-apple-1", itemId: "prop-apple", x: 48, y: 71, flipped: false, state: { onSurfaceUid: "cr-table-1" } },
      { uid: "cr-cupcake-1", itemId: "prop-cupcake", x: 56, y: 71, flipped: false, state: { onSurfaceUid: "cr-table-1" } },
      { uid: "cr-can-1", itemId: "prop-watering-can", x: 85, y: 92, flipped: false, state: {} },
      { uid: "cr-lumi-1", itemId: "char-lumi", x: 36, y: 89, flipped: false, state: { pose: "idle", hatId: null, heldItemId: null } },
      { uid: "cr-mochi-1", itemId: "pet-mochi", x: 64, y: 91, flipped: false, state: { pose: "idle", hatId: null } }
    ];
  }

  const VALID_WORLD_STYLES = ["soft3d"];

  function createDefaultWorldState() {
    return {
      activeRoom: "cozy-room",
      artStyle: "soft3d",
      unlockedRooms: ["cozy-room"],
      ownedItems: WORLD_STARTER_ITEMS.slice(),
      rooms: {
        "cozy-room": {
          timeOfDay: "day",
          fairyLights: false,
          placements: createDefaultRoomPlacements("cozy-room")
        },
        "garden-cafe": {
          timeOfDay: "day",
          fairyLights: true,
          placements: createDefaultRoomPlacements("garden-cafe")
        }
      },
      pendingGifts: [
        {
          id: "welcome-gift",
          title: "Willkommens-Paket",
          subtitle: "Tippe zum Auspacken!",
          itemId: "pet-owl"
        }
      ],
      claimedGiftIds: [],
      claimedMilestones: []
    };
  }

  function normalizeRoom(rawRoom, fallbackRoomId) {
    const base = {
      timeOfDay: "day",
      fairyLights: fallbackRoomId !== "cozy-room",
      placements: createDefaultRoomPlacements(fallbackRoomId)
    };
    if (!rawRoom || typeof rawRoom !== "object") return base;

    const placements = Array.isArray(rawRoom.placements)
      ? rawRoom.placements
          .filter((p) => p && typeof p.itemId === "string" && p.itemId.length > 0)
          .map((p, idx) => ({
            uid: typeof p.uid === "string" && p.uid.length > 0 ? p.uid : fallbackRoomId + "-p-" + idx,
            itemId: p.itemId,
            x: typeof p.x === "number" && isFinite(p.x) ? Math.min(398, Math.max(2, p.x)) : 50,
            y: typeof p.y === "number" && isFinite(p.y) ? Math.min(98, Math.max(12, p.y)) : 75,
            flipped: Boolean(p.flipped),
            state: p.state && typeof p.state === "object" ? cloneJson(p.state) : {}
          }))
      : base.placements;

    return {
      timeOfDay: rawRoom.timeOfDay === "night" ? "night" : "day",
      fairyLights: typeof rawRoom.fairyLights === "boolean" ? rawRoom.fairyLights : base.fairyLights,
      placements: placements
    };
  }

  function normalizeWorldState(rawWorld) {
    const def = createDefaultWorldState();
    if (!rawWorld || typeof rawWorld !== "object") return def;

    const unlockedRooms = Array.isArray(rawWorld.unlockedRooms)
      ? rawWorld.unlockedRooms.filter((id) => typeof id === "string" && id.length > 0)
      : def.unlockedRooms.slice();
    if (unlockedRooms.indexOf("cozy-room") === -1) unlockedRooms.unshift("cozy-room");

    const activeRoom =
      typeof rawWorld.activeRoom === "string" && unlockedRooms.indexOf(rawWorld.activeRoom) !== -1
        ? rawWorld.activeRoom
        : "cozy-room";

    const ownedItems = [];
    const pushUnique = (list, val) => {
      if (typeof val === "string" && val.length > 0 && list.indexOf(val) === -1) list.push(val);
    };
    WORLD_STARTER_ITEMS.forEach((id) => pushUnique(ownedItems, id));
    if (Array.isArray(rawWorld.ownedItems)) {
      rawWorld.ownedItems.forEach((id) => pushUnique(ownedItems, id));
    }

    const roomsSrc = rawWorld.rooms && typeof rawWorld.rooms === "object" ? rawWorld.rooms : {};
    const rooms = {
      "cozy-room": normalizeRoom(roomsSrc["cozy-room"], "cozy-room"),
      "garden-cafe": normalizeRoom(roomsSrc["garden-cafe"], "garden-cafe")
    };
    Object.keys(roomsSrc).forEach((roomId) => {
      if (!rooms[roomId]) {
        rooms[roomId] = normalizeRoom(roomsSrc[roomId], roomId);
      }
    });

    const claimedGiftIds = Array.isArray(rawWorld.claimedGiftIds)
      ? rawWorld.claimedGiftIds.filter((id) => typeof id === "string")
      : [];

    const pendingGifts = Array.isArray(rawWorld.pendingGifts)
      ? rawWorld.pendingGifts.filter(
          (g) => g && typeof g.id === "string" && g.id.length > 0 && claimedGiftIds.indexOf(g.id) === -1
        )
      : [];

    const claimedMilestones = Array.isArray(rawWorld.claimedMilestones)
      ? rawWorld.claimedMilestones.filter((id) => typeof id === "string")
      : [];

    const artStyle =
      typeof rawWorld.artStyle === "string" && VALID_WORLD_STYLES.indexOf(rawWorld.artStyle) !== -1
        ? rawWorld.artStyle
        : "soft3d";

    return {
      activeRoom: activeRoom,
      artStyle: artStyle,
      unlockedRooms: unlockedRooms,
      ownedItems: ownedItems,
      rooms: rooms,
      pendingGifts: pendingGifts,
      claimedGiftIds: claimedGiftIds,
      claimedMilestones: claimedMilestones
    };
  }

  const MASTERED_COIN_COOLDOWN_MS = 24 * 60 * 60 * 1000;
  const DAILY_GOAL_BONUS_COINS = 5;

  function getModuleBaseCoins(moduleType) {
    if (moduleType === "type-in") return 3;
    if (moduleType === "sentence-builder") return 2;
    return 1;
  }

  function getTaskRewardPreview(taskKey, moduleType) {
    const base = getModuleBaseCoins(moduleType);
    const stat = taskKey ? state.taskStats[taskKey] : null;
    if (!stat || (stat.streak || 0) < 2) {
      return { coins: base, stars: 1, reason: "full" };
    }
    const lastAward = stat.lastCoinAt || stat.lastSeen || 0;
    if (Date.now() - lastAward >= MASTERED_COIN_COOLDOWN_MS) {
      return { coins: 1, stars: 1, reason: "refresh" };
    }
    return { coins: 0, stars: 1, reason: "mastered" };
  }

  function getModuleRewardSummary(mod) {
    const tasks = (mod && mod.tasks) || [];
    const baseCoins = getModuleBaseCoins(mod && mod.type);
    let rewardableCount = 0;
    let maxCoins = 0;
    for (let i = 0; i < tasks.length; i++) {
      const p = getTaskRewardPreview(tasks[i]._key, mod.type);
      if (p.coins > 0) {
        rewardableCount += 1;
        if (p.coins > maxCoins) maxCoins = p.coins;
      }
    }
    return {
      baseCoins: baseCoins,
      rewardableCount: rewardableCount,
      maxCoins: maxCoins,
      total: tasks.length
    };
  }

  const OUTFITS = [
    { id: "classic", name: "Klassik-Lumi", desc: "Reagiert mit 3 Stimmungen!", price: 0, preview: "assets/img/mascot-happy.png" },
    { id: "wizard", name: "Zauberer-Lumi", desc: "Mit magischem Sternenhut", price: 15, preview: "assets/img/lumi-wizard.png" },
    { id: "cool", name: "Superstar-Lumi", desc: "Mit Brille & Kopfhörern", price: 30, preview: "assets/img/lumi-cool.png" },
    { id: "astro", name: "Weltraum-Lumi", desc: "Bereit für die Galaxie!", price: 50, preview: "assets/img/lumi-astro.png" },
    { id: "royal", name: "Königs-Lumi", desc: "Mit goldener Meisterkrone", price: 80, preview: "assets/img/lumi-royal.png" }
  ];

  const FRAMES = [
    { id: "classic", name: "Standard-Ring", desc: "Schlicht & klar", price: 0, cssClass: "frame-classic" },
    { id: "gold", name: "Sternengold", desc: "Warmer goldener Glanz", price: 10, cssClass: "frame-gold" },
    { id: "rainbow", name: "Regenbogen", desc: "Bunter Zauberring", price: 25, cssClass: "frame-rainbow" },
    { id: "galaxy", name: "Nachthimmel", desc: "Leuchtende Indigo-Aura", price: 40, cssClass: "frame-galaxy" },
    { id: "emerald", name: "Smaragd-Funkeln", desc: "Frischer Mint-Schimmer", price: 60, cssClass: "frame-emerald" }
  ];

  function formatDate(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function todayStr() {
    return formatDate(new Date());
  }

  function yesterdayStr() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatDate(d);
  }

  function createDefaultState() {
    return {
      version: 2,
      stars: 0,
      coins: 0,
      streak: 0,
      bestStreak: 0,
      roundsCompleted: 0,
      daily: {
        date: todayStr(),
        count: 0,
        goal: 15,
        streakDays: 0,
        lastGoalMetDate: ""
      },
      bestScores: {},
      taskStats: {},
      badges: [],
      unlockedOutfits: ["classic"],
      equippedOutfit: "classic",
      unlockedFrames: ["classic"],
      equippedFrame: "classic",
      settings: {
        sound: true,
        autoSpeak: false,
        roundSize: 10,
        theme: "light",
        viewMode: "path"
      },
      world: createDefaultWorldState()
    };
  }

  function getLocalStorage() {
    try {
      return global.localStorage || null;
    } catch (e) {
      return null;
    }
  }

  function migrateFromV1(v1) {
    const base = createDefaultState();
    if (!v1 || typeof v1 !== "object") return base;

    base.stars = typeof v1.stars === "number" ? v1.stars : 0;
    base.coins = base.stars;
    base.streak = typeof v1.streak === "number" ? v1.streak : 0;
    base.bestStreak = base.streak;

    if (v1.bestScores && typeof v1.bestScores === "object") {
      Object.keys(v1.bestScores).forEach((modId) => {
        const val = v1.bestScores[modId];
        if (typeof val === "number") {
          base.bestScores[modId] = { bestScore: val, bestTotal: 10, plays: 1 };
        } else if (val && typeof val === "object") {
          base.bestScores[modId] = val;
        }
      });
    }
    return base;
  }

  function normalizeDaily(st) {
    const today = todayStr();
    const yesterday = yesterdayStr();
    if (!st.daily) {
      st.daily = createDefaultState().daily;
      return;
    }
    if (st.daily.date !== today) {
      if (st.daily.lastGoalMetDate !== yesterday && st.daily.lastGoalMetDate !== today) {
        st.daily.streakDays = 0;
      }
      st.daily.date = today;
      st.daily.count = 0;
    }
    if (typeof st.daily.goal !== "number" || st.daily.goal < 1) {
      st.daily.goal = 15;
    }
  }

  function normalizeParsedState(parsed) {
    const merged = Object.assign(createDefaultState(), parsed || {});
    merged.daily = Object.assign(createDefaultState().daily, (parsed && parsed.daily) || {});
    merged.settings = Object.assign(createDefaultState().settings, (parsed && parsed.settings) || {});
    merged.bestScores = (parsed && parsed.bestScores) || {};
    merged.taskStats = (parsed && parsed.taskStats) || {};
    merged.badges = Array.isArray(parsed && parsed.badges) ? parsed.badges : [];

    // Nahtlose Migration für bestehende v2-Stände ohne Münzen/Garderobe
    if (!parsed || typeof parsed.coins !== "number") {
      merged.coins = merged.stars || 0;
    }
    merged.unlockedOutfits = Array.isArray(parsed && parsed.unlockedOutfits) ? parsed.unlockedOutfits : ["classic"];
    if (merged.unlockedOutfits.indexOf("classic") === -1) merged.unlockedOutfits.unshift("classic");
    merged.equippedOutfit =
      merged.unlockedOutfits.indexOf(parsed && parsed.equippedOutfit) !== -1 ? parsed.equippedOutfit : "classic";

    merged.unlockedFrames = Array.isArray(parsed && parsed.unlockedFrames) ? parsed.unlockedFrames : ["classic"];
    if (merged.unlockedFrames.indexOf("classic") === -1) merged.unlockedFrames.unshift("classic");
    merged.equippedFrame =
      merged.unlockedFrames.indexOf(parsed && parsed.equippedFrame) !== -1 ? parsed.equippedFrame : "classic";

    merged.world = normalizeWorldState(parsed && parsed.world);
    normalizeDaily(merged);
    return merged;
  }

  function loadState() {
    const ls = getLocalStorage();
    if (!ls) return createDefaultState();

    try {
      const rawV2 = ls.getItem(STORAGE_KEY);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        return normalizeParsedState(parsed);
      }

      const rawV1 = ls.getItem(LEGACY_STORAGE_KEY);
      if (rawV1) {
        const migrated = migrateFromV1(JSON.parse(rawV1));
        saveRawState(migrated);
        return migrated;
      }
    } catch (e) {
      console.warn("[LernHub] Konnte Speicherstand nicht laden:", e);
    }
    return createDefaultState();
  }

  function saveRawState(st) {
    const ls = getLocalStorage();
    if (!ls) return;
    try {
      ls.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) {
      console.warn("[LernHub] Konnte Speicherstand nicht sichern:", e);
    }
  }

  let state = loadState();

  function saveState() {
    normalizeDaily(state);
    saveRawState(state);
  }

  function unlockBadge(badgeId, list) {
    if (state.badges.indexOf(badgeId) === -1) {
      state.badges.push(badgeId);
      const meta = BADGES.find((b) => b.id === badgeId);
      if (meta) list.push(meta);
    }
  }

  function checkBadges(context) {
    const newlyUnlocked = [];
    if (state.roundsCompleted >= 1) unlockBadge("first-round", newlyUnlocked);
    if (state.streak >= 5) unlockBadge("streak-5", newlyUnlocked);
    if (state.streak >= 10) unlockBadge("streak-10", newlyUnlocked);
    if (state.stars >= 25) unlockBadge("stars-25", newlyUnlocked);
    if (state.stars >= 100) unlockBadge("stars-100", newlyUnlocked);

    if (context) {
      if (context.perfectRound) unlockBadge("perfect-round", newlyUnlocked);
      if (context.retrySolved) unlockBadge("mistake-crusher", newlyUnlocked);
      if (context.dailyGoalJustReached) unlockBadge("daily-goal", newlyUnlocked);
      if (context.fashionFan) unlockBadge("fashion-fan", newlyUnlocked);
      if (context.cheatSheetOpened) unlockBadge("cheatsheet-reader", newlyUnlocked);
      if (context.worldVisited) unlockBadge("world-visitor", newlyUnlocked);
      if (context.worldDecorator) unlockBadge("world-decorator", newlyUnlocked);
    }
    return newlyUnlocked;
  }

  function ensureWorld() {
    state.world = normalizeWorldState(state.world);
    return state.world;
  }

  function pickNextGiftItem() {
    const w = ensureWorld();
    const pendingItems = w.pendingGifts.map((g) => g.itemId).filter(Boolean);
    for (let i = 0; i < WORLD_GIFT_POOL.length; i++) {
      const candidate = WORLD_GIFT_POOL[i];
      if (w.ownedItems.indexOf(candidate) === -1 && pendingItems.indexOf(candidate) === -1) {
        return candidate;
      }
    }
    return null;
  }

  function createMilestoneGift(milestoneKey, customTitle) {
    const w = ensureWorld();
    if (w.claimedMilestones.indexOf(milestoneKey) !== -1) return null;
    w.claimedMilestones.push(milestoneKey);

    const nextItemId = pickNextGiftItem();
    const giftId = "gift-" + milestoneKey;
    if (w.claimedGiftIds.indexOf(giftId) !== -1 || w.pendingGifts.some((g) => g.id === giftId)) {
      return null;
    }

    let gift;
    if (nextItemId) {
      const meta = WORLD_GIFT_LABELS[nextItemId] || {
        title: customTitle || "Überraschungs-Paket!",
        subtitle: "Tippe zum Auspacken!"
      };
      gift = {
        id: giftId,
        title: customTitle || meta.title,
        subtitle: meta.subtitle,
        itemId: nextItemId
      };
    } else {
      gift = {
        id: giftId,
        title: customTitle || "Münz-Schatz!",
        subtitle: "Du hast schon alle Geschenke – hier sind +10 🪙!",
        bonusCoins: 10
      };
    }

    w.pendingGifts.push(gift);
    return cloneJson(gift);
  }

  LernHub.Storage = {
    LEVELS: LEVELS,
    BADGES: BADGES,
    OUTFITS: OUTFITS,
    FRAMES: FRAMES,

    reload() {
      state = loadState();
      return state;
    },

    getState() {
      normalizeDaily(state);
      return state;
    },

    getCoins() {
      return state.coins || 0;
    },

    getSettings() {
      return Object.assign({}, state.settings);
    },

    updateSettings(partial) {
      state.settings = Object.assign({}, state.settings, partial || {});
      saveState();
      return this.getSettings();
    },

    getLevelInfo() {
      const stars = state.stars || 0;
      let current = LEVELS[0];
      let next = null;
      for (let i = 0; i < LEVELS.length; i++) {
        if (stars >= LEVELS[i].threshold) {
          current = LEVELS[i];
          next = LEVELS[i + 1] || null;
        }
      }
      if (!next) {
        return {
          level: current.level,
          title: current.title,
          currentStars: stars,
          nextThreshold: current.threshold,
          progressPercent: 100,
          starsToNext: 0
        };
      }
      const span = next.threshold - current.threshold;
      const done = stars - current.threshold;
      return {
        level: current.level,
        title: current.title,
        currentStars: stars,
        nextThreshold: next.threshold,
        progressPercent: Math.min(100, Math.max(0, Math.round((done / span) * 100))),
        starsToNext: Math.max(0, next.threshold - stars)
      };
    },

    getDailyProgress() {
      normalizeDaily(state);
      const count = state.daily.count || 0;
      const goal = state.daily.goal || 15;
      return {
        date: state.daily.date,
        count: count,
        goal: goal,
        percent: Math.min(100, Math.round((count / goal) * 100)),
        completed: count >= goal,
        streakDays: state.daily.streakDays || 0
      };
    },

    getTaskStat(taskKey) {
      return state.taskStats[taskKey] || { attempts: 0, correct: 0, wrong: 0, streak: 0, lastSeen: 0, lastCoinAt: 0 };
    },

    getModuleBaseCoins(moduleType) {
      return getModuleBaseCoins(moduleType);
    },

    getTaskRewardPreview(taskKey, moduleType) {
      return getTaskRewardPreview(taskKey, moduleType);
    },

    getModuleRewardSummary(mod) {
      return getModuleRewardSummary(mod);
    },

    recordTaskResult(taskKey, isCorrect, isRetry, moduleType) {
      normalizeDaily(state);
      const preview = getTaskRewardPreview(taskKey, moduleType);
      const prev = state.taskStats[taskKey] || { attempts: 0, correct: 0, wrong: 0, streak: 0, lastSeen: 0, lastCoinAt: 0 };
      prev.attempts += 1;
      prev.lastSeen = Date.now();

      let dailyGoalJustReached = false;
      let earnedCoins = 0;
      let dailyBonusCoins = 0;

      if (isCorrect) {
        prev.correct += 1;
        prev.streak += 1;
        state.stars += 1;
        earnedCoins = preview.coins;
        if (earnedCoins > 0) {
          state.coins = (state.coins || 0) + earnedCoins;
          prev.lastCoinAt = Date.now();
        }
        state.streak += 1;
        if (state.streak > state.bestStreak) {
          state.bestStreak = state.streak;
        }
        state.daily.count += 1;

        const today = todayStr();
        if (state.daily.count >= state.daily.goal && state.daily.lastGoalMetDate !== today) {
          const yesterday = yesterdayStr();
          if (state.daily.lastGoalMetDate === yesterday) {
            state.daily.streakDays = (state.daily.streakDays || 0) + 1;
          } else {
            state.daily.streakDays = 1;
          }
          state.daily.lastGoalMetDate = today;
          dailyGoalJustReached = true;
          dailyBonusCoins = DAILY_GOAL_BONUS_COINS;
          state.coins = (state.coins || 0) + dailyBonusCoins;
        }
      } else {
        prev.wrong += 1;
        prev.streak = 0;
        state.streak = 0;
      }

      if (taskKey) {
        state.taskStats[taskKey] = prev;
      }

      const newlyUnlockedBadges = checkBadges({
        retrySolved: Boolean(isCorrect && isRetry),
        dailyGoalJustReached: dailyGoalJustReached
      });

      saveState();

      return {
        stars: state.stars,
        coins: state.coins,
        earnedCoins: earnedCoins,
        dailyBonusCoins: dailyBonusCoins,
        rewardReason: preview.reason,
        streak: state.streak,
        newlyUnlockedBadges: newlyUnlockedBadges,
        dailyGoalJustReached: dailyGoalJustReached
      };
    },

    recordModuleComplete(moduleId, score, total, moduleData) {
      state.roundsCompleted += 1;
      const existing = state.bestScores[moduleId] || { bestScore: 0, bestTotal: total || 10, plays: 0 };
      existing.plays = (existing.plays || 0) + 1;

      const safeTotal = total > 0 ? total : existing.bestTotal || 10;
      const prevRatio = existing.bestTotal > 0 ? existing.bestScore / existing.bestTotal : 0;
      const newRatio = score / safeTotal;

      if (newRatio > prevRatio || (newRatio === prevRatio && score > existing.bestScore)) {
        existing.bestScore = score;
        existing.bestTotal = safeTotal;
      }
      state.bestScores[moduleId] = existing;

      const isPerfect = safeTotal > 0 && score === safeTotal;
      let newlyGrantedGift = null;
      if (isPerfect) {
        newlyGrantedGift = createMilestoneGift("first-perfect", "Fehlerfrei-Paket!");
      }
      if (!newlyGrantedGift && moduleData) {
        const m = this.getModuleMastery(moduleData);
        if (m && m.percent >= 80) {
          newlyGrantedGift = createMilestoneGift("mastered-" + moduleId, "Modul gemeistert!");
        }
      }
      if (
        !newlyGrantedGift &&
        isPerfect &&
        moduleData &&
        (moduleData.type === "type-in" || moduleData.type === "sentence-builder")
      ) {
        newlyGrantedGift = createMilestoneGift("hard-perfect-" + moduleId, "Profi-Runde!");
      }
      if (
        !newlyGrantedGift &&
        state.daily &&
        state.daily.streakDays > 0 &&
        state.daily.streakDays % 3 === 0
      ) {
        newlyGrantedGift = createMilestoneGift("streak-days-" + state.daily.streakDays, "Fleiß-Paket!");
      }

      const newlyUnlockedBadges = checkBadges({
        perfectRound: isPerfect
      });

      saveState();
      return { newlyUnlockedBadges: newlyUnlockedBadges, newlyGrantedGift: newlyGrantedGift };
    },

    buyOrEquipOutfit(outfitId) {
      const item = OUTFITS.find((o) => o.id === outfitId);
      if (!item) return { ok: false, bought: false, newlyUnlockedBadges: [] };

      if (state.unlockedOutfits.indexOf(outfitId) !== -1) {
        state.equippedOutfit = outfitId;
        saveState();
        return { ok: true, bought: false, newlyUnlockedBadges: [] };
      }

      if ((state.coins || 0) < item.price) {
        return { ok: false, bought: false, newlyUnlockedBadges: [] };
      }

      state.coins -= item.price;
      state.unlockedOutfits.push(outfitId);
      state.equippedOutfit = outfitId;

      const newlyUnlockedBadges = checkBadges({ fashionFan: true });
      saveState();
      return { ok: true, bought: true, newlyUnlockedBadges: newlyUnlockedBadges };
    },

    buyOrEquipFrame(frameId) {
      const item = FRAMES.find((f) => f.id === frameId);
      if (!item) return { ok: false, bought: false, newlyUnlockedBadges: [] };

      if (state.unlockedFrames.indexOf(frameId) !== -1) {
        state.equippedFrame = frameId;
        saveState();
        return { ok: true, bought: false, newlyUnlockedBadges: [] };
      }

      if ((state.coins || 0) < item.price) {
        return { ok: false, bought: false, newlyUnlockedBadges: [] };
      }

      state.coins -= item.price;
      state.unlockedFrames.push(frameId);
      state.equippedFrame = frameId;

      const newlyUnlockedBadges = checkBadges({ fashionFan: true });
      saveState();
      return { ok: true, bought: true, newlyUnlockedBadges: newlyUnlockedBadges };
    },

    recordCheatSheetOpened() {
      const newlyUnlockedBadges = checkBadges({ cheatSheetOpened: true });
      saveState();
      return { newlyUnlockedBadges: newlyUnlockedBadges };
    },

    getAvatarInfo(mood) {
      const outfitId = state.equippedOutfit || "classic";
      const outfit = OUTFITS.find((o) => o.id === outfitId) || OUTFITS[0];
      const frameId = state.equippedFrame || "classic";
      const frame = FRAMES.find((f) => f.id === frameId) || FRAMES[0];

      let imgSrc = outfit.preview;
      let moodBadge = "";

      if (outfit.id === "classic") {
        if (mood === "cheer") imgSrc = "assets/img/mascot-cheer.png";
        else if (mood === "think") imgSrc = "assets/img/mascot-think.png";
        else imgSrc = "assets/img/mascot-happy.png";
      } else {
        if (mood === "cheer") moodBadge = "✨";
        else if (mood === "think") moodBadge = "💡";
      }

      return {
        imgSrc: imgSrc,
        frameClass: frame.cssClass,
        outfitId: outfit.id,
        outfitName: outfit.name,
        frameId: frame.id,
        moodBadge: moodBadge
      };
    },

    getBestScore(moduleId, fallbackTotal) {
      const rec = state.bestScores[moduleId];
      if (!rec) return { bestScore: 0, bestTotal: fallbackTotal || 10, plays: 0 };
      return rec;
    },

    getModuleMastery(mod) {
      const tasks = (mod && mod.tasks) || [];
      const total = tasks.length;
      let mastered = 0;
      let weak = 0;
      let unseen = 0;
      let learning = 0;

      for (let i = 0; i < total; i++) {
        const t = tasks[i];
        const stat = state.taskStats[t._key];
        if (!stat || stat.attempts === 0) {
          unseen += 1;
        } else if (stat.streak >= 2) {
          mastered += 1;
        } else if (stat.wrong > 0) {
          weak += 1;
        } else {
          learning += 1;
        }
      }

      return {
        mastered: mastered,
        weak: weak,
        unseen: unseen,
        learning: learning,
        total: total,
        percent: total > 0 ? Math.round((mastered / total) * 100) : 0
      };
    },

    getWeakTasksForModule(mod) {
      const tasks = (mod && mod.tasks) || [];
      return tasks.filter((t) => {
        const stat = state.taskStats[t._key];
        return stat && stat.wrong > 0 && stat.streak < 2;
      });
    },

    getAllWeakCount() {
      const mods = (LernHub.getModules && LernHub.getModules()) || [];
      let totalWeak = 0;
      for (let i = 0; i < mods.length; i++) {
        totalWeak += this.getWeakTasksForModule(mods[i]).length;
      }
      return totalWeak;
    },

    getUnlockedBadges() {
      return state.badges.slice();
    },

    WORLD_STARTER_ITEMS: WORLD_STARTER_ITEMS,
    WORLD_GIFT_POOL: WORLD_GIFT_POOL,

    createDefaultRoomPlacements(roomId) {
      return createDefaultRoomPlacements(roomId);
    },

    getWorldState() {
      return cloneJson(ensureWorld());
    },

    setWorldActiveRoom(roomId) {
      const w = ensureWorld();
      if (w.unlockedRooms.indexOf(roomId) === -1) return false;
      w.activeRoom = roomId;
      if (!w.rooms[roomId]) {
        w.rooms[roomId] = normalizeRoom(null, roomId);
      }
      saveState();
      return true;
    },

    setWorldArtStyle(styleId) {
      if (VALID_WORLD_STYLES.indexOf(styleId) === -1) return false;
      const w = ensureWorld();
      w.artStyle = styleId;
      saveState();
      return true;
    },

    saveWorldRoom(roomId, roomData) {
      const w = ensureWorld();
      w.rooms[roomId] = normalizeRoom(roomData, roomId);
      saveState();
      return cloneJson(w.rooms[roomId]);
    },

    buyWorldItem(itemId, price) {
      const w = ensureWorld();
      if (!itemId || typeof itemId !== "string") return { ok: false, bought: false, newlyUnlockedBadges: [] };
      if (w.ownedItems.indexOf(itemId) !== -1) {
        return { ok: true, bought: false, newlyUnlockedBadges: [] };
      }
      const cost = typeof price === "number" && price >= 0 ? price : 0;
      if ((state.coins || 0) < cost) {
        return { ok: false, bought: false, newlyUnlockedBadges: [] };
      }
      state.coins -= cost;
      w.ownedItems.push(itemId);
      const newlyUnlockedBadges = checkBadges({ worldDecorator: true });
      saveState();
      return { ok: true, bought: true, coins: state.coins, newlyUnlockedBadges: newlyUnlockedBadges };
    },

    unlockWorldRoom(roomId, price) {
      const w = ensureWorld();
      if (!roomId || typeof roomId !== "string") return { ok: false, unlocked: false };
      if (w.unlockedRooms.indexOf(roomId) !== -1) {
        w.activeRoom = roomId;
        saveState();
        return { ok: true, unlocked: false, coins: state.coins };
      }
      const cost = typeof price === "number" && price >= 0 ? price : 0;
      if ((state.coins || 0) < cost) {
        return { ok: false, unlocked: false };
      }
      state.coins -= cost;
      w.unlockedRooms.push(roomId);
      w.activeRoom = roomId;
      if (!w.rooms[roomId]) {
        w.rooms[roomId] = normalizeRoom(null, roomId);
      }
      saveState();
      return { ok: true, unlocked: true, coins: state.coins };
    },

    grantWorldGift(giftObj) {
      const w = ensureWorld();
      if (!giftObj || typeof giftObj !== "object" || !giftObj.id) return false;
      if (w.claimedGiftIds.indexOf(giftObj.id) !== -1) return false;
      if (w.pendingGifts.some((g) => g.id === giftObj.id)) return false;
      w.pendingGifts.push({
        id: String(giftObj.id),
        title: giftObj.title || "Überraschungs-Paket",
        subtitle: giftObj.subtitle || "Tippe zum Auspacken!",
        itemId: giftObj.itemId || null,
        bonusCoins: typeof giftObj.bonusCoins === "number" && giftObj.bonusCoins > 0 ? giftObj.bonusCoins : 0
      });
      saveState();
      return true;
    },

    claimWorldGift(giftId) {
      const w = ensureWorld();
      const idx = w.pendingGifts.findIndex((g) => g.id === giftId);
      if (idx === -1) return { ok: false, gift: null };
      const gift = w.pendingGifts.splice(idx, 1)[0];
      if (w.claimedGiftIds.indexOf(giftId) === -1) {
        w.claimedGiftIds.push(giftId);
      }
      let addedItemId = null;
      let addedCoins = 0;
      if (gift.itemId) {
        if (w.ownedItems.indexOf(gift.itemId) === -1) {
          w.ownedItems.push(gift.itemId);
          addedItemId = gift.itemId;
        } else {
          // Falls Item schon vorher gekauft wurde, freundlichen Münzbonus schenken
          addedCoins = 10;
          state.coins = (state.coins || 0) + addedCoins;
        }
      } else if (typeof gift.bonusCoins === "number" && gift.bonusCoins > 0) {
        addedCoins = gift.bonusCoins;
        state.coins = (state.coins || 0) + addedCoins;
      }
      saveState();
      return { ok: true, gift: cloneJson(gift), addedItemId: addedItemId, addedCoins: addedCoins, coins: state.coins };
    },

    recordWorldVisited() {
      const newlyUnlockedBadges = checkBadges({ worldVisited: true });
      saveState();
      return { newlyUnlockedBadges: newlyUnlockedBadges };
    },

    exportBackupJson() {
      normalizeDaily(state);
      ensureWorld();
      return JSON.stringify(
        {
          app: "lern-hub",
          version: 2,
          exportedAt: new Date().toISOString(),
          data: state
        },
        null,
        2
      );
    },

    importBackupJson(jsonStr) {
      if (typeof jsonStr !== "string" || jsonStr.trim().length === 0) {
        return { ok: false, error: "Die Backup-Datei ist leer." };
      }
      let parsed;
      try {
        parsed = JSON.parse(jsonStr);
      } catch (e) {
        return { ok: false, error: "Die Datei enthält kein gültiges JSON." };
      }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return { ok: false, error: "Unbekanntes Backup-Format." };
      }

      let candidate = null;
      if (parsed.app === "lern-hub" && parsed.data && typeof parsed.data === "object" && !Array.isArray(parsed.data)) {
        candidate = parsed.data;
      } else if (parsed.version === 2 || typeof parsed.stars === "number") {
        candidate = parsed;
      }

      if (!candidate) {
        return { ok: false, error: "Diese Datei ist kein Lern-Hub-Backup." };
      }

      state = normalizeParsedState(candidate);
      saveRawState(state);
      return { ok: true, state: cloneJson(state) };
    },

    resetAll() {
      state = createDefaultState();
      saveRawState(state);
      const ls = getLocalStorage();
      if (ls) {
        try {
          ls.removeItem(LEGACY_STORAGE_KEY);
        } catch (e) {}
      }
      return state;
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
