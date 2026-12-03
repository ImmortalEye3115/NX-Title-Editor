// NX Title Editor
// Copyright (C) 2026 ImmortalEye
// SPDX-License-Identifier: GPL-3.0-or-later

// NX Title Editor: on-console web server.
// Open the app from the Homebrew Menu, then scan the QR code or browse to
// the address it shows.
//
// The browser does all image work (picking, stretch to 256x256 / 174x174,
// JPEG encoding). The Switch lists titles, fetches remote images/APIs on the
// browser's behalf, writes the finished JPEGs to the SD card and can reboot.

#include <arpa/inet.h>
#include <netinet/in.h>
#include <switch.h>
#include <unistd.h>

#include <algorithm>
#include <cstdio>
#include <memory>
#include <set>
#include <string>
#include <vector>

#include "backups.hpp"
#include "details.hpp"
#include "fetch.hpp"
#include "http.hpp"
#include "screen.hpp"
#include "storage.hpp"
#include "titles.hpp"

namespace {

// Set once, in the Makefile's APP_VERSION, which Sphaira and the Homebrew
// Menu also show; the screen and the About popup read the same value.
#ifndef APP_VERSION
#define APP_VERSION "dev"
#endif
const char* kVersion = "v" APP_VERSION;
constexpr int kDefaultPort = 8420;
constexpr int kFallbackPorts = 10;                    // 8420-8429
constexpr size_t kMaxIconBytes = 2 * 1024 * 1024;    // finished JPEGs are ~10-60 KB
constexpr size_t kMaxFetchBytes = 20 * 1024 * 1024;  // source art from SGDB / URLs
#ifndef SGDB_BASE  // overridable for off-console testing
#define SGDB_BASE "https://www.steamgriddb.com/api/v2"
#endif
const char* kSgdbBase = SGDB_BASE;

std::vector<TitleInfo> g_titles;
ScanStats g_stats;
bool g_rebootRequested = false;
int g_activePort = 0;
// Titles whose icons changed since the app started (each needs a reboot to show).
std::set<u64> g_changed;
// Something the console's Settings screens show changed (from the web page or the
// console). Settings reads the backups folder and the customised Titles again only
// when these are set, so it opens straight away otherwise; the main loop also redraws
// an open Settings screen when the web page changes them.
bool g_backupsDirty = true, g_customDirty = true, g_webChanged = false;
void backupsChanged() { g_backupsDirty = g_webChanged = true; }
void customChanged() { g_customDirty = g_webChanged = true; }
// Rescan (Settings or the web page) runs a few Titles per pass of the main loop; see below.
bool startRescan();
void cancelRescan();  // the web page's Cancel (B on the console)
struct RescanProgress { bool active; int done, total; };
RescanProgress rescanProgress();
// The last icon write, so a Home + Apps save of the same game logs as one "Both" row.
struct { u64 id; bool small; unsigned logSeq; u64 ns; } g_lastWrite = {0, false, 0, 0};

// ---------------------------------------------------------------------------
// Title scanning
// ---------------------------------------------------------------------------
std::string gamesSummary(const ScanStats& s, bool full) {
    std::string line = std::to_string(s.total) + (s.total == 1 ? " game" : " games");
    std::vector<std::string> notes;
    if (!full && s.fromCache) {
        notes.push_back("from cache");
        if (s.newTitles) notes.push_back(std::to_string(s.newTitles) + " new");
        if (s.removed) notes.push_back(std::to_string(s.removed) + " removed");
    }
    if (s.skipped) notes.push_back(std::to_string(s.skipped) + " skipped");
    if (!notes.empty()) {
        line += " (";
        for (size_t i = 0; i < notes.size(); i++) line += (i ? ", " : "") + notes[i];
        line += ")";
    }
    return line;
}

void scan(bool full) {
    screen::setStatus("Scanning...", true);
    Result rc = scanTitles(g_titles, full, g_stats, [](int done, int total) { screen::progress(done, total); });
    if (R_FAILED(rc)) {
        char buf[64];
        snprintf(buf, sizeof(buf), "Couldn't list games (0x%x)", rc);
        screen::setGamesLine(buf);
        screen::logMessage(screen::LogKind::Error, "error", buf);
    } else {
        screen::setGamesLine(gamesSummary(g_stats, full));
        if (full) screen::logMessage(screen::LogKind::Info, "rescan", std::to_string(g_stats.total) + " games scanned");
    }
    screen::setIdle();
}

const TitleInfo* findTitle(u64 id) {
    for (const auto& t : g_titles)
        if (t.id == id) return &t;
    return nullptr;
}

std::string titleLabel(u64 id) {
    const TitleInfo* t = findTitle(id);
    return t ? t->name : titleIdString(id);
}

// ---------------------------------------------------------------------------
// JSON
// ---------------------------------------------------------------------------
std::string titleJson(const TitleInfo& t) {
    std::string j = "{\"id\":\"" + titleIdString(t.id) + "\"";
    j += ",\"name\":\"" + jsonEscape(t.name) + "\"";
    j += ",\"publisher\":\"" + jsonEscape(t.publisher) + "\"";
    j += ",\"version\":\"" + jsonEscape(t.version) + "\"";
    j += std::string(",\"custom_icon\":") + (hasCustomIcon(t.id) ? "true" : "false");
    j += std::string(",\"custom_icon174\":") + (hasCustomIcon(t.id, true) ? "true" : "false");
    TitleDetails d = readDetails(t.id);
    j += ",\"custom_name\":\"" + jsonEscape(d.name) + "\"";
    j += ",\"custom_publisher\":\"" + jsonEscape(d.publisher) + "\"";
    j += ",\"custom_version\":\"" + jsonEscape(d.version) + "\"";
    return j + "}";
}

std::string titlesJson() {
    std::string j = "{\"titles\":[";
    for (size_t i = 0; i < g_titles.size(); i++) {
        if (i) j += ",";
        j += titleJson(g_titles[i]);
    }
    return j + "],\"skipped\":" + std::to_string(g_stats.skipped) + ",\"changes\":" + std::to_string(g_changed.size()) + "}";
}

std::string settingsJson() {
    Settings s = loadSettings();
    std::string j = "{";
    j += std::string("\"has_sgdb_key\":") + (loadSgdbKey().empty() ? "false" : "true");
    j += ",\"home_shape\":\"" + s.homeShape + "\"";
    j += ",\"all_shape\":\"" + s.allShape + "\"";
    j += ",\"all_default\":\"" + s.allDefault + "\"";
    j += ",\"port\":" + std::to_string(s.port);
    j += ",\"active_port\":" + std::to_string(g_activePort);
    j += std::string(",\"version\":\"") + kVersion + "\"";
    return j + "}";
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
bool startsWith(const std::string& s, const char* prefix) { return s.rfind(prefix, 0) == 0; }

HttpResponse serveStatic(const std::string& urlPath) {
    std::string rel = (urlPath == "/") ? "/index.html" : urlPath;
    if (rel.find("..") != std::string::npos) return HttpResponse::text(400, "Bad path");
    HttpResponse r;
    if (!readFile("romfs:/web" + rel, r.body)) return HttpResponse::text(404, "Not found");
    r.contentType = mimeForPath(rel);
    return r;
}

HttpResponse jpegResponse(std::string data, bool cacheable) {
    HttpResponse r;
    r.contentType = "image/jpeg";
    r.body = std::move(data);
    r.headers.push_back({"Cache-Control", cacheable ? "max-age=3600" : "no-store"});
    return r;
}

HttpResponse okWithChanges() {
    return HttpResponse::json("{\"ok\":true,\"changes\":" + std::to_string(g_changed.size()) + "}");
}

// /api/custom-icon/<TID> : GET (read), POST (write), DELETE (remove)
HttpResponse customIcon(const HttpRequest& req, u64 id) {
    std::string size = req.param("size");

    if (req.method == "GET") {
        std::string jpeg;
        if (!readFile(customIconPath(id, size == "174"), jpeg))
            return HttpResponse::text(404, "No custom icon");
        return jpegResponse(std::move(jpeg), false);
    }

    if (req.method == "POST") {
        if (size != "256" && size != "174") return HttpResponse::jsonError(400, "size must be 256 or 174");
        if (req.body.size() < 4 || (unsigned char)req.body[0] != 0xFF || (unsigned char)req.body[1] != 0xD8)
            return HttpResponse::jsonError(415, "Expected a JPEG image");
        if (req.body.size() > kMaxIconBytes) return HttpResponse::jsonError(413, "Icon file is too large");

        screen::setStatus("Writing icon to SD card...", true);
        std::string dir = "sdmc:/atmosphere/contents/" + titleIdString(id);
        if (!mkdirs(dir)) return HttpResponse::jsonError(500, "Couldn't create " + dir);
        std::string path = customIconPath(id, size == "174");
        if (!writeFile(path, req.body)) return HttpResponse::jsonError(500, "Couldn't write " + path);
        bool small = size == "174";
        u64 now = armTicksToNs(armGetSystemTick());
        bool merge = g_lastWrite.id == id && g_lastWrite.small != small && g_lastWrite.logSeq == screen::logCount() &&
                     now - g_lastWrite.ns < 10000000000ULL;  // same save: within 10 s, nothing logged since
        if (merge) {
            screen::logFileOnly("wrote", titleLabel(id), small ? "Apps" : "Home", titleIdString(id));
            screen::setLastIcon("Both");
        }
        else
            screen::logAction(screen::LogKind::Ok, "wrote", titleLabel(id), small ? "Apps" : "Home", titleIdString(id));
        g_lastWrite = {id, small, screen::logCount(), now};
        g_changed.insert(id);
        customChanged();
        return okWithChanges();
    }

    if (req.method == "DELETE") {
        // size=256, 174, or all (default)
        bool home = size != "174" && unlink(customIconPath(id, false).c_str()) == 0;
        bool all = size != "256" && unlink(customIconPath(id, true).c_str()) == 0;
        if (home || all) {
            screen::logAction(screen::LogKind::Ok, "removed", titleLabel(id), home && all ? "Both" : home ? "Home" : "Apps",
                              titleIdString(id));
            g_changed.insert(id);
            customChanged();
        }
        return okWithChanges();
    }

    return HttpResponse::jsonError(405, "Method not allowed");
}

// SteamGridDB passthrough (the API key lives on the SD card)
HttpResponse sgdbGet(const std::string& url, const char* job) {
    std::string key = loadSgdbKey();
    if (key.empty()) return HttpResponse::jsonError(400, "Add your SteamGridDB API key in Settings first.");
    screen::setStatus(job, true);
    FetchResult r = httpGet(url, {"Authorization: Bearer " + key}, kMaxFetchBytes);
    if (r.status == 0) return HttpResponse::jsonError(502, "Couldn't reach SteamGridDB: " + r.error);
    if (r.status == 401 || r.status == 403)
        return HttpResponse::jsonError(502, "SteamGridDB rejected the API key. Check it in Settings.");
    if (r.status == 404) return HttpResponse::json("{\"success\":true,\"data\":[]}");
    if (r.status < 200 || r.status >= 300)
        return HttpResponse::jsonError(502, "SteamGridDB returned HTTP " + std::to_string(r.status));
    return HttpResponse::json(r.body);
}

// Generic image fetch, so the browser can draw remote art to a canvas
HttpResponse fetchImage(const std::string& url) {
    if (!startsWith(url, "http://") && !startsWith(url, "https://"))
        return HttpResponse::jsonError(400, "Only http:// and https:// links are supported");
    bool sgdb = url.find("steamgriddb.com") != std::string::npos;
    screen::setStatus(sgdb ? "Downloading image from SteamGridDB..." : "Downloading image...", true);
    FetchResult r = httpGet(url, {}, kMaxFetchBytes);
    if (r.status == 0) return HttpResponse::jsonError(502, "Download failed: " + r.error);
    if (r.status < 200 || r.status >= 300)
        return HttpResponse::jsonError(502, "That link returned HTTP " + std::to_string(r.status));
    HttpResponse res;
    res.contentType = r.contentType.empty() ? "application/octet-stream" : r.contentType;
    res.body = std::move(r.body);
    res.headers.push_back({"Cache-Control", "no-store"});
    return res;
}

HttpResponse saveSettingsRoute(const HttpRequest& req) {
    Settings s = loadSettings();
    std::string v;
    if (formValue(req.body, "home_shape", v)) {
        if (!validShape(v)) return HttpResponse::jsonError(400, "Home screen shape must look like 2:3");
        s.homeShape = v;
    }
    if (formValue(req.body, "all_shape", v)) {
        if (!validShape(v)) return HttpResponse::jsonError(400, "All Software shape must look like 2:3");
        s.allShape = v;
    }
    if (formValue(req.body, "all_default", v)) {
        if (v != "skip" && v != "same") return HttpResponse::jsonError(400, "all_default must be skip or same");
        s.allDefault = v;
    }
    if (formValue(req.body, "port", v)) {
        if (v.empty()) {
            s.port = 0;
        } else {
            if (v.size() > 5 || v.find_first_not_of("0123456789") != std::string::npos)
                return HttpResponse::jsonError(400, "Port must be a number from 1 to 65535");
            int p = atoi(v.c_str());
            if (p < 1 || p > 65535) return HttpResponse::jsonError(400, "Port must be a number from 1 to 65535");
            s.port = p;
        }
    }
    // An empty sgdb_key removes the saved key (the web page sends it when the box is cleared).
    if (formValue(req.body, "sgdb_key", v) && !saveSgdbKey(v))
        return HttpResponse::jsonError(500, "Couldn't save the API key to the SD card");
    if (!saveSettings(s)) return HttpResponse::jsonError(500, "Couldn't save settings to the SD card");
    return HttpResponse::json(settingsJson());
}
// /api/details/<TID> : POST (save name/publisher/version), DELETE (remove)
// Writes sys-ticon's [override_nacp] section in the title's config.ini.
HttpResponse detailsRoute(const HttpRequest& req, u64 id) {
    if (req.method == "POST") {
        TitleDetails d;
        formValue(req.body, "name", d.name);
        formValue(req.body, "publisher", d.publisher);
        formValue(req.body, "version", d.version);
        for (const std::string* v : {&d.name, &d.publisher, &d.version})
            if (v->find_first_of("\r\n") != std::string::npos)
                return HttpResponse::jsonError(400, "Details can't contain line breaks");
        if (d.name.empty() != d.publisher.empty())
            return HttpResponse::jsonError(400, "Name and publisher must be set together");
        if (d.name.size() > kMaxNameBytes || d.publisher.size() > kMaxPublisherBytes || d.version.size() > kMaxVersionBytes)
            return HttpResponse::jsonError(400, "Too long for sys-ticon");
        if (!d.any()) return HttpResponse::jsonError(400, "Nothing to save");
        screen::setStatus("Writing details to SD card...", true);
        if (!writeDetails(id, d)) return HttpResponse::jsonError(500, "Couldn't write " + detailsPath(id));
        screen::logAction(screen::LogKind::Ok, "wrote", titleLabel(id), "Info", titleIdString(id));
        g_changed.insert(id);
        customChanged();
        return okWithChanges();
    }

    if (req.method == "DELETE") {
        bool had = false;
        if (!removeDetails(id, had)) return HttpResponse::jsonError(500, "Couldn't update " + detailsPath(id));
        if (had) {
            screen::logAction(screen::LogKind::Ok, "removed", titleLabel(id), "Info", titleIdString(id));
            g_changed.insert(id);
            customChanged();
        }
        return okWithChanges();
    }

    return HttpResponse::jsonError(405, "Method not allowed");
}

// ---- Backups ----
std::string backupJson(const backups::Info& b) {
    return "{\"id\":\"" + jsonEscape(b.id) + "\",\"date\":\"" + jsonEscape(b.date) + "\",\"titles\":" +
           std::to_string(b.titles) + ",\"bytes\":" + std::to_string(b.bytes) + "}";
}

std::string nameOfTitle(u64 id) {
    const TitleInfo* t = findTitle(id);
    return t ? t->name : "";
}

// Makes a backup and logs it. Shared by the web page and the console's Settings.
bool makeBackup(backups::Info& info, std::string& error) {
    screen::setStatus("Backing up...", true);
    bool ok = backups::create(nameOfTitle, loadSettings(), kVersion, info, error);
    if (ok) backupsChanged();
    if (ok)
        screen::logMessage(screen::LogKind::Ok, "backup",
                           std::to_string(info.titles) + (info.titles == 1 ? " Title saved" : " Titles saved"));
    screen::setIdle();
    return ok;
}

// /api/backups                    GET list, POST back up now, DELETE all
// /api/backups/<id>               DELETE one
// /api/backups/<id>/<file>        GET backup.json or an icon (for download and restore)
HttpResponse backupsRoute(const HttpRequest& req) {
    const std::string& m = req.method;
    std::string rest = req.path.size() > 12 ? req.path.substr(13) : "";
    if (rest.empty()) {
        if (m == "GET") {
            std::string j = "{\"backups\":[";
            auto all = backups::list();
            for (size_t i = 0; i < all.size(); i++) j += (i ? "," : "") + backupJson(all[i]);
            return HttpResponse::json(j + "]}");
        }
        if (m == "POST") {
            backups::Info info;
            std::string error;
            if (!makeBackup(info, error)) return HttpResponse::jsonError(error.find("No Titles") == 0 ? 400 : 500, error);
            return HttpResponse::json("{\"ok\":true,\"backup\":" + backupJson(info) + "}");
        }
        if (m == "DELETE") {
            screen::setStatus("Deleting backups...", true);
            int n = backups::removeAll();
            backupsChanged();
            if (n) screen::logMessage(screen::LogKind::Info, "deleted", std::to_string(n) + (n == 1 ? " backup" : " backups"));
            return HttpResponse::jsonOk();
        }
        return HttpResponse::jsonError(405, "Method not allowed");
    }
    // Saving a backup from a zip the web page restored: begin (backup.json), each icon, finish.
    if (rest == "import") {
        if (m != "POST") return HttpResponse::jsonError(405, "Method not allowed");
        screen::setStatus("Saving backup...", true);
        std::string id, error;
        bool already = false;
        if (!backups::importBegin(req.body, id, already, error)) return HttpResponse::jsonError(400, error);
        return HttpResponse::json("{\"id\":\"" + jsonEscape(id) + "\",\"already\":" + (already ? "true" : "false") + "}");
    }
    size_t slash = rest.find('/');
    std::string id = urlDecode(rest.substr(0, slash));
    if (!backups::validId(id)) return HttpResponse::jsonError(400, "Bad backup name");
    if (slash == std::string::npos) {
        if (m != "DELETE") return HttpResponse::jsonError(405, "Method not allowed");
        screen::setStatus("Deleting backup...", true);
        if (!backups::remove(id)) return HttpResponse::jsonError(404, "No such backup");
        backupsChanged();
        screen::logMessage(screen::LogKind::Info, "deleted", "Backup " + id);
        return HttpResponse::jsonOk();
    }
    std::string file = urlDecode(rest.substr(slash + 1)), data;
    if (m == "POST") {
        std::string error;
        screen::setStatus("Saving backup...", true);
        if (file == "finish") {
            backups::Info info;
            if (!backups::importFinish(id, info, error)) return HttpResponse::jsonError(400, error);
            backupsChanged();
            screen::logMessage(screen::LogKind::Ok, "backup",
                               std::to_string(info.titles) + (info.titles == 1 ? " Title" : " Titles") + " saved from a zip");
            return HttpResponse::json("{\"ok\":true,\"backup\":" + backupJson(info) + "}");
        }
        if (req.body.size() > kMaxIconBytes) return HttpResponse::jsonError(413, "Icon file is too large");
        if (!backups::importFile(id, file, req.body, error)) return HttpResponse::jsonError(400, error);
        return HttpResponse::jsonOk();
    }
    if (m != "GET") return HttpResponse::jsonError(405, "Method not allowed");
    if (!backups::readBackupFile(id, file, data)) return HttpResponse::jsonError(404, "Not in this backup");
    if (file == "backup.json") {
        HttpResponse r = HttpResponse::json(data);
        r.headers.push_back({"Cache-Control", "no-store"});
        return r;
    }
    return jpegResponse(std::move(data), false);
}

bool validGameId(const std::string& s) {
    return !s.empty() && s.size() < 12 && s.find_first_not_of("0123456789") == std::string::npos;
}

HttpResponse routeApi(const HttpRequest& req) {
    const std::string& p = req.path;
    const std::string& m = req.method;

    if (p == "/api/titles" && m == "GET") {
        // A rescan runs in steps on the console's rescan screen; the page polls /api/rescan.
        if (req.param("refresh") == "1") {
            if (!startRescan()) return HttpResponse::jsonError(500, "Couldn't start the rescan");
            return HttpResponse::json("{\"rescanning\":true}");
        }
        return HttpResponse::json(titlesJson());
    }

    if (p == "/api/rescan" && m == "DELETE") {
        cancelRescan();
        return HttpResponse::jsonOk();
    }

    if (p == "/api/rescan" && m == "GET") {
        RescanProgress r = rescanProgress();
        return HttpResponse::json(std::string("{\"active\":") + (r.active ? "true" : "false") + ",\"done\":" +
                                  std::to_string(r.done) + ",\"total\":" + std::to_string(r.total) + "}");
    }

    if (startsWith(p, "/api/icon/") && m == "GET") {
        u64 id;
        std::string jpeg;
        if (!parseTitleId(p.substr(10), id)) return HttpResponse::text(400, "Bad title ID");
        if (!readTitleIcon(id, jpeg)) return HttpResponse::text(404, "No icon");
        return jpegResponse(std::move(jpeg), true);
    }

    if (startsWith(p, "/api/custom-icon/")) {
        u64 id;
        if (!parseTitleId(p.substr(17), id)) return HttpResponse::jsonError(400, "Bad title ID");
        return customIcon(req, id);
    }

    if (startsWith(p, "/api/details/")) {
        u64 id;
        if (!parseTitleId(p.substr(13), id)) return HttpResponse::jsonError(400, "Bad title ID");
        return detailsRoute(req, id);
    }

    if (p == "/api/backups" || startsWith(p, "/api/backups/")) return backupsRoute(req);

    if (p == "/api/settings") {
        if (m == "GET") return HttpResponse::json(settingsJson());
        if (m == "POST") return saveSettingsRoute(req);
    }

    if (p == "/api/sgdb/search" && m == "GET") {
        std::string q = req.param("q");
        if (q.empty()) return HttpResponse::json("{\"success\":true,\"data\":[]}");
        return sgdbGet(std::string(kSgdbBase) + "/search/autocomplete/" + urlEncode(q), "Searching SteamGridDB...");
    }

    if (startsWith(p, "/api/sgdb/grids/") && m == "GET") {
        std::string gameId = p.substr(16);
        if (!validGameId(gameId)) return HttpResponse::jsonError(400, "Bad game ID");
        // SteamGridDB's grid shapes and the sizes it files under each
        std::string style = req.param("style");
        const char* dims = style == "vertical" || style == "boxart" ? "600x900"
                           : style == "galaxy"                     ? "342x482,660x930"
                           : style == "horizontal"                 ? "460x215,920x430"
                                                                   : "512x512,1024x1024";
        std::string url = std::string(kSgdbBase) + "/grids/game/" + gameId + "?dimensions=" + dims;
        return sgdbGet(url, "Loading art from SteamGridDB...");
    }

    if (p == "/api/fetch" && m == "GET") return fetchImage(req.param("url"));

    if (p == "/api/reboot" && m == "POST") {
        // Reply first; the main loop reboots once this response is sent.
        g_rebootRequested = true;
        return HttpResponse::jsonOk();
    }

    return HttpResponse::jsonError(404, "Unknown API route");
}

// Pulls the message out of {"error":"..."} for the activity log.
std::string errorMessage(const std::string& body) {
    const std::string key = "{\"error\":\"";
    if (!startsWith(body, key.c_str())) return "";
    std::string msg = body.substr(key.size());
    if (msg.size() >= 2) msg.resize(msg.size() - 2);
    std::string out;
    for (size_t i = 0; i < msg.size(); i++) {
        if (msg[i] == '\\' && i + 1 < msg.size()) i++;
        out += msg[i];
    }
    return out;
}

HttpResponse route(const HttpRequest& req) {
    HttpResponse res;
    bool api = startsWith(req.path, "/api/");
    if (api)
        res = routeApi(req);
    else if (req.method == "GET")
        res = serveStatic(req.path);
    else
        res = HttpResponse::text(405, "Method not allowed");

    // Log API failures, except "this game has no icon" lookups, which are normal.
    bool iconLookup = req.method == "GET" &&
                      (startsWith(req.path, "/api/icon/") || startsWith(req.path, "/api/custom-icon/"));
    if (api && res.status >= 400 && !iconLookup) {
        std::string msg = errorMessage(res.body);
        // The screen shows "Check log"; the file gets the message and the request.
        std::string where = req.method + " " + req.path + " " + std::to_string(res.status);
        screen::logMessage(screen::LogKind::Error, "error", msg.empty() ? where : msg + " (" + where + ")");
    }
    screen::idleSoon();  // "Ready" once the page has been quiet for a moment
    return res;
}

// ---------------------------------------------------------------------------
// Startup helpers
// ---------------------------------------------------------------------------
// Tries the saved port (if any), then 8420-8429. Returns false if none work.
bool startServer(HttpServer& server, std::string& note, std::string& failure) {
    Settings s = loadSettings();
    std::vector<int> ports;
    if (s.port > 0) ports.push_back(s.port);
    for (int i = 0; i < kFallbackPorts; i++)
        if (kDefaultPort + i != s.port) ports.push_back(kDefaultPort + i);

    std::string err;
    for (int p : ports) {
        if (server.start(p, err)) {
            int wanted = s.port > 0 ? s.port : kDefaultPort;
            if (p != wanted) note = "(port " + std::to_string(wanted) + " was busy)";
            g_activePort = p;
            return true;
        }
    }
    failure = s.port > 0 ? "Port " + std::to_string(s.port) + " and ports 8420-8429 are all in use."
                         : "Ports 8420-8429 are all in use.";
    return false;
}

// The Switch's current IP (network byte order), or 0 when there's no network.
u32 currentIp() {
    u32 ip = 0;
    if (R_FAILED(nifmGetCurrentIpAddress(&ip))) return 0;
    if (ip == htonl(INADDR_LOOPBACK) || ip == INADDR_LOOPBACK) return 0;
    return ip;
}

std::string urlFor(u32 ip, int port) {
    in_addr a{};
    a.s_addr = (in_addr_t)ip;
    char url[64];
    snprintf(url, sizeof(url), "http://%s:%d", inet_ntoa(a), port);
    return url;
}

// Watches the network about once a second. When it drops, the screen says
// "Waiting for network..."; when it comes back (or the IP changes, or the
// listener dies), the web server is reopened on the same port and the QR
// code and address are redrawn.
struct NetWatch {
    u32 ip = 0;           // address the page was last shown on
    bool up = false;
    bool everUp = false;  // to say "Connected" vs "Reconnected"
    u64 lastCheckNs = 0;
};

void showNetDown(NetWatch& nw) {
    nw.up = false;
    screen::setNetwork(false);
    screen::showAddress("", "");
    screen::setStatus("Waiting for network...", true);
}

void checkNetwork(NetWatch& nw, HttpServer& server, bool& serving, std::string& note) {
    u64 now = armTicksToNs(armGetSystemTick());
    if (now - nw.lastCheckNs < 1000000000ULL) return;
    nw.lastCheckNs = now;

    u32 ip = currentIp();
    if (ip == 0) {
        if (nw.up) {
            showNetDown(nw);
            screen::logMessage(screen::LogKind::Info, "network", "Connection lost, waiting...");
        }
        return;
    }
    bool wasDown = !nw.up, moved = ip != nw.ip, dead = !serving || server.broken();
    if (!wasDown && !moved && !dead) return;

    // Reopen the listener: after a drop the old socket is dead even if the IP is the same.
    server.stop();
    std::string failure;
    serving = server.start(g_activePort, failure) || startServer(server, note, failure);
    if (!serving) {
        screen::showError("Couldn't restart the web server.", failure);
        return;
    }
    bool first = !nw.everUp;
    nw.ip = ip;
    nw.up = nw.everUp = true;
    screen::setNetwork(true);
    screen::showAddress(urlFor(ip, g_activePort), note);
    screen::setIdle();
    if (wasDown) screen::logMessage(screen::LogKind::Ok, "network", first ? "Connected" : "Reconnected");
    else if (moved) screen::logMessage(screen::LogKind::Info, "network", "New address, QR code updated");
    else screen::logMessage(screen::LogKind::Info, "network", "Web server restarted");
}

void rebootConsole() {
    screen::showRebooting();
    svcSleepThread(500'000'000ULL);  // let the browser get its reply

    // spsm is what the HOME-menu power options use; bpc is the fallback.
    Result rc = spsmInitialize();
    if (R_SUCCEEDED(rc)) {
        rc = spsmShutdown(true);
        spsmExit();
    }
    if (R_FAILED(rc)) {
        Result rc2 = bpcInitialize();
        if (R_SUCCEEDED(rc2)) {
            rc2 = bpcRebootSystem();
            bpcExit();
        }
        char buf[80];
        snprintf(buf, sizeof(buf), "Reboot failed (0x%x / 0x%x), use HOME", rc, rc2);
        screen::showNormal();
        screen::logMessage(screen::LogKind::Error, "error", buf);
    }
}

// ---------------------------------------------------------------------------
// Console Settings (Y): Rescan, backups, web server port, Reset all Titles.
// Everything that changes or deletes something is confirmed with − (never A),
// so a stray A press can't do anything you didn't mean.
// ---------------------------------------------------------------------------
namespace ui {

enum class View { Main, Settings, Restore, Delete, Confirm, Rescan };
enum class Ask { None, Reboot, Restore, DeleteOne, DeleteAll, Reset1, Reset2 };

struct {
    View view = View::Main;
    View under = View::Main;  // what a confirmation returns to
    int sel = 0;              // Settings row
    int listSel = 0;          // backup list row
    std::string msg;          // mint message at the bottom of Settings, after an action
    Ask ask = Ask::None;
    std::string askId;        // the backup a Restore / Delete confirmation is about
    std::vector<backups::Info> list;
    int customised = 0;
    bool exit = false;
} st;

// Set up in main(): the port change restarts the web server.
HttpServer* server = nullptr;
bool* serving = nullptr;
std::string* note = nullptr;
NetWatch* nw = nullptr;

const char* const kDir = "/config/nx-title-editor/backups/";
enum Item { Rescan, BackUp, Restore, Delete, Port, Reset, ItemCount };

std::string plural(int n, const char* one, const char* many) { return std::to_string(n) + " " + (n == 1 ? one : many); }
// The console font's bullet (CP437 code 7). libnx skips bytes above 127, so the
// font's smaller middle dot (0xF9) can't be printed; code 7 is drawn as-is.
std::string dot() { return "  \x07  "; }

// Reads the backups folder / the customised Titles again, only if they changed.
void refresh() {
    if (g_backupsDirty) st.list = backups::list();
    if (g_customDirty) st.customised = (int)backups::customisedIds().size();
    g_backupsDirty = g_customDirty = false;
}

u64 totalBytes() {
    u64 t = 0;
    for (const auto& b : st.list) t += b.bytes;
    return t;
}

std::vector<std::string> hintFor(int item) {
    switch (item) {
        case Rescan: return {"Scans all installed Titles, detecting any new installs."};
        case BackUp: return {"Saves every custom icon, name, publisher and version", std::string("to ") + kDir};
        case Restore: return {std::string("Restore a backup from ") + kDir + ".", "Your current setup will be overwritten."};
        case Delete: return {std::string("Delete individual or all backups from ") + kDir};
        case Port: return {"The port the web page is served on.", "The QR code and address will update immediately. Default: 8420"};
        default: return {"Removes every custom icon, name, publisher and version."};
    }
}

void drawSettings() {
    st.view = View::Settings;
    std::string n = st.list.empty() ? "No backups" : plural((int)st.list.size(), "backup", "backups");
    std::vector<screen::MenuRow> rows = {
        {"Library", "Rescan", plural(g_stats.total, "game", "games"), false},
        {"Backups", "Back up now", st.list.empty() ? "No backups yet" : "Last: " + st.list[0].label, false},
        {"", "Restore a backup", n, false},
        {"", "Delete backups", st.list.empty() ? n : n + dot() + backups::sizeLabel(totalBytes()), true},
        {"Connection", "Web server port", std::to_string(g_activePort), false},
        {"Reset", "Reset all Titles", st.customised ? std::to_string(st.customised) + " customised" : "Nothing customised", true},
    };
    bool message = !st.msg.empty();
    screen::showMenu("Settings", "", rows, st.sel, message ? std::vector<std::string>{st.msg} : hintFor(st.sel), message,
                     {{"A", "Select"}, {"B", "Back"}});
}

void drawList(View v) {
    st.view = v;
    if (st.listSel >= (int)st.list.size()) st.listSel = std::max(0, (int)st.list.size() - 1);
    std::vector<screen::MenuRow> rows;
    for (const auto& b : st.list)
        rows.push_back({"", b.label, plural(b.titles, "Title", "Titles") + dot() + backups::sizeLabel(b.bytes), false});
    if (v == View::Restore)
        screen::showMenu("Restore a backup", "Pick a backup. Its Titles are restored exactly as they were.", rows, st.listSel, {},
                         false, {{"A", "Restore"}, {"B", "Back"}});
    else
        screen::showMenu("Delete backups", "Pick a backup to delete, or press Y to delete all of them.", rows, st.listSel, {},
                         false, {{"A", "Delete"}, {"Y", "Delete all"}, {"B", "Back"}});
}

void ask(Ask a) {
    st.under = st.view;
    st.view = View::Confirm;
    st.ask = a;
    const screen::Keys cancel = {{"B", "Cancel"}};
    auto keys = [&](const char* label) { screen::Keys k = {{"-", label}}; k.insert(k.end(), cancel.begin(), cancel.end()); return k; };
    const backups::Info* b = st.listSel < (int)st.list.size() ? &st.list[st.listSel] : nullptr;
    st.askId = b ? b->id : "";
    switch (a) {
        case Ask::Reboot: screen::showRebootConfirm((int)g_changed.size()); break;
        case Ask::Restore:
            screen::showConfirm("Restore a backup", {"R E S T O R E ?", b->label + dot() + plural(b->titles, "Title", "Titles")},
                                {"Existing customisations on these Titles will be replaced."}, keys("Restore"));
            break;
        case Ask::DeleteOne:
            screen::showConfirm("Delete backups",
                                {"D E L E T E   B A C K U P ?", b->label + dot() + plural(b->titles, "Title", "Titles")},
                                {"This backup will be permanently deleted."}, keys("Delete"));
            break;
        case Ask::DeleteAll:
            screen::showConfirm("Delete backups",
                                {"D E L E T E   A L L   B A C K U P S ?",
                                 plural((int)st.list.size(), "backup", "backups") + dot() + backups::sizeLabel(totalBytes())},
                                {std::string("Every backup in ") + kDir + " will be deleted."}, keys("Delete all"));
            break;
        case Ask::Reset1:
            screen::showConfirm("Settings", {"R E S E T   A L L   T I T L E S ?", plural(st.customised, "Title", "Titles")},
                                {"Removes every custom icon, name, publisher and version.",
                                 "Make a backup if you wish to restore your current setup."},
                                keys("Reset all"));
            break;
        case Ask::Reset2:
            screen::showConfirm("Settings", {"A R E   Y O U   S U R E ?"},
                                {"Every customisation on " + plural(st.customised, "Title", "Titles") +
                                     " will be permanently deleted.",
                                 "This can't be undone."},
                                keys("Delete everything"));
            break;
        case Ask::None: break;
    }
}

void back(View v) {
    if (v == View::Main) {
        st.view = View::Main;
        screen::showNormal();
    } else if (v == View::Settings) drawSettings();
    else drawList(v);
}

void openSettings() {
    refresh();
    st.sel = 0;
    st.msg.clear();
    drawSettings();
}

// The Switch's own number keyboard. Returns the new port, or 0 if cancelled/unavailable.
int askPort(bool& unavailable) {
    unavailable = false;
    SwkbdConfig kbd;
    if (R_FAILED(swkbdCreate(&kbd, 0))) {
        unavailable = true;
        return 0;
    }
    swkbdConfigMakePresetDefault(&kbd);
    swkbdConfigSetType(&kbd, SwkbdType_NumPad);
    swkbdConfigSetStringLenMax(&kbd, 5);
    swkbdConfigSetHeaderText(&kbd, "Web server port");
    swkbdConfigSetSubText(&kbd, "Default: 8420");
    swkbdConfigSetGuideText(&kbd, "1024 - 65535");
    std::string cur = std::to_string(g_activePort);
    swkbdConfigSetInitialText(&kbd, cur.c_str());
    char out[16] = {0};
    Result rc = swkbdShow(&kbd, out, sizeof(out));
    swkbdClose(&kbd);
    if (R_FAILED(rc) || !out[0]) return 0;
    for (const char* c = out; *c; c++)
        if (*c < '0' || *c > '9') return -1;
    return atoi(out);
}

void changePort(int port) {
    Settings s = loadSettings();
    s.port = port;
    if (!saveSettings(s)) {
        st.msg = "Couldn't save the port to the SD card.";
        return;
    }
    server->stop();
    std::string failure;
    *serving = startServer(*server, *note, failure);
    if (!*serving) {
        screen::showError("Couldn't restart the web server.", failure);
        st.msg = "The web server couldn't start. Check log.";
        return;
    }
    nw->ip = currentIp();
    if (nw->ip) screen::showAddress(urlFor(nw->ip, g_activePort), *note);
    screen::logMessage(screen::LogKind::Info, "network", "Web server restarted on " + std::to_string(g_activePort));
    st.msg = g_activePort == port ? "Port changed to " + std::to_string(port) + ". The QR code has been updated."
                                  : "Port " + std::to_string(port) + " was busy, so " + std::to_string(g_activePort) + " is used.";
}

void choose() {
    st.msg.clear();
    switch (st.sel) {
        case Rescan:
            startRescan();
            return;
        case BackUp: {
            backups::Info info;
            std::string error;
            if (makeBackup(info, error)) st.msg = "Saved " + plural(info.titles, "Title", "Titles") + " to a new backup.";
            else {
                st.msg = error == "No Titles have been customised" ? "Nothing to back up: no Titles have been customised."
                                                                    : "The backup failed. Check log.";
                if (st.msg.back() == '.' && error != "No Titles have been customised")
                    screen::logMessage(screen::LogKind::Error, "error", "Backup failed: " + error);
            }
            refresh();
            drawSettings();
            return;
        }
        case Restore:
        case Delete:
            refresh();
            if (st.list.empty()) {
                st.msg = st.sel == Restore ? "No backups to restore." : "No backups to delete.";
                drawSettings();
                return;
            }
            st.listSel = 0;
            drawList(st.sel == Restore ? View::Restore : View::Delete);
            return;
        case Port: {
            bool unavailable;
            int p = askPort(unavailable);
            if (unavailable) st.msg = "The keyboard isn't available here. Change the port from the web page.";
            else if (p < 0 || (p != 0 && (p < 1024 || p > 65535))) st.msg = "Use a port from 1024 to 65535.";
            else if (p && p != g_activePort) changePort(p);
            drawSettings();
            return;
        }
        case Reset:
            refresh();
            if (!st.customised) {
                st.msg = "Nothing to reset: no Titles have been customised.";
                drawSettings();
                return;
            }
            ask(Ask::Reset1);
            return;
    }
}

void confirmed() {
    Ask a = st.ask;
    st.ask = Ask::None;
    if (a == Ask::Reboot) {
        g_rebootRequested = true;
        return;
    }
    if (a == Ask::Reset1) {
        ask(Ask::Reset2);
        return;
    }
    if (a == Ask::Reset2) {
        screen::setStatus("Resetting...", true);
        backups::Outcome r = backups::resetAll();
        for (u64 id : r.ids) g_changed.insert(id);
        g_customDirty = true;
        screen::logMessage(screen::LogKind::Ok, "reset", plural(r.done, "Title", "Titles"));
        screen::setIdle();
        refresh();
        st.msg = "Reset " + plural(r.done, "Title", "Titles") + ". Reboot to see the changes.";
        drawSettings();
        return;
    }
    // The backup asked about (the web page may have changed the list since).
    auto it = std::find_if(st.list.begin(), st.list.end(), [](const backups::Info& i) { return i.id == st.askId; });
    if (it == st.list.end()) {
        st.msg = "That backup is no longer there.";
        drawSettings();
        return;
    }
    const backups::Info b = *it;
    if (a == Ask::Restore) {
        screen::setStatus("Restoring...", true);
        backups::Outcome r;
        std::string error;
        bool ok = backups::restore(b.id, r, error);
        for (u64 id : r.ids) g_changed.insert(id);
        g_customDirty = true;
        if (!ok) {
            screen::logMessage(screen::LogKind::Error, "error", "Restore failed: " + error);
            st.msg = "The restore failed. Check log.";
        } else {
            screen::logMessage(screen::LogKind::Ok, "restored", plural(r.done, "Title", "Titles"));
            if (r.failed) screen::logMessage(screen::LogKind::Error, "error", r.firstError);
            st.msg = "Restored " + plural(r.done, "Title", "Titles") +
                     (r.failed ? ". " + std::to_string(r.failed) + " failed, check log." : ". Reboot to see them.");
        }
        screen::setIdle();
        refresh();
        st.sel = Restore;
        drawSettings();
        return;
    }
    if (a == Ask::DeleteOne) {
        if (backups::remove(b.id)) screen::logMessage(screen::LogKind::Info, "deleted", "Backup " + b.label);
        g_backupsDirty = true;
        refresh();
        if (st.list.empty()) {
            st.sel = Delete;
            st.msg = "Backup deleted.";
            drawSettings();
        } else drawList(View::Delete);
        return;
    }
    if (a == Ask::DeleteAll) {
        int n = backups::removeAll();
        screen::logMessage(screen::LogKind::Info, "deleted", plural(n, "backup", "backups"));
        g_backupsDirty = true;
        refresh();
        st.sel = Delete;
        st.msg = "All backups deleted.";
        drawSettings();
    }
}

// ---- Rescan: a few Titles per pass of the main loop, on its own screen ----
// The old list stays in use until it finishes, so B can cancel without losing anything,
// + still exits and the web page keeps working. Started from Settings or the web page.
struct {
    std::unique_ptr<TitleScan> scan;
    bool active = false;
} rescan;

void cancelRescan() {
    rescan.scan.reset();
    rescan.active = false;
    screen::logMessage(screen::LogKind::Info, "rescan", "Cancelled");
    back(View::Main);
}

void rescanStep() {
    if (!rescan.active) return;
    bool finished = rescan.scan->step(2);
    screen::updateProgress(rescan.scan->done(), rescan.scan->total());
    if (!finished) return;
    ScanStats stats;
    rescan.scan->finish(g_titles, stats);
    g_stats = stats;
    rescan.scan.reset();
    rescan.active = false;
    g_customDirty = true;
    screen::setGamesLine(gamesSummary(g_stats, true));
    screen::logMessage(screen::LogKind::Info, "rescan", std::to_string(g_stats.total) + " games scanned");
    back(View::Main);
}

// The web page changed backups or customisations: redraw an open Settings screen.
void onWebChange() {
    if (st.view != View::Settings && st.view != View::Restore && st.view != View::Delete) return;
    refresh();
    if (st.view == View::Settings) {
        drawSettings();
        return;
    }
    if (st.list.empty()) {
        st.sel = st.view == View::Restore ? Restore : Delete;
        st.msg = st.view == View::Restore ? "No backups to restore." : "No backups to delete.";
        drawSettings();
        return;
    }
    drawList(st.view);
}

void handle(u64 down) {
    bool up = down & HidNpadButton_AnyUp, dn = down & HidNpadButton_AnyDown;
    switch (st.view) {
        case View::Main:
            if (down & HidNpadButton_Plus) st.exit = true;
            else if (down & HidNpadButton_Y) openSettings();
            else if (down & HidNpadButton_Minus) { st.under = View::Main; ask(Ask::Reboot); }
            break;
        case View::Settings:
            if (up || dn) {
                st.sel = (st.sel + (up ? ItemCount - 1 : 1)) % ItemCount;
                st.msg.clear();
                drawSettings();
            } else if (down & HidNpadButton_A) choose();
            else if (down & HidNpadButton_B) back(View::Main);
            break;
        case View::Restore:
        case View::Delete: {
            int n = (int)st.list.size();
            if ((up || dn) && n) {
                st.listSel = (st.listSel + (up ? n - 1 : 1)) % n;
                drawList(st.view);
            } else if ((down & HidNpadButton_A) && n) ask(st.view == View::Restore ? Ask::Restore : Ask::DeleteOne);
            else if ((down & HidNpadButton_Y) && st.view == View::Delete && n) ask(Ask::DeleteAll);
            else if (down & HidNpadButton_B) {
                st.sel = st.view == View::Restore ? Restore : Delete;
                drawSettings();
            }
            break;
        }
        case View::Rescan:
            if (down & HidNpadButton_Plus) st.exit = true;
            else if (down & HidNpadButton_B) cancelRescan();
            break;
        case View::Confirm:
            if (down & HidNpadButton_Minus) confirmed();
            else if (down & HidNpadButton_B) {
                st.ask = Ask::None;
                back(st.under);
            }
            break;
    }
}

}  // namespace ui

bool startRescan() {
    if (ui::rescan.active) return true;
    auto scan = std::make_unique<TitleScan>();
    Result rc = scan->begin(true);
    if (R_FAILED(rc)) {
        char buf[64];
        snprintf(buf, sizeof(buf), "Couldn't list games (0x%x)", rc);
        screen::logMessage(screen::LogKind::Error, "error", buf);
        return false;
    }
    ui::rescan.scan = std::move(scan);
    ui::rescan.active = true;
    ui::st.ask = ui::Ask::None;
    ui::st.view = ui::View::Rescan;
    screen::showProgress("Rescan", "Rescanning...", "R E S C A N N I N G", "Titles",
                         "Your current list is kept until this finishes.", 0, ui::rescan.scan->total(),
                         {{"B", "Cancel"}, {"+", "Exit"}});
    return true;
}

void cancelRescan() {
    if (ui::rescan.active) ui::cancelRescan();
}

RescanProgress rescanProgress() {
    if (!ui::rescan.active) return {false, 0, 0};
    return {true, ui::rescan.scan->done(), ui::rescan.scan->total()};
}

}  // namespace

int main(int argc, char** argv) {
    consoleInit(NULL);
    padConfigureInput(1, HidNpadStyleSet_NpadStandard);
    PadState pad;
    padInitializeDefault(&pad);

    screen::init(kVersion);

    romfsInit();
    socketInitializeDefault();
    fetchGlobalInit();
    nsInitialize();
    // Keep the console awake while the server is open.
    appletSetMediaPlaybackState(true);

    // Ask the Switch to keep the network up while the app is open, like a
    // game does. Best effort: the app still works if this is refused.
    NifmRequest netRequest{};
    bool netRequested = false;
    if (R_SUCCEEDED(nifmInitialize(NifmServiceType_User))) {
        if (R_SUCCEEDED(nifmCreateRequest(&netRequest, true))) {
            netRequested = R_SUCCEEDED(nifmRequestSubmit(&netRequest));
            if (!netRequested) nifmRequestClose(&netRequest);
        }
    }

    scan(false);
    if (int n = backups::clearUnfinishedImports())
        screen::logMessage(screen::LogKind::Info, "backup", "Removed " + std::to_string(n) + " unfinished upload(s)");

    HttpServer server(route);
    std::string note, failure;
    bool serving = startServer(server, note, failure);

    NetWatch nw;
    nw.ip = currentIp();
    if (!serving) {
        screen::showError("Couldn't start the web server.", failure);
    } else if (nw.ip == 0) {
        showNetDown(nw);  // picked up automatically once the network is back
    } else {
        nw.up = nw.everUp = true;
        screen::setNetwork(true);
        screen::showAddress(urlFor(nw.ip, g_activePort), note);
    }
    if (nw.up || !serving) screen::setIdle();
    screen::ready();
    // Read backups and customised Titles once now, so Settings opens straight away. Done
    // after the QR code is up, so the start screen appears complete straight away.
    ui::refresh();

    ui::server = &server;
    ui::serving = &serving;
    ui::note = &note;
    ui::nw = &nw;

    while (appletMainLoop()) {
        padUpdate(&pad);
        u64 down = padGetButtonsDown(&pad);
        if (down) ui::handle(down);
        if (ui::st.exit) break;

        if (serving) server.poll(ui::rescan.active ? 1 : 16);
        ui::rescanStep();
        // At most every 0.7 s: a web restore or Auto-fill changes things many times a second.
        static u64 lastWebRedraw = 0;
        u64 nowNs = armTicksToNs(armGetSystemTick());
        if (g_webChanged && nowNs - lastWebRedraw > 700000000ULL) {
            g_webChanged = false;
            lastWebRedraw = nowNs;
            ui::onWebChange();
        }
        checkNetwork(nw, server, serving, note);
        if (g_rebootRequested) {
            g_rebootRequested = false;
            server.stop();
            rebootConsole();
            serving = server.start(g_activePort, failure);  // only reached if the reboot failed
            ui::st.view = ui::View::Main;
        }
        screen::tick();
        consoleUpdate(NULL);
    }

    server.stop();
    if (netRequested) nifmRequestClose(&netRequest);
    nifmExit();
    appletSetMediaPlaybackState(false);
    nsExit();
    fetchGlobalExit();
    socketExit();
    romfsExit();
    consoleExit(NULL);
    return 0;
}
