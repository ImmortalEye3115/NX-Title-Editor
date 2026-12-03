// NX Title Editor
// Copyright (C) 2026 ImmortalEye
// SPDX-License-Identifier: GPL-3.0-or-later

#include "backups.hpp"

#include <dirent.h>
#include <sys/stat.h>
#include <unistd.h>

#include <algorithm>
#include <cstdio>
#include <ctime>

#include "details.hpp"
#include "http.hpp"
#include "json.hpp"
#include "titles.hpp"

namespace backups {
namespace {

const char* kContents = "sdmc:/atmosphere/contents";
// A backup being uploaded from the web page has this file until its last file arrives.
const char* kImporting = "importing.json";
const char* kMonths[] = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};

bool isHex16(const std::string& s) {
    if (s.size() != 16) return false;
    for (char c : s)
        if (!isxdigit((unsigned char)c)) return false;
    return true;
}

bool exists(const std::string& path) {
    struct stat st;
    return stat(path.c_str(), &st) == 0;
}

u64 fileSize(const std::string& path) {
    struct stat st;
    return stat(path.c_str(), &st) == 0 ? (u64)st.st_size : 0;
}

std::vector<std::string> entries(const std::string& dir, bool wantDirs) {
    std::vector<std::string> out;
    DIR* d = opendir(dir.c_str());
    if (!d) return out;
    while (dirent* e = readdir(d)) {
        std::string name = e->d_name;
        if (name == "." || name == "..") continue;
        struct stat st;
        if (stat((dir + "/" + name).c_str(), &st) != 0) continue;
        if (S_ISDIR(st.st_mode) == wantDirs) out.push_back(name);
    }
    closedir(d);
    return out;
}

// Deletes a folder and everything in it.
bool removeTree(const std::string& dir) {
    bool ok = true;
    for (const auto& f : entries(dir, false)) ok = unlink((dir + "/" + f).c_str()) == 0 && ok;
    for (const auto& d : entries(dir, true)) ok = removeTree(dir + "/" + d) && ok;
    return rmdir(dir.c_str()) == 0 && ok;
}

u64 treeSize(const std::string& dir) {
    u64 total = 0;
    for (const auto& f : entries(dir, false)) total += fileSize(dir + "/" + f);
    for (const auto& d : entries(dir, true)) total += treeSize(dir + "/" + d);
    return total;
}

bool copyFile(const std::string& from, const std::string& to) {
    std::string data;
    return readFile(from, data) && writeFile(to, data);
}

TimeCalendarTime nowLocal() {
    TimeCalendarTime cal{};
    TimeCalendarAdditionalInfo info{};
    if (R_FAILED(timeToCalendarTimeWithMyRule((u64)time(nullptr), &cal, &info))) {
        time_t t = time(nullptr);
        struct tm* m = gmtime(&t);
        cal.year = m->tm_year + 1900; cal.month = m->tm_mon + 1; cal.day = m->tm_mday;
        cal.hour = m->tm_hour; cal.minute = m->tm_min; cal.second = m->tm_sec;
    }
    return cal;
}

// "2026-12-03_14-20-05" -> its parts. False if the name isn't in that form.
bool parseId(const std::string& id, int& y, int& mo, int& d, int& h, int& mi, int& s) {
    return sscanf(id.c_str(), "%4d-%2d-%2d_%2d-%2d-%2d", &y, &mo, &d, &h, &mi, &s) == 6 && mo >= 1 && mo <= 12;
}

std::string backupDir(const std::string& id) { return root() + "/" + id; }

bool readManifest(const std::string& id, JsonValue& man, std::string& error) {
    std::string text;
    if (!readFile(backupDir(id) + "/backup.json", text)) {
        error = "This backup has no backup.json";
        return false;
    }
    if (!parseJson(text, man, error) || man.type != JsonValue::Type::Object) {
        if (error.empty()) error = "backup.json isn't valid";
        error = "backup.json is damaged: " + error;
        return false;
    }
    return true;
}

void removeOurs(u64 id, bool& changed) {
    if (unlink(customIconPath(id, false).c_str()) == 0) changed = true;
    if (unlink(customIconPath(id, true).c_str()) == 0) changed = true;
    bool had = false;
    removeDetails(id, had);
    if (had) changed = true;
}

}  // namespace

std::string root() { return "sdmc:/config/nx-title-editor/backups"; }

bool validId(const std::string& id) {
    if (id.empty() || id.size() > 80 || id == "." || id == ".." || id.find("..") != std::string::npos) return false;
    for (char c : id)
        if (!(isalnum((unsigned char)c) || c == '-' || c == '_' || c == ' ' || c == '.')) return false;
    return true;
}

std::vector<u64> customisedIds() {
    std::vector<u64> out;
    for (const auto& name : entries(kContents, true)) {
        u64 id;
        if (!isHex16(name) || !parseTitleId(name, id)) continue;
        if (hasCustomIcon(id) || hasCustomIcon(id, true) || readDetails(id).any()) out.push_back(id);
    }
    std::sort(out.begin(), out.end());
    return out;
}

bool create(const std::function<std::string(u64)>& nameOf, const Settings& settings, const std::string& version,
            Info& out, std::string& error) {
    std::vector<u64> ids = customisedIds();
    if (ids.empty()) {
        error = "No Titles have been customised";
        return false;
    }
    TimeCalendarTime c = nowLocal();
    char stamp[32], iso[32];
    snprintf(stamp, sizeof(stamp), "%04d-%02d-%02d_%02d-%02d-%02d", c.year, c.month, c.day, c.hour, c.minute, c.second);
    snprintf(iso, sizeof(iso), "%04d-%02d-%02dT%02d:%02d:%02d", c.year, c.month, c.day, c.hour, c.minute, c.second);
    std::string id = stamp;
    for (int n = 2; exists(backupDir(id)); n++) id = std::string(stamp) + "-" + std::to_string(n);
    std::string dir = backupDir(id);
    if (!mkdirs(dir)) {
        error = "Couldn't create " + dir;
        return false;
    }

    std::string titles;
    u64 iconBytes = 0;
    for (u64 tid : ids) {
        std::string hex = titleIdString(tid);
        std::string to = dir + "/atmosphere/contents/" + hex;
        std::string files;
        for (bool small : {false, true}) {
            std::string from = customIconPath(tid, small);
            if (!exists(from)) continue;
            const char* name = small ? "icon174.jpg" : "icon.jpg";
            if (!mkdirs(to) || !copyFile(from, to + "/" + name)) {
                removeTree(dir);
                error = "Couldn't copy " + from;
                return false;
            }
            files += std::string(files.empty() ? "" : ",") + "\"" + name + "\"";
            iconBytes += fileSize(from);
        }
        TitleDetails d = readDetails(tid);
        std::string name = nameOf(tid);
        if (name.empty()) name = d.name.empty() ? hex : d.name;
        if (!titles.empty()) titles += ",\n";
        titles += "    {\"id\":\"" + hex + "\",\"name\":\"" + jsonEscape(name) + "\",\"custom_name\":\"" + jsonEscape(d.name) +
                  "\",\"custom_publisher\":\"" + jsonEscape(d.publisher) + "\",\"custom_version\":\"" + jsonEscape(d.version) +
                  "\",\"files\":[" + files + "]}";
    }
    std::string json = "{\n  \"app\": \"NX Title Editor\",\n  \"version\": \"" + jsonEscape(version) + "\",\n  \"created\": \"" +
                       iso + "\",\n  \"count\": " + std::to_string(ids.size()) +
                       ",\n  \"icon_bytes\": " + std::to_string(iconBytes) + ",\n  \"settings\": {\"home_shape\":\"" +
                       jsonEscape(settings.homeShape) + "\",\"all_shape\":\"" + jsonEscape(settings.allShape) +
                       "\",\"all_default\":\"" + jsonEscape(settings.allDefault) + "\"},\n  \"titles\": [\n" + titles + "\n  ]\n}\n";
    if (!writeFile(dir + "/backup.json", json)) {
        removeTree(dir);
        error = "Couldn't write backup.json";
        return false;
    }

    std::vector<Info> all = list();
    for (const auto& i : all)
        if (i.id == id) { out = i; return true; }
    out.id = id;
    out.titles = (int)ids.size();
    return true;
}

std::vector<Info> list() {
    std::vector<Info> out;
    for (const auto& id : entries(root(), true)) {
        if (!validId(id) || exists(backupDir(id) + "/" + kImporting)) continue;  // an upload still in progress
        Info info;
        info.id = id;
        JsonValue man;
        std::string err;
        bool haveMan = readManifest(id, man, err);
        bool sized = false;
        if (haveMan) {
            const JsonValue& t = man["titles"];
            info.titles = t.type == JsonValue::Type::Array ? (int)t.arr.size() : 0;
            info.date = man.string("created");
            // Backups from v1.1.0 record their icons' size, so the folder needn't be walked.
            const JsonValue& b = man["icon_bytes"];
            if (b.type == JsonValue::Type::Number && b.num >= 0) {
                info.bytes = (u64)b.num + fileSize(backupDir(id) + "/backup.json");
                sized = true;
            }
        } else {
            info.titles = (int)entries(backupDir(id) + "/atmosphere/contents", true).size();
        }
        int y, mo, d, h, mi, s;
        if (info.date.size() >= 19 && sscanf(info.date.c_str(), "%4d-%2d-%2dT%2d:%2d:%2d", &y, &mo, &d, &h, &mi, &s) == 6 &&
            mo >= 1 && mo <= 12) {
        } else if (parseId(id, y, mo, d, h, mi, s)) {
            char iso[32];
            snprintf(iso, sizeof(iso), "%04d-%02d-%02dT%02d:%02d:%02d", y, mo, d, h, mi, s);
            info.date = iso;
        } else {
            y = 0;
        }
        if (y) {
            char label[40];
            snprintf(label, sizeof(label), "%d %s %d  %02d:%02d", d, kMonths[mo - 1], y, h, mi);
            info.label = label;
        } else {
            info.label = id;
        }
        if (!sized) info.bytes = treeSize(backupDir(id));
        out.push_back(info);
    }
    // Newest first: dates sort as text; undated ones go last.
    std::sort(out.begin(), out.end(), [](const Info& a, const Info& b) {
        if (a.date != b.date) return a.date > b.date;
        return a.id > b.id;
    });
    return out;
}

bool remove(const std::string& id) { return validId(id) && exists(backupDir(id)) && removeTree(backupDir(id)); }

int removeAll() {
    int n = 0;
    for (const auto& id : entries(root(), true))
        if (validId(id) && removeTree(backupDir(id))) n++;
    return n;
}

bool readBackupFile(const std::string& id, const std::string& rel, std::string& data) {
    if (!validId(id)) return false;
    bool ok = rel == "backup.json";
    const std::string prefix = "atmosphere/contents/";
    if (!ok && rel.compare(0, prefix.size(), prefix) == 0 && rel.size() > prefix.size() + 17) {
        std::string tid = rel.substr(prefix.size(), 16), file = rel.substr(prefix.size() + 17);
        ok = isHex16(tid) && rel[prefix.size() + 16] == '/' && (file == "icon.jpg" || file == "icon174.jpg");
    }
    return ok && readFile(backupDir(id) + "/" + rel, data);
}

bool restore(const std::string& id, Outcome& result, std::string& error) {
    if (!validId(id) || !exists(backupDir(id))) {
        error = "No such backup";
        return false;
    }
    JsonValue man;
    if (!readManifest(id, man, error)) return false;
    const JsonValue& titles = man["titles"];
    if (titles.type != JsonValue::Type::Array) {
        error = "backup.json has no Titles";
        return false;
    }
    for (const JsonValue& t : titles.arr) {
        u64 tid;
        std::string hex = t.string("id");
        if (!isHex16(hex) || !parseTitleId(hex, tid)) {
            result.failed++;
            if (result.firstError.empty()) result.firstError = "Bad Title ID \"" + hex + "\" in backup.json";
            continue;
        }
        bool changed = false, ok = true;
        removeOurs(tid, changed);
        std::string dir = "sdmc:/atmosphere/contents/" + titleIdString(tid);
        const JsonValue& files = t["files"];
        if (files.type == JsonValue::Type::Array)
            for (const JsonValue& f : files.arr) {
                if (f.type != JsonValue::Type::String || (f.str != "icon.jpg" && f.str != "icon174.jpg")) continue;
                std::string from = backupDir(id) + "/atmosphere/contents/" + hex + "/" + f.str;
                if (!mkdirs(dir) || !copyFile(from, customIconPath(tid, f.str == "icon174.jpg"))) {
                    ok = false;
                    if (result.firstError.empty()) result.firstError = "Couldn't restore " + hex + "/" + f.str;
                } else {
                    changed = true;
                }
            }
        TitleDetails d;
        d.name = t.string("custom_name");
        d.publisher = t.string("custom_publisher");
        d.version = t.string("custom_version");
        if (d.name.empty() != d.publisher.empty()) d.name.clear(), d.publisher.clear();  // sys-ticon needs both
        if (d.name.size() > kMaxNameBytes || d.publisher.size() > kMaxPublisherBytes || d.version.size() > kMaxVersionBytes)
            d = TitleDetails();
        if (d.any()) {
            if (writeDetails(tid, d)) changed = true;
            else {
                ok = false;
                if (result.firstError.empty()) result.firstError = "Couldn't write " + detailsPath(tid);
            }
        }
        if (ok) result.done++;
        else result.failed++;
        if (changed) result.ids.push_back(tid);
    }
    return true;
}

Outcome resetAll() {
    Outcome r;
    for (u64 id : customisedIds()) {
        bool changed = false;
        removeOurs(id, changed);
        if (changed) {
            r.done++;
            r.ids.push_back(id);
        }
    }
    return r;
}

// ---- Saving a backup uploaded from the web page (a restore from a zip) ----
namespace {
std::vector<std::string> titleIdsOf(const JsonValue& man) {
    std::vector<std::string> ids;
    const JsonValue& t = man["titles"];
    if (t.type == JsonValue::Type::Array)
        for (const JsonValue& x : t.arr) ids.push_back(x.string("id"));
    std::sort(ids.begin(), ids.end());
    return ids;
}
}  // namespace

bool importBegin(const std::string& manifest, std::string& id, bool& already, std::string& error) {
    already = false;
    JsonValue man;
    if (!parseJson(manifest, man, error) || man.type != JsonValue::Type::Object) {
        error = "backup.json isn't valid" + (error.empty() ? "" : ": " + error);
        return false;
    }
    std::string created = man.string("created");
    int y, mo, d, h, mi, sec;
    if (created.size() < 19 || sscanf(created.c_str(), "%4d-%2d-%2dT%2d:%2d:%2d", &y, &mo, &d, &h, &mi, &sec) != 6 ||
        mo < 1 || mo > 12) {
        error = "backup.json has no creation date";
        return false;
    }
    if (man["titles"].type != JsonValue::Type::Array) {
        error = "backup.json has no Titles";
        return false;
    }
    // Already here? Same moment and the same Titles means the same backup.
    std::vector<std::string> mine = titleIdsOf(man);
    for (const auto& other : entries(root(), true)) {
        if (!validId(other) || exists(backupDir(other) + "/" + kImporting)) continue;
        JsonValue m;
        std::string e;
        if (readManifest(other, m, e) && m.string("created") == created && titleIdsOf(m) == mine) {
            already = true;
            id = other;
            return true;
        }
    }
    char stamp[32];
    snprintf(stamp, sizeof(stamp), "%04d-%02d-%02d_%02d-%02d-%02d", y, mo, d, h, mi, sec);
    id = stamp;
    for (int n = 2; exists(backupDir(id)); n++) id = std::string(stamp) + "-" + std::to_string(n);
    if (!mkdirs(backupDir(id)) || !writeFile(backupDir(id) + "/" + kImporting, manifest)) {
        removeTree(backupDir(id));
        error = "Couldn't create " + backupDir(id);
        return false;
    }
    return true;
}

bool importFile(const std::string& id, const std::string& rel, const std::string& data, std::string& error) {
    const std::string prefix = "atmosphere/contents/";
    bool ok = validId(id) && exists(backupDir(id) + "/" + kImporting) && rel.compare(0, prefix.size(), prefix) == 0 &&
              rel.size() > prefix.size() + 17 && rel[prefix.size() + 16] == '/';
    if (ok) {
        std::string tid = rel.substr(prefix.size(), 16), file = rel.substr(prefix.size() + 17);
        ok = isHex16(tid) && (file == "icon.jpg" || file == "icon174.jpg");
    }
    if (!ok) {
        error = "Not part of an upload in progress";
        return false;
    }
    std::string path = backupDir(id) + "/" + rel;
    if (!mkdirs(path.substr(0, path.rfind('/'))) || !writeFile(path, data)) {
        error = "Couldn't write " + path;
        return false;
    }
    return true;
}

bool importFinish(const std::string& id, Info& out, std::string& error) {
    std::string temp = backupDir(id) + "/" + kImporting;
    if (!validId(id) || !exists(temp)) {
        error = "Not an upload in progress";
        return false;
    }
    if (rename(temp.c_str(), (backupDir(id) + "/backup.json").c_str()) != 0) {
        error = "Couldn't finish the backup";
        return false;
    }
    for (const auto& i : list())
        if (i.id == id) { out = i; return true; }
    out.id = id;
    return true;
}

void importCancel(const std::string& id) {
    if (validId(id) && exists(backupDir(id) + "/" + kImporting)) removeTree(backupDir(id));
}

int clearUnfinishedImports() {
    int n = 0;
    for (const auto& id : entries(root(), true))
        if (validId(id) && exists(backupDir(id) + "/" + kImporting) && removeTree(backupDir(id))) n++;
    return n;
}

std::string sizeLabel(u64 bytes) {
    char buf[32];
    if (bytes >= 1024 * 1024) snprintf(buf, sizeof(buf), "%.1f MB", bytes / 1048576.0);
    else snprintf(buf, sizeof(buf), "%d KB", (int)std::max<u64>(1, (bytes + 512) / 1024));
    return buf;
}

}  // namespace backups
