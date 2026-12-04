// WashData Store - community library for WashData appliance power-cycle profiles.
// Copyright (C) 2026 Lukas Bandura
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as published
// by the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// GNU Affero General Public License for more details.
//
// You should have received a copy of the GNU Affero General Public License
// along with this program. If not, see <https://www.gnu.org/licenses/>.
// Names and descriptions in the store are written in English: printable ASCII plus '°'.
// The Firestore rules enforce the same on every new brand, appliance, program and comment;
// the Home Assistant integration has the same rule (store_client.english_name), and both
// are tested against test/fixtures/store_id_vectors.json ("english").
//
// cleanEnglish only converts what phone keyboards insert on their own and what leaves the
// store id unchanged (curly quotes, dashes, odd spaces, the ellipsis, '℃'); anything else
// outside the rule is refused, so a name never moves to another id by being cleaned.

const CLEAN = [
  [/[\u2018\u2019\u201A\u201B\u2032]/g, "'"],
  [/[\u201C\u201D\u201E\u201F\u2033]/g, '"'],
  [/[\u2010-\u2015\u2212]/g, '-'],
  [/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, ' '],
  [/\u2026/g, '...'],
  [/\u2103/g, '\u00B0C'],
];
const NAME_CHARS = /^[ -~\u00B0]*$/;
const TEXT_CHARS = /^[ -~\u00B0\t\r\n]*$/;
// Trim ASCII whitespace only: String.trim and Python's str.strip disagree on other characters,
// and those are refused anyway.
const trimAscii = (t) => t.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, '');

export function cleanEnglish(s) {
  let t = String(s == null ? '' : s);
  for (const [re, to] of CLEAN) t = t.replace(re, to);
  return t;
}

// Cleaned and trimmed, not checked: what an existing entry is looked up by.
export function cleanName(s) {
  return trimAscii(cleanEnglish(s));
}

// The cleaned, trimmed name, or null when it is empty, longer than `max`, has no letter or
// digit, or holds a character outside the rule.
export function englishName(s, max) {
  const t = trimAscii(cleanEnglish(s));
  return t && t.length <= max && NAME_CHARS.test(t) && /[A-Za-z0-9]/.test(t) ? t : null;
}

// The cleaned, trimmed text (empty allowed), or null when it is too long or has a character
// outside the rule.
export function englishText(s, max) {
  const t = trimAscii(cleanEnglish(s));
  return t.length <= max && TEXT_CHARS.test(t) ? t : null;
}

export function notEnglishMessage(what, max) {
  return `${what} must be in English: letters A-Z, digits and ordinary punctuation, at most ${max} characters.`;
}
