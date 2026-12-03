// NX Title Editor
// Copyright (C) 2026 ImmortalEye
// SPDX-License-Identifier: GPL-3.0-or-later

#pragma once
// The Switch-side terminal screen (80x45 cells of 16x16 px).
//
//  rows 1-3  [bar] NX Title Editor v0.6.3                    Ready  |
//  row 6+    [QR code]   A title editor powered by icon sysmodules
//
//                        Network connected
//
//                        76 games (from cache)   <- progress bar while scanning
//
//                        Activity
//                        [band] Time   Action    Title             Item
//                               00:05  wrote     Balatro           Home
//            Open on your phone or PC            (one entry every other row)
//            http://192.168.1.42:8420
//  rows 43-45 [bar] [A] Full rescan   [-] Reboot   [+] Exit
//
// No ASCII lines: the console font is heavy and its line characters don't
// join, so bars and bands are solid background colour.
// Pressing - swaps in a full-screen reboot confirmation (header kept).
// The spinner only moves while the main loop runs, so a frozen spinner next
// to a job label means "busy with this", and a frozen "Ready" means a hang.

#include <string>
#include <utility>
#include <vector>

namespace screen {

enum class LogKind { Ok, Error, Info };
enum class Mode { Normal, Menu, Confirm, Progress, Rebooting };

// A row in a console menu or list. Rows with a group start a new group with that heading.
struct MenuRow {
    std::string group;
    std::string label;
    std::string value;  // right-aligned, grey
    bool danger = false;
};
using Keys = std::vector<std::pair<std::string, std::string>>;  // footer chips: {"A", "Select"}

void init(const char* version);
// Start-up is done: show the screen (it's held back until now so it appears complete).
void ready();
void showAddress(const std::string& url, const std::string& note);
void showError(const std::string& line1, const std::string& line2 = "");

// Status next to the spinner. busy=true (orange) for jobs, false (white)
// for states waiting on you.
void setStatus(const std::string& status, bool busy);
// Back to the resting status: "Ready", or the progress screen's own job ("Rescanning...").
void setIdle();
// The same, 1.5 s from now unless another job starts first. Web requests use this, so
// a burst of them (Auto-fill) shows one steady status instead of flickering to "Ready".
void idleSoon();
// Advances the spinner if enough time has passed. Call often.
void tick();

void setGamesLine(const std::string& line);
void progress(int done, int total);  // draws the bar on the games line and ticks

// A table row: Time | Action | Title | Item (Home, Apps, Both or Info)
void logAction(LogKind kind, const std::string& action, const std::string& title, const std::string& item,
               const std::string& titleId = "");
// A row whose message spans the Title and Item columns (rescan, errors...).
// Every row is also written to sdmc:/config/nx-title-editor/log.txt; error rows
// show "Check log" on screen and the full message only in the file.
void logMessage(LogKind kind, const std::string& action, const std::string& message);
// Writes a row to log.txt only (the screen row was merged with the one before).
void logFileOnly(const std::string& action, const std::string& title, const std::string& item,
                 const std::string& titleId = "");
// Changes the Item column of the newest row (used to merge Home + Apps into Both).
void setLastIcon(const std::string& item);
// Increases by one every time a row is added.
unsigned logCount();

// "Network connected" (green) or "Waiting for network..." (orange).
void setNetwork(bool ok);

Mode mode();
// Subtitle: "N Change(s) will be visible after a reboot.", none when there are no changes.
void showRebootConfirm(int changes);
// A list screen (Settings, or a list of backups). intro: grey line above the rows (lists);
// hint: grey lines near the bottom, or a mint message when hintIsMessage.
void showMenu(const std::string& title, const std::string& intro, const std::vector<MenuRow>& rows, int sel,
              const std::vector<std::string>& hint, bool hintIsMessage, const Keys& keys);
// Red band confirmation: band holds 1-2 lines (the first is the big spaced-out question).
void showConfirm(const std::string& title, const std::vector<std::string>& band, const std::vector<std::string>& sub,
                 const Keys& keys);
void showNormal();
// A full-screen progress view (a rescan): heading, bar, "34 of 77 Titles", an optional
// grey note and footer keys. The header status stays on `status` until it's left.
void showProgress(const std::string& title, const std::string& status, const std::string& heading, const std::string& unit,
                  const std::string& note, int done, int total, const Keys& keys);
void updateProgress(int done, int total);
void showRebooting();

// Keeps printable ASCII only (the console font can't show ™, ®, CJK...).
std::string ascii(const std::string& s);

}  // namespace screen
