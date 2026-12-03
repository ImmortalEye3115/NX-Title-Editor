// NX Title Editor
// Copyright (C) 2026 ImmortalEye
// SPDX-License-Identifier: GPL-3.0-or-later

#include "json.hpp"

#include <cstdlib>

namespace {

const JsonValue kNull;

struct Parser {
    const std::string& s;
    size_t i = 0;
    std::string err;
    int depth = 0;

    explicit Parser(const std::string& text) : s(text) {}

    void ws() {
        while (i < s.size() && (s[i] == ' ' || s[i] == '\t' || s[i] == '\n' || s[i] == '\r')) i++;
    }
    bool fail(const char* msg) {
        if (err.empty()) err = std::string(msg) + " at byte " + std::to_string(i);
        return false;
    }
    bool lit(const char* word) {
        size_t n = 0;
        while (word[n]) n++;
        if (s.compare(i, n, word) != 0) return fail("Unexpected text");
        i += n;
        return true;
    }
    static void utf8(std::string& out, unsigned cp) {
        if (cp < 0x80) out += (char)cp;
        else if (cp < 0x800) { out += (char)(0xC0 | (cp >> 6)); out += (char)(0x80 | (cp & 0x3F)); }
        else if (cp < 0x10000) { out += (char)(0xE0 | (cp >> 12)); out += (char)(0x80 | ((cp >> 6) & 0x3F)); out += (char)(0x80 | (cp & 0x3F)); }
        else { out += (char)(0xF0 | (cp >> 18)); out += (char)(0x80 | ((cp >> 12) & 0x3F)); out += (char)(0x80 | ((cp >> 6) & 0x3F)); out += (char)(0x80 | (cp & 0x3F)); }
    }
    bool hex4(unsigned& v) {
        if (i + 4 > s.size()) return fail("Bad \\u escape");
        v = 0;
        for (int k = 0; k < 4; k++) {
            char c = s[i++];
            v <<= 4;
            if (c >= '0' && c <= '9') v |= c - '0';
            else if (c >= 'a' && c <= 'f') v |= c - 'a' + 10;
            else if (c >= 'A' && c <= 'F') v |= c - 'A' + 10;
            else return fail("Bad \\u escape");
        }
        return true;
    }
    bool string(std::string& out) {
        if (s[i] != '"') return fail("Expected a string");
        i++;
        while (i < s.size() && s[i] != '"') {
            char c = s[i++];
            if (c != '\\') { out += c; continue; }
            if (i >= s.size()) break;
            char e = s[i++];
            switch (e) {
                case '"': out += '"'; break;
                case '\\': out += '\\'; break;
                case '/': out += '/'; break;
                case 'b': out += '\b'; break;
                case 'f': out += '\f'; break;
                case 'n': out += '\n'; break;
                case 'r': out += '\r'; break;
                case 't': out += '\t'; break;
                case 'u': {
                    unsigned cp;
                    if (!hex4(cp)) return false;
                    if (cp >= 0xD800 && cp < 0xDC00 && i + 6 <= s.size() && s[i] == '\\' && s[i + 1] == 'u') {
                        i += 2;
                        unsigned lo;
                        if (!hex4(lo)) return false;
                        cp = 0x10000 + ((cp - 0xD800) << 10) + (lo - 0xDC00);
                    }
                    utf8(out, cp);
                    break;
                }
                default: return fail("Bad escape");
            }
        }
        if (i >= s.size()) return fail("Unterminated string");
        i++;
        return true;
    }
    bool value(JsonValue& v) {
        if (++depth > 64) return fail("Too deeply nested");
        ws();
        if (i >= s.size()) return fail("Unexpected end");
        char c = s[i];
        bool ok;
        if (c == '{') {
            v.type = JsonValue::Type::Object;
            i++;
            ws();
            if (i < s.size() && s[i] == '}') { i++; depth--; return true; }
            for (;;) {
                ws();
                std::string key;
                if (i >= s.size() || !string(key)) return fail("Expected a key");
                ws();
                if (i >= s.size() || s[i] != ':') return fail("Expected ':'");
                i++;
                v.obj.push_back({key, JsonValue()});
                if (!value(v.obj.back().second)) return false;
                ws();
                if (i < s.size() && s[i] == ',') { i++; continue; }
                if (i < s.size() && s[i] == '}') { i++; break; }
                return fail("Expected ',' or '}'");
            }
            ok = true;
        } else if (c == '[') {
            v.type = JsonValue::Type::Array;
            i++;
            ws();
            if (i < s.size() && s[i] == ']') { i++; depth--; return true; }
            for (;;) {
                v.arr.emplace_back();
                if (!value(v.arr.back())) return false;
                ws();
                if (i < s.size() && s[i] == ',') { i++; continue; }
                if (i < s.size() && s[i] == ']') { i++; break; }
                return fail("Expected ',' or ']'");
            }
            ok = true;
        } else if (c == '"') {
            v.type = JsonValue::Type::String;
            ok = string(v.str);
        } else if (c == 't') { v.type = JsonValue::Type::Bool; v.b = true; ok = lit("true"); }
        else if (c == 'f') { v.type = JsonValue::Type::Bool; ok = lit("false"); }
        else if (c == 'n') { ok = lit("null"); }
        else if (c == '-' || (c >= '0' && c <= '9')) {
            const char* start = s.c_str() + i;
            char* end = nullptr;
            v.type = JsonValue::Type::Number;
            v.num = strtod(start, &end);
            if (end == start) return fail("Bad number");
            i += end - start;
            ok = true;
        } else return fail("Unexpected character");
        depth--;
        return ok;
    }
};

}  // namespace

const JsonValue& JsonValue::operator[](const char* key) const {
    if (type == Type::Object)
        for (const auto& kv : obj)
            if (kv.first == key) return kv.second;
    return kNull;
}

bool parseJson(const std::string& text, JsonValue& out, std::string& error) {
    Parser p(text);
    size_t bom = text.compare(0, 3, "\xEF\xBB\xBF") == 0 ? 3 : 0;
    p.i = bom;
    out = JsonValue();
    if (!p.value(out)) { error = p.err; return false; }
    p.ws();
    if (p.i != text.size()) { error = "Extra text after the JSON"; return false; }
    return true;
}
