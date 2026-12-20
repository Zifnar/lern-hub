(function (global) {
  const LernHub = (global.LernHub = global.LernHub || {});

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hasTag(item, tag) {
    return Boolean(item && Array.isArray(item.tags) && item.tags.indexOf(tag) !== -1);
  }

  function isOwnedInRoom(placements, itemId) {
    return placements.some((p) => {
      if (p.itemId === itemId) return true;
      if (
        p.state &&
        (p.state.hatId === itemId ||
          p.state.glassesId === itemId ||
          p.state.neckId === itemId ||
          p.state.outfitId === itemId ||
          p.state.heldItemId === itemId)
      ) {
        return true;
      }
      return false;
    });
  }

  function isSurfacePlaceable(item) {
    return Boolean(item && (item.layer === "prop" || hasTag(item, "placeable-on-surface")));
  }

  function canInteractPair(dragItem, targetItem) {
    if (!dragItem || !targetItem || dragItem.id === targetItem.id) return null;
    if (hasTag(dragItem, "food") && (hasTag(targetItem, "character") || hasTag(targetItem, "pet"))) {
      return "feed";
    }
    if (hasTag(dragItem, "water") && hasTag(targetItem, "plant")) {
      return "water";
    }
    if (hasTag(dragItem, "hat") && hasTag(targetItem, "wear-owner")) {
      return "hat";
    }
    if (hasTag(dragItem, "glasses") && hasTag(targetItem, "wear-owner")) {
      return "glasses";
    }
    if (hasTag(dragItem, "neck") && hasTag(targetItem, "wear-owner")) {
      return "neck";
    }
    if (hasTag(dragItem, "outfit") && hasTag(targetItem, "outfit-owner")) {
      if (!Array.isArray(dragItem.outfitFor) || dragItem.outfitFor.indexOf(targetItem.id) !== -1) {
        return "outfit";
      }
    }
    if (hasTag(dragItem, "holdable") && hasTag(targetItem, "hold-owner")) {
      return "hold";
    }
    if ((hasTag(dragItem, "character") || hasTag(dragItem, "pet")) && hasTag(targetItem, "sleep")) {
      return "sleep";
    }
    if ((hasTag(dragItem, "character") || hasTag(dragItem, "pet")) && hasTag(targetItem, "seat")) {
      return "seat";
    }
    if (hasTag(dragItem, "wand")) {
      if (hasTag(targetItem, "surface") && !hasTag(targetItem, "character") && !hasTag(targetItem, "pet") && !hasTag(targetItem, "plant")) {
        return "surface";
      }
      return "wand";
    }
    if (isSurfacePlaceable(dragItem) && hasTag(targetItem, "surface")) {
      return "surface";
    }
    return null;
  }

  function uidNow(prefix) {
    return (prefix || "it") + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function mount(rootEl, callbacks) {
    const Storage = LernHub.Storage;
    const Catalog = LernHub.WorldCatalog;
    const Feedback = LernHub.Feedback;
    const cb = callbacks || {};

    let activeDockCat = "characters";
    let activeShopCat = "furniture";
    let selectedUid = null;
    let panPx = 0;
    let autoScrollRaf = null;
    let musicTimer = null;
    let zzzTimer = null;
    let lifeTimer = null;
    let activeTimers = [];
    let destroyed = false;

    let world = Storage.getWorldState();
    let roomId = world.activeRoom || "cozy-room";
    let roomData = world.rooms[roomId] || {
      timeOfDay: "day",
      fairyLights: roomId !== "cozy-room",
      placements: Storage.createDefaultRoomPlacements(roomId)
    };

    function scheduleTimeout(fn, ms) {
      const id = setTimeout(() => {
        activeTimers = activeTimers.filter((t) => t !== id);
        if (!destroyed) fn();
      }, ms);
      activeTimers.push(id);
      return id;
    }

    function stopMusic() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
      if (roomData && Array.isArray(roomData.placements)) {
        roomData.placements.forEach((p) => {
          if (p.itemId === "prop-radio" && p.state && p.state.on) {
            p.state.on = false;
          }
        });
      }
    }

    function getEquippedOutfit() {
      const av = Storage.getAvatarInfo("happy");
      return (av && av.outfitId) || "classic";
    }

    function getRoomPanels() {
      const meta = Catalog.getRoom(roomId);
      return (meta && typeof meta.panels === "number" && meta.panels > 1) ? meta.panels : 1;
    }

    function getMaxPanPx() {
      const stage = rootEl.querySelector("#lw-stage");
      if (!stage) return 0;
      return Math.max(0, stage.clientWidth * (getRoomPanels() - 1));
    }

    function updatePanControls() {
      const stage = rootEl.querySelector("#lw-stage");
      const ctrlEl = rootEl.querySelector("#lw-pan-controls");
      const leftBtn = rootEl.querySelector("#lw-pan-left");
      const rightBtn = rootEl.querySelector("#lw-pan-right");
      const pillsEl = rootEl.querySelector("#lw-zone-pills");
      const panels = getRoomPanels();
      if (!ctrlEl) return;

      ctrlEl.classList.toggle("is-hidden", panels <= 1);
      if (panels <= 1) return;

      const maxPan = getMaxPanPx();
      const stageW = (stage && stage.clientWidth) || 1;
      const activeIdx = Math.min(panels - 1, Math.max(0, Math.round(panPx / stageW)));

      if (leftBtn) leftBtn.classList.toggle("is-hidden", panPx <= 4);
      if (rightBtn) rightBtn.classList.toggle("is-hidden", panPx >= maxPan - 4);
      if (pillsEl) {
        pillsEl.querySelectorAll("[data-zone-panel]").forEach((btn) => {
          btn.classList.toggle("active", Number(btn.dataset.zonePanel) === activeIdx);
        });
      }
    }

    function renderPanControls() {
      const pillsEl = rootEl.querySelector("#lw-zone-pills");
      const meta = Catalog.getRoom(roomId);
      const zones = (meta && Array.isArray(meta.zones)) ? meta.zones : [];
      if (pillsEl) {
        pillsEl.innerHTML = zones
          .map(
            (z) =>
              `<button type="button" class="lw-zone-pill" data-zone-panel="${z.panelIndex}">${escapeHtml(z.icon)} ${escapeHtml(z.label)}</button>`
          )
          .join("");
        pillsEl.querySelectorAll("[data-zone-panel]").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            Feedback.play("tap");
            scrollToPanel(Number(btn.dataset.zonePanel));
          });
        });
      }
      updatePanControls();
    }

    function applyPan(nextPx, instant) {
      const canvasEl = rootEl.querySelector("#lw-world-canvas");
      const panels = getRoomPanels();
      const maxPan = getMaxPanPx();
      panPx = Math.min(maxPan, Math.max(0, nextPx || 0));
      if (canvasEl) {
        canvasEl.style.setProperty("--lw-panels", String(panels));
        canvasEl.style.setProperty("--lw-pan-x", `${-panPx}px`);
        canvasEl.classList.toggle("is-panning", Boolean(instant));
      }
      updatePanControls();
    }

    function scrollToPanel(panelIndex) {
      const stage = rootEl.querySelector("#lw-stage");
      const stageW = (stage && stage.clientWidth) || 0;
      const idx = Math.min(getRoomPanels() - 1, Math.max(0, panelIndex || 0));
      applyPan(idx * stageW, false);
    }

    function stopAutoScroll() {
      if (autoScrollRaf) {
        cancelAnimationFrame(autoScrollRaf);
        autoScrollRaf = null;
      }
    }

    function getFloorBounds(item) {
      const meta = Catalog.getRoom(roomId) || {};
      if (item && item.layer === "floor") {
        return {
          minY: typeof meta.rugMinY === "number" ? meta.rugMinY : 82,
          maxY: typeof meta.rugMaxY === "number" ? meta.rugMaxY : 93
        };
      }
      return {
        minY: typeof meta.floorMinY === "number" ? meta.floorMinY : 74,
        maxY: typeof meta.floorMaxY === "number" ? meta.floorMaxY : 96
      };
    }

    function clampToFloor(p, item) {
      const bounds = getFloorBounds(item);
      const maxX = getRoomPanels() * 100 - 6;
      p.x = Math.min(maxX, Math.max(6, typeof p.x === "number" ? p.x : 50));
      p.y = Math.min(bounds.maxY, Math.max(bounds.minY, typeof p.y === "number" ? p.y : bounds.maxY - 6));
      return p;
    }

    function computeSurfaceSnap(targetEl, targetP, targetItem, clientX, canvasRect) {
      const s = targetItem && targetItem.surface;
      const panels = getRoomPanels();
      const maxX = panels * 100 - 6;
      if (!s || !targetEl || !canvasRect || canvasRect.width <= 0 || canvasRect.height <= 0) {
        return { x: targetP.x, y: Math.max(18, targetP.y - 8) };
      }
      const tr = targetEl.getBoundingClientRect();
      if (tr.width <= 0 || tr.height <= 0) {
        return { x: targetP.x, y: Math.max(18, targetP.y - 8) };
      }
      const minX = tr.left + tr.width * (typeof s.xMin === "number" ? s.xMin : 0.18);
      const maxClientX = tr.left + tr.width * (typeof s.xMax === "number" ? s.xMax : 0.82);
      const snappedClientX = Math.min(maxClientX, Math.max(minX, typeof clientX === "number" ? clientX : tr.left + tr.width / 2));
      const snappedClientY = tr.top + tr.height * (typeof s.yRatio === "number" ? s.yRatio : 0.25);
      return {
        x: Math.min(maxX, Math.max(6, ((snappedClientX - canvasRect.left) / canvasRect.width) * (100 * panels))),
        y: Math.min(95, Math.max(12, ((snappedClientY - canvasRect.top) / canvasRect.height) * 100))
      };
    }

    function enforceRoomGrounding() {
      if (!roomData || !Array.isArray(roomData.placements)) return;
      const uidSet = new Set(roomData.placements.map((p) => p.uid));
      let changed = false;

      roomData.placements.forEach((p) => {
        const item = Catalog.getItem(p.itemId);
        if (!item) return;
        p.state = p.state || {};
        if (p.state.onSurfaceUid) {
          if (!uidSet.has(p.state.onSurfaceUid)) {
            p.state.onSurfaceUid = null;
            changed = true;
          } else {
            return;
          }
        }
        const prevX = p.x;
        const prevY = p.y;
        clampToFloor(p, item);
        if (p.x !== prevX || p.y !== prevY) {
          changed = true;
        }
      });

      if (changed) persistRoom();
    }

    function syncFromStorage() {
      world = Storage.getWorldState();
      if (world.unlockedRooms.indexOf(roomId) === -1) {
        roomId = "cozy-room";
      }
      roomData = world.rooms[roomId] || {
        timeOfDay: "day",
        fairyLights: roomId !== "cozy-room",
        placements: Storage.createDefaultRoomPlacements(roomId)
      };
      enforceRoomGrounding();
    }

    function persistRoom() {
      Storage.saveWorldRoom(roomId, roomData);
    }

    function notifyCoinsAndHeader() {
      const coinsEl = rootEl.querySelector("#lw-coins-val");
      if (coinsEl) coinsEl.textContent = Storage.getCoins();
      const shopCoinsEl = rootEl.querySelector("#lw-shop-coins-val");
      if (shopCoinsEl) shopCoinsEl.textContent = Storage.getCoins();
      updateGiftBadge();
      if (typeof cb.onStateChange === "function") cb.onStateChange();
    }

    function updateGiftBadge() {
      world = Storage.getWorldState();
      const count = (world.pendingGifts && world.pendingGifts.length) || 0;
      const btn = rootEl.querySelector("#lw-btn-gifts");
      const badge = rootEl.querySelector("#lw-gift-count");
      if (badge) {
        badge.textContent = String(count);
        badge.classList.toggle("hidden", count === 0);
      }
      if (btn) {
        btn.classList.toggle("has-gifts", count > 0);
      }
    }

    function buildShell() {
      rootEl.innerHTML = `
        <div class="lw-shell">
          <!-- Welt-Kopfleiste -->
          <div class="lw-topbar">
            <button type="button" class="btn btn-secondary btn-compact" id="lw-btn-exit">← Lernen</button>

            <div class="lw-room-tabs" id="lw-room-tabs"></div>

            <div class="lw-topbar-actions">
              <span class="lw-coin-pill" title="Verfügbare Münzen">🪙 <strong id="lw-coins-val">0</strong></span>
              <button type="button" class="btn btn-secondary btn-compact lw-gift-btn" id="lw-btn-gifts" title="Geschenke-Postamt">
                🎁 <span class="lw-gift-label">Pakete</span>
                <span class="lw-gift-count hidden" id="lw-gift-count">0</span>
              </button>
              <button type="button" class="btn btn-gold btn-compact" id="lw-btn-shop">🛍️ Shop</button>
              <button type="button" class="btn btn-secondary btn-compact" id="lw-btn-tidy" title="Zimmer aufräumen">✨ Aufräumen</button>
            </div>
          </div>

          <!-- Freundliche 1-Zeilen-Tipp-Leiste -->
          <div class="lw-tip-bar" id="lw-tip-bar">
            Ziehe Figuren &amp; Dinge per Finger herum – probiere Bett, Apfel, Gießkanne oder das Fenster aus!
          </div>

          <!-- Interaktive 16:10-Bühne (mehrere Räume nebeneinander scrollbar) -->
          <div class="lw-stage-wrap">
            <div class="lw-stage" id="lw-stage">
              <div class="lw-world-canvas" id="lw-world-canvas">
                <div class="lw-bg-layer" id="lw-bg-layer"></div>
                <div class="lw-night-glow" id="lw-night-glow"></div>
                <div class="lw-items-layer" id="lw-items-layer"></div>
                <div class="lw-fx-layer" id="lw-fx-layer"></div>
              </div>
              <div class="lw-pan-controls is-hidden" id="lw-pan-controls">
                <div class="lw-zone-pills" id="lw-zone-pills"></div>
                <button type="button" class="lw-pan-arrow lw-pan-left is-hidden" id="lw-pan-left" aria-label="Nach links scrollen">◀</button>
                <button type="button" class="lw-pan-arrow lw-pan-right" id="lw-pan-right" aria-label="Nach rechts scrollen">▶</button>
              </div>
              <div class="lw-garden-controls is-hidden" id="lw-garden-controls"></div>
              <div class="lw-selection-bar hidden" id="lw-selection-bar"></div>
              <div class="lw-box-dropzone" id="lw-box-dropzone">
                <span>📦 Zurück in die Kiste</span>
              </div>
            </div>
          </div>

          <!-- Unteres Inventar-Dock -->
          <div class="lw-dock" id="lw-dock">
            <div class="lw-dock-tabs" id="lw-dock-tabs"></div>
            <div class="lw-dock-items" id="lw-dock-items"></div>
          </div>
        </div>

        <!-- Shop Modal -->
        <div class="modal-backdrop hidden" id="lw-shop-modal" role="dialog" aria-modal="true" aria-labelledby="lw-shop-title">
          <div class="modal-card modal-wide lw-modal-card">
            <div class="modal-header">
              <div>
                <h2 id="lw-shop-title">🛍️ Lumis Möbel- &amp; Freunde-Shop</h2>
                <p class="lw-modal-sub">Kaufe neue Sachen mit deinen verdienten Münzen 🪙</p>
              </div>
              <div class="lw-shop-head-right">
                <span class="lw-coin-pill">🪙 <strong id="lw-shop-coins-val">0</strong></span>
                <button type="button" class="btn-close-modal" id="lw-shop-close" aria-label="Schließen">✕</button>
              </div>
            </div>
            <div class="lw-shop-tabs" id="lw-shop-tabs"></div>
            <div class="lw-shop-grid" id="lw-shop-grid"></div>
            <div class="modal-footer" style="justify-content: flex-end;">
              <button type="button" class="btn btn-primary" id="lw-shop-done">Fertig</button>
            </div>
          </div>
        </div>

        <!-- Geschenke-Auspack-Overlay -->
        <div class="modal-backdrop hidden" id="lw-gift-modal" role="dialog" aria-modal="true" aria-labelledby="lw-gift-title">
          <div class="modal-card lw-gift-card">
            <button type="button" class="btn-close-modal lw-gift-close" id="lw-gift-close" aria-label="Schließen">✕</button>
            <div id="lw-gift-content"></div>
          </div>
        </div>
      `;
    }

    function setTip(text) {
      const el = rootEl.querySelector("#lw-tip-bar");
      if (el && text) el.textContent = text;
    }

    function renderRoomTabs() {
      const tabsEl = rootEl.querySelector("#lw-room-tabs");
      if (!tabsEl) return;
      tabsEl.innerHTML = Catalog.ROOMS.map((room) => {
        const unlocked = world.unlockedRooms.indexOf(room.id) !== -1;
        const active = room.id === roomId;
        return `
          <button type="button" class="lw-room-tab ${active ? "active" : ""} ${unlocked ? "" : "locked"}" data-room-id="${escapeHtml(room.id)}">
            <span>${escapeHtml(room.icon)} ${escapeHtml(room.name)}</span>
            ${unlocked ? "" : `<span class="lw-room-lock">🔒 ${room.price} 🪙</span>`}
          </button>
        `;
      }).join("");

      tabsEl.querySelectorAll("[data-room-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetId = btn.dataset.roomId;
          const roomMeta = Catalog.getRoom(targetId);
          if (!roomMeta) return;
          if (world.unlockedRooms.indexOf(targetId) === -1) {
            const coins = Storage.getCoins();
            if (coins < roomMeta.price) {
              Feedback.play("wrong");
              setTip(`Du brauchst noch ${roomMeta.price - coins} 🪙, um „${roomMeta.name}“ freizuschalten!`);
              return;
            }
            const ok = global.confirm(
              `Möchtest du den Raum „${roomMeta.name}“ für ${roomMeta.price} 🪙 freischalten?`
            );
            if (!ok) return;
            const res = Storage.unlockWorldRoom(targetId, roomMeta.price);
            if (res.ok) {
              Feedback.play("badge");
              Feedback.confetti();
              Feedback.showToast(roomMeta.icon, `${roomMeta.name} freigeschaltet!`, "Viel Spaß beim Einrichten!");
              stopMusic();
              roomId = targetId;
              panPx = 0;
              selectedUid = null;
              syncFromStorage();
              notifyCoinsAndHeader();
              renderAll();
            }
            return;
          }
          if (targetId === roomId) return;
          Feedback.play("tap");
          stopMusic();
          Storage.setWorldActiveRoom(targetId);
          roomId = targetId;
          panPx = 0;
          selectedUid = null;
          syncFromStorage();
          renderAll();
        });
      });
    }

    function renderBackground() {
      const bgLayer = rootEl.querySelector("#lw-bg-layer");
      const nightGlow = rootEl.querySelector("#lw-night-glow");
      const gardenControls = rootEl.querySelector("#lw-garden-controls");
      if (!bgLayer) return;

      bgLayer.innerHTML = Catalog.renderRoomBackgroundSvg(roomId, roomData);
      const roomMeta = Catalog.getRoom(roomId) || {};
      const isOutdoor = Boolean(roomMeta.isOutdoor);
      const isNight = roomData.timeOfDay === "night";
      const lightsOn = roomData.fairyLights !== false;
      const hasLampOn = roomData.placements.some((p) => {
        const it = Catalog.getItem(p.itemId);
        return hasTag(it, "light") && !(p.state && p.state.on === false);
      });

      if (nightGlow) {
        const usePhotoNight = true;
        nightGlow.classList.toggle("is-night", isNight && !usePhotoNight);
        nightGlow.classList.toggle("has-warm-light", isNight && !usePhotoNight && (hasLampOn || roomData.fairyLights));
      }

      if (gardenControls) {
        if (isOutdoor) {
          const onLbl = roomMeta.lightsLabelOn || "✨ Lichter an";
          const offLbl = roomMeta.lightsLabelOff || "💡 Lichter aus";
          gardenControls.innerHTML = `
            <button type="button" class="lw-garden-lights-btn ${lightsOn ? "is-on" : ""}" data-room-action="toggle-lights" title="Lichter umschalten">
              ${lightsOn ? onLbl : offLbl}
            </button>
            <button type="button" class="lw-garden-sky-btn" data-room-action="toggle-time" title="Tippen für Tag / Nacht">
              ${isNight ? "🌙 Nacht" : "☀️ Tag"}
            </button>
          `;
          gardenControls.classList.remove("is-hidden");
        } else {
          gardenControls.innerHTML = "";
          gardenControls.classList.add("is-hidden");
        }
      }

      function bindTimeTrigger(timeTrigger) {
        timeTrigger.addEventListener("click", (e) => {
          e.stopPropagation();
          const stage = rootEl.querySelector("#lw-stage");
          const stageW = (stage && stage.clientWidth) || 0;
          const fxX = isOutdoor
            ? stageW > 0
              ? ((panPx + stageW * 0.5) / stageW) * 100
              : 50
            : (Number(timeTrigger.dataset.panelIndex) || 0) * 100 + 50;
          roomData.timeOfDay = roomData.timeOfDay === "night" ? "day" : "night";
          Feedback.play("switch");
          persistRoom();
          renderBackground();
          spawnFx(fxX, isOutdoor ? 18 : 26, roomData.timeOfDay === "night" ? ["🌙", "✨"] : ["☀️", "✨"]);
          setTip(
            roomData.timeOfDay === "night"
              ? roomMeta.nightTip || "Gute Nacht im Haus! Schalte die Lampen ein."
              : roomMeta.dayTip || "Guten Morgen im sonnigen Haus!"
          );
        });
      }

      bgLayer.querySelectorAll('[data-room-action="toggle-time"]').forEach(bindTimeTrigger);
      if (gardenControls) {
        gardenControls.querySelectorAll('[data-room-action="toggle-time"]').forEach(bindTimeTrigger);
        const lightsTrigger = gardenControls.querySelector('[data-room-action="toggle-lights"]');
        if (lightsTrigger) {
          lightsTrigger.addEventListener("click", (e) => {
            e.stopPropagation();
            const stage = rootEl.querySelector("#lw-stage");
            const stageW = (stage && stage.clientWidth) || 0;
            const fxX = stageW > 0 ? ((panPx + stageW * 0.5) / stageW) * 100 : 50;
            roomData.fairyLights = roomData.fairyLights === false;
            Feedback.play("switch");
            persistRoom();
            renderBackground();
            spawnFx(fxX, 34, roomData.fairyLights ? ["✨", "💡"] : ["·"]);
          });
        }
      }
    }

    function getPlacementZIndex(p, item, depth) {
      const d = depth || 0;
      if (item.layer === "floor") return 5;
      if (item.layer === "wall") return 12;
      if (d < 3 && p.state && p.state.onSurfaceUid) {
        const hostP = roomData.placements.find((x) => x.uid === p.state.onSurfaceUid);
        const hostItem = hostP && Catalog.getItem(hostP.itemId);
        if (hostP && hostItem) {
          return getPlacementZIndex(hostP, hostItem, d + 1) + 15;
        }
      }
      const base = Math.round((p.y || 50) * 2);
      if (item.layer === "furniture") return 20 + base;
      if (item.layer === "actor") return 32 + base;
      return 45 + base;
    }

    function renderSelectionBar() {
      const bar = rootEl.querySelector("#lw-selection-bar");
      if (!bar) return;
      if (!selectedUid) {
        bar.classList.add("hidden");
        bar.innerHTML = "";
        return;
      }
      const p = roomData.placements.find((x) => x.uid === selectedUid);
      const item = p && Catalog.getItem(p.itemId);
      if (!p || !item) {
        bar.classList.add("hidden");
        bar.innerHTML = "";
        return;
      }

      const btns = [];
      btns.push(`<span class="lw-sel-name">${escapeHtml(item.name)}</span>`);
      if (p.state && p.state.hatId) {
        btns.push(`<button type="button" class="lw-sel-btn" data-sel-action="remove-hat">🎩 Hut ab</button>`);
      }
      if (p.state && p.state.glassesId) {
        btns.push(`<button type="button" class="lw-sel-btn" data-sel-action="remove-glasses">👓 Brille ab</button>`);
      }
      if (p.state && p.state.neckId) {
        const neckMeta = Catalog.getItem(p.state.neckId);
        const neckLbl = neckMeta && neckMeta.behindBody ? "🦸 Umhang ab" : "🎀 Hals ab";
        btns.push(`<button type="button" class="lw-sel-btn" data-sel-action="remove-neck">${neckLbl}</button>`);
      }
      if (p.state && p.state.outfitId) {
        btns.push(`<button type="button" class="lw-sel-btn" data-sel-action="remove-outfit">👗 Ausziehen</button>`);
      }
      if (p.state && p.state.heldItemId) {
        btns.push(`<button type="button" class="lw-sel-btn" data-sel-action="drop-held">✋ Ablegen</button>`);
      }
      btns.push(`<button type="button" class="lw-sel-btn" data-sel-action="flip">↔️ Drehen</button>`);
      btns.push(`<button type="button" class="lw-sel-btn danger" data-sel-action="box" title="In die Kiste legen">📦</button>`);
      btns.push(`<button type="button" class="lw-sel-btn" data-sel-action="close" aria-label="Schließen">✕</button>`);

      bar.innerHTML = btns.join("");
      bar.classList.remove("hidden");

      bar.querySelectorAll("[data-sel-action]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const act = btn.dataset.selAction;
          if (act === "close") {
            selectedUid = null;
            renderItems();
            return;
          }
          if (act === "flip") {
            p.flipped = !p.flipped;
            Feedback.play("pop");
            persistRoom();
            renderItems();
            return;
          }
          if (act === "box") {
            removePlacementToBox(p.uid);
            return;
          }
          if (act === "remove-hat" && p.state && p.state.hatId) {
            const hatId = p.state.hatId;
            p.state.hatId = null;
            const dropped = {
              uid: uidNow("hat"),
              itemId: hatId,
              x: p.x - 10,
              y: p.y,
              flipped: false,
              state: {}
            };
            clampToFloor(dropped, Catalog.getItem(hatId));
            roomData.placements.push(dropped);
            Feedback.play("pop");
            persistRoom();
            renderItems();
            renderDock();
            return;
          }
          if (act === "remove-glasses" && p.state && p.state.glassesId) {
            const gId = p.state.glassesId;
            p.state.glassesId = null;
            const dropped = {
              uid: uidNow("acc"),
              itemId: gId,
              x: p.x - 12,
              y: p.y + 1,
              flipped: false,
              state: {}
            };
            clampToFloor(dropped, Catalog.getItem(gId));
            roomData.placements.push(dropped);
            Feedback.play("pop");
            persistRoom();
            renderItems();
            renderDock();
            return;
          }
          if (act === "remove-neck" && p.state && p.state.neckId) {
            const nId = p.state.neckId;
            p.state.neckId = null;
            const dropped = {
              uid: uidNow("acc"),
              itemId: nId,
              x: p.x + 10,
              y: p.y + 1,
              flipped: false,
              state: {}
            };
            clampToFloor(dropped, Catalog.getItem(nId));
            roomData.placements.push(dropped);
            Feedback.play("pop");
            persistRoom();
            renderItems();
            renderDock();
            return;
          }
          if (act === "remove-outfit" && p.state && p.state.outfitId) {
            const oId = p.state.outfitId;
            p.state.outfitId = null;
            const dropped = {
              uid: uidNow("outfit"),
              itemId: oId,
              x: p.x - 13,
              y: p.y + 2,
              flipped: false,
              state: {}
            };
            clampToFloor(dropped, Catalog.getItem(oId));
            roomData.placements.push(dropped);
            Feedback.play("sparkle");
            persistRoom();
            renderItems();
            renderDock();
            return;
          }
          if (act === "drop-held" && p.state && p.state.heldItemId) {
            const propId = p.state.heldItemId;
            p.state.heldItemId = null;
            const dropped = {
              uid: uidNow("prop"),
              itemId: propId,
              x: p.x + 11,
              y: p.y + 2,
              flipped: false,
              state: {}
            };
            clampToFloor(dropped, Catalog.getItem(propId));
            roomData.placements.push(dropped);
            Feedback.play("pop");
            persistRoom();
            renderItems();
            renderDock();
          }
        });
      });
    }

    function renderItems() {
      const layer = rootEl.querySelector("#lw-items-layer");
      if (!layer) return;
      const outfit = getEquippedOutfit();
      const panels = getRoomPanels();

      const html = roomData.placements
        .map((p, idx) => {
          const item = Catalog.getItem(p.itemId);
          if (!item) return "";
          const z = getPlacementZIndex(p, item);
          const isSelected = p.uid === selectedUid;
          const pose = (p.state && p.state.pose) || "idle";
          const isChar = hasTag(item, "character");
          const isPet = hasTag(item, "pet");
          const isSitting = pose === "sit";
          const isPlayingMusic = item.id === "prop-radio" && Boolean(p.state && p.state.on);
          const animDelay = -((idx * 0.73) % 3.2);
          const svg = item.renderSvg(p.state || {}, {
            equippedOutfit: outfit,
            svgPrefix: "sp-" + p.uid
          });
          const extraClasses = [
            isSelected ? "is-selected" : "",
            isChar ? "is-character" : "",
            isPet ? "is-pet" : "",
            isSitting ? "is-sitting" : "",
            isPlayingMusic ? "is-playing-music" : "",
            pose === "eat" ? "anim-eat" : "",
            pose === "sleep" ? "is-sleeping" : "",
            item.layer === "floor" ? "is-floor" : ""
          ]
            .filter(Boolean)
            .join(" ");
          return `
            <div
              class="lw-sprite ${extraClasses}"
              data-uid="${escapeHtml(p.uid)}"
              data-item-id="${escapeHtml(item.id)}"
              style="left: ${p.x / panels}%; top: ${p.y}%; width: ${item.width / panels}%; z-index: ${z}; --lw-anim-delay: ${animDelay.toFixed(2)}s;"
            >
              <div class="lw-sprite-inner ${p.flipped ? "is-flipped" : ""}"><div class="lw-sprite-anim">${svg}</div></div>
            </div>
          `;
        })
        .join("");

      layer.innerHTML = html;

      layer.querySelectorAll(".lw-sprite").forEach((el) => {
        el.addEventListener("pointerdown", handleSpritePointerDown);
      });

      renderSelectionBar();
    }

    function spawnFx(xPercent, yPercent, symbols) {
      const fxLayer = rootEl.querySelector("#lw-fx-layer");
      if (!fxLayer) return;
      const panels = getRoomPanels();
      const arr = Array.isArray(symbols) && symbols.length > 0 ? symbols : ["✨"];
      arr.forEach((sym, idx) => {
        const node = document.createElement("span");
        node.className = sym === "Zzz" ? "lw-fx-zzz" : "lw-fx-particle";
        node.textContent = sym;
        const jitterX = (Math.random() - 0.5) * 8;
        const jitterY = (Math.random() - 0.5) * 4;
        node.style.left = Math.min(98, Math.max(2, (xPercent + jitterX) / panels)) + "%";
        node.style.top = Math.min(90, Math.max(10, yPercent - 6 + jitterY)) + "%";
        node.style.animationDelay = idx * 90 + "ms";
        fxLayer.appendChild(node);
        scheduleTimeout(() => {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 1250 + idx * 90);
      });
    }

    function triggerBounce(uid, cls) {
      const el = rootEl.querySelector(`.lw-sprite[data-uid="${uid}"]`);
      if (!el) return;
      el.classList.remove(cls || "anim-bounce");
      void el.offsetWidth;
      el.classList.add(cls || "anim-bounce");
    }

    function handleSpriteTap(p, item) {
      p.state = p.state || {};
      selectedUid = p.uid;

      if (hasTag(item, "toggle") && item.id === "prop-radio") {
        const turnOn = !p.state.on;
        stopMusic();
        p.state.on = turnOn;
        if (turnOn) {
          Feedback.play("music");
          spawnFx(p.x, p.y - 4, ["♪", "♫", "✨"]);
          musicTimer = setInterval(() => {
            if (destroyed) return;
            const curRadio = roomData.placements.find((x) => x.uid === p.uid);
            if (!curRadio || !curRadio.state || !curRadio.state.on) {
              stopMusic();
              return;
            }
            Feedback.play("music");
            spawnFx(curRadio.x, curRadio.y - 4, ["♪", "♫"]);
          }, 2600);
          setTip("Musikbox an! Nochmal tippen für Pause.");
        } else {
          Feedback.play("switch");
          setTip("Musikbox pausiert.");
        }
        persistRoom();
        renderItems();
        return;
      }

      if (hasTag(item, "toggle") && item.id === "furn-fridge") {
        p.state.open = !p.state.open;
        Feedback.play("switch");
        persistRoom();
        renderItems();
        if (p.state.open) {
          spawnFx(p.x, p.y - 8, ["✨", "🍓"]);
          setTip("Mmmh, der Kühlschrank ist voller Leckereien!");
        }
        return;
      }

      if (hasTag(item, "toggle") && hasTag(item, "light")) {
        p.state.on = p.state.on === false ? true : false;
        Feedback.play("switch");
        persistRoom();
        renderBackground();
        renderItems();
        if (p.state.on) spawnFx(p.x, p.y - 10, ["✨", "💡"]);
        return;
      }

      if (hasTag(item, "cycle") && item.id === "furn-easel") {
        p.state.art = ((typeof p.state.art === "number" ? p.state.art : 0) + 1) % 3;
        Feedback.play("switch");
        persistRoom();
        renderItems();
        spawnFx(p.x, p.y - 8, ["🎨", "✨"]);
        setTip("Ein brandneues Kunstwerk auf der Staffelei!");
        return;
      }

      if (hasTag(item, "wardrobe")) {
        activeDockCat = "clothes";
        Feedback.play("sparkle");
        renderItems();
        renderDock();
        triggerBounce(p.uid, "anim-bounce");
        spawnFx(p.x, p.y - 10, ["👗", "✨"]);
        setTip("Kleiderschrank offen! Ziehe Kleidung oder Accessoires auf Lumi & Freunde.");
        return;
      }

      if (hasTag(item, "music")) {
        Feedback.play("music");
        spawnFx(p.x, p.y - 6, ["♪", "♫", "🎵"]);
        renderItems();
        triggerBounce(p.uid, "anim-bounce");
        return;
      }

      if (hasTag(item, "pet")) {
        Feedback.play("purr");
        spawnFx(p.x, p.y - 8, ["💖", "💕"]);
        renderItems();
        triggerBounce(p.uid, "anim-hop");
        setTip(`${item.name} schnurrt glücklich!`);
        return;
      }

      if (hasTag(item, "character")) {
        Feedback.play("pop");
        spawnFx(p.x, p.y - 12, ["✨", "😊"]);
        renderItems();
        triggerBounce(p.uid, "anim-hop");
        setTip(`${item.name} winkt dir fröhlich zu!`);
        return;
      }

      if (hasTag(item, "sparkle")) {
        Feedback.play("sparkle");
        spawnFx(p.x, p.y - 8, ["✨", "🌟", "⭐"]);
        renderItems();
        triggerBounce(p.uid, "anim-bounce");
        return;
      }

      Feedback.play("pop");
      renderItems();
    }

    function executeCombo(kind, dragP, dragItem, targetP, targetItem, targetEl, stageRect, clientX, origX, origY, origOnSurfaceUid) {
      dragP.state = dragP.state || {};
      targetP.state = targetP.state || {};

      if (kind === "feed") {
        const extraCarrot = hasTag(dragItem, "carrot") && targetItem.id === "pet-mochi";
        Feedback.play("munch");
        targetP.state.pose = "eat";
        dragP.x = origX;
        dragP.y = origY;
        dragP.state.onSurfaceUid = origOnSurfaceUid || null;
        persistRoom();
        renderItems();
        spawnFx(
          targetP.x,
          targetP.y - 10,
          extraCarrot ? ["💖", "🥕", "💖", "✨"] : ["💖", "😋", "✨"]
        );
        setTip(
          extraCarrot
            ? "Mochi liebt Möhren über alles!"
            : `${targetItem.name}: „Mmmh, ${dragItem.name} schmeckt lecker!“`
        );
        scheduleTimeout(() => {
          const curTarget = roomData.placements.find((x) => x.uid === targetP.uid);
          if (curTarget && curTarget.state && curTarget.state.pose === "eat") {
            curTarget.state.pose = "idle";
            persistRoom();
            renderItems();
          }
        }, 1100);
        return;
      }

      if (kind === "water") {
        const curStage = typeof targetP.state.stage === "number" ? targetP.state.stage : 0;
        if (curStage < 2) {
          targetP.state.stage = curStage + 1;
          setTip(
            targetP.state.stage === 2
              ? "Hurra! Die Wunder-Pflanze steht in voller Blüte! 🌸"
              : "Die Pflanze wächst ein großes Stück!"
          );
        } else {
          setTip("Die Pflanze glitzert schon in voller Pracht!");
        }
        dragP.x = origX;
        dragP.y = origY;
        dragP.state.onSurfaceUid = origOnSurfaceUid || null;
        Feedback.play("sparkle");
        persistRoom();
        renderItems();
        triggerBounce(targetP.uid, "anim-bounce");
        spawnFx(targetP.x, targetP.y - 10, ["💧", "✨", "🌸"]);
        return;
      }

      if (kind === "hat") {
        const prevHat = targetP.state.hatId;
        roomData.placements = roomData.placements.filter((x) => x.uid !== dragP.uid);
        targetP.state.hatId = dragItem.id;
        if (prevHat) {
          const prevP = {
            uid: uidNow("hat"),
            itemId: prevHat,
            x: origX,
            y: origY,
            flipped: false,
            state: {}
          };
          clampToFloor(prevP, Catalog.getItem(prevHat));
          roomData.placements.push(prevP);
        }
        selectedUid = targetP.uid;
        Feedback.play("sparkle");
        persistRoom();
        renderItems();
        renderDock();
        triggerBounce(targetP.uid, "anim-bounce");
        spawnFx(targetP.x, targetP.y - 14, ["✨", "🎩"]);
        setTip(`Wie schick! ${targetItem.name} trägt jetzt „${dragItem.name}“.`);
        return;
      }

      if (kind === "glasses") {
        const prevG = targetP.state.glassesId;
        roomData.placements = roomData.placements.filter((x) => x.uid !== dragP.uid);
        targetP.state.glassesId = dragItem.id;
        if (prevG) {
          const prevP = {
            uid: uidNow("acc"),
            itemId: prevG,
            x: origX,
            y: origY,
            flipped: false,
            state: {}
          };
          clampToFloor(prevP, Catalog.getItem(prevG));
          roomData.placements.push(prevP);
        }
        selectedUid = targetP.uid;
        Feedback.play("sparkle");
        persistRoom();
        renderItems();
        renderDock();
        triggerBounce(targetP.uid, "anim-hop");
        spawnFx(targetP.x, targetP.y - 12, ["✨", "👓"]);
        setTip(`Cool! ${targetItem.name} trägt jetzt „${dragItem.name}“.`);
        return;
      }

      if (kind === "neck") {
        const prevN = targetP.state.neckId;
        roomData.placements = roomData.placements.filter((x) => x.uid !== dragP.uid);
        targetP.state.neckId = dragItem.id;
        if (prevN) {
          const prevP = {
            uid: uidNow("acc"),
            itemId: prevN,
            x: origX,
            y: origY,
            flipped: false,
            state: {}
          };
          clampToFloor(prevP, Catalog.getItem(prevN));
          roomData.placements.push(prevP);
        }
        selectedUid = targetP.uid;
        Feedback.play("sparkle");
        persistRoom();
        renderItems();
        renderDock();
        triggerBounce(targetP.uid, "anim-hop");
        spawnFx(targetP.x, targetP.y - 12, dragItem.behindBody ? ["✨", "🦸"] : ["✨", "🎀"]);
        setTip(`Toll! ${targetItem.name} trägt jetzt „${dragItem.name}“.`);
        return;
      }

      if (kind === "outfit") {
        const prevO = targetP.state.outfitId;
        roomData.placements = roomData.placements.filter((x) => x.uid !== dragP.uid);
        targetP.state.outfitId = dragItem.id;
        if (prevO) {
          const prevP = {
            uid: uidNow("outfit"),
            itemId: prevO,
            x: origX,
            y: origY,
            flipped: false,
            state: {}
          };
          clampToFloor(prevP, Catalog.getItem(prevO));
          roomData.placements.push(prevP);
        }
        selectedUid = targetP.uid;
        Feedback.play("sparkle");
        persistRoom();
        renderItems();
        renderDock();
        triggerBounce(targetP.uid, "anim-hop");
        spawnFx(targetP.x, targetP.y - 10, ["✨", "👗", "💖"]);
        setTip(`Umgezogen! ${targetItem.name} trägt jetzt „${dragItem.name}“.`);
        return;
      }

      if (kind === "hold") {
        const prevHeld = targetP.state.heldItemId;
        roomData.placements = roomData.placements.filter((x) => x.uid !== dragP.uid);
        targetP.state.heldItemId = dragItem.id;
        if (prevHeld) {
          const prevP = {
            uid: uidNow("prop"),
            itemId: prevHeld,
            x: origX,
            y: origY,
            flipped: false,
            state: {}
          };
          clampToFloor(prevP, Catalog.getItem(prevHeld));
          roomData.placements.push(prevP);
        }
        selectedUid = targetP.uid;
        Feedback.play("pop");
        persistRoom();
        renderItems();
        renderDock();
        triggerBounce(targetP.uid, "anim-bounce");
        spawnFx(targetP.x, targetP.y - 10, ["✨", "⭐"]);
        setTip(`${targetItem.name} hält jetzt „${dragItem.name}“ fest!`);
        return;
      }

      if (kind === "wand") {
        dragP.x = origX;
        dragP.y = origY;
        dragP.state.onSurfaceUid = origOnSurfaceUid || null;
        Feedback.play("sparkle");
        persistRoom();
        renderItems();
        triggerBounce(targetP.uid, "anim-bounce");
        spawnFx(targetP.x, targetP.y - 8, ["✨", "🌟", "💫", "🌈"]);
        setTip("Simsalabim! Alles funkelt vor Sternenmagie!");
        return;
      }

      if (kind === "sleep") {
        const snap = computeSurfaceSnap(targetEl, targetP, targetItem, targetP.x / 100 * stageRect.width + stageRect.left, stageRect);
        dragP.x = snap.x;
        dragP.y = snap.y;
        dragP.state.pose = "sleep";
        dragP.state.onSurfaceUid = targetP.uid;
        Feedback.play("purr");
        persistRoom();
        renderItems();
        triggerBounce(dragP.uid, "anim-land");
        spawnFx(dragP.x, dragP.y - 12, ["Zzz", "🌙"]);
        setTip(`Psst… ${dragItem.name} schläft gemütlich!`);
        return;
      }

      if (kind === "seat") {
        const snap = computeSurfaceSnap(targetEl, targetP, targetItem, clientX, stageRect);
        dragP.x = snap.x;
        dragP.y = snap.y;
        dragP.state.pose = "sit";
        dragP.state.onSurfaceUid = targetP.uid;
        Feedback.play("pop");
        persistRoom();
        renderItems();
        triggerBounce(dragP.uid, "anim-land");
        spawnFx(dragP.x, dragP.y - 10, ["💖", "✨"]);
        setTip(`${dragItem.name} macht es sich bequem!`);
        return;
      }

      if (kind === "surface") {
        const snap = computeSurfaceSnap(targetEl, targetP, targetItem, clientX, stageRect);
        dragP.x = snap.x;
        dragP.y = snap.y;
        dragP.state.onSurfaceUid = targetP.uid;
        Feedback.play("pop");
        persistRoom();
        renderItems();
        triggerBounce(dragP.uid, "anim-land");
        spawnFx(dragP.x, dragP.y - 6, ["✨"]);
        setTip(`${dragItem.name} steht jetzt auf dem ${targetItem.name}!`);
      }
    }

    function removePlacementToBox(uid) {
      const idx = roomData.placements.findIndex((x) => x.uid === uid);
      if (idx === -1) return;
      const removed = roomData.placements[idx];
      if (removed.itemId === "prop-radio") stopMusic();
      if (removed.state && removed.state.hatId) {
        // Auch Hut freigeben (bleibt im Inventar-Dock erhalten)
        removed.state.hatId = null;
      }
      if (removed.state && removed.state.glassesId) {
        removed.state.glassesId = null;
      }
      if (removed.state && removed.state.neckId) {
        removed.state.neckId = null;
      }
      if (removed.state && removed.state.outfitId) {
        removed.state.outfitId = null;
      }
      if (removed.state && removed.state.heldItemId) {
        removed.state.heldItemId = null;
      }
      roomData.placements.splice(idx, 1);
      // Auf diesem Möbelstück abgestellte Gegenstände sanft auf den Boden setzen
      roomData.placements.forEach((child) => {
        if (child.state && child.state.onSurfaceUid === uid) {
          child.state.onSurfaceUid = null;
          if (child.state.pose === "sleep" || child.state.pose === "sit") {
            child.state.pose = "idle";
          }
          const childItem = Catalog.getItem(child.itemId);
          clampToFloor(child, childItem);
        }
      });
      if (selectedUid === uid) selectedUid = null;
      Feedback.play("pop");
      persistRoom();
      renderItems();
      renderDock();
      setTip("Ab in die Kiste! Du findest es jederzeit unten wieder.");
    }

    function handleSpritePointerDown(e) {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
      const el = e.currentTarget;
      const uid = el.dataset.uid;
      const p = roomData.placements.find((x) => x.uid === uid);
      const dragItem = p && Catalog.getItem(p.itemId);
      const stage = rootEl.querySelector("#lw-stage");
      const canvasEl = rootEl.querySelector("#lw-world-canvas");
      const boxZone = rootEl.querySelector("#lw-box-dropzone");
      if (!p || !dragItem || !stage || !canvasEl) return;

      e.preventDefault();
      e.stopPropagation();

      try {
        el.setPointerCapture(e.pointerId);
      } catch (err) {}

      const panels = getRoomPanels();
      const maxX = panels * 100 - 6;
      const startCanvasRect = canvasEl.getBoundingClientRect();
      const startStageRect = stage.getBoundingClientRect();
      const startClientX = e.clientX;
      const startClientY = e.clientY;
      const origX = p.x;
      const origY = p.y;
      const grabOffsetX = origX - ((startClientX - startCanvasRect.left) / startCanvasRect.width) * (100 * panels);
      const origOnSurfaceUid = (p.state && p.state.onSurfaceUid) || null;
      const carriedChildren = roomData.placements
        .filter((c) => c.uid !== uid && c.state && c.state.onSurfaceUid === uid)
        .map((c) => ({ p: c, origX: c.x, origY: c.y, el: rootEl.querySelector(`.lw-sprite[data-uid="${c.uid}"]`) }));
      const canLiftToSurface = isSurfacePlaceable(dragItem);
      const isActor = hasTag(dragItem, "character") || hasTag(dragItem, "pet");
      const dragBounds = getFloorBounds(dragItem);
      let isDragging = false;
      let activeTargetUid = null;
      let lastClientX = startClientX;
      let lastClientY = startClientY;

      function highlightCompatibleTargets(show) {
        rootEl.querySelectorAll(".lw-sprite").forEach((otherEl) => {
          const oUid = otherEl.dataset.uid;
          if (oUid === uid) return;
          if (!show) {
            otherEl.classList.remove("is-combo-target", "is-combo-hover");
            return;
          }
          const oP = roomData.placements.find((x) => x.uid === oUid);
          const oItem = oP && Catalog.getItem(oP.itemId);
          if (canInteractPair(dragItem, oItem)) {
            otherEl.classList.add("is-combo-target");
          }
        });
      }

      function findHitTarget(clientX, clientY) {
        let best = null;
        let bestDist = Infinity;
        rootEl.querySelectorAll(".lw-sprite").forEach((otherEl) => {
          const oUid = otherEl.dataset.uid;
          if (oUid === uid) return;
          const oP = roomData.placements.find((x) => x.uid === oUid);
          const oItem = oP && Catalog.getItem(oP.itemId);
          const kind = canInteractPair(dragItem, oItem);
          if (!kind) return;

          const r = otherEl.getBoundingClientRect();
          const pad = 16;
          if (
            clientX >= r.left - pad &&
            clientX <= r.right + pad &&
            clientY >= r.top - pad &&
            clientY <= r.bottom + pad
          ) {
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const d = Math.hypot(clientX - cx, clientY - cy);
            if (d < bestDist) {
              bestDist = d;
              best = { uid: oUid, el: otherEl, p: oP, item: oItem, kind: kind };
            }
          }
        });
        return best;
      }

      function updateDraggedPosition(clientX, clientY) {
        const curCanvasRect = canvasEl.getBoundingClientRect();
        const curStageRect = stage.getBoundingClientRect();
        const dy = clientY - startClientY;
        const nx = ((clientX - curCanvasRect.left) / curCanvasRect.width) * (100 * panels) + grabOffsetX;
        const ny = origY + (dy / curStageRect.height) * 100;
        const minDragY = canLiftToSurface ? 14 : isActor ? 45 : dragBounds.minY - 3;
        const maxDragY = canLiftToSurface || isActor ? 96 : dragBounds.maxY;
        p.x = Math.min(maxX, Math.max(6, nx));
        p.y = Math.min(maxDragY, Math.max(minDragY, ny));
        el.style.left = p.x / panels + "%";
        el.style.top = p.y + "%";

        const movedX = p.x - origX;
        const movedY = p.y - origY;
        carriedChildren.forEach((ch) => {
          ch.p.x = Math.min(maxX, Math.max(6, ch.origX + movedX));
          ch.p.y = Math.min(96, Math.max(10, ch.origY + movedY));
          if (ch.el) {
            ch.el.style.left = ch.p.x / panels + "%";
            ch.el.style.top = ch.p.y + "%";
          }
        });

        // Dropzone hover check
        if (boxZone) {
          const br = boxZone.getBoundingClientRect();
          const overBox =
            clientX >= br.left &&
            clientX <= br.right &&
            clientY >= br.top &&
            clientY <= br.bottom;
          boxZone.classList.toggle("is-hover", overBox);
        }

        // Combo target hover
        const hit = findHitTarget(clientX, clientY);
        const nextTargetUid = hit ? hit.uid : null;
        if (nextTargetUid !== activeTargetUid) {
          if (activeTargetUid) {
            const oldEl = rootEl.querySelector(`.lw-sprite[data-uid="${activeTargetUid}"]`);
            if (oldEl) oldEl.classList.remove("is-combo-hover");
          }
          if (hit) hit.el.classList.add("is-combo-hover");
          activeTargetUid = nextTargetUid;
        }
      }

      function stepAutoScroll() {
        autoScrollRaf = null;
        if (destroyed || !isDragging || panels <= 1) return;
        const sr = stage.getBoundingClientRect();
        const edge = 58;
        const maxPan = getMaxPanPx();
        let delta = 0;
        if (lastClientX < sr.left + edge && panPx > 0) {
          const t = Math.min(1, (sr.left + edge - lastClientX) / edge);
          delta = -(4 + 7 * t);
        } else if (lastClientX > sr.right - edge && panPx < maxPan) {
          const t = Math.min(1, (lastClientX - (sr.right - edge)) / edge);
          delta = 4 + 7 * t;
        }
        if (delta !== 0) {
          applyPan(panPx + delta, true);
          updateDraggedPosition(lastClientX, lastClientY);
          autoScrollRaf = requestAnimationFrame(stepAutoScroll);
        }
      }

      function onMove(ev) {
        lastClientX = ev.clientX;
        lastClientY = ev.clientY;
        const dx = ev.clientX - startClientX;
        const dy = ev.clientY - startClientY;
        if (!isDragging && Math.hypot(dx, dy) > 8) {
          isDragging = true;
          el.classList.add("is-dragging");
          el.style.zIndex = "900";
          Feedback.play("pop");
          if (boxZone) boxZone.classList.add("visible");
          highlightCompatibleTargets(true);
          // Schlaf- oder Sitzpose sowie Oberflächen-Verankerung beim Hochheben lösen
          if (p.state) {
            if (p.state.pose === "sleep" || p.state.pose === "sit") {
              p.state.pose = "idle";
            }
            p.state.onSurfaceUid = null;
          }
          carriedChildren.forEach((ch) => {
            if (ch.el) ch.el.style.zIndex = "915";
          });
        }
        if (!isDragging) return;

        updateDraggedPosition(ev.clientX, ev.clientY);

        if (panels > 1 && !autoScrollRaf) {
          const edge = 58;
          const sr = stage.getBoundingClientRect();
          if (
            (ev.clientX < sr.left + edge && panPx > 0) ||
            (ev.clientX > sr.right - edge && panPx < getMaxPanPx())
          ) {
            autoScrollRaf = requestAnimationFrame(stepAutoScroll);
          }
        }
      }

      function onUp(ev) {
        stopAutoScroll();
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
        el.classList.remove("is-dragging");
        highlightCompatibleTargets(false);
        if (boxZone) {
          boxZone.classList.remove("visible", "is-hover");
        }

        if (!isDragging) {
          handleSpriteTap(p, dragItem);
          return;
        }

        // 1. Check box dropzone
        if (boxZone) {
          const br = boxZone.getBoundingClientRect();
          const overBox =
            ev.clientX >= br.left &&
            ev.clientX <= br.right &&
            ev.clientY >= br.top &&
            ev.clientY <= br.bottom;
          if (overBox) {
            removePlacementToBox(p.uid);
            return;
          }
        }

        // 2. Check combo interaction
        const curCanvasRect = canvasEl.getBoundingClientRect();
        const hit = findHitTarget(ev.clientX, ev.clientY);
        if (hit) {
          executeCombo(hit.kind, p, dragItem, hit.p, hit.item, hit.el, curCanvasRect, ev.clientX, origX, origY, origOnSurfaceUid);
          return;
        }

        // 3. Normal drop (immer sauber auf den Boden setzen + Kinder mitführen)
        p.state = p.state || {};
        p.state.onSurfaceUid = null;
        clampToFloor(p, dragItem);
        const finalDx = p.x - origX;
        const finalDy = p.y - origY;
        carriedChildren.forEach((ch) => {
          ch.p.x = Math.min(maxX, Math.max(6, ch.origX + finalDx));
          ch.p.y = Math.min(96, Math.max(10, ch.origY + finalDy));
        });
        Feedback.play("pop");
        selectedUid = p.uid;
        persistRoom();
        renderItems();
        triggerBounce(p.uid, "anim-land");
      }

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
    }

    function placeItemInRoom(itemId) {
      const item = Catalog.getItem(itemId);
      if (!item) return;

      const existing = roomData.placements.find(
        (p) =>
          p.itemId === itemId ||
          (p.state &&
            (p.state.hatId === itemId ||
              p.state.glassesId === itemId ||
              p.state.neckId === itemId ||
              p.state.outfitId === itemId ||
              p.state.heldItemId === itemId))
      );
      if (existing) {
        selectedUid = existing.uid;
        if (getRoomPanels() > 1) {
          scrollToPanel(Math.floor(existing.x / 100));
        }
        renderItems();
        triggerBounce(existing.uid, "anim-bounce");
        spawnFx(existing.x, existing.y - 8, ["✨"]);
        Feedback.play("tap");
        setTip(`${item.name} ist schon im Zimmer!`);
        return;
      }

      const stage = rootEl.querySelector("#lw-stage");
      const stageW = (stage && stage.clientWidth) || 0;
      const viewCenterX = stageW > 0 ? ((panPx + stageW * 0.5) / stageW) * 100 : 50;
      const bounds = getFloorBounds(item);
      const newPlacement = {
        uid: uidNow(item.id),
        itemId: item.id,
        x: Math.round(viewCenterX + (Math.random() - 0.5) * 16),
        y: Math.min(bounds.maxY, Math.max(bounds.minY, bounds.maxY - 6 + Math.round((Math.random() - 0.5) * 6))),
        flipped: false,
        state: item.id === "furn-plant" ? { stage: 0 } : hasTag(item, "light") ? { on: true } : {}
      };
      clampToFloor(newPlacement, item);
      roomData.placements.push(newPlacement);
      selectedUid = newPlacement.uid;
      Feedback.play("pop");
      persistRoom();
      renderBackground();
      renderItems();
      renderDock();
      triggerBounce(newPlacement.uid, "anim-land");
      spawnFx(newPlacement.x, newPlacement.y - 8, ["✨"]);
      setTip(`${item.name} steht jetzt im Zimmer!`);
    }

    function renderDock() {
      const tabsEl = rootEl.querySelector("#lw-dock-tabs");
      const itemsEl = rootEl.querySelector("#lw-dock-items");
      if (!tabsEl || !itemsEl) return;

      tabsEl.innerHTML = Catalog.CATEGORIES.map(
        (cat) => `
          <button type="button" class="lw-dock-tab ${activeDockCat === cat.id ? "active" : ""}" data-dock-cat="${escapeHtml(cat.id)}">
            <span>${escapeHtml(cat.icon)}</span>
            <span class="lw-dock-tab-lbl">${escapeHtml(cat.label)}</span>
          </button>
        `
      ).join("");

      tabsEl.querySelectorAll("[data-dock-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeDockCat = btn.dataset.dockCat;
          Feedback.play("tap");
          renderDock();
        });
      });

      const outfit = getEquippedOutfit();
      const ownedInCat = Catalog.getItemsByCategory(activeDockCat).filter(
        (it) => world.ownedItems.indexOf(it.id) !== -1
      );

      const cardsHtml = ownedInCat
        .map((it) => {
          const inRoom = isOwnedInRoom(roomData.placements, it.id);
          return `
            <button type="button" class="lw-dock-card ${inRoom ? "in-room" : ""}" data-place-id="${escapeHtml(it.id)}" title="${escapeHtml(it.desc)}">
              <span class="lw-dock-thumb">${it.renderSvg({}, { equippedOutfit: outfit, svgPrefix: "dk-" + it.id })}</span>
              <span class="lw-dock-name">${escapeHtml(it.name)}</span>
              ${inRoom ? `<span class="lw-in-room-dot" title="Im Zimmer">✓</span>` : ""}
            </button>
          `;
        })
        .join("");

      const shopBtnHtml = `
        <button type="button" class="lw-dock-card lw-dock-more" id="lw-dock-open-shop">
          <span class="lw-dock-more-icon">➕</span>
          <span class="lw-dock-name">Mehr im Shop</span>
        </button>
      `;

      itemsEl.innerHTML = cardsHtml + shopBtnHtml;

      itemsEl.querySelectorAll("[data-place-id]").forEach((btn) => {
        btn.addEventListener("click", () => placeItemInRoom(btn.dataset.placeId));
      });
      const moreBtn = itemsEl.querySelector("#lw-dock-open-shop");
      if (moreBtn) {
        moreBtn.addEventListener("click", () => {
          activeShopCat = activeDockCat;
          Feedback.play("tap");
          openShop();
        });
      }
    }

    function renderShop() {
      const tabsEl = rootEl.querySelector("#lw-shop-tabs");
      const gridEl = rootEl.querySelector("#lw-shop-grid");
      const coinsEl = rootEl.querySelector("#lw-shop-coins-val");
      if (!tabsEl || !gridEl) return;

      const coins = Storage.getCoins();
      if (coinsEl) coinsEl.textContent = coins;

      tabsEl.innerHTML = Catalog.CATEGORIES.map(
        (cat) => `
          <button type="button" class="subject-tab ${activeShopCat === cat.id ? "active" : ""}" data-shop-cat="${escapeHtml(cat.id)}">
            ${escapeHtml(cat.icon)} ${escapeHtml(cat.label)}
          </button>
        `
      ).join("");

      tabsEl.querySelectorAll("[data-shop-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeShopCat = btn.dataset.shopCat;
          Feedback.play("tap");
          renderShop();
        });
      });

      const outfit = getEquippedOutfit();
      const catItems = Catalog.getItemsByCategory(activeShopCat);

      gridEl.innerHTML = catItems
        .map((it) => {
          const owned = world.ownedItems.indexOf(it.id) !== -1;
          const canAfford = coins >= it.price;
          let actionHtml = "";
          if (owned) {
            actionHtml = `<button type="button" class="btn btn-secondary btn-compact" data-shop-place="${escapeHtml(it.id)}">✅ Ins Zimmer</button>`;
          } else if (it.giftOnly) {
            actionHtml = `<button type="button" class="btn btn-secondary btn-compact" disabled>🎁 Geschenk-Paket</button>`;
          } else if (canAfford) {
            actionHtml = `<button type="button" class="btn btn-gold btn-compact" data-shop-buy="${escapeHtml(it.id)}">🪙 ${it.price} Kaufen</button>`;
          } else {
            actionHtml = `<button type="button" class="btn btn-secondary btn-compact" disabled>🔒 Noch ${it.price - coins} 🪙</button>`;
          }
          return `
            <div class="lw-shop-card ${owned ? "owned" : ""}">
              <div class="lw-shop-preview">${it.renderSvg({}, { equippedOutfit: outfit, svgPrefix: "sh-" + it.id })}</div>
              <div class="lw-shop-name">${escapeHtml(it.name)}</div>
              <div class="lw-shop-desc">${escapeHtml(it.desc)}</div>
              <div class="lw-shop-action">${actionHtml}</div>
            </div>
          `;
        })
        .join("");

      gridEl.querySelectorAll("[data-shop-buy]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const it = Catalog.getItem(btn.dataset.shopBuy);
          if (!it) return;
          const res = Storage.buyWorldItem(it.id, it.price);
          if (res.ok && res.bought) {
            Feedback.play("badge");
            Feedback.confetti();
            Feedback.showToast("🛋️", `${it.name} gekauft!`, "Du kannst es sofort ins Zimmer stellen.");
            syncFromStorage();
            notifyCoinsAndHeader();
            if (typeof cb.onNotifyRewards === "function") {
              cb.onNotifyRewards(res.newlyUnlockedBadges, false);
            }
            renderShop();
            renderDock();
          }
        });
      });

      gridEl.querySelectorAll("[data-shop-place]").forEach((btn) => {
        btn.addEventListener("click", () => {
          closeShop();
          placeItemInRoom(btn.dataset.shopPlace);
        });
      });
    }

    function openShop() {
      renderShop();
      const modal = rootEl.querySelector("#lw-shop-modal");
      if (modal) modal.classList.remove("hidden");
    }

    function closeShop() {
      const modal = rootEl.querySelector("#lw-shop-modal");
      if (modal) modal.classList.add("hidden");
    }

    function openGiftModal() {
      world = Storage.getWorldState();
      const modal = rootEl.querySelector("#lw-gift-modal");
      const content = rootEl.querySelector("#lw-gift-content");
      if (!modal || !content) return;

      if (!world.pendingGifts || world.pendingGifts.length === 0) {
        content.innerHTML = `
          <div class="lw-gift-empty">
            <div class="lw-gift-empty-icon">📭</div>
            <h2 id="lw-gift-title">Gerade keine neuen Pakete</h2>
            <p>Schließe eine <strong>fehlerfreie Runde</strong> oder <strong>3 Übungsrunden</strong> ab – dann bringt der Lern-Postbote ein neues Überraschungs-Paket!</p>
            <button type="button" class="btn btn-primary" id="lw-gift-ok">Alles klar!</button>
          </div>
        `;
        modal.classList.remove("hidden");
        const okBtn = content.querySelector("#lw-gift-ok");
        if (okBtn) okBtn.addEventListener("click", closeGiftModal);
        return;
      }

      const gift = world.pendingGifts[0];
      let tapsLeft = 3;

      function renderClosedGift() {
        content.innerHTML = `
          <div class="lw-gift-stage">
            <span class="lw-gift-count-pill">Paket 1 von ${world.pendingGifts.length}</span>
            <h2 id="lw-gift-title">${escapeHtml(gift.title || "Überraschungs-Paket!")}</h2>
            <p>${escapeHtml(gift.subtitle || "Tippe zum Auspacken!")}</p>
            <button type="button" class="lw-gift-box-btn" id="lw-gift-box-btn" aria-label="Paket antippen zum Auspacken">
              <span class="lw-gift-emoji">🎁</span>
            </button>
            <div class="lw-gift-taps" id="lw-gift-taps">Noch ${tapsLeft}× tippen!</div>
          </div>
        `;
        const boxBtn = content.querySelector("#lw-gift-box-btn");
        const tapsEl = content.querySelector("#lw-gift-taps");
        if (boxBtn) {
          boxBtn.addEventListener("click", () => {
            tapsLeft -= 1;
            boxBtn.classList.remove("anim-gift-hit");
            void boxBtn.offsetWidth;
            boxBtn.classList.add("anim-gift-hit");
            if (tapsLeft > 0) {
              Feedback.play("pop");
              if (tapsEl) tapsEl.textContent = `Noch ${tapsLeft}× tippen!`;
              return;
            }
            const res = Storage.claimWorldGift(gift.id);
            syncFromStorage();
            notifyCoinsAndHeader();
            Feedback.play("sparkle");
            Feedback.confetti();
            renderRevealedGift(res);
          });
        }
      }

      function renderRevealedGift(res) {
        const item = res && res.addedItemId ? Catalog.getItem(res.addedItemId) : null;
        const outfit = getEquippedOutfit();
        if (item) {
          content.innerHTML = `
            <div class="lw-gift-stage is-revealed">
              <h2 id="lw-gift-title">Hurra! ${escapeHtml(item.name)}!</h2>
              <div class="lw-gift-reveal-art">${item.renderSvg({}, { equippedOutfit: outfit, svgPrefix: "gf-" + item.id })}</div>
              <p>${escapeHtml(item.desc)}</p>
              <div class="lw-gift-actions">
                <button type="button" class="btn btn-gold" id="lw-gift-place">Ins Zimmer stellen! ✨</button>
                ${
                  world.pendingGifts.length > 0
                    ? `<button type="button" class="btn btn-secondary" id="lw-gift-next">Nächstes Paket (${world.pendingGifts.length})</button>`
                    : ""
                }
              </div>
            </div>
          `;
          const placeBtn = content.querySelector("#lw-gift-place");
          if (placeBtn) {
            placeBtn.addEventListener("click", () => {
              closeGiftModal();
              renderDock();
              placeItemInRoom(item.id);
            });
          }
          const nextBtn = content.querySelector("#lw-gift-next");
          if (nextBtn) {
            nextBtn.addEventListener("click", openGiftModal);
          }
        } else {
          const coins = (res && res.addedCoins) || 10;
          content.innerHTML = `
            <div class="lw-gift-stage is-revealed">
              <h2 id="lw-gift-title">+${coins} 🪙 Bonus-Münzen!</h2>
              <div class="lw-gift-empty-icon">🪙</div>
              <p>Richtig stark! Such dir dafür im Shop etwas Tolles aus.</p>
              <div class="lw-gift-actions">
                <button type="button" class="btn btn-primary" id="lw-gift-ok">Super!</button>
              </div>
            </div>
          `;
          const okBtn = content.querySelector("#lw-gift-ok");
          if (okBtn) okBtn.addEventListener("click", closeGiftModal);
        }
        renderDock();
      }

      renderClosedGift();
      modal.classList.remove("hidden");
    }

    function closeGiftModal() {
      const modal = rootEl.querySelector("#lw-gift-modal");
      if (modal) modal.classList.add("hidden");
    }

    function syncStageFit() {
      const wrap = rootEl.querySelector(".lw-stage-wrap");
      const stage = rootEl.querySelector("#lw-stage");
      const dock = rootEl.querySelector("#lw-dock");
      if (!wrap || !stage) return;

      const panels = getRoomPanels();
      const oldW = stage.clientWidth;
      const panRatio = panels > 1 && oldW > 0 ? panPx / oldW : 0;

      const vh = (global.visualViewport && global.visualViewport.height) || global.innerHeight || 0;
      if (vh <= 0) return;
      const wrapTop = wrap.getBoundingClientRect().top + (global.scrollY || global.pageYOffset || 0);
      const dockH = dock ? dock.getBoundingClientRect().height : 120;
      const maxH = Math.max(220, Math.min(610, Math.floor(vh - wrapTop - dockH - 22)));
      wrap.style.setProperty("--lw-stage-max-h", `${maxH}px`);

      if (panels > 1) {
        const newW = stage.clientWidth;
        applyPan(panRatio * newW, true);
      }
    }

    function renderAll() {
      renderRoomTabs();
      renderBackground();
      renderPanControls();
      renderItems();
      renderDock();
      syncStageFit();
      applyPan(panPx, true);
      notifyCoinsAndHeader();
    }

    function bindShellEvents() {
      const exitBtn = rootEl.querySelector("#lw-btn-exit");
      if (exitBtn) {
        exitBtn.addEventListener("click", () => {
          Feedback.play("tap");
          if (typeof cb.onExit === "function") cb.onExit();
        });
      }

      const shopBtn = rootEl.querySelector("#lw-btn-shop");
      if (shopBtn) shopBtn.addEventListener("click", () => { Feedback.play("tap"); openShop(); });
      const shopClose = rootEl.querySelector("#lw-shop-close");
      if (shopClose) shopClose.addEventListener("click", closeShop);
      const shopDone = rootEl.querySelector("#lw-shop-done");
      if (shopDone) shopDone.addEventListener("click", closeShop);
      const shopModal = rootEl.querySelector("#lw-shop-modal");
      if (shopModal) {
        shopModal.addEventListener("click", (e) => {
          if (e.target === shopModal) closeShop();
        });
      }

      const giftBtn = rootEl.querySelector("#lw-btn-gifts");
      if (giftBtn) giftBtn.addEventListener("click", () => { Feedback.play("tap"); openGiftModal(); });
      const giftClose = rootEl.querySelector("#lw-gift-close");
      if (giftClose) giftClose.addEventListener("click", closeGiftModal);
      const giftModal = rootEl.querySelector("#lw-gift-modal");
      if (giftModal) {
        giftModal.addEventListener("click", (e) => {
          if (e.target === giftModal) closeGiftModal();
        });
      }

      const tidyBtn = rootEl.querySelector("#lw-btn-tidy");
      if (tidyBtn) {
        tidyBtn.addEventListener("click", () => {
          const ok = global.confirm("Möchtest du dieses Zimmer wieder ordentlich auf Start-Position aufräumen?");
          if (!ok) return;
          stopMusic();
          roomData.placements = Storage.createDefaultRoomPlacements(roomId);
          selectedUid = null;
          persistRoom();
          Feedback.play("sparkle");
          renderBackground();
          renderItems();
          renderDock();
          setTip("Alles wieder blitzblank aufgeräumt!");
        });
      }

      const stage = rootEl.querySelector("#lw-stage");
      const panLeftBtn = rootEl.querySelector("#lw-pan-left");
      const panRightBtn = rootEl.querySelector("#lw-pan-right");
      if (panLeftBtn) {
        panLeftBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const sw = (stage && stage.clientWidth) || 1;
          const curIdx = Math.ceil(panPx / sw - 0.05);
          Feedback.play("tap");
          scrollToPanel(Math.max(0, curIdx - 1));
        });
      }
      if (panRightBtn) {
        panRightBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const sw = (stage && stage.clientWidth) || 1;
          const curIdx = Math.floor(panPx / sw + 0.05);
          Feedback.play("tap");
          scrollToPanel(Math.min(getRoomPanels() - 1, curIdx + 1));
        });
      }

      if (stage) {
        stage.addEventListener(
          "wheel",
          (e) => {
            if (getRoomPanels() <= 1) return;
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
              e.preventDefault();
              applyPan(panPx + e.deltaX, true);
            }
          },
          { passive: false }
        );
      }

      const bgLayer = rootEl.querySelector("#lw-bg-layer");
      if (bgLayer) {
        bgLayer.addEventListener("pointerdown", (e) => {
          if (e.target.closest && e.target.closest("[data-room-action]")) return;
          const panels = getRoomPanels();
          if (panels <= 1) {
            if (selectedUid) {
              selectedUid = null;
              renderItems();
            }
            return;
          }
          const startX = e.clientX;
          const startPan = panPx;
          let panned = false;
          try {
            bgLayer.setPointerCapture(e.pointerId);
          } catch (err) {}

          function onBgMove(ev) {
            const dx = ev.clientX - startX;
            if (!panned && Math.abs(dx) > 8) {
              panned = true;
            }
            if (panned) {
              applyPan(startPan - dx, true);
            }
          }

          function onBgUp() {
            bgLayer.removeEventListener("pointermove", onBgMove);
            bgLayer.removeEventListener("pointerup", onBgUp);
            bgLayer.removeEventListener("pointercancel", onBgUp);
            if (!panned && selectedUid) {
              selectedUid = null;
              renderItems();
            } else if (panned) {
              applyPan(panPx, false);
            }
          }

          bgLayer.addEventListener("pointermove", onBgMove);
          bgLayer.addEventListener("pointerup", onBgUp);
          bgLayer.addEventListener("pointercancel", onBgUp);
        });
      }
    }

    function onWindowResize() {
      if (destroyed) return;
      syncStageFit();
    }
    global.addEventListener("resize", onWindowResize);
    global.addEventListener("orientationchange", onWindowResize);
    if (global.visualViewport && typeof global.visualViewport.addEventListener === "function") {
      global.visualViewport.addEventListener("resize", onWindowResize);
    }

    // Dezente Zzz-Bläschen für schlafende Figuren/Tiere
    zzzTimer = setInterval(() => {
      if (destroyed) return;
      roomData.placements.forEach((p) => {
        if (p.state && p.state.pose === "sleep") {
          spawnFx(p.x, p.y - 12, ["Zzz"]);
        }
      });
    }, 2400);

    // Autonomes kleines Idle-Wippen für wache Figuren & Haustiere
    lifeTimer = setInterval(() => {
      if (destroyed) return;
      const awake = roomData.placements.filter((p) => {
        const it = Catalog.getItem(p.itemId);
        if (!it || (!hasTag(it, "character") && !hasTag(it, "pet"))) return false;
        const pose = (p.state && p.state.pose) || "idle";
        if (pose === "sleep" || pose === "eat") return false;
        const el = rootEl.querySelector(`.lw-sprite[data-uid="${p.uid}"]`);
        return Boolean(el && !el.classList.contains("is-dragging"));
      });
      if (awake.length === 0) return;
      const pick = awake[Math.floor(Math.random() * awake.length)];
      const pickEl = rootEl.querySelector(`.lw-sprite[data-uid="${pick.uid}"]`);
      if (!pickEl) return;
      pickEl.classList.remove("anim-curious");
      void pickEl.offsetWidth;
      pickEl.classList.add("anim-curious");
      scheduleTimeout(() => {
        const curEl = rootEl.querySelector(`.lw-sprite[data-uid="${pick.uid}"]`);
        if (curEl) curEl.classList.remove("anim-curious");
      }, 900);
    }, 5500);

    enforceRoomGrounding();
    buildShell();
    bindShellEvents();
    renderAll();
    if (typeof global.requestAnimationFrame === "function") {
      global.requestAnimationFrame(() => {
        if (!destroyed) syncStageFit();
      });
    }

    return {
      refresh() {
        syncFromStorage();
        renderAll();
      },
      destroy() {
        destroyed = true;
        stopMusic();
        stopAutoScroll();
        global.removeEventListener("resize", onWindowResize);
        global.removeEventListener("orientationchange", onWindowResize);
        if (global.visualViewport && typeof global.visualViewport.removeEventListener === "function") {
          global.visualViewport.removeEventListener("resize", onWindowResize);
        }
        if (zzzTimer) {
          clearInterval(zzzTimer);
          zzzTimer = null;
        }
        if (lifeTimer) {
          clearInterval(lifeTimer);
          lifeTimer = null;
        }
        activeTimers.forEach((id) => clearTimeout(id));
        activeTimers = [];
        rootEl.innerHTML = "";
      }
    };
  }

  LernHub.WorldEngine = {
    mount: mount
  };
})(typeof window !== "undefined" ? window : globalThis);
