(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const configUrl = params.get("config");
  let config = null;
  let currentEmbed = "";
  const fallbackCover = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=85";

  function showError(message) {
    const box = $("errorBox"); box.hidden = false; box.textContent = message;
  }
  function setText(id, value, fallback = "") { $(id).textContent = value ?? fallback; }
  function safeUrl(value) {
    if (!value) return "";
    try { const u = new URL(value, location.href); return ["http:","https:"].includes(u.protocol) ? u.href : ""; }
    catch { return ""; }
  }
  function setImage(id, url) {
    const image = $(id); const safe = safeUrl(url);
    image.src = safe || fallbackCover;
    image.onerror = () => { image.src = fallbackCover; };
  }
  function addMeta(label, value) {
    if (value === undefined || value === null || value === "") return;
    const span = document.createElement("span");
    const b = document.createElement("b"); b.textContent = label;
    span.append(b, document.createTextNode(" " + value)); $("meta").append(span);
  }
  function renderDetails(details = {}) {
    const list = $("detailList"); list.replaceChildren();
    Object.entries(details).forEach(([key,value]) => {
      if (value === null || value === undefined || value === "") return;
      const row = document.createElement("div"); row.className = "detail-row";
      const k = document.createElement("span"); k.textContent = key;
      const v = document.createElement("span"); v.textContent = Array.isArray(value) ? value.join(", ") : value;
      row.append(k,v); list.append(row);
    });
  }
  function renderCast(cast = []) {
    const list = $("castList"); list.replaceChildren();
    cast.forEach(person => {
      const chip = document.createElement("span"); chip.className = "cast-chip";
      chip.textContent = typeof person === "string" ? person : `${person.name || "Crew"}${person.role ? " · " + person.role : ""}`;
      list.append(chip);
    });
  }
  function render(configData) {
    config = configData;
    const theme = config.theme || {};
    const root = document.documentElement;
    if (theme.background) root.style.setProperty("--bg", theme.background);
    if (theme.panel) root.style.setProperty("--panel", theme.panel);
    if (theme.accent) root.style.setProperty("--accent", theme.accent);
    if (theme.accentSecondary) root.style.setProperty("--accent2", theme.accentSecondary);
    if (theme.text) root.style.setProperty("--text", theme.text);
    if (theme.radius) root.style.setProperty("--radius", theme.radius);
    document.title = `${config.title || "Video"} · ${config.brand || "RVX Player"}`;
    setText("brandName", config.brand || "RVXPLAY");
    setText("footerBrand", config.footer || config.brand || "RVX Player");
    setText("contentType", (config.type || "FEATURED").toUpperCase());
    setText("releaseYear", config.year || "");
    setText("title", config.title || "Untitled video");
    setText("playerTitle", config.title || "Video player");
    setText("sideTitle", config.title || "Title");
    setText("description", config.description || "No description provided.");
    setText("sideDescription", config.shortDescription || config.description || "");
    setText("story", config.story || config.description || "No overview available.");
    $("meta").replaceChildren();
    addMeta("YEAR", config.year); addMeta("RUNTIME", config.runtime); addMeta("RATING", config.rating); addMeta("QUALITY", config.quality);
    const cover = config.images?.cover || config.images?.poster || fallbackCover;
    setImage("poster", config.images?.poster || cover);
    setImage("sideCover", cover);
    const ambient = safeUrl(config.images?.ambient || cover);
    $("ambient").style.backgroundImage = `url("${ambient}")`;
    $("playerBackdrop").style.backgroundImage = `url("${ambient}")`;
    renderDetails(config.details || {});
    renderCast(config.cast || []);
    const source = config.sources?.[0] || {};
    currentEmbed = safeUrl(source.url || config.embedUrl || "");
    setText("sourceLabel", source.label || source.type?.toUpperCase() || "SOURCE READY");
    setText("qualityLabel", source.quality || config.quality || "AUTO QUALITY");
    if (!currentEmbed) {
      $("placeholder").querySelector("small").textContent = "No valid video source configured in this JSON.";
    } else {
      mountSource();
    }
    if (config.ambient?.enabled === false) toggleAmbient(false);
    else toggleAmbient(true);
    if (config.page?.hideStory) $("storyCard").hidden = true;
    if (config.page?.hideDetails) $("details").hidden = true;
  }
  function mountSource() {
    const source = config.sources?.[0] || {};
    const frame = $("playerFrame"); frame.replaceChildren();
    $("placeholder").style.display = "none";
    if ((source.type || "iframe").toLowerCase() === "video") {
      const video = document.createElement("video");
      video.src = currentEmbed; video.controls = true; video.playsInline = true;
      video.poster = safeUrl(config.images?.poster || config.images?.cover);
      video.preload = "metadata"; frame.append(video);
    } else {
      const iframe = document.createElement("iframe");
      iframe.src = currentEmbed;
      iframe.title = `${config.title || "Video"} player`;
      iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.loading = "eager";
      frame.append(iframe);
    }
  }
  function toggleAmbient(force) {
    const enabled = force ?? $("ambientBtn").classList.contains("active") === false;
    $("ambientBtn").classList.toggle("active", enabled);
    $("ambient").style.opacity = enabled ? (config?.ambient?.opacity ?? .22) : 0;
    $("playerBackdrop").style.opacity = enabled ? (config?.ambient?.playerOpacity ?? .36) : 0;
    $("ambientBtn").setAttribute("aria-pressed", String(enabled));
  }
  async function load() {
    if (!id && !configUrl) {
      showError("Missing video ID. Open this page with ?id=ramayana-2026 or ?config=https://.../movie.json");
      return;
    }
    const url = configUrl ? safeUrl(configUrl) : `./data/${encodeURIComponent(id)}.json`;
    if (!url) { showError("Invalid JSON configuration URL."); return; }
    try {
      const response = await fetch(url, {cache:"no-store"});
      if (!response.ok) throw new Error(`JSON request failed (${response.status}). Check the ID and file path.`);
      const data = await response.json();
      if (!data || typeof data !== "object") throw new Error("The JSON configuration is invalid.");
      render(data);
    } catch (error) { showError(error.message || "Unable to load video configuration."); }
  }
  $("watchBtn").addEventListener("click", () => $("watch").scrollIntoView({behavior:"smooth"}));
  $("detailsBtn").addEventListener("click", () => $("details").scrollIntoView({behavior:"smooth",block:"center"}));
  $("ambientBtn").addEventListener("click", () => toggleAmbient());
  $("reloadBtn").addEventListener("click", () => { if (currentEmbed) mountSource(); });
  $("fullscreenBtn").addEventListener("click", async () => {
    const target = $("playerShell");
    try { if (!document.fullscreenElement) await target.requestFullscreen(); else await document.exitFullscreen(); }
    catch { showError("Fullscreen is not available in this browser."); }
  });
  load();
})();