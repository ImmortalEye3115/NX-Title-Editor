// NX Title Editor
// Copyright (C) 2026 ImmortalEye
// SPDX-License-Identifier: GPL-3.0-or-later

// Backups of what this app writes (icon.jpg, icon174.jpg and the
// [override_nacp] section of config.ini), shared by the web page and the
// console's Settings screen. Each backup is a folder:
//
//   sdmc:/config/nx-title-editor/backups/<id>/backup.json
//   sdmc:/config/nx-title-editor/backups/<id>/atmosphere/contents/<TitleID>/icon.jpg
//   sdmc:/config/nx-title-editor/backups/<id>/atmosphere/contents/<TitleID>/icon174.jpg
//
// backup.json lists each Title with its name, publisher and version. The
// web page downloads this same layout as a zip.
#pragma once
#include <switch.h>

#include <functional>
#include <string>
#include <vector>

#include "storage.hpp"

namespace backups {

struct Info {
    std::string id;     // folder name, e.g. 2026-12-03_14-20-05
    std::string date;   // local time, "2026-12-03T14:20:05" (no zone: the browser reads it as local)
    std::string label;  // for the console, "3 Dec 2026  14:20"
    int titles = 0;
    u64 bytes = 0;
};

struct Outcome {
    int done = 0;
    int failed = 0;
    std::vector<u64> ids;  // Titles that changed (they need a reboot to show)
    std::string firstError;
};

std::string root();
bool validId(const std::string& id);

// Every Title folder in /atmosphere/contents/ with something this app wrote.
std::vector<u64> customisedIds();

// nameOf gives a Title's name (the installed name, or "" if it isn't installed).
bool create(const std::function<std::string(u64)>& nameOf, const Settings& settings, const std::string& version,
            Info& out, std::string& error);
std::vector<Info> list();  // newest first
bool remove(const std::string& id);
int removeAll();

// A file inside a backup, for the web page: "backup.json" or
// "atmosphere/contents/<TitleID>/icon.jpg" (or icon174.jpg). Anything else is refused.
bool readBackupFile(const std::string& id, const std::string& rel, std::string& data);

// Puts every Title in the backup back exactly as it was backed up.
bool restore(const std::string& id, Outcome& result, std::string& error);

// Removes this app's files from every Title (other mods are left alone).
Outcome resetAll();

// Saving a backup uploaded from the web page, in three steps: begin with its backup.json
// (already=true and id set when the same backup is on the Switch: same "created" moment
// and the same Titles), then each icon file, then finish. Until it's finished the folder
// holds importing.json and isn't listed; unfinished uploads are cleared at start-up.
bool importBegin(const std::string& manifest, std::string& id, bool& already, std::string& error);
bool importFile(const std::string& id, const std::string& rel, const std::string& data, std::string& error);
bool importFinish(const std::string& id, Info& out, std::string& error);
void importCancel(const std::string& id);
int clearUnfinishedImports();

std::string sizeLabel(u64 bytes);  // "4.6 MB", "37 KB"

}  // namespace backups
