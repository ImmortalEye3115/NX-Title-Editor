// NX Title Editor
// Copyright (C) 2026 ImmortalEye
// SPDX-License-Identifier: GPL-3.0-or-later

// A small JSON reader, enough for backup.json (objects, arrays, strings,
// numbers, true/false/null). Not a general-purpose library.
#pragma once
#include <string>
#include <utility>
#include <vector>

struct JsonValue {
    enum class Type { Null, Bool, Number, String, Array, Object } type = Type::Null;
    bool b = false;
    double num = 0;
    std::string str;
    std::vector<JsonValue> arr;
    std::vector<std::pair<std::string, JsonValue>> obj;

    // Object member lookup; returns a Null value when missing.
    const JsonValue& operator[](const char* key) const;
    std::string string(const char* key) const {  // a member's string value, or ""
        const JsonValue& v = (*this)[key];
        return v.type == Type::String ? v.str : "";
    }
};

// Parses text into out. Returns false (and an error) on malformed JSON.
bool parseJson(const std::string& text, JsonValue& out, std::string& error);
