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
// English-only names and texts (item 751). The vectors are shared with the Home Assistant
// integration (store_client.english_name / english_text).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cleanName, englishName, englishText } from '../lib/english.js';
import { normalizeToken } from '../lib/ids.js';

const V = JSON.parse(readFileSync(new URL('./fixtures/store_id_vectors.json', import.meta.url), 'utf8')).english;

test('names follow the shared vectors, and cleaning never changes the id', () => {
  for (const [raw, clean] of Object.entries(V.names)) {
    assert.equal(englishName(raw, 60), clean, JSON.stringify(raw));
    if (clean != null) assert.equal(normalizeToken(clean), normalizeToken(raw), JSON.stringify(raw));
  }
});

test('texts follow the shared vectors', () => {
  for (const [raw, clean] of Object.entries(V.texts)) assert.equal(englishText(raw, 1000), clean, JSON.stringify(raw));
});

test('cleanName only cleans and trims, so an existing entry is still found', () => {
  assert.equal(cleanName('  Feinwäsche '), 'Feinwäsche');
  assert.equal(cleanName('De’Longhi'), "De'Longhi");
});
