// NX Title Editor
// Copyright (C) 2026 ImmortalEye
// SPDX-License-Identifier: GPL-3.0-or-later

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------
// Icons: Tabler Icons (MIT licence, see licenses/)
// ---------------------------------------------------------------------------
const SVG_OPEN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
  'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const paths = (...d) => SVG_OPEN + d.map((p) => `<path d="${p}"/>`).join("") + "</svg>";
const ICONS = {
  home: paths("M5 12l-2 0l9 -9l9 9l-2 0", "M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7",
    "M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6"),
  grid: paths("M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4",
    "M14 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4",
    "M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4",
    "M14 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4"),
  square: paths("M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14"),
  vertical: paths("M5 5a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -14"),
  down: paths("M12 5v14", "M6 13l6 6l6 -6"),
  check: paths("M5 12l5 5l10 -10"),
  download: paths("M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2", "M7 11l5 5l5 -5", "M12 4l0 12"),
  restore: paths("M3.06 13a9 9 0 1 0 .49 -4.087", "M3 4.001v5h5", "M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"),
  alert: paths("M12 6v8", "M12 18v.01"),
  refresh: paths("M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4", "M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"),
  up: paths("M12 5l0 14", "M18 11l-6 -6", "M6 11l6 -6"),
  x: paths("M18 6l-12 12", "M6 6l12 12"),
  left: paths("M5 12l14 0", "M5 12l6 6", "M5 12l6 -6"),
  right: paths("M5 12l14 0", "M13 18l6 -6", "M13 6l6 6"),
  eye: paths("M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0", "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6"),
  settings: paths("M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065", "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"),
  pencil: paths("M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4", "M13.5 6.5l4 4"),
  search: paths("M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0", "M21 21l-6 -6"),
  trash: paths("M4 7l16 0", "M10 11l0 6", "M14 11l0 6", "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12",
    "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"),
};

function icon(name, cls = "") {
  const span = document.createElement("span");
  span.className = "ico " + cls;
  span.innerHTML = ICONS[name];
  return span;
}
// Fill static placeholders: <span class="ico" data-icon="home">
document.querySelectorAll(".ico[data-icon]").forEach((el) => { el.innerHTML = ICONS[el.dataset.icon]; });

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
let titles = [];
let current = null;           // title being edited
let settings = { has_sgdb_key: false, home_shape: "1:1", all_shape: "1:1", all_default: "skip", port: 0, active_port: 0 };
let kindFilter = "all";  // "all" | "home" (only Home Screen custom) | "all174" (only All Software custom) | "stock" (neither)
let showing = "home";         // which icon the list cards show: "home" | "all"
let target = "home";          // which preview picked art goes to: "home" | "all"
let sgdbStyle = "square";
let sgdbGameId = null;

// Unsaved edits for the open game, per screen. null = show what's on the Switch.
//   { kind: "pick", label, bitmap, url?, preview, from? }  new art (from: "copy" | "auto")
//   { kind: "remove" }                                     remove the custom icon
// Nothing is written until Save.
let draft = { home: null, all: null, details: null };

let statusTimer = null;
function setStatus(el, text, kind = "") {
  el.textContent = text;
  el.classList.add("status");
  el.classList.remove("ok", "err", "fade");
  if (kind) el.classList.add(kind);
}

async function api(path, opts = {}) {
  const r = await fetch(path, opts);
  let data = null;
  try { data = await r.json(); } catch { /* non-JSON */ }
  if (!r.ok) throw new Error((data && data.error) || `HTTP ${r.status}`);
  return data;
}

// ---------------------------------------------------------------------------
// Shapes ("W:H" strings). Display only: files are always square.
// ---------------------------------------------------------------------------
function gcd(a, b) { return b ? gcd(b, a % b) : a; }

function reduce(w, h) {
  const g = gcd(w, h);
  return [w / g, h / g];
}

// Accepts "92:43", "920x430", "920×430", "920*430", "2/3", or a decimal like "0.67".
// Returns "W:H" (whole numbers, simplified) or null.
function parseShape(text) {
  const s = String(text).trim().toLowerCase();
  let w, h;
  let m = s.match(/^(\d+(?:\.\d+)?)\s*[:x×*/]\s*(\d+(?:\.\d+)?)$/);
  if (m) {
    w = parseFloat(m[1]);
    h = parseFloat(m[2]);
    const scale = Math.pow(10, Math.max(decimals(m[1]), decimals(m[2])));
    w = Math.round(w * scale);
    h = Math.round(h * scale);
  } else if ((m = s.match(/^\d*\.?\d+$/))) {
    [w, h] = approximate(parseFloat(s));
  } else {
    return null;
  }
  if (!(w > 0 && h > 0)) return null;
  [w, h] = reduce(w, h);
  if (w > 100000 || h > 100000) return null;
  return `${w}:${h}`;
}

function decimals(str) {
  const i = str.indexOf(".");
  return i < 0 ? 0 : str.length - i - 1;
}

// Closest fraction with a small denominator, so 0.67 -> 2:3.
function approximate(x) {
  let best = [Math.round(x), 1];
  for (let d = 1; d <= 100; d++) {
    const n = Math.round(x * d);
    if (n > 0 && Math.abs(n / d - x) < Math.abs(best[0] / best[1] - x) - 1e-9) best = [n, d];
    if (Math.abs(n / d - x) <= x * 0.005 && n > 0) return [n, d];
  }
  return best;
}

function shapeNums(shape) {
  const [w, h] = shape.split(":").map(Number);
  return { w, h };
}
const shapeFor = (which) => shapeNums(which === "home" ? settings.home_shape : settings.all_shape);

function applyShapeVars() {
  const root = document.documentElement.style;
  const h = shapeFor("home"), a = shapeFor("all");
  root.setProperty("--home-ar", `${h.w} / ${h.h}`);
  root.setProperty("--all-ar", `${a.w} / ${a.h}`);
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------
// Custom shapes have three boxes that fill each other in: a ratio (92:43), a
// size in pixels (920x430) and a decimal (2.14). A typed size is stored as-is
// ("920:430") so it shows again next time; otherwise the reduced ratio is stored.
function parseSize(text) {
  const m = String(text).trim().toLowerCase().match(/^(\d{1,6})\s*[x×*]\s*(\d{1,6})$/);
  if (!m || +m[1] < 1 || +m[2] < 1) return null;
  return [+m[1], +m[2]];
}
function parseDecimal(text) {
  const t = String(text).trim();
  return /^\d*\.?\d+$/.test(t) && parseFloat(t) > 0 ? parseShape(t) : null;
}
const reducedShape = (shape) => { const [w, h] = shape.split(":").map(Number); return reduce(w, h).join(":"); };
const sameShape = (a, b) => reducedShape(a) === reducedShape(b);
const shapeDecimal = (shape) => { const [w, h] = shape.split(":").map(Number); return String(+(w / h).toFixed(3)); };

function shapeBoxes(prefix) {
  return { sel: $(`${prefix}ShapeSel`), row: $(`${prefix}ShapeCustom`),
           r: $(`${prefix}ShapeRatio`), z: $(`${prefix}ShapeSize`), d: $(`${prefix}ShapeDec`) };
}

function fillShapeControls(prefix, shape) {
  const b = shapeBoxes(prefix);
  const preset = ["1:1", "22:31", "92:43", "2:3"].find((p) => sameShape(shape, p)) || null;
  b.sel.value = preset || "custom";
  const [w, h] = shape.split(":").map(Number);
  b.r.value = preset ? "" : reducedShape(shape);
  b.z.value = preset ? "" : `${w}x${h}`;
  b.d.value = preset ? "" : shapeDecimal(shape);
  syncShapeBoxes(prefix);
}

// Shows the custom line only for Custom, and marks unreadable boxes red.
function syncShapeBoxes(prefix) {
  const b = shapeBoxes(prefix);
  const custom = b.sel.value === "custom";
  b.row.classList.toggle("hidden", !custom);
  const bad = (box, parse) => box.classList.toggle("bad", custom && !!box.value.trim() && !parse(box.value));
  bad(b.r, parseShape); bad(b.z, parseSize); bad(b.d, parseDecimal);
}

// Returns the chosen "W:H", or null if the custom boxes can't be read.
function readShapeControl(prefix) {
  const b = shapeBoxes(prefix);
  if (b.sel.value !== "custom") return b.sel.value;
  const rT = b.r.value.trim(), zT = b.z.value.trim(), dT = b.d.value.trim();
  const ratio = parseShape(rT), size = parseSize(zT), dec = parseDecimal(dT);
  if ((rT && !ratio) || (zT && !size) || (dT && !dec)) return null;  // a red box blocks saving
  if (size && (!ratio || sameShape(`${size[0]}:${size[1]}`, ratio))) return `${size[0]}:${size[1]}`;
  return ratio || dec;
}

["home", "all"].forEach((prefix) => {
  const b = shapeBoxes(prefix);
  b.sel.addEventListener("change", () => {
    syncShapeBoxes(prefix);
    if (b.sel.value === "custom" && !b.r.value && !b.z.value && !b.d.value) b.r.focus();
  });
  b.r.addEventListener("input", () => {
    const ratio = parseShape(b.r.value);
    if (ratio) {
      const size = parseSize(b.z.value);
      if (!(size && sameShape(`${size[0]}:${size[1]}`, ratio))) b.z.value = ratio.replace(":", "x");
      b.d.value = shapeDecimal(ratio);
    }
    syncShapeBoxes(prefix);
  });
  b.z.addEventListener("input", () => {
    const size = parseSize(b.z.value);
    if (size) {
      b.r.value = reduce(size[0], size[1]).join(":");
      b.d.value = shapeDecimal(`${size[0]}:${size[1]}`);
    }
    syncShapeBoxes(prefix);
  });
  b.d.addEventListener("input", () => {
    const dec = parseDecimal(b.d.value);
    const ratio = parseShape(b.r.value);
    // Leave the other boxes alone if they already round to what was typed.
    if (dec && !(ratio && +shapeDecimal(ratio) === parseFloat(b.d.value))) {
      b.r.value = dec;
      b.z.value = dec.replace(":", "x");
    }
    syncShapeBoxes(prefix);
  });
});

// Key state: dots in the Settings box when a key is saved, and the SteamGridDB
// tab swaps its search for a short message when there isn't one.
// A saved key shows as dots in the box (the real key never leaves the Switch).
// Leave the dots to keep it, type/paste to replace it, or clear the box to remove it.
const KEY_DOTS = "••••••••••••••••";
function syncKeyState() {
  $("sgdbKey").value = settings.has_sgdb_key ? KEY_DOTS : "";
  syncClear("sgdbKey", "sgdbKeyClear");
  $("sgdbNoKey").classList.toggle("hidden", settings.has_sgdb_key);
  $("sgdbBody").classList.toggle("hidden", !settings.has_sgdb_key);
}

function fillSettingsForm() {
  syncKeyState();
  fillShapeControls("home", settings.home_shape);
  fillShapeControls("all", settings.all_shape);
  $("allDefault").value = settings.all_default;
  $("port").value = settings.port ? String(settings.port) : "";
  $("portHint").textContent =
    (settings.active_port ? `Currently using port ${settings.active_port}. ` : "") +
    "Leave empty for automatic. Changes apply next time you open the app.";
}

async function loadSettings() {
  try { settings = await api("/api/settings"); } catch { /* keep defaults */ }
  fillSettingsForm();
  applyShapeVars();
}

// ---- Browser tab icon ----
// The header badge, drawn as an SVG icon in the current theme's colours
// (mint tile in dark, blue in light). Browsers without SVG icons use icon.png.
function updateFavicon() {
  const logo = document.querySelector(".brand .sw-logo");
  const css = getComputedStyle(document.documentElement);
  const accent = css.getPropertyValue("--accent").trim(), bg = css.getPropertyValue("--bg").trim();
  if (!logo || !accent) return;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">` +
    `<rect width="24" height="24" rx="6" fill="${accent}"/>` +
    `<g transform="translate(3.3 3.3) scale(0.737)" color="${bg}">${logo.innerHTML}</g></svg>`;
  $("favicon").href = "data:image/svg+xml," + encodeURIComponent(svg);
}
if (window.matchMedia) {
  const mq = window.matchMedia("(prefers-color-scheme: light)");
  (mq.addEventListener ? mq.addEventListener.bind(mq, "change") : mq.addListener.bind(mq))(updateFavicon);
}

// ---- App Theme (kept in this browser, not on the Switch) ----
function currentTheme() {
  try { return localStorage.getItem("nxte-theme") || "auto"; } catch { return "auto"; }
}
function applyTheme(theme) {
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
  document.querySelectorAll("#themeSeg .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.theme === theme));
  updateFavicon();
}
document.querySelectorAll("#themeSeg .seg-btn").forEach((btn) => {
  btn.onclick = () => {
    try { localStorage.setItem("nxte-theme", btn.dataset.theme); } catch { /* storage unavailable */ }
    applyTheme(btn.dataset.theme);
  };
});
applyTheme(currentTheme());

// ---- Settings dialog ----
function openSettings() {
  fillSettingsForm();
  syncResetAll();
  setStatus($("settingsStatus"), "");
  $("settingsDlg").classList.remove("hidden");
  document.body.classList.add("lb-open");
}
function closeSettings() {
  $("settingsDlg").classList.add("hidden");
  if ($("lightbox").classList.contains("hidden")) document.body.classList.remove("lb-open");
}
$("settingsToggle").onclick = openSettings;
$("sgdbKey").addEventListener("input", () => syncClear("sgdbKey", "sgdbKeyClear"));
// Clicking into the dots selects them, so typing or pasting replaces them.
$("sgdbKey").addEventListener("focus", () => { if ($("sgdbKey").value === KEY_DOTS) $("sgdbKey").select(); });
$("sgdbKeyClear").onclick = (e) => {
  e.preventDefault();
  $("sgdbKey").value = "";
  syncClear("sgdbKey", "sgdbKeyClear");
  $("sgdbKey").focus();
};
$("noKeySettings").onclick = () => { openSettings(); $("sgdbKey").focus(); };
$("settingsClose").onclick = closeSettings;

// ---- About ----
function openAbout() {
  $("aboutVersion").textContent = settings.version || "";
  $("aboutDlg").classList.remove("hidden");
  document.body.classList.add("lb-open");
}
function closeAbout() {
  $("aboutDlg").classList.add("hidden");
  if ($("lightbox").classList.contains("hidden")) document.body.classList.remove("lb-open");
}
$("aboutToggle").onclick = openAbout;
$("aboutClose").onclick = closeAbout;
$("aboutDlg").onclick = (e) => { if (e.target === $("aboutDlg")) closeAbout(); };
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("aboutDlg").classList.contains("hidden")) closeAbout();
});
$("settingsDlg").onclick = (e) => { if (e.target === $("settingsDlg")) closeSettings(); };
document.addEventListener("keydown", (e) => {
  // Esc closes the reboot confirmation first if it's open on top
  if (e.key === "Escape" && !confirmResolve && !$("settingsDlg").classList.contains("hidden")) closeSettings();
});

$("saveSettings").onclick = async () => {
  const st = $("settingsStatus");
  const home = readShapeControl("home");
  const all = readShapeControl("all");
  if (!home || !all) {
    setStatus(st, "Fix the custom shape first (the red box).", "err");
    return;
  }
  const port = $("port").value.trim();
  if (port && !(/^\d+$/.test(port) && +port >= 1 && +port <= 65535)) {
    setStatus(st, "Port must be a number from 1 to 65535.", "err");
    return;
  }
  const form = new URLSearchParams({ home_shape: home, all_shape: all, all_default: $("allDefault").value, port });
  const key = $("sgdbKey").value.trim();
  if (key !== KEY_DOTS && (key || settings.has_sgdb_key)) form.set("sgdb_key", key);  // "" removes it
  try {
    const hadKey = settings.has_sgdb_key;
    settings = await api("/api/settings", { method: "POST", body: form });
    fillSettingsForm();
    applyShapeVars();
    renderList();
    if (current) {
      renderSlots();
      if (!hadKey && settings.has_sgdb_key) sgdbSearch(true);
    }
    // Tick on the button, then close
    const btn = $("saveSettings");
    btn.classList.add("saved");
    btn.innerHTML = `<span class="tick-ico">${ICONS.check}</span>`;
    setTimeout(() => {
      btn.classList.remove("saved");
      btn.textContent = "Save settings";
      closeSettings();
    }, 900);
  } catch (e) {
    setStatus(st, e.message, "err");
  }
};

// ---------------------------------------------------------------------------
// Art boxes: custom art stretched to its screen's shape, stock art square
// ---------------------------------------------------------------------------
function fillArt(box, t, which) {
  const custom = which === "home" ? t.custom_icon : t.custom_icon174;
  box.innerHTML = "";
  box.classList.toggle("custom", !!custom);
  const img = document.createElement("img");
  img.alt = "";
  img.loading = "lazy";
  img.src = custom
    ? `/api/custom-icon/${t.id}?${which === "all" ? "size=174&" : ""}v=${t._v || 0}`
    : `/api/icon/${t.id}`;
  box.appendChild(img);
}

const isCustom = (t) => t.custom_icon || t.custom_icon174;
// Custom details (sys-ticon config.ini). Empty strings mean "not overridden".
const hasDetails = (t) => !!(t.custom_name || t.custom_publisher || t.custom_version);
const shownName = (t) => t.custom_name || t.name;

function statusLine(t) {
  return `Home Screen: ${t.custom_icon ? "custom" : "stock"} · All Software: ${t.custom_icon174 ? "custom" : "stock"}`;
}

// ---------------------------------------------------------------------------
// Game list
// ---------------------------------------------------------------------------
function renderList() {
  const q = $("filter").value.trim().toLowerCase();
  const grid = $("games");
  grid.innerHTML = "";
  grid.classList.toggle("showing-all", showing === "all");
  const shown = titles.filter((t) => {
    if (kindFilter === "home" && !(t.custom_icon && !t.custom_icon174)) return false;
    if (kindFilter === "all174" && !(t.custom_icon174 && !t.custom_icon)) return false;
    if (kindFilter === "stock" && isCustom(t)) return false;
    if (kindFilter === "both" && !(t.custom_icon && t.custom_icon174)) return false;
    if (kindFilter === "errors" && !autoErrors.has(t.id)) return false;
    return !q || [t.name, shownName(t), t.publisher, t.custom_publisher, t.id]
      .some((v) => v && v.toLowerCase().includes(q));
  });
  shown.forEach((t) => {
    const card = document.createElement("button");
    card.className = "game";
    card.onclick = () => { location.hash = "#/" + t.id; };

    const art = document.createElement("div");
    art.className = "art";
    fillArt(art, t, showing);
    card.appendChild(art);

    const name = document.createElement("div");
    name.className = "name";
    name.textContent = shownName(t);
    name.title = (t.custom_publisher || t.publisher) ? `${shownName(t)} (${t.custom_publisher || t.publisher})` : shownName(t);
    card.appendChild(name);

    const tid = document.createElement("div");
    tid.className = "tid";
    tid.textContent = t.id;
    card.appendChild(tid);

    const ver = document.createElement("div");
    ver.className = "ver";
    ver.textContent = t.version ? `v${t.version}` : "";
    card.appendChild(ver);

    const foot = document.createElement("div");
    foot.className = "foot";
    foot.title = statusLine(t);
    const pill = document.createElement("span");
    pill.className = "pill" + (isCustom(t) ? " on" : "");
    pill.textContent = isCustom(t) ? "custom icon" : "stock icon";
    foot.append(pill, icon("home", t.custom_icon ? "on" : ""), icon("grid", t.custom_icon174 ? "on" : ""));
    card.appendChild(foot);

    grid.appendChild(card);
  });
  const label = { all: "games", home: "games with only a custom Home Screen icon",
    all174: "games with only a custom All Software icon", stock: "games with stock icons",
    both: "games with both icons custom", errors: "Titles Auto-fill couldn't fill" }[kindFilter];
  $("summary").textContent =
    `${shown.length} of ${titles.length} ${label}` + (q ? ` matching "${q}"` : "") + " · tap a game to change its icon";
}

async function loadTitles(refresh = false) {
  if (refresh) return rescan();
  $("summary").textContent = "Loading...";
  try {
    const data = await api("/api/titles");
    titles = data.titles || [];
    updateChanges(data.changes);
    renderList();
  } catch (e) {
    $("summary").textContent = `Couldn't reach the Switch: ${e.message}`;
  }
}

// Rescan runs on the Switch in steps (with its own screen, where B cancels it), so the
// page asks how far it's got until it's done, then loads the new list.
async function rescan() {
  const btn = $("refresh"), sum = $("summary");
  // While it runs, the rescan button becomes a ✕ that cancels it (like B on the Switch).
  btn.classList.add("cancel");
  btn.title = btn.ariaLabel = "Cancel rescan";
  btn.innerHTML = `<span class="ico">${ICONS.x}</span>`;
  btn.onclick = async () => {
    btn.disabled = true;
    try { await api("/api/rescan", { method: "DELETE" }); } catch { /* the poll below finds out */ }
  };
  const show = (text) => sum.replaceChildren(spinner(), document.createTextNode(" " + text));
  show("Rescanning...");
  let failed = "";
  try {
    await api("/api/titles?refresh=1");
    for (;;) {
      await new Promise((r) => setTimeout(r, 600));
      const p = await api("/api/rescan");
      if (!p.active) break;
      show(`Rescanning... ${p.done} of ${p.total}`);
    }
  } catch (e) {
    failed = `The rescan failed: ${e.message}`;
  }
  btn.classList.remove("cancel");
  btn.disabled = false;
  btn.title = btn.ariaLabel = "Rescan";
  btn.innerHTML = `<span class="ico">${ICONS.refresh}</span>`;
  btn.onclick = () => loadTitles(true);
  if (failed) { sum.textContent = failed; return; }
  await loadTitles();
}

$("filter").addEventListener("input", () => { syncClear("filter", "filterClear"); renderList(); });

// ✕ inside a search box: shown only when there's text
function syncClear(inputId, btnId) {
  $(btnId).classList.toggle("hidden", !$(inputId).value);
}
$("filterClear").onclick = () => {
  $("filter").value = "";
  syncClear("filter", "filterClear");
  renderList();
  $("filter").focus();
};
$("refresh").onclick = () => loadTitles(true);

function segChoice(segId, attr, onPick) {
  document.querySelectorAll(`#${segId} .seg-btn`).forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(`#${segId} .seg-btn`).forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      onPick(btn.dataset[attr]);
    };
  });
}
segChoice("showingSeg", "show", (v) => { showing = v; renderList(); });

// Filter: All, plus two toggles that match the card indicators exactly.
// From All, a toggle picks just itself; after that they toggle freely:
// one on = only that icon custom, both on = both custom, both off = stock.
const kindState = { all: true, home: false, apps: false, errors: false };
function syncKindFilter() {
  for (const k of ["all", "home", "apps", "errors"]) {
    const btn = document.querySelector(`#kindFilter [data-toggle="${k}"]`);
    btn.classList.toggle("active", kindState[k]);
    btn.setAttribute("aria-pressed", kindState[k]);
  }
  kindFilter = kindState.errors ? "errors" : kindState.all ? "all"
    : kindState.home && kindState.apps ? "both"
    : kindState.home ? "home" : kindState.apps ? "all174" : "stock";
  renderList();
}
document.querySelectorAll("#kindFilter .seg-btn, #kindErr").forEach((btn) => {
  btn.onclick = () => {
    const k = btn.dataset.toggle;
    if (k === "all") Object.assign(kindState, { all: true, home: false, apps: false, errors: false });
    else if (k === "errors") Object.assign(kindState, { all: kindState.errors, home: false, apps: false, errors: !kindState.errors });
    else if (kindState.all || kindState.errors) Object.assign(kindState, { all: false, home: k === "home", apps: k === "apps", errors: false });
    else kindState[k] = !kindState[k];
    syncKindFilter();
  };
});

// ---- Pinned toolbar: same layout pinned or not; just a divider once pinned ----
const toolbar = $("toolbar");
new IntersectionObserver(([entry]) => {
  toolbar.classList.toggle("pinned", !entry.isIntersecting && !$("listView").classList.contains("hidden"));
}).observe($("toolbarSentinel"));

// ---------------------------------------------------------------------------
// Views (hash routing so the phone's back button works)
// ---------------------------------------------------------------------------
function showRoute() {
  const m = location.hash.match(/^#\/([0-9A-Fa-f]{16})$/);
  const t = m && titles.find((x) => x.id.toUpperCase() === m[1].toUpperCase());
  closeLightbox();
  if (current && isDirty() && (!t || t.id !== current.id)) {
    history.pushState(null, "", "#/" + current.id);  // undo the navigation, then ask
    askDiscard();
    return;
  }
  if (t) {
    openEditor(t);
  } else {
    current = null;
    draft = { home: null, all: null };
    $("editorView").classList.add("hidden");
    $("listView").classList.remove("hidden");
    updateBar();
  }
}
window.addEventListener("hashchange", showRoute);

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------
function cleanName(name) {
  return name.replace(/[™®©]/g, "").replace(/\s+/g, " ").trim();
}

const hasCustom = (t, which) => (which === "home" ? t.custom_icon : t.custom_icon174);
const isDirty = () => !!(draft.home || draft.all || detailsDirty());

// ---- Details (name / publisher / version) ----
// Boxes hold only what differs from the game's own values; empty = keep original.
const DETAIL_KEYS = [["name", "Name", "name"], ["publisher", "Publisher", "publisher"], ["version", "Version", "version"]];
function savedBoxes(t) {
  const pick = (custom, orig) => (custom && custom !== orig ? custom : "");
  return { name: pick(t.custom_name, t.name), publisher: pick(t.custom_publisher, t.publisher), version: pick(t.custom_version, t.version) };
}
const sameBoxes = (a, b) => a.name === b.name && a.publisher === b.publisher && a.version === b.version;
const emptyBoxes = (b) => !b.name && !b.publisher && !b.version;
function detailsDirty() {
  return !!(current && draft.details && !sameBoxes(draft.details, savedBoxes(current)));
}
const effBoxes = () => draft.details || savedBoxes(current);
function effDetails() {
  const b = effBoxes(), t = current;
  return { name: b.name || t.name, publisher: b.publisher || t.publisher, version: b.version || t.version };
}

function renderHeader() {
  renderErrorNote();
  const t = current, d = effDetails();
  $("edName").textContent = d.name;
  $("edTid").textContent = [t.id, d.version && "v" + d.version, d.publisher].filter(Boolean).join(" · ");
  const tag = $("detailsTag");
  const kind = detailsDirty() ? (emptyBoxes(effBoxes()) ? "remove" : "new") : hasDetails(t) ? "custom" : "";
  tag.className = "name-tag " + (kind || "hidden");
  tag.textContent = kind;
  $("resetBtn").disabled = !(isCustom(t) || hasDetails(t) || isDirty());
}

function openEditor(t) {
  const switching = !current || current.id !== t.id;
  current = t;
  $("listView").classList.add("hidden");
  $("editorView").classList.remove("hidden");
  if (switching) {
    $("uploadName").value = "";
    draft = { home: null, all: null, details: null };
    $("slotError").textContent = "";
    $("sgdbQuery").value = cleanName(t.name);
    syncClear("sgdbQuery", "sgdbClear");
    suggestions = [];
    suggestFor = "";
    closeSuggestions();
    $("sgdbMatchLink").classList.add("hidden");
    sgdbMessage("");
    $("iconGrid").innerHTML = "";
    sgdbGameId = null;
    setTarget("home", false);
    if (settings.has_sgdb_key) sgdbSearch();
  }
  renderSlots();
  updateBar();
  window.scrollTo(0, 0);
}

// Draw one slot: new pick, marked for removal (shows stock), or what's on the Switch.
// Tag elements are moved into the art box on each render, so keep references.
const slotTags = { home: $("tagHome"), all: $("tagAll") };
const slotEyes = { home: $("eyeHome"), all: $("eyeAll") };

function renderSlot(which) {
  const t = current;
  const d = draft[which];
  const box = which === "home" ? $("artHome") : $("artAll");
  const tag = slotTags[which];
  if (d && d.kind === "pick") {
    box.innerHTML = "";
    box.classList.add("custom");
    const img = document.createElement("img");
    img.alt = "";
    img.src = d.preview;
    box.appendChild(img);
  } else {
    fillArt(box, d && d.kind === "remove" ? { ...t, custom_icon: false, custom_icon174: false } : t, which);
  }
  // Outline tags = what's on the Switch now; solid tags = unsaved changes.
  const kind = d ? (d.kind === "pick" ? "new" : "remove") : hasCustom(t, which) ? "custom" : "stock";
  tag.className = "tag " + kind;
  tag.textContent = kind;
  box.appendChild(tag);              // pinned to the art's top-right corner
  box.appendChild(slotEyes[which]);  // and the eye to its bottom-right

  const shows = showsCustom(which);
  const trash = which === "home" ? $("trashHome") : $("trashAll");
  trash.disabled = !d && !hasCustom(t, which);
  trash.classList.toggle("active", !!(d && d.kind === "remove"));
  trash.title = d && d.kind === "remove" ? "Keep this icon" : d ? "Discard the new pick" : "Remove this icon";
  trash.querySelector(".btn-lbl").textContent = d && d.kind === "remove" ? "Undo" : "Remove";
  (which === "home" ? $("copyHome") : $("copyAll")).disabled = !shows;
}

// Does this slot currently show custom art (a pick, or the Switch's custom icon)?
function showsCustom(which) {
  const d = draft[which];
  if (d) return d.kind === "pick";
  return !!hasCustom(current, which);
}

function renderSlots() {
  renderSlot("home");
  renderSlot("all");
  for (const [id, which] of [["artHome", "home"], ["artAll", "all"]]) {
    const { w, h } = shapeFor(which);
    $(id).classList.toggle("wide", w > h);
  }
  renderHeader();
  const copied = (draft.all && draft.all.from) || (draft.home && draft.home.from);
  $("mismatchNote").classList.toggle("hidden", !(copied && !sameShape(settings.home_shape, settings.all_shape)));
  markPicked();
  updateBar();  // every staged change (pick, remove, copy, details) lands here
}

function trash(which) {
  const d = draft[which];
  if (d) draft[which] = null;                                  // discard pick / keep icon
  else if (hasCustom(current, which)) draft[which] = { kind: "remove" };
  if (which === "home" && draft.all && draft.all.from === "auto") draft.all = null;
  renderSlots();
}
$("trashHome").onclick = () => trash("home");
$("trashAll").onclick = () => trash("all");

// Copy what one slot shows into the other.
async function copySlot(from, to) {
  const d = draft[from];
  $("slotError").textContent = "";
  try {
    let bitmap, label;
    if (d && d.kind === "pick") {
      ({ bitmap, label } = d);
    } else {
      const r = await fetch(`/api/custom-icon/${current.id}${from === "all" ? "?size=174" : ""}`);
      if (!r.ok) throw new Error("Couldn't read the current icon to copy it.");
      bitmap = await createImageBitmap(await r.blob());
      label = "current icon";
    }
    setSlot(to, { label, bitmap, url: d && d.url, from: "copy" });
  } catch (e) {
    $("slotError").textContent = e.message;
  }
}
$("copyHome").onclick = () => copySlot("home", "all");
$("copyAll").onclick = () => copySlot("all", "home");

// ---- Shared confirmation dialog ----
// confirmDialog({title, text, warn?, yes, no}) -> Promise<boolean>
let confirmResolve = null;
// no: null for a single-button notice (closing it any way counts as that button).
// plain: the main button isn't destructive, so it isn't red.
let confirmSingle = false;
function confirmDialog({ title, text, items = [], note = "", warn = "", yes, no = "Cancel", plain = false }) {
  $("confirmTitle").textContent = title;
  $("confirmText").textContent = text;
  // An item is text, or { text, sub } with grey subtitle line(s) under it (sub: text or a list).
  $("confirmList").replaceChildren(...items.map((x) => {
    const li = document.createElement("li");
    if (typeof x === "string") li.textContent = x;
    else {
      li.textContent = x.text;
      for (const line of [].concat(x.sub))
        li.appendChild(Object.assign(document.createElement("span"), { className: "confirm-sub", textContent: line }));
    }
    return li;
  }));
  $("confirmList").classList.toggle("hidden", !items.length);
  $("confirmNote").textContent = note;
  $("confirmNote").classList.toggle("hidden", !note);
  $("confirmWarn").textContent = warn;
  $("confirmWarn").classList.toggle("hidden", !warn);
  $("confirmYes").textContent = yes;
  $("confirmNo").textContent = no || "";
  confirmSingle = no === null;
  $("confirmDlg").classList.toggle("single", confirmSingle);
  $("confirmNo").classList.toggle("hidden", confirmSingle);
  $("confirmYes").classList.toggle("plain", plain);
  $("confirmDlg").classList.remove("hidden");
  (confirmSingle ? $("confirmYes") : $("confirmNo")).focus();
  return new Promise((resolve) => { confirmResolve = resolve; });
}
function closeConfirm(answer) {
  $("confirmDlg").classList.add("hidden");
  if (confirmResolve) confirmResolve(confirmSingle || answer);
  confirmResolve = null;
}
$("confirmNo").onclick = () => closeConfirm(false);
$("confirmYes").onclick = () => closeConfirm(true);
$("confirmDlg").onclick = (e) => { if (e.target === $("confirmDlg")) closeConfirm(false); };
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && confirmResolve) closeConfirm(false);
});

// ---- Edit Details popup ----
const byteLen = (v) => new TextEncoder().encode(v).length;
const detBox = (key) => $("det" + key[0].toUpperCase() + key.slice(1));
function syncDetailsField(key) {
  const box = detBox(key), count = $(box.id + "Count");
  const n = byteLen(box.value.trim()), limit = +box.dataset.limit;
  count.textContent = `${n}/${limit}`;
  count.classList.toggle("hidden", !box.value);
  count.classList.toggle("over", n > limit);
  box.classList.toggle("bad", n > limit);
  syncClear(box.id, box.id + "Clear");
  const any = DETAIL_KEYS.some(([k]) => detBox(k).value.trim());
  $("detailsResetWrap").classList.toggle("hidden", !(hasDetails(current) || any));
}
function openDetails() {
  const b = effBoxes(), t = current;
  for (const [key] of DETAIL_KEYS) {
    const box = detBox(key);
    box.value = b[key];
    box.placeholder = t[key] || "";
    syncDetailsField(key);
  }
  $("detailsDlg").classList.remove("hidden");
  document.body.classList.add("lb-open");
}
function closeDetails() {
  $("detailsDlg").classList.add("hidden");
  if ($("lightbox").classList.contains("hidden")) document.body.classList.remove("lb-open");
}
function stageDetails(boxes) {
  draft.details = boxes;
  closeDetails();
  renderSlots();
  updateBar();
}
for (const [key] of DETAIL_KEYS) {
  const box = detBox(key);
  box.addEventListener("input", () => syncDetailsField(key));
  box.addEventListener("keydown", (e) => { if (e.key === "Enter") $("detailsDone").click(); });
  $(box.id + "Clear").onclick = () => { box.value = ""; syncDetailsField(key); box.focus(); };
}
$("editDetails").onclick = openDetails;
$("detailsClose").onclick = closeDetails;
$("detailsDlg").onclick = (e) => { if (e.target === $("detailsDlg")) closeDetails(); };
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !confirmResolve && !$("detailsDlg").classList.contains("hidden")) closeDetails();
});
$("detailsDone").onclick = () => {
  const boxes = {};
  for (const [key] of DETAIL_KEYS) {
    const box = detBox(key);
    if (byteLen(box.value.trim()) > +box.dataset.limit) { box.focus(); return; }  // red box blocks Done
    boxes[key] = box.value.trim();
  }
  stageDetails(boxes);
};
$("detailsReset").onclick = () => stageDetails({ name: "", publisher: "", version: "" });

// ---- Reset to Defaults (trash in the header) ----
// After a confirmation, stages removal of everything custom, like any other
// edit: nothing changes on the Switch until Save.
$("resetBtn").onclick = async () => {
  const t = current, name = shownName(t);
  const items = [];
  if (t.custom_icon) items.push("Home Screen icon");
  if (t.custom_icon174) items.push("All Software icon");
  if (hasDetails(t)) items.push("Name, publisher and version");
  const ok = await confirmDialog(items.length ? {
    title: "Reset to Defaults?",
    text: `This will remove all customisations for ${name}, including:`,
    items,
    note: isDirty() ? "Your unsaved changes will also be discarded." : "",
    warn: "Press Save to apply. A reboot will be required to see these changes.",
    yes: "Reset",
  } : {
    title: "Reset to Defaults?",
    text: `Your unsaved changes to ${name} will be discarded.`,
    yes: "Reset",
  });
  if (!ok) return;
  draft = {
    home: t.custom_icon ? { kind: "remove" } : null,
    all: t.custom_icon174 ? { kind: "remove" } : null,
    details: hasDetails(t) ? { name: "", publisher: "", version: "" } : null,
  };
  $("slotError").textContent = "";
  renderSlots();
};

// Back to the list. With unsaved changes, ask first.
function leaveEditor() {
  draft = { home: null, all: null, details: null };
  location.hash = "";
}
async function askDiscard() {
  if (confirmResolve) return;
  const ok = await confirmDialog({
    title: "Discard changes?",
    text: `Your unsaved changes to ${shownName(current)} will be lost.`,
    yes: "Discard",
    no: "Keep editing",
  });
  if (ok) leaveEditor();
}
$("backBtn").onclick = () => (isDirty() ? askDiscard() : leaveEditor());

// The logo and name act as a home button: back to the games list (same as Back in the
// editor, so unsaved changes still ask first), or to the top of the list if already there.
function goHome() {
  if (current) return isDirty() ? askDiscard() : leaveEditor();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
$("homeLink").onclick = goHome;
$("homeLink").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goHome(); } };

// ---- Which slot picked art goes to; tap a slot to choose ----
function setTarget(which, reload = true) {
  target = which;
  $("slotHome").classList.toggle("targeted", which === "home");
  $("slotAll").classList.toggle("targeted", which === "all");
  const name = which === "home" ? "Home Screen" : "All Software";
  $("addingName").textContent = name;
  $("addingIcon").innerHTML = ICONS[which === "home" ? "home" : "grid"];
  setStyle(styleForShape(shapeFor(which)), reload);
}
$("slotHome").onclick = (e) => { if (!e.target.closest("button")) setTarget("home"); };
$("slotAll").onclick = (e) => { if (!e.target.closest("button")) setTarget("all"); };

// ---- Source tabs ----
document.querySelectorAll("#sourceTabs .tab-btn").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll("#sourceTabs .tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    $(`tab-${btn.dataset.tab}`).classList.add("active");
  };
});

// ---- SteamGridDB: search box with suggestions ----
const qBox = $("sgdbQuery");
const suggestList = $("sgdbSuggest");
let suggestions = [];       // [{id, name}] for the text currently in the box
let suggestFor = "";        // the text those suggestions belong to
let activeSuggestion = -1;  // highlighted row for arrow keys
let suggestTimer = null;
let sgdbSearchRequest = 0;

function sgdbMessage(text, isError = false) {
  const el = $("sgdbMsg");
  el.textContent = text;
  el.className = (isError ? "status err" : "muted small") + (text ? "" : " hidden");
}

async function fetchSuggestions(q) {
  const req = ++sgdbSearchRequest;  // ignore replies to older searches
  const data = await api(`/api/sgdb/search?q=${encodeURIComponent(q)}`);
  if (req !== sgdbSearchRequest) return null;
  suggestions = (data.data || []).slice(0, 10);
  suggestFor = q;
  activeSuggestion = -1;
  return suggestions;
}

function renderSuggestions() {
  suggestList.innerHTML = "";
  if (!suggestFor) return closeSuggestions();
  if (!suggestions.length) {
    const li = document.createElement("li");
    li.className = "suggest-empty";
    li.textContent = "No SteamGridDB matches. Try a shorter name.";
    suggestList.appendChild(li);
  }
  suggestions.forEach((g, i) => {
    const li = document.createElement("li");
    li.role = "option";
    li.textContent = g.name;
    li.classList.toggle("active", i === activeSuggestion);
    li.classList.toggle("current", String(g.id) === String(sgdbGameId));
    li.onmousedown = (e) => e.preventDefault();  // keep focus so the click lands
    li.onclick = () => chooseSuggestion(g);
    suggestList.appendChild(li);
  });
  suggestList.classList.remove("hidden");
  qBox.setAttribute("aria-expanded", "true");
}

function closeSuggestions() {
  suggestList.classList.add("hidden");
  qBox.setAttribute("aria-expanded", "false");
  activeSuggestion = -1;
}

$("sgdbClear").onmousedown = (e) => e.preventDefault();  // keep focus in the box
$("sgdbClear").onclick = () => {
  qBox.value = "";
  syncClear("sgdbQuery", "sgdbClear");
  clearTimeout(suggestTimer);
  suggestions = [];
  suggestFor = "";
  closeSuggestions();
  qBox.focus();
};

function chooseSuggestion(g) {
  qBox.value = g.name;
  syncClear("sgdbQuery", "sgdbClear");
  closeSuggestions();
  selectSgdbGame(g.id);
}

qBox.addEventListener("input", () => {
  syncClear("sgdbQuery", "sgdbClear");
  clearTimeout(suggestTimer);
  const q = qBox.value.trim();
  if (q.length < 2) {
    suggestions = [];
    suggestFor = "";
    return closeSuggestions();
  }
  suggestTimer = setTimeout(async () => {
    try {
      if (await fetchSuggestions(q)) { sgdbMessage(""); if (document.activeElement === qBox) renderSuggestions(); }
    } catch (e) { sgdbMessage(e.message, true); }
  }, 300);
});

// Focusing or clicking the box (even when it already has focus) shows the list.
qBox.addEventListener("focus", () => { if (suggestFor) renderSuggestions(); });
qBox.addEventListener("click", () => { if (suggestFor && suggestList.classList.contains("hidden")) renderSuggestions(); });
qBox.addEventListener("blur", () => setTimeout(closeSuggestions, 120));

qBox.addEventListener("keydown", async (e) => {
  const open = !suggestList.classList.contains("hidden");
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    if (!suggestions.length) return;
    e.preventDefault();
    const n = suggestions.length;
    activeSuggestion = e.key === "ArrowDown" ? (activeSuggestion + 1) % n : (activeSuggestion - 1 + n) % n;
    renderSuggestions();
  } else if (e.key === "Enter") {
    e.preventDefault();
    const q = qBox.value.trim();
    if (!q) return;
    clearTimeout(suggestTimer);
    try {
      if (suggestFor !== q && !(await fetchSuggestions(q))) return;
      const g = suggestions[activeSuggestion >= 0 ? activeSuggestion : 0];
      if (g) chooseSuggestion(g);
      else renderSuggestions();
    } catch (err) { sgdbMessage(err.message, true); }
  } else if (e.key === "Escape" && open) {
    closeSuggestions();
  }
});

// Opening the editor: search the game's name and load the top match, list closed.
async function sgdbSearch() {
  const q = qBox.value.trim();
  if (!q) return;
  sgdbMessage("Searching...");
  try {
    const list = await fetchSuggestions(q);
    if (!list) return;
    if (!list.length) {
      sgdbMessage("No SteamGridDB matches. Try a shorter name.");
      $("iconGrid").innerHTML = "";
      sgdbGameId = null;
      $("sgdbMatchLink").classList.add("hidden");
      return;
    }
    sgdbMessage("");
    qBox.value = list[0].name;
    syncClear("sgdbQuery", "sgdbClear");
    suggestFor = qBox.value.trim();
    selectSgdbGame(list[0].id);
  } catch (e) {
    sgdbMessage(e.message, true);
  }
}

function selectSgdbGame(id) {
  sgdbGameId = id;
  $("sgdbMatchLink").href = `https://www.steamgriddb.com/game/${id}`;
  $("sgdbMatchLink").classList.remove("hidden");
  sgdbLoadImages();
}

// SteamGridDB's grid shapes, as [width, height]
const SGDB_STYLES = { square: [1, 1], galaxy: [22, 31], horizontal: [92, 43], vertical: [2, 3] };

// The SteamGridDB shape closest to a screen's shape (exact match when there is one).
function styleForShape({ w, h }) {
  let best = "square", bestDiff = Infinity;
  for (const [style, [sw, sh]] of Object.entries(SGDB_STYLES)) {
    const diff = Math.abs(Math.log(w / h) - Math.log(sw / sh));
    if (diff < bestDiff) { best = style; bestDiff = diff; }
  }
  return best;
}

function setStyle(style, reload = true) {
  const changed = style !== sgdbStyle;
  sgdbStyle = style;
  $("styleSelect").value = style;
  if (changed && reload && sgdbGameId) sgdbLoadImages();
}
$("styleSelect").onchange = () => setStyle($("styleSelect").value);

let sgdbRequest = 0;
async function sgdbLoadImages() {
  const req = ++sgdbRequest;  // ignore replies to older requests
  const grid = $("iconGrid");
  const [sw, sh] = SGDB_STYLES[sgdbStyle];
  grid.style.setProperty("--thumb-ar", `${sw} / ${sh}`);
  grid.classList.toggle("wide-thumbs", sw > sh);
  grid.innerHTML = `<span class="muted">Loading...</span>`;
  try {
    const data = await api(`/api/sgdb/grids/${sgdbGameId}?style=${sgdbStyle}`);
    if (req !== sgdbRequest) return;
    const items = (data.data || []).slice(0, 36);
    grid.innerHTML = "";
    if (!items.length) {
      grid.innerHTML = `<span class="muted">No images in this shape. Try the other one.</span>`;
      return;
    }
    items.forEach((item) => {
      const cell = document.createElement("div");
      cell.className = "thumb";
      cell.dataset.url = item.url;
      const img = document.createElement("img");
      img.loading = "lazy";
      img.alt = "";
      img.src = item.thumb || item.url;  // thumbnails load straight from SteamGridDB
      cell.onclick = () => assignFromUrl(target, item.url, "SteamGridDB image");
      const eye = document.createElement("button");
      eye.className = "eye-btn";
      eye.setAttribute("aria-label", "View full size");
      eye.appendChild(icon("eye"));
      eye.onclick = (e) => { e.stopPropagation(); viewOriginal(item.url); };
      cell.append(img, eye);
      grid.appendChild(cell);
    });
    markPicked();
  } catch (e) {
    if (req === sgdbRequest) showError(grid, e.message);
  }
}

// Outline thumbnails that are currently in a preview.
function markPicked() {
  const used = new Set([draft.home, draft.all].filter((d) => d && d.url).map((d) => d.url));
  document.querySelectorAll("#iconGrid .thumb").forEach((c) => c.classList.toggle("picked", used.has(c.dataset.url)));
}

// ---- Large view (view only) ----
// ratio = [w, h] to stretch the image to (slot icons), or null to keep its own shape.
// maxLong: cap the long side (px), for small images that would only get blurrier if blown up.
// switchFile: an icon file from the Switch (256 × 256 or 174 × 174). There's no bigger
// version, so it's shown at most 2× its real size to stay sharp, with its size and a note.
function showLightbox(src, ratio, caption, maxLong = 900, switchFile = false) {
  const lb = $("lbImg");
  $("lbNote").classList.add("hidden");
  lb.onload = null;
  if (switchFile) {
    lb.onload = () => {
      lb.onload = null;
      const n = Math.max(lb.naturalWidth, lb.naturalHeight);
      if (!n) return;
      const cap = Math.min(maxLong, n * 2);
      const r = ratio ? ratio[0] / ratio[1] : 1;
      lb.style.width = `min(92vw, ${Math.round(r >= 1 ? cap : cap * r)}px, calc(72vh * ${r}))`;
      $("lbCaption").textContent = `${caption} · ${lb.naturalWidth} × ${lb.naturalHeight}`;
      $("lbNote").classList.remove("hidden");
    };
  }
  lb.style.aspectRatio = ratio ? `${ratio[0]} / ${ratio[1]}` : "";
  lb.style.objectFit = ratio ? "fill" : "contain";
  const r = ratio ? ratio[0] / ratio[1] : 1;
  lb.style.width = ratio ? `min(92vw, ${Math.round(r >= 1 ? maxLong : maxLong * r)}px, calc(72vh * ${r}))` : "";
  lb.style.maxWidth = ratio ? "" : "min(92vw, 900px)";
  lb.style.height = "auto";
  lb.src = src;
  $("lbCaption").textContent = caption;
  $("lightbox").classList.remove("hidden");
  document.body.classList.add("lb-open");
}

// A slot's icon, stretched to its screen's shape like on the Switch. Icons are 256 × 256
// files (that's all the Switch stores), so they're shown at most 2× (512px) to stay sharp.
function openLightbox(which) {
  const box = which === "home" ? $("artHome") : $("artAll");
  const img = box.querySelector("img");
  if (!img) return;
  const { w, h } = shapeFor(which);
  showLightbox(img.src, [w, h], `${which === "home" ? "Home Screen" : "All Software"} · ${slotTags[which].textContent}`, 512, true);
}

// A SteamGridDB image in its original shape, with its size once it loads.
function viewOriginal(url) {
  showLightbox(url, null, "Original size");
  $("lbImg").onload = () => {
    const i = $("lbImg");
    $("lbCaption").textContent = `Original · ${i.naturalWidth} × ${i.naturalHeight}`;
    i.onload = null;
  };
}
function closeLightbox() {
  $("lightbox").classList.add("hidden");
  document.body.classList.remove("lb-open");
}
$("lbClose").onclick = closeLightbox;
$("lightbox").onclick = (e) => { if (e.target !== $("lbImg")) closeLightbox(); };
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });
for (const which of ["home", "all"])
  slotEyes[which].onclick = (e) => { e.stopPropagation(); openLightbox(which); };

// ---- Upload ----
// The box only shows the chosen file's name; the box and the button both open the picker.
$("uploadPick").onclick = $("uploadName").onclick = () => $("fileInput").click();
$("fileInput").onchange = async (e) => {
  const input = e.target;
  const file = input.files[0];
  input.value = "";
  if (!file) return;
  $("uploadName").value = file.name;
  const which = target;
  try {
    const bitmap = await createImageBitmap(file);
    setSlot(which, { label: file.name, bitmap });
  } catch {
    slotStatus(which, `Couldn't read "${file.name}" as an image.`, "err");
  }
};

// ---- Link ----
$("linkUse").onclick = () => {
  const url = $("linkUrl").value.trim();
  if (!/^https?:\/\//i.test(url)) {
    setStatus($("linkStatus"), "Paste a link starting with http:// or https://", "err");
    return;
  }
  setStatus($("linkStatus"), "");
  assignFromUrl(target, url, "linked image");
};

// Remote images go through the Switch so the browser may read their pixels.
async function assignFromUrl(which, url, label) {
  slotStatus(which, "Downloading via the Switch...");
  try {
    const r = await fetch(`/api/fetch?url=${encodeURIComponent(url)}`);
    if (!r.ok) {
      let msg = `HTTP ${r.status}`;
      try { msg = (await r.json()).error || msg; } catch { /* ignore */ }
      throw new Error(msg);
    }
    const blob = await r.blob();
    let bitmap;
    try { bitmap = await createImageBitmap(blob); }
    catch { throw new Error("That link isn't an image this browser can read."); }
    setSlot(which, { label, bitmap, url });
  } catch (e) {
    slotStatus(which, e.message, "err");
  }
}

// ---------------------------------------------------------------------------
// Slots and resizing
// ---------------------------------------------------------------------------
// Messages about picking art ("Downloading...", errors) show under the slots.
function slotStatus(which, text, kind = "") {
  $("slotError").textContent = text;
  $("slotError").className = kind === "err" ? "status err" : "muted small";
}

function setSlot(which, value) {
  const pick = { kind: "pick", ...value, preview: renderSquare(value.bitmap, 256).toDataURL("image/jpeg", 0.9) };
  draft[which] = pick;
  // Setting: copy a Home Screen pick to All Software, unless it has its own pick.
  if (which === "home" && settings.all_default === "same" && (!draft.all || draft.all.from === "auto"))
    draft.all = { ...pick, from: "auto" };
  $("slotError").textContent = "";
  renderSlots();
}

// Stretch to an exact square (no cropping), stepping down in halves so big
// sources stay sharp. Transparent areas become black (JPEG has no transparency).
function renderSquare(bitmap, size) {
  let src = bitmap;
  let w = bitmap.width;
  let h = bitmap.height;
  while (w / 2 >= size * 1.5 || h / 2 >= size * 1.5) {
    w = Math.max(size, Math.round(w / 2));
    h = Math.max(size, Math.round(h / 2));
    const step = document.createElement("canvas");
    step.width = w;
    step.height = h;
    const sctx = step.getContext("2d");
    sctx.imageSmoothingQuality = "high";
    sctx.drawImage(src, 0, 0, w, h);
    src = step;
  }
  const out = document.createElement("canvas");
  out.width = out.height = size;
  const ctx = out.getContext("2d");
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, size, size);
  return out;
}

// sys-ticon ignores icons over these sizes (icon.jpg limit is for firmware 19+).
const JPEG_LIMIT = { 256: 102400, 174: 65536 };
function encodeJpeg(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't encode JPEG"))), "image/jpeg", quality);
  });
}
// Lower the quality step by step until the file fits.
async function toJpeg(slot, size) {
  const canvas = renderSquare(slot.bitmap, size);
  for (let q = 0.92; q >= 0.4; q -= 0.08) {
    const blob = await encodeJpeg(canvas, q);
    if (blob.size <= JPEG_LIMIT[size]) return blob;
  }
  throw new Error("This image is too detailed to fit the Switch's icon size limit. Try another.");
}

// ---------------------------------------------------------------------------
// Save
// ---------------------------------------------------------------------------
function fadeStatus(el) {
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    el.classList.add("fade");
    statusTimer = setTimeout(() => setStatus(el, ""), 600);
  }, 3000);
}

// Save: writes every unsaved change, then the button shows a tick for a moment.
let savedTimer = null;
$("sendBtn").onclick = async () => {
  const btn = $("sendBtn");
  const t = current;
  btn.disabled = true;
  $("slotError").textContent = "";
  try {
    for (const which of ["home", "all"]) {
      const d = draft[which];
      if (!d) continue;
      const size = which === "home" ? 256 : 174;
      const r = d.kind === "pick"
        ? await api(`/api/custom-icon/${t.id}?size=${size}`, { method: "POST", body: await toJpeg(d, size) })
        : await api(`/api/custom-icon/${t.id}?size=${size}`, { method: "DELETE" });
      if (which === "home") t.custom_icon = d.kind === "pick";
      else t.custom_icon174 = d.kind === "pick";
      draft[which] = null;
      updateChanges(r.changes);
    }
    if (detailsDirty()) {
      const b = draft.details;
      let r;
      if (emptyBoxes(b)) {
        r = await api(`/api/details/${t.id}`, { method: "DELETE" });
        t.custom_name = t.custom_publisher = t.custom_version = "";
      } else {
        // sys-ticon needs name and publisher together: fill the other with the original.
        const pair = b.name || b.publisher;
        const body = new URLSearchParams({
          name: pair ? b.name || t.name : "",
          publisher: pair ? b.publisher || t.publisher : "",
          version: b.version,
        });
        r = await api(`/api/details/${t.id}`, { method: "POST", body });
        t.custom_name = body.get("name");
        t.custom_publisher = body.get("publisher");
        t.custom_version = body.get("version");
      }
      updateChanges(r.changes);
    }
    draft.details = null;
    t._v = Date.now();
    if (autoErrors.delete(t.id)) syncErrorFilter();
    clearTimeout(savedTimer);
    btn.classList.add("saved");
    btn.innerHTML = `<span class="tick-ico">${ICONS.check}</span>`;
    showSaved(true);
    savedTimer = setTimeout(() => {
      btn.classList.remove("saved");
      btn.textContent = "Save";
      btn.disabled = !isDirty();
      showSaved(false);
    }, 2000);
  } catch (e) {
    slotStatus(null, e.message, "err");
  } finally {
    renderSlots();
    renderList();
  }
};

// ---------------------------------------------------------------------------
// Changes bar, scroll-to-top, reboot
// ---------------------------------------------------------------------------
let changeCount = 0;
function updateChanges(n) {
  if (typeof n === "number") changeCount = n;
  updateBar();
}

// The bar shows Save in the editor, and the change count + Reboot once something
// has been saved. On the game list it only appears after changes.
// "Saved" replaces the middle text while the Save button shows its tick.
let savedShowing = false;
function showSaved(on) {
  savedShowing = on;
  updateBar();
}
function updateBar() {
  // Always visible. Save is faded until there's something to save; the middle
  // says "Ready" until changes are waiting for a reboot.
  const inEditor = !!current;
  document.body.classList.add("has-changes");
  if (!$("sendBtn").classList.contains("saved")) $("sendBtn").disabled = !(inEditor && isDirty());
  $("changesReady").classList.toggle("hidden", changeCount > 0 || savedShowing);
  $("changesText").classList.toggle("hidden", changeCount === 0 || savedShowing);
  $("changesSaved").classList.toggle("hidden", !savedShowing);
  $("changesCount").textContent = `${changeCount} Change${changeCount === 1 ? "" : "s"}`;
}

window.addEventListener("scroll", () => {
  $("toTop").classList.toggle("hidden", window.scrollY < window.innerHeight * 0.9);
}, { passive: true });
$("toTop").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });

// Reboot: ask first (and warn about unsaved edits in the editor).
// Progress and errors show in the button itself, so nothing around it moves.
document.querySelectorAll(".reboot-btn").forEach((btn) => {
  btn.onclick = async () => {
    const ok = await confirmDialog({
      title: "Reboot the Switch?",
      text: (changeCount > 0
        ? "Your saved changes will be visible on reboot."
        : "The Switch will restart.") + " This page will stop working until you open NX Title Editor again.",
      warn: current && isDirty() ? `Your unsaved changes to ${shownName(current)} haven't been saved and will be lost.` : "",
      yes: "Reboot",
    });
    if (!ok) return;
    btn.disabled = true;
    btn.textContent = "Rebooting...";
    try {
      await api("/api/reboot", { method: "POST" });
    } catch (e) {
      btn.textContent = "Reboot failed";
      btn.title = e.message;
      setTimeout(() => { btn.textContent = "Reboot Switch"; btn.title = ""; btn.disabled = false; }, 3000);
    }
  };
});

// ---------------------------------------------------------------------------
// Backups (Settings > Backups)
// A backup is a folder on the SD card, shared with the Switch's own Settings screen:
//   /config/nx-title-editor/backups/<date>/backup.json
//   /config/nx-title-editor/backups/<date>/atmosphere/contents/<TitleID>/icon.jpg, icon174.jpg
// backup.json holds each Title's name, publisher and version ([override_nacp]).
// Downloading one zips that same layout; a zip can be restored from a file too.
// ---------------------------------------------------------------------------

// ---- tiny zip reader/writer (store only for writing; store or deflate for reading) ----
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(bytes) { let c = 0xffffffff; for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function makeZip(files) {  // files: [{ name, data: Uint8Array }]
  const enc = new TextEncoder(), parts = [], central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);  // UTF-8 names
    h.setUint32(14, crc, true); h.setUint32(18, size, true); h.setUint32(22, size, true); h.setUint16(26, name.length, true);
    parts.push(new Uint8Array(h.buffer), name, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
    c.setUint32(16, crc, true); c.setUint32(20, size, true); c.setUint32(24, size, true); c.setUint16(28, name.length, true);
    c.setUint32(42, offset, true);
    central.push(new Uint8Array(c.buffer), name);
    offset += 30 + name.length + size;
  }
  const cdSize = central.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
  e.setUint32(12, cdSize, true); e.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: "application/zip" });
}
async function readZip(buf) {  // -> Map(name -> Uint8Array)
  const v = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder();
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("This isn't a zip file.");
  const count = v.getUint16(eocd + 10, true);
  let p = v.getUint32(eocd + 16, true);
  const out = new Map();
  for (let n = 0; n < count; n++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error("The zip file is damaged.");
    const method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true);
    const nlen = v.getUint16(p + 28, true), xlen = v.getUint16(p + 30, true), clen = v.getUint16(p + 32, true);
    const local = v.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
    p += 46 + nlen + xlen + clen;
    if (name.endsWith("/")) continue;
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    const raw = u8.subarray(start, start + csize);
    if (method === 0) out.set(name, raw.slice());
    else if (method === 8) {
      const ds = new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      out.set(name, new Uint8Array(await new Response(ds).arrayBuffer()));
    } else throw new Error("This zip uses a compression this page can't read.");
  }
  return out;
}

// ---- the Backups popup ----
let backups = [];
const fmtSize = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
// Same format as the Switch screen: "3 Dec 2026  14:40"
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtDate = (iso) => {
  const d = new Date(iso), p2 = (n) => String(n).padStart(2, "0");
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}  ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};

// A button showing the spinner while it works: busyButton(btn, "Backing up...") and busyButton(btn) to undo.
function busyButton(btn, label) {
  if (label) {
    btn.dataset.idle = btn.dataset.idle || btn.textContent;
    btn.disabled = true;
    btn.classList.add("busy");
    btn.replaceChildren(spinner(), document.createTextNode(label));
  } else {
    btn.classList.remove("busy");
    btn.disabled = false;
    if (btn.dataset.idle) btn.textContent = btn.dataset.idle;
    delete btn.dataset.idle;
  }
}

async function loadBackups(showLoading = false) {
  if (showLoading) {
    const wait = document.createElement("div");
    wait.className = "bk-loading";
    wait.append(spinner(), document.createTextNode("Looking for backups..."));
    $("backupsList").replaceChildren(wait);
    $("deleteAllBackups").classList.add("hidden");
  }
  try { backups = (await api("/api/backups")).backups || []; }
  catch (e) { backups = []; $("backupsHint").textContent = `Couldn't read the backups: ${e.message}`; }
  renderBackups();
}
function renderBackups() {
  const list = $("backupsList");
  list.innerHTML = "";
  if (!backups.length) {
    list.innerHTML = '<p class="bk-empty">No backups yet.</p>';
  }
  for (const b of backups) {
    const row = document.createElement("div");
    row.className = "bk-row";
    row.innerHTML = `<div class="bk-text"><div class="bk-date"></div><div class="bk-meta"></div></div>
      <button class="round-btn bk-btn" data-a="download" title="Download as a zip" aria-label="Download">${ICONS.download}</button>
      <button class="round-btn bk-btn" data-a="restore" title="Restore" aria-label="Restore">${ICONS.restore}</button>
      <button class="round-btn bk-btn danger" data-a="delete" title="Delete" aria-label="Delete">${ICONS.trash}</button>`;
    row.querySelector(".bk-date").textContent = fmtDate(b.date);
    row.querySelector(".bk-meta").textContent = `${plural(b.titles, "Title", "Titles")} · ${fmtSize(b.bytes)}`;
    row.querySelector('[data-a="download"]').onclick = () => downloadBackup(b, row);
    row.querySelector('[data-a="restore"]').onclick = () => restoreFromSwitch(b);
    row.querySelector('[data-a="delete"]').onclick = () => deleteBackup(b);
    list.appendChild(row);
  }
  $("deleteAllBackups").classList.toggle("hidden", backups.length === 0);
}
// fromSettings: show the ← back to Settings. Opened from the header button, Backups is its
// own top-level popup, so it has no back arrow. (Coming back from Restore keeps whichever it was.)
let backupsFromSettings = false;
function openBackups(fromSettings = backupsFromSettings) {
  backupsFromSettings = fromSettings;
  $("backupsBack").classList.toggle("hidden", !fromSettings);
  closeSettings();
  $("backupsHint").textContent = "";
  $("backupsDlg").classList.remove("hidden");
  document.body.classList.add("lb-open");
  loadBackups(true);
}
function closeBackups() {
  $("backupsDlg").classList.add("hidden");
  document.body.classList.remove("lb-open");
}
$("backupsOpen").onclick = () => openBackups(true);
$("backupsToggle").onclick = () => openBackups(false);
$("backupsClose").onclick = closeBackups;
$("backupsDlg").onclick = (e) => { if (e.target === $("backupsDlg")) closeBackups(); };

$("backupNow").onclick = async () => {
  const btn = $("backupNow");
  const n = titles.filter((t) => isCustom(t) || hasDetails(t)).length;
  if (!n) { $("backupsHint").textContent = "Nothing to back up: no Titles have been customised."; return; }
  busyButton(btn, "Backing up...");
  $("restoreFileBtn").disabled = true;
  try {
    const r = await api("/api/backups", { method: "POST" });
    $("backupsHint").textContent = `Saved ${plural(r.backup.titles, "Title", "Titles")} to a new backup on the Switch.`;
    await loadBackups();
  } catch (e) {
    $("backupsHint").textContent = `The backup failed: ${e.message}`;
  }
  busyButton(btn);
  $("restoreFileBtn").disabled = false;
};

async function deleteBackup(b) {
  const ok = await confirmDialog({
    title: "Delete backup?",
    text: `The backup from ${fmtDate(b.date)} (${plural(b.titles, "Title", "Titles")}) will be permanently deleted.`,
    yes: "Delete",
  });
  if (!ok) return;
  try { await api(`/api/backups/${encodeURIComponent(b.id)}`, { method: "DELETE" }); }
  catch (e) { $("backupsHint").textContent = `Couldn't delete it: ${e.message}`; }
  loadBackups();
}
$("deleteAllBackups").onclick = async () => {
  const total = backups.reduce((a, b) => a + b.bytes, 0);
  const ok = await confirmDialog({
    title: "Delete all backups?",
    text: `${plural(backups.length, "backup", "backups")} (${fmtSize(total)}) will be permanently deleted from /config/nx-title-editor/backups/`,
    yes: "Delete All",
  });
  if (!ok) return;
  try { await api("/api/backups", { method: "DELETE" }); }
  catch (e) { $("backupsHint").textContent = `Couldn't delete them: ${e.message}`; }
  loadBackups();
};

// A backup on the Switch, read file by file: { manifest, file(path) -> Uint8Array | null }
function switchSource(b) {
  const base = `/api/backups/${encodeURIComponent(b.id)}/`;
  return {
    label: `Backup from ${fmtDate(b.date)}`,
    zipName: `NX Title Editor backup ${b.id}.zip`,
    async manifest() { return api(base + "backup.json"); },
    async file(path) { const r = await fetch(base + path); return r.ok ? new Uint8Array(await r.arrayBuffer()) : null; },
  };
}
async function downloadBackup(b, row) {
  const btn = row.querySelector('[data-a="download"]');
  if (btn.disabled) return;
  btn.disabled = true;
  btn.replaceChildren(spinner());
  // A bar under the row: the Switch sends the icons one at a time.
  const prog = document.createElement("div");
  prog.className = "bk-prog";
  prog.innerHTML = '<div class="auto-progress"><div class="bar"></div></div><span>Preparing zip...</span>';
  row.classList.add("bk-row-busy");
  row.appendChild(prog);
  const step = (n, total) => {
    prog.querySelector(".bar").style.width = `${(n / total) * 100}%`;
    prog.querySelector("span").textContent = `Preparing zip... ${n} of ${total} files`;
  };
  try {
    const src = switchSource(b), man = await src.manifest();
    const files = [{ name: "backup.json", data: new TextEncoder().encode(JSON.stringify(man, null, 2)) }];
    const paths = [];
    for (const t of man.titles) for (const f of t.files || []) paths.push(`atmosphere/contents/${t.id}/${f}`);
    step(0, paths.length);
    for (const [i, path] of paths.entries()) {
      const data = await src.file(path);
      if (data) files.push({ name: path, data });
      step(i + 1, paths.length);
    }
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(makeZip(files)), download: src.zipName });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch (e) {
    $("backupsHint").textContent = `The download failed: ${e.message}`;
  }
  prog.remove();
  row.classList.remove("bk-row-busy");
  btn.innerHTML = ICONS.download;
  btn.disabled = false;
}

// ---- Restore ----
const rs = { src: null, rows: [], scope: "every", running: false, done: false };

function restoreFromSwitch(b) { openRestore(switchSource(b)); }
$("restoreFileBtn").onclick = () => $("restoreFile").click();
$("restoreFile").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    const files = await readZip(await file.arrayBuffer());
    // Accept a zip with or without one top folder around the backup.
    const key = [...files.keys()].find((k) => k === "backup.json" || k.endsWith("/backup.json"));
    if (!key) throw new Error("This zip has no backup.json, so it isn't an NX Title Editor backup.");
    const prefix = key.slice(0, -"backup.json".length);
    const manifestText = new TextDecoder().decode(files.get(key));
    const man = JSON.parse(manifestText);
    openRestore({
      label: file.name, fromFile: true, manifestText,
      async manifest() { return man; },
      async file(p) { return files.get(prefix + p) || null; },
    });
  } catch (err) {
    $("backupsHint").textContent = err instanceof SyntaxError ? "The backup.json in this zip is damaged." : err.message;
  }
};

async function openRestore(src) {
  let man;
  try { man = await src.manifest(); }
  catch (e) { $("backupsHint").textContent = `Couldn't open the backup: ${e.message}`; return; }
  closeBackups();
  Object.assign(rs, { src, rows: [], scope: "every", running: false, done: false });
  busyButton($("restoreGo"));
  $("restoreFrom").textContent = `${src.label} · ${plural(man.titles.length, "Title", "Titles")}`;
  $("restoreBar").style.width = "0";
  $("restoreDlg").classList.remove("hidden");
  document.body.classList.add("lb-open");
  const grid = $("restoreGrid");
  grid.innerHTML = "";
  for (const bt of man.titles) {
    const t = titles.find((x) => x.id === bt.id);
    const r = { bt, t, urls: {}, el: document.createElement("div"), on: false };
    rs.rows.push(r);
    grid.appendChild(r.el);
  }
  rs.uninstalled = false;
  renderRestore();
  // Load the backed-up icons for the rows.
  for (const r of rs.rows) {
    for (const f of r.bt.files || []) {
      const data = await src.file(`atmosphere/contents/${r.bt.id}/${f}`);
      if (data) r.urls[f] = URL.createObjectURL(new Blob([data], { type: "image/jpeg" }));
    }
    r.loaded = true;
    restoreRow(r);
  }
}
const isCustomised = (t) => !!t && (isCustom(t) || hasDetails(t));
// Restore all: every installed Title, plus the uninstalled ones if its "Include uninstalled"
// child option is on. Without customisations: installed Titles that have none.
const scopeWants = (scope, r) => (!r.t ? scope === "every" && rs.uninstalled : scope === "every" || !isCustomised(r.t));
function applyRestoreScope() {
  for (const r of rs.rows) r.on = scopeWants(rs.scope, r);
}
// Like the game list filter: selecting Titles by hand lights up whichever option the
// selection matches, or neither if it matches none.
function deriveRestoreScope() {
  const installedMatch = (scope) => rs.rows.every((r) => !r.t || r.on === scopeWants(scope, r));
  const away = rs.rows.filter((r) => !r.t);
  const allAway = away.every((r) => r.on), noneAway = away.every((r) => !r.on);
  if (installedMatch("every") && (allAway || noneAway)) {
    rs.scope = "every";
    rs.uninstalled = away.length > 0 && allAway;
  } else rs.scope = installedMatch("missing") && noneAway ? "missing" : null;
  syncUninstalledToggle();
  $("restoreScope").querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.v === rs.scope));
}
function syncUninstalledToggle() {
  const away = rs.rows.filter((r) => !r.t).length;
  const btn = $("restoreUninstalled");
  btn.classList.toggle("hidden", !away || rs.scope !== "every");
  btn.setAttribute("aria-pressed", String(!!rs.uninstalled));
  btn.querySelector(".lbl").textContent = `Include ${plural(away, "uninstalled Title", "uninstalled Titles")}`;
}
$("restoreUninstalled").onclick = () => {
  if (rs.running || rs.done) return;
  rs.uninstalled = !rs.uninstalled;
  renderRestore();
};
function renderRestore() {
  $("restoreScope").querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.v === rs.scope));
  syncUninstalledToggle();
  if (!rs.done) applyRestoreScope();
  rs.rows.forEach(restoreRow);
  restoreSummary();
}
$("restoreScope").querySelectorAll(".seg-btn").forEach((b) => (b.onclick = () => { if (rs.running || rs.done) return; rs.scope = b.dataset.v; renderRestore(); }));

function restoreRow(r) {
  const row = r.el, bt = r.bt;
  row.className = "auto-row" + (r.state === "failed" ? " failed" : !r.on && !r.state ? " off" : "") +
    (rs.running || rs.done ? "" : " pick");
  row.setAttribute("role", "button");
  row.tabIndex = 0;
  row.innerHTML = "";
  const arts = document.createElement("div");
  arts.className = "arts";
  const files = (bt.files || []).filter((f) => r.urls[f]);
  for (const f of files) {
    const which = f === "icon.jpg" ? "home" : "all";
    const { w: sw, h: sh } = shapeFor(which);
    const img = document.createElement("img");
    img.src = r.urls[f];
    img.alt = which === "home" ? "Home Screen" : "All Software";
    img.title = `${img.alt} · tap to enlarge`;
    const k = Math.min(60 / sw, 48 / sh);
    img.style.width = `${Math.round(sw * k)}px`;
    img.style.height = `${Math.round(sh * k)}px`;
    img.onclick = (e) => { e.stopPropagation(); showLightbox(r.urls[f], [sw, sh], `${img.alt} · ${bt.name}`, 512, true); };
    arts.appendChild(img);
  }
  if (!files.length) arts.innerHTML = r.loaded ? '<span class="empty">No icons</span>' : '<span class="empty wait"></span>';
  const text = document.createElement("div");
  text.className = "text";
  const name = document.createElement("div");
  name.className = "name";
  name.textContent = bt.name || bt.id;
  const m = document.createElement("div");
  m.className = "match";
  const what = [];
  if (bt.custom_name) what.push(`“${bt.custom_name}”`);
  if (bt.custom_version) what.push(`v${bt.custom_version}`);
  m.textContent = !r.t ? "Not installed on this Switch"
    : r.state === "failed" ? r.reason
    : isCustomised(r.t) && !r.state ? "Already customised" + (what.length ? ` · ${what.join(" · ")}` : "")
    : what.length ? what.join(" · ") : "Icons only";
  if (!r.t || (isCustomised(r.t) && !r.state)) m.classList.add("note");
  const tid = document.createElement("div");
  tid.className = "tid-line";
  tid.textContent = bt.id;
  text.append(name, m, tid);
  const kind = r.state === "failed" ? "failed" : r.state === "saved" ? "done" : r.state === "doing" ? "doing" : r.on ? "ready" : "off";
  row.append(arts, text, tickEl(kind));
  const toggle = () => { if (rs.running || rs.done) return; r.on = !r.on; restoreRow(r); deriveRestoreScope(); restoreSummary(); };
  row.onclick = toggle;
  row.onkeydown = (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); } };
}
function restoreSummary() {
  if (rs.running || rs.done) return;
  const on = rs.rows.filter((r) => r.on).length;
  const missing = rs.rows.filter((r) => !r.t).length;
  const custom = rs.rows.filter((r) => isCustomised(r.t)).length;
  $("restoreStatus").textContent = !on && custom && rs.scope === "missing"
    ? `${plural(custom, "Title already has", "Titles already have")} customisations. Choose Restore all, or select Titles to restore them anyway.`
    : `${plural(on, "Title", "Titles")} will be restored.` +
      (missing && !rs.uninstalled ? ` ${missing} ${missing === 1 ? "isn't" : "aren't"} installed on this Switch.` : "") +
      " Select Titles to leave them unchanged.";
  const go = $("restoreGo");
  go.textContent = on ? `Restore ${plural(on, "Title", "Titles")}` : "Restore";
  go.disabled = !on;
  go.classList.toggle("danger", rs.rows.some((r) => r.on && isCustomised(r.t)));
}

$("restoreGo").onclick = async () => {
  if (rs.done) return closeRestore();
  const todo = rs.rows.filter((r) => r.on);
  const over = todo.filter((r) => isCustomised(r.t)).length;
  if (over) {
    const ok = await confirmDialog({
      title: "Replace current customisations?",
      text: `${plural(over, "Title", "Titles")} already ${over === 1 ? "has" : "have"} custom icons or details, which will be overwritten.`,
      warn: "This can't be undone. A reboot will be required to see these changes.",
      yes: "Continue",
    });
    if (!ok) return;
  }
  rs.running = true;
  rs.rows.forEach((r) => r.el && r.el.classList.remove("pick"));
  busyButton($("restoreGo"), "Restoring...");
  let done = 0, failed = 0;
  const step = () => {
    $("restoreBar").style.width = `${(done / todo.length) * 100}%`;
    $("restoreStatus").textContent = `Restoring... ${done} of ${plural(todo.length, "Title", "Titles")}`;
  };
  step();
  for (const r of todo) {
    const id = r.bt.id;
    r.state = "doing";
    restoreRow(r);
    try {
      // Restoring puts the Title back exactly as backed up: clear what's there first.
      if (r.t && isCustom(r.t)) updateChanges((await api(`/api/custom-icon/${id}?size=all`, { method: "DELETE" })).changes);
      if (r.t && hasDetails(r.t)) updateChanges((await api(`/api/details/${id}`, { method: "DELETE" })).changes);
      for (const f of r.bt.files || []) {
        const data = await rs.src.file(`atmosphere/contents/${id}/${f}`);
        if (!data) throw new Error(`${f} is missing from the backup`);
        const size = f === "icon.jpg" ? 256 : 174;
        updateChanges((await api(`/api/custom-icon/${id}?size=${size}`, { method: "POST", body: new Blob([data], { type: "image/jpeg" }) })).changes);
        if (r.t) { if (size === 256) r.t.custom_icon = true; else r.t.custom_icon174 = true; }
      }
      if (r.bt.custom_name || r.bt.custom_version) {
        const body = new URLSearchParams({ name: r.bt.custom_name || "", publisher: r.bt.custom_publisher || "", version: r.bt.custom_version || "" });
        updateChanges((await api(`/api/details/${id}`, { method: "POST", body })).changes);
        if (r.t) Object.assign(r.t, { custom_name: r.bt.custom_name || "", custom_publisher: r.bt.custom_publisher || "", custom_version: r.bt.custom_version || "" });
      }
      if (r.t) r.t._v = Date.now();
      r.state = "saved";
    } catch (e) {
      failed++;
      r.state = "failed";
      r.reason = `Couldn't restore: ${e.message}`;
    }
    r.on = false;
    restoreRow(r);
    done++;
    step();
  }
  // A backup restored from a zip is also saved to the Switch, so it's in the Backups
  // list from now on. The Switch skips it if the same backup is already there.
  let saved = "";
  if (rs.src.fromFile) {
    $("restoreGo").replaceChildren(spinner(), document.createTextNode("Saving backup..."));
    $("restoreStatus").textContent = "Saving this backup to the Switch...";
    try { saved = " " + (await saveBackupToSwitch(rs.src)); }
    catch (e) { saved = ` The backup couldn't be saved to the Switch: ${e.message}`; }
  }
  rs.running = false;
  rs.done = true;
  const ok = done - failed;
  $("restoreStatus").textContent = `Restored ${plural(ok, "Title", "Titles")}` +
    (failed ? `. ${failed} failed.` : ". Reboot to see them on the Switch.") + saved;
  const go = $("restoreGo");
  busyButton(go);
  go.textContent = "Done";
  go.classList.remove("danger");
  renderList();
  if (current) { renderSlots(); renderHeader(); }
};
// Uploads a zip's backup to the Switch: backup.json first (the Switch says if it already
// has this backup), then each icon, then "finish". A failed upload is removed again.
async function saveBackupToSwitch(src) {
  const man = await src.manifest();
  const start = await api("/api/backups/import", { method: "POST", body: src.manifestText });
  if (start.already) return "This backup is already on the Switch.";
  const base = `/api/backups/${encodeURIComponent(start.id)}/`;
  try {
    for (const t of man.titles || []) for (const f of t.files || []) {
      const path = `atmosphere/contents/${t.id}/${f}`;
      const data = await src.file(path);
      if (data) await api(base + path, { method: "POST", body: new Blob([data], { type: "image/jpeg" }) });
    }
    await api(base + "finish", { method: "POST" });
    return "Backup saved to the Switch.";
  } catch (e) {
    try { await api(base.slice(0, -1), { method: "DELETE" }); } catch { /* leave it; the Switch clears it at start-up */ }
    throw e;
  }
}
function closeRestore() {
  if (rs.running) return;
  $("restoreDlg").classList.add("hidden");
  document.body.classList.remove("lb-open");
  for (const r of rs.rows) Object.values(r.urls).forEach((u) => URL.revokeObjectURL(u));
}
$("restoreClose").onclick = closeRestore;
$("restoreDlg").onclick = (e) => { if (e.target === $("restoreDlg")) closeRestore(); };

// ---------------------------------------------------------------------------
// Reset All Titles (Settings > All Titles)
// Removes only what this app writes: icon.jpg, icon174.jpg and the [override_nacp]
// section of config.ini. Everything else in the Title ID folders is left alone.
// ---------------------------------------------------------------------------
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function syncResetAll() {
  const n = titles.filter((t) => isCustom(t) || hasDetails(t)).length;
  $("resetAllBtn").disabled = n === 0 || resetAllRunning;
  if (!resetAllRunning) $("resetAllBtn").textContent = "Reset All Titles";
  $("resetAllHint").textContent = n
    ? "Removes every custom icon, name, publisher and version from all Titles."
    : "No Titles have been customised.";
}
let resetAllRunning = false;

$("resetAllBtn").onclick = async () => {
  const list = titles.filter((t) => isCustom(t) || hasDetails(t));
  if (!list.length) return;
  const dir = "/atmosphere/contents/<TitleID>/";
  const items = [];
  if (list.some((t) => t.custom_icon)) items.push({ text: "Home Screen Icons", sub: dir + "icon.jpg" });
  if (list.some((t) => t.custom_icon174)) items.push({ text: "All Software Icons", sub: dir + "icon174.jpg" });
  if (list.some(hasDetails))
    items.push({ text: "Custom names, publishers and versions", sub: [dir + "config.ini", "(The [override_nacp] section in config.ini)"] });
  const ok = await confirmDialog({
    title: "Reset All Titles?",
    text: `This will remove all customisations from ${plural(list.length, "Title", "Titles")}, including:`,
    items,
    note: "Nothing else in the /atmosphere/contents/ folders is touched: other mods like romfs, exefs, cheats and other config.ini settings stay as they are.",
    warn: "Make a backup if you wish to restore your current setup.",
    yes: "Reset All",
  });
  if (!ok) return;
  // This wipes everything, so ask twice.
  const sure = await confirmDialog({
    title: "Are you sure?",
    text: `Every custom icon, name, publisher and version on ${plural(list.length, "Title", "Titles")} will be permanently deleted.`,
    warn: "This can't be undone.",
    yes: "Delete Everything",
  });
  if (!sure) return;

  resetAllRunning = true;
  const btn = $("resetAllBtn");
  btn.disabled = true;
  let done = 0, failed = 0;
  const step = () => (btn.textContent = `Resetting... ${done} of ${list.length}`);
  step();
  for (const t of list) {
    try {
      if (isCustom(t)) {
        const r = await api(`/api/custom-icon/${t.id}?size=all`, { method: "DELETE" });
        t.custom_icon = t.custom_icon174 = false;
        updateChanges(r.changes);
      }
      if (hasDetails(t)) {
        const r = await api(`/api/details/${t.id}`, { method: "DELETE" });
        t.custom_name = t.custom_publisher = t.custom_version = "";
        updateChanges(r.changes);
      }
      t._v = Date.now();
    } catch {
      failed++;
    }
    done++;
    step();
  }
  resetAllRunning = false;
  syncResetAll();
  $("resetAllHint").textContent = failed
    ? `Reset ${plural(done - failed, "Title", "Titles")}. ${failed} couldn't be reset; the log on the Switch has the details.`
    : `Reset ${plural(done, "Title", "Titles")}. Reboot to see the changes.`;
  renderList();
  if (current) { renderSlots(); renderHeader(); }
};

// 8-segment spinner in the theme colour. The segments stay still; only the bright one moves round.
function spinner(cls = "") {
  const el = document.createElement("span");
  el.className = ("spin " + cls).trim();
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = "<i></i>".repeat(8);
  return el;
}
// Row ticks (Auto-fill and Restore lists):
// pending = outlined grey tick (not searched yet), ready / doing = outlined tick in the
// theme colour (art found, waiting or being saved), done = filled tick (saved),
// failed = red circle with ✕, off = empty circle (unticked).
function tickEl(kind) {
  const el = document.createElement("span");
  el.className = `tick tick-${kind}`;
  // The ✕ is drawn across the whole circle (same 24-unit grid), so it can't land off-centre.
  el.innerHTML = kind === "failed"
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M8.5 8.5l7 7M15.5 8.5l-7 7"/></svg>'
    : kind === "off" ? "" : ICONS.check;
  return el;
}

// ---------------------------------------------------------------------------
// Auto-fill Icons (Settings > All Games): first SteamGridDB result for every game
// ---------------------------------------------------------------------------
const auto = { slots: "both", scope: "missing", results: [], running: false, stop: false, paused: null, userScroll: 0,
  paint: () => {}, stopText: () => "" };

function autoShapeName(which) {
  const v = which === "home" ? settings.home_shape : settings.all_shape;
  const opt = [...$("homeShapeSel").options].find((o) => o.value === v);
  return opt ? opt.textContent : v;
}
const autoSlotList = () => (auto.slots === "both" ? ["home", "all"] : [auto.slots]);
// Slots this game needs, given the options.
function autoNeeds(t) {
  return autoSlotList().filter((w) => auto.scope === "every" || !hasCustom(t, w));
}

function renderAutoSetup() {
  for (const [id, key] of [["autoSlots", "slots"], ["autoScope", "scope"]])
    $(id).querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.v === auto[key]));
  $("autoShapes").textContent = autoSlotList()
    .map((w) => `${w === "home" ? "Home Screen" : "All Software"}: ${autoShapeName(w)}`).join(" · ") +
    ". Change these in settings.";
  const n = titles.filter((t) => autoNeeds(t).length).length;
  $("autoScopeHint").textContent = auto.scope === "every"
    ? `${n} games. Icons you've already customised will be replaced.`
    : `${n} games are missing ${auto.slots === "both" ? "a custom icon" : "this custom icon"}.`;
  $("autoNoKey").classList.toggle("hidden", settings.has_sgdb_key);
  $("autoStart").disabled = !settings.has_sgdb_key || n === 0;
}
for (const [id, key] of [["autoSlots", "slots"], ["autoScope", "scope"]])
  $(id).querySelectorAll(".seg-btn").forEach((b) => (b.onclick = () => { auto[key] = b.dataset.v; renderAutoSetup(); }));

function openAuto() {
  closeSettings();
  $("autoSetup").classList.remove("hidden");
  $("autoRun").classList.add("hidden");
  $("autoRunHead").classList.add("hidden");
  renderAutoSetup();
  $("autoDlg").classList.remove("hidden");
  document.body.classList.add("lb-open");
}
async function closeAuto() {
  if (auto.saved) return finishAuto();
  if (auto.saving) {
    // Stopping a save shows what was saved; it doesn't close.
    await askStopAuto();
    return;
  }
  if (auto.running) {
    if (!(await askStopAuto())) return;
  } else if (auto.results.some((r) => r.on) && !$("autoSave").classList.contains("hidden") && !auto.saved) {
    const ok = await confirmDialog({ title: "Discard these icons?", text: "None of the icons found have been saved.", yes: "Discard" });
    if (!ok) return;
  }
  $("autoDlg").classList.add("hidden");
  document.body.classList.remove("lb-open");
}
$("autoFillOpen").onclick = openAuto;
$("autoClose").onclick = closeAuto;
$("autoDlg").onclick = (e) => { if (e.target === $("autoDlg")) closeAuto(); };

// ---- Titles Auto-fill couldn't fill ----
// Kept until the page reloads or Auto-fill runs again. The Errors filter only
// appears while there are some; a Title leaves the list once it's saved in the editor.
const autoErrors = new Map();  // title id -> reason

// After a finished run: close, and if anything wasn't filled, say so and offer to show them.
async function finishAuto() {
  autoErrors.clear();
  for (const r of auto.results) if (r.state === "none" || r.state === "failed") autoErrors.set(r.t.id, r.reason || "Auto-fill couldn't find an icon.");
  auto.saved = false;
  auto.results = [];
  $("autoDlg").classList.add("hidden");
  document.body.classList.remove("lb-open");
  syncErrorFilter();
  // The warning waits until you're back on the home page (see below).
  autoWarnPending = autoErrors.size > 0;
  maybeAutoWarn();
}

// Auto-fill's "Failed to find icons" warning only appears once you're back on the
// home page with nothing open on top, however you get there: Done, ✕, or going
// back to Settings and looking around first.
let autoWarnPending = false, autoWarnTimer = 0;
const popups = [...document.querySelectorAll(".modal-backdrop, .lightbox")];
const homeIsClear = () => !current && popups.every((el) => el.classList.contains("hidden"));
function maybeAutoWarn() {
  cancelAnimationFrame(autoWarnTimer);
  // Check on the next frame: going from one popup to the next briefly closes both,
  // and by then the next one is open. Nothing visible happens in between.
  autoWarnTimer = requestAnimationFrame(async () => {
    if (!autoWarnPending || !autoErrors.size || !homeIsClear()) return;
    autoWarnPending = false;
    const n = autoErrors.size;
    const view = await confirmDialog({
      title: "Warning",
      text: `Failed to find icons for ${n} ${n === 1 ? "Title" : "Titles"}.`,
      yes: "View",
      no: null,
      plain: true,
    });
    if (view) {
      if (current) location.hash = "";
      Object.assign(kindState, { all: false, home: false, apps: false, errors: true });
      syncKindFilter();
      window.scrollTo({ top: 0 });
    }
  });
}
{
  const watch = new MutationObserver(maybeAutoWarn);
  for (const el of popups) watch.observe(el, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("hashchange", maybeAutoWarn);
}

function syncErrorFilter() {
  $("kindErr").classList.toggle("hidden", autoErrors.size === 0);
  $("kindFilter").classList.toggle("has-errors", autoErrors.size > 0);
  if (!autoErrors.size && kindState.errors) {
    Object.assign(kindState, { all: true, home: false, apps: false, errors: false });
    syncKindFilter();
  }
  renderErrorNote();
}

function renderErrorNote() {
  const reason = current && autoErrors.get(current.id);
  $("autoErrNote").classList.toggle("hidden", !reason);
  $("autoErrNote").textContent = reason || "";
}

// One row per Title: its icon(s), the Title name with the SteamGridDB game it matched
// under it, and a tick. Tap the row to untick; tap an icon to see it enlarged.
// States: wait → searching → found / none; then saving → saved / failed.
function autoCard(r) {
  const card = r.el || (r.el = document.createElement("div"));
  const busy = r.state === "searching" || r.state === "saving";
  card.className = "auto-row" +
    (r.state === "wait" || r.state === "searching" ? " wait" : "") + (busy ? " now" : "") +
    (r.state === "none" ? " none" : "") + (r.state === "failed" ? " failed" : "") +
    (r.state === "found" && !r.on ? " off" : "") +
    (r.state === "found" && !auto.running && !auto.saving ? " pick" : "");
  card.setAttribute("role", "button");
  card.tabIndex = r.state === "found" ? 0 : -1;
  card.innerHTML = "";
  const arts = document.createElement("div");
  arts.className = "arts";
  if (r.picks && ["found", "saving", "saved", "failed"].includes(r.state)) {
    // Same image for both icons (same shape): show it once.
    const shown = r.needs.filter((w, i) => i === 0 || r.picks[w].url !== r.picks[r.needs[0]].url);
    for (const w of shown) {
      const { w: sw, h: sh } = shapeFor(w);
      const label = shown.length < r.needs.length ? "Home Screen and All Software" : w === "home" ? "Home Screen" : "All Software";
      const img = document.createElement("img");
      img.src = r.picks[w].thumb || r.picks[w].url;
      img.alt = label;
      img.title = `${label} · tap to enlarge`;
      // Fit the icon's shape inside a 60 × 48 box, so wide (92:43) and tall (2:3) shapes
      // both keep their real proportions.
      const k = Math.min(60 / sw, 48 / sh);
      img.style.width = `${Math.round(sw * k)}px`;
      img.style.height = `${Math.round(sh * k)}px`;
      img.onclick = (e) => {
        e.stopPropagation();
        // The full-size image, not the small thumbnail used in the row.
        showLightbox(r.picks[w].url, [sw, sh], `${label} · ${r.match}`);
      };
      arts.appendChild(img);
    }
    if (r.state === "saving") {
      const over = document.createElement("span");
      over.className = "art-busy";
      over.appendChild(spinner());
      arts.appendChild(over);
    }
  } else if (r.state === "none") {
    arts.innerHTML = '<span class="empty">No match</span>';
  } else if (r.state === "searching") {
    const box = document.createElement("span");
    box.className = "empty busy";
    box.appendChild(spinner());
    arts.appendChild(box);
  } else {
    arts.innerHTML = '<span class="empty wait"></span>';
  }
  const text = document.createElement("div");
  text.className = "text";
  const name = document.createElement("div");
  name.className = "name";
  name.textContent = r.t.name;  // the original name: it's what was searched
  name.title = name.textContent;
  const m = document.createElement("div");
  m.className = "match";
  if (r.state === "none") {
    m.textContent = r.error === "No art in this shape" ? "No art in this shape on SteamGridDB"
      : r.error === "Search failed" ? "The SteamGridDB search failed" : "No games matched on SteamGridDB";
  } else if (r.state === "failed") {
    m.classList.add("fail");
    m.textContent = "Couldn’t be saved";
    m.title = r.reason || "";
  } else if (r.match) {
    m.innerHTML = '<span class="hook">↳</span> ';
    m.append(r.match);
    m.title = `SteamGridDB: ${r.match}`;
  } else if (r.state === "searching") {
    m.classList.add("now-lbl");
    m.textContent = "Searching...";
  } else {
    m.textContent = "Waiting";
  }
  text.append(name, m);
  card.append(arts, text);
  const kind = { wait: "pending", searching: "pending", found: r.on ? "ready" : "off", saving: "doing", saved: "done",
    failed: "failed", none: "failed" }[r.state];
  if (kind) card.appendChild(tickEl(kind));
  const toggle = () => {
    if (r.state !== "found" || auto.running || auto.saving) return;
    r.on = !r.on;
    autoCard(r);
    autoSummary();
  };
  card.onclick = toggle;
  card.onkeydown = (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); } };
  return card;
}

function autoSummary() {
  const found = auto.results.filter((r) => r.state === "found");
  const on = found.filter((r) => r.on).length;
  const none = auto.results.length - found.length;
  autoHead({
    bar: 100,
    main: `Found icons for ${found.length} of ${auto.results.length} games`,
    time: auto.searchTook || "",
    sub: (none ? `${none} with no match. ` : "") + "Select Titles to leave them unchanged.",
  });
  $("autoSave").textContent = on ? `Save ${on} ${on === 1 ? "game" : "games"}` : "Save";
  $("autoSave").disabled = !on;
  // "All games" can replace icons that were already customised.
  $("autoSave").classList.toggle("danger", auto.scope === "every");
}

// The progress header: bar, main line, time on the right, counts under it.
function autoHead({ bar, main, time = "", sub = "", paused = false }) {
  $("autoBar").style.width = `${bar}%`;
  $("autoBar").classList.toggle("paused", paused);
  $("autoStatus").textContent = main;
  $("autoTime").textContent = time;
  $("autoSub").textContent = sub;
}
// "1 minute 20 seconds" / "45 seconds"
function durationText(sec) {
  const s = Math.max(1, Math.round(sec));
  const m = Math.floor(s / 60), r = s % 60;
  const parts = [];
  if (m) parts.push(`${m} ${m === 1 ? "minute" : "minutes"}`);
  if (r || !m) parts.push(`${r} ${r === 1 ? "second" : "seconds"}`);
  return parts.join(" ");
}
// "45 seconds remaining", from how fast it's actually going. Blank until there's enough to go on.
function timeLeft(start, done, total) {
  const spent = (Date.now() - start) / 1000;
  if (done < 2 || spent < 2 || done >= total) return "";
  return `${durationText((spent / done) * (total - done))} remaining`;
}
const tookText = (ms) => `Completed in ${durationText(ms / 1000)}`;

// Keep the list on the Titles being worked on, unless you've just scrolled it yourself.
function autoFollow(r) {
  if (Date.now() - auto.userScroll < 4000 || !r.el) return;
  r.el.scrollIntoView({ block: "center", behavior: "smooth" });
}
{
  const modal = $("autoDlg").querySelector(".modal");
  for (const ev of ["wheel", "touchmove", "keydown", "mousedown"])
    modal.addEventListener(ev, () => (auto.userScroll = Date.now()), { passive: true });
}

// Keep the screen on while Auto-fill runs, so a phone doesn't lock partway through.
// The Wake Lock API only works on https pages, and the Switch serves plain http, so the
// fallback plays a tiny silent video (no sound track, muted) on a loop: phones stay awake
// for video, and muted video doesn't pause music or other videos. If neither works,
// ask for the page to be kept open instead.
const AWAKE_MP4 = "data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAANJbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAA+gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAnN0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAA+gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAPoAAAAAAABAAAAAAHrbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAAKABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABlm1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAVZzdGJsAAAAtnN0c2QAAAAAAAAAAQAAAKZhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAALGF2Y0MBQsAK/+EAFWdCwAraewEQAAADABAAAAMBQPEiagEABGjOPIAAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAAXEAAAFxAAAAAYc3R0cwAAAAAAAAABAAAACgAABAAAAAAUc3RzcwAAAAAAAAABAAAAAQAAABxzdHNjAAAAAAAAAAEAAAABAAAACgAAAAEAAAA8c3RzegAAAAAAAAAAAAAACgAAApEAAAAJAAAACQAAAAkAAAAJAAAACQAAAAkAAAAJAAAACQAAAAkAAAAUc3RjbwAAAAAAAAABAAADeQAAAGJ1ZHRhAAAAWm1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALWlsc3QAAAAlqXRvbwAAAB1kYXRhAAAAAQAAAABMYXZmNjAuMTYuMTAwAAAACGZyZWUAAALqbWRhdAAAAnsGBf//d9xF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxMDggMzFlMTlmOSAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjMgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0wIHJlZj0xIGRlYmxvY2s9MTowOjAgYW5hbHlzZT0weDE6MHgxIG1lPWhleCBzdWJtZT0yIHBzeT0xIHBzeV9yZD0xLjAwOjAuMDAgbWl4ZWRfcmVmPTAgbWVfcmFuZ2U9MTYgY2hyb21hX21lPTEgdHJlbGxpcz0wIDh4OGRjdD0wIGNxbT0wIGRlYWR6b25lPTIxLDExIGZhc3RfcHNraXA9MSBjaHJvbWFfcXBfb2Zmc2V0PTAgdGhyZWFkcz0xIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0wIGJsdXJheV9jb21wYXQ9MCBzdGl0Y2hhYmxlPTEgY29uc3RyYWluZWRfaW50cmE9MCBiZnJhbWVzPTAgd2VpZ2h0cD0wIGtleWludD0yNTAga2V5aW50X21pbj0xMCBzY2VuZWN1dD00MCBpbnRyYV9yZWZyZXNoPTAgcmNfbG9va2FoZWFkPTEwIHJjPWNyZiBtYnRyZWU9MSBjcmY9MjMuMCBxY29tcD0wLjYwIHFwbWluPTAgcXBtYXg9NjkgcXBzdGVwPTQgaXBfcmF0aW89MS40MCBhcT0xOjEuMDAAgAAAAA5liIQEv///D0UAASBfgAAAAAVBmiAS9QAAAAVBmkAS9QAAAAVBmmAS9QAAAAVBmoAS9QAAAAVBmqAS9QAAAAVBmsAS9QAAAAVBmuAS9QAAAAVBmwAR9QAAAAVBmyAQ9Q==";
const AWAKE_WEBM = "data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAKyEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHYTbuMU6uEElTDZ1OsggEeTbuMU6uEHFO7a1OsggKc7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsirXsYMPQkBNgI1MYXZmNjAuMTYuMTAwV0GNTGF2ZjYwLjE2LjEwMESJiECPQAAAAAAAFlSua8GuAQAAAAAAADjXgQFzxYgjDlk0zo0ft5yBACK1nIN1bmSIgQCGhVZfVlA4g4EBI+ODhAX14QDgibCBELqBEJqBAhJUw2f8c3OgY8CAZ8iaRaOHRU5DT0RFUkSHjUxhdmY2MC4xNi4xMDBzc9ZjwItjxYgjDlk0zo0ft2fIoUWjh0VOQ09ERVJEh5RMYXZjNjAuMzEuMTAyIGxpYnZweGfIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDEuMDAwMDAwMDAwAB9DtnVA9+eBAKOjgQAAgBACAJ0BKhAAEAAARwiFhYiFhIgCAgAMDWAA/v+rUICjlYEAZACxAQABEBAAGAAYWC/0AAgAAKOVgQDIALEBAAEQEAAYABhYL/QACAAAo5WBASwAsQEAARAQABgAGFgv9AAIAACjlYEBkACxAQABEBAAGAAYWC/0AAgAAKOVgQH0ALEBAAEQEAAYABhYL/QACAAAo5WBAlgAsQEAARAQABgAGFgv9AAIAACjlYECvACxAQABEBAUYABhYL/QACAAAKOVgQMgALEBAAEQEAAYABhYL/QACAAAo5WBA4QAsQEAARAQABgAGFgv9AAIAAAcU7trkbuPs4EAt4r3gQHxggGf8IED";
let wakeLock = null, awakeVideo = null;
function awakeVideoEl() {
  if (awakeVideo) return awakeVideo;
  const v = document.createElement("video");
  v.muted = true;
  v.loop = true;
  v.setAttribute("muted", "");
  v.setAttribute("playsinline", "");
  v.setAttribute("aria-hidden", "true");
  v.disablePictureInPicture = true;
  v.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;";
  for (const [src, type] of [[AWAKE_WEBM, "video/webm"], [AWAKE_MP4, "video/mp4"]]) {
    const s = document.createElement("source");
    s.src = src;
    s.type = type;
    v.appendChild(s);
  }
  // Some phones don't loop very short videos reliably: jump back before the end.
  v.addEventListener("timeupdate", () => { if (v.currentTime > 0.5) v.currentTime = 0; });
  document.body.appendChild(v);
  return (awakeVideo = v);
}
async function keepAwake(on) {
  auto.awake = on;
  const note = $("autoKeepOpen");
  if (!on) {
    try { if (wakeLock) await wakeLock.release(); } catch { /* already released */ }
    wakeLock = null;
    if (awakeVideo) awakeVideo.pause();
    note.classList.add("hidden");
    return;
  }
  if (window.isSecureContext && navigator.wakeLock) {
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      note.classList.add("hidden");
      return;
    } catch { /* fall back to the video */ }
  }
  try {
    await awakeVideoEl().play();
    note.classList.add("hidden");
  } catch {
    note.classList.remove("hidden");
  }
}
document.addEventListener("visibilitychange", () => {
  if (auto.awake && document.visibilityState === "visible") keepAwake(true);
});

// SteamGridDB games already matched (and saved) for each Title, so running Auto-fill
// again skips the search step for them. Kept in this browser.
const MATCH_KEY = "nxte-sgdb-matches";
function knownMatches() {
  try { return JSON.parse(localStorage.getItem(MATCH_KEY)) || {}; } catch { return {}; }
}
function rememberMatch(titleId, game) {
  const all = knownMatches();
  all[titleId] = { id: game.id, name: game.name };
  try { localStorage.setItem(MATCH_KEY, JSON.stringify(all)); } catch { /* storage full or blocked */ }
}

// Downloads art. SteamGridDB's image server is tried directly first, which skips the
// Switch's Wi-Fi both ways; if the browser isn't allowed to read it, the Switch fetches it
// instead (and stays the route for the rest of this visit).
let directArt = null;  // null: not tried yet, true: works, false: blocked
async function artBlob(url) {
  if (directArt !== false && /^https:\/\/[a-z0-9-]+\.steamgriddb\.com\//i.test(url)) {
    try {
      const res = await fetch(url, { mode: "cors", credentials: "omit" });
      if (res.ok) { directArt = true; return await res.blob(); }
    } catch { /* blocked (CORS) or offline */ }
    if (directArt === null) directArt = false;
  }
  const res = await fetch(`/api/fetch?url=${encodeURIComponent(url)}`);
  if (!res.ok) throw new Error(`Download failed (HTTP ${res.status})`);
  return res.blob();
}

async function autoSearch(r) {
  try {
    const known = knownMatches()[r.t.id];
    const game = known || ((await api(`/api/sgdb/search?q=${encodeURIComponent(cleanName(r.t.name))}`)).data || [])[0];
    if (!game) { r.state = "none"; r.reason = "No games matched this Title on SteamGridDB."; return; }
    r.match = game.name;
    r.game = game;
    r.picks = {};
    const byStyle = {};
    for (const w of r.needs) {
      const style = styleForShape(shapeFor(w));
      if (!byStyle[style]) {
        const g = await api(`/api/sgdb/grids/${game.id}?style=${style}`);
        byStyle[style] = (g.data || [])[0] || null;
      }
      if (!byStyle[style]) {
        r.state = "none";
        r.error = "No art in this shape";
        r.reason = `No ${autoShapeName(w)} art was found on SteamGridDB for "${game.name}".`;
        return;
      }
      r.picks[w] = byStyle[style];
    }
    r.state = "found";
    r.on = true;
  } catch (e) {
    r.state = "none";
    r.error = "Search failed";
    r.reason = `The SteamGridDB search failed: ${e.message}`;
  }
}

// Run fn over items, a few at a time. While a Stop popup is open, no new item starts.
async function pool(items, size, fn) {
  let i = 0;
  const worker = async () => {
    while (i < items.length && !auto.stop) {
      if (auto.paused) { await auto.paused; continue; }
      await fn(items[i++]);
    }
  };
  await Promise.all(Array.from({ length: size }, worker));
}

// Cancel / ✕ while running: pause, ask, then stop or carry on.
async function askStopAuto() {
  if (auto.paused || auto.stop) return false;
  let release;
  auto.paused = new Promise((r) => (release = r));
  auto.paint();
  const ok = await confirmDialog(auto.saving
    ? { title: "Stop saving?", text: auto.stopText(), yes: "Stop" }
    : { title: "Stop Auto-fill?", text: "Nothing has been saved yet.", yes: "Stop" });
  if (ok) {
    auto.stop = true;
    $("autoStop").textContent = "Stopping...";
    $("autoStop").disabled = true;
  }
  auto.paused = null;
  release();
  auto.paint();
  return ok;
}
$("autoStop").onclick = askStopAuto;

$("autoStart").onclick = async () => {
  const list = titles.filter((t) => autoNeeds(t).length);
  auto.results = list.map((t) => ({ t, needs: autoNeeds(t), state: "wait", on: false }));
  auto.running = true;
  auto.stop = false;
  auto.saved = false;
  auto.userScroll = 0;
  $("autoSetup").classList.add("hidden");
  $("autoRun").classList.remove("hidden");
  $("autoRunHead").classList.remove("hidden");
  $("autoSave").classList.add("hidden");
  $("autoStop").classList.remove("hidden");
  $("autoStop").disabled = false;
  $("autoStop").textContent = "Cancel";
  const grid = $("autoGrid");
  grid.innerHTML = "";
  auto.results.forEach((r) => grid.appendChild(autoCard(r)));
  keepAwake(true);
  const total = auto.results.length, start = Date.now();
  let done = 0;
  auto.paint = () => {
    const found = auto.results.filter((r) => r.state === "found").length;
    autoHead(auto.paused
      ? { bar: (done / total) * 100, main: `Paused · ${done} of ${total} searched`, paused: true }
      : { bar: (done / total) * 100, main: `Searching... ${done} of ${total}`, time: timeLeft(start, done, total),
          sub: `${found} found · ${done - found} not found` });
  };
  auto.paint();
  const clock = setInterval(() => auto.paint(), 1000);
  await pool(auto.results, 3, async (r) => {
    r.state = "searching";
    autoCard(r);
    autoFollow(r);
    await autoSearch(r);
    autoCard(r);
    done++;
    auto.paint();
  });
  clearInterval(clock);
  auto.searchTook = tookText(Date.now() - start);
  auto.running = false;
  keepAwake(false);
  // Games not reached after Stop are dropped.
  auto.results = auto.results.filter((r) => {
    if (r.state === "wait") { r.el.remove(); return false; }
    return true;
  });
  auto.results.forEach((r) => r.state === "found" && r.el.classList.add("pick"));
  $("autoStop").classList.add("hidden");
  $("autoSave").classList.remove("hidden");
  autoSummary();
  if (auto.results.length && !auto.results.some((r) => r.state === "found")) {
    auto.saved = true;  // nothing to save: this run is finished
    $("autoSave").classList.remove("danger");
    $("autoSave").textContent = "Done";
    $("autoSave").disabled = false;
  }
};

$("autoSave").onclick = async () => {
  if (auto.saved) return closeAuto();
  const todo = auto.results.filter((r) => r.state === "found" && r.on);
  if (auto.scope === "every") {
    const over = todo.filter((r) => r.needs.some((w) => hasCustom(r.t, w))).length;
    const ok = await confirmDialog({
      title: "Replace custom icons?",
      text: over
        ? `This will overwrite the existing custom icons of ${plural(over, "Title", "Titles")}.`
        : "This will overwrite any existing custom icons.",
      warn: "This can't be undone. A reboot will be required to see these changes.",
      yes: "Continue",
    });
    if (!ok) return;
  }
  auto.saving = true;
  auto.stop = false;
  auto.userScroll = 0;
  auto.results.forEach((r) => r.el && r.el.classList.remove("pick"));
  $("autoSave").classList.add("hidden");
  $("autoStop").classList.remove("hidden");
  $("autoStop").disabled = false;
  $("autoStop").textContent = "Cancel";
  keepAwake(true);
  const total = todo.length, start = Date.now();
  let done = 0, failed = 0;
  auto.stopText = () => `Icons for ${done - failed} of ${total} games have been saved. The rest will be left unchanged.`;
  auto.paint = () => {
    autoHead(auto.paused
      ? { bar: (done / total) * 100, main: `Paused · ${done - failed} of ${total} saved`, paused: true }
      : { bar: (done / total) * 100, main: `Saving icons... ${done} of ${total}`, time: timeLeft(start, done, total),
          sub: `${done - failed} saved · ${failed} failed` });
    // Icons still being written when the popup opened finish; keep its count right.
    if (auto.paused && !$("confirmDlg").classList.contains("hidden")) $("confirmText").textContent = auto.stopText();
  };
  auto.paint();
  const clock = setInterval(() => auto.paint(), 1000);
  await pool(todo, 2, async (r) => {
    r.state = "saving";
    autoCard(r);
    autoFollow(r);
    try {
      const bitmaps = {};
      for (const w of r.needs) {
        const url = r.picks[w].url;
        if (!bitmaps[url]) bitmaps[url] = await createImageBitmap(await artBlob(url));
        const size = w === "home" ? 256 : 174;
        const out = await api(`/api/custom-icon/${r.t.id}?size=${size}`, { method: "POST", body: await toJpeg({ bitmap: bitmaps[url] }, size) });
        if (w === "home") r.t.custom_icon = true; else r.t.custom_icon174 = true;
        updateChanges(out.changes);
      }
      r.t._v = Date.now();
      r.on = false;
      r.state = "saved";
      if (r.game) rememberMatch(r.t.id, r.game);
    } catch (e) {
      failed++;
      r.state = "failed";
      r.reason = `The icon couldn't be saved: ${e.message}`;
    }
    autoCard(r);
    done++;
    auto.paint();
  });
  clearInterval(clock);
  keepAwake(false);
  const cancelled = auto.stop;
  auto.stop = false;
  auto.saving = false;
  auto.saved = true;
  $("autoStop").classList.add("hidden");
  $("autoSave").classList.remove("hidden", "danger");
  $("autoSave").textContent = "Done";
  $("autoSave").disabled = false;
  const ok = done - failed;
  autoHead({
    bar: cancelled ? (done / total) * 100 : 100,
    main: cancelled || failed ? `Saved ${ok} of ${total} games` : `Saved ${ok} ${ok === 1 ? "game" : "games"}`,
    time: cancelled ? `Stopped after ${durationText((Date.now() - start) / 1000)}` : tookText(Date.now() - start),
    sub: (failed ? `${failed} failed. Try ${failed === 1 ? "it" : "them"} one at a time. ` : "") +
      (ok ? `Reboot to see ${failed ? "the rest" : "them"} on the Switch.` : ""),
  });
  renderList();
  if (current) renderSlots();
};

// Popups: a divider and fade appear under the pinned header once scrolled.
document.querySelectorAll(".modal").forEach((m) => {
  const update = () => m.classList.toggle("scrolled", m.scrollTop > 2);
  m.addEventListener("scroll", update, { passive: true });
  new MutationObserver(update).observe(m.closest(".modal-backdrop"), { attributes: true, attributeFilter: ["class"] });
});

// ---- Back arrows: popups opened from Settings go back one level ----
// Auto-fill and Backups go back to Settings; Restore goes back to Backups.
// Each still asks first if closing would lose something (a search in progress, unsaved results).
$("autoBack").onclick = async () => {
  await closeAuto();
  // Any "Failed to find icons" warning waits until you're back on the home page.
  if ($("autoDlg").classList.contains("hidden")) openSettings();
};
$("backupsBack").onclick = () => { closeBackups(); openSettings(); };
$("restoreBack").onclick = () => { closeRestore(); if ($("restoreDlg").classList.contains("hidden")) openBackups(backupsFromSettings); };

// ---------------------------------------------------------------------------
(async () => {
  await loadSettings();
  await loadTitles();
  showRoute();
})();
