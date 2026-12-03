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
//
// Issue #7: the Add Appliance brand field needs suggestions on every browser, so they are
// drawn by the page instead of a <datalist> (Firefox for Android shows none).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { matchSuggestions } from '../lib/suggest.js';

const BRANDS = ['AEG', 'Beko', 'Bosch', 'Gorenje', 'Hoover', 'Miele', 'Samsung', 'Siemens', 'Smeg', 'Whirlpool', 'Fisher & Paykel'];

test('prefix matches come first, then word starts, then substrings', () => {
  assert.deepEqual(matchSuggestions(BRANDS, 'S'), ['Samsung', 'Siemens', 'Smeg', 'Bosch', 'Fisher & Paykel']);
  assert.deepEqual(matchSuggestions(BRANDS, 'pay'), ['Fisher & Paykel']);
  assert.deepEqual(matchSuggestions(['Rosch', 'Bosch', 'Osram'], 'os'), ['Osram', 'Rosch', 'Bosch']);
});

test('brands past the 60th alphabetically are offered (the original #7 symptom)', () => {
  const many = Array.from({ length: 150 }, (_, i) => `Brand${String(i).padStart(3, '0')}`).concat(['Siemens']);
  assert.deepEqual(matchSuggestions(many, 'sie'), ['Siemens']);
});

test('case and accents are ignored, the stored spelling is returned', () => {
  assert.deepEqual(matchSuggestions(['Gorenje', 'Electrolux'], 'GORÉ'), ['Gorenje']);
  assert.deepEqual(matchSuggestions(['Électrolux'], 'elec'), ['Électrolux']);
});

test('empty query, no items and duplicates', () => {
  assert.deepEqual(matchSuggestions(BRANDS, ''), []);
  assert.deepEqual(matchSuggestions(BRANDS, '   '), []);
  assert.deepEqual(matchSuggestions(null, 'a'), []);
  assert.deepEqual(matchSuggestions(['Bosch', 'bosch', 'BOSCH '], 'bo'), ['Bosch']);
});

test('the limit caps the list', () => {
  const many = Array.from({ length: 50 }, (_, i) => `A${i}`);
  assert.equal(matchSuggestions(many, 'a').length, 20);
  assert.equal(matchSuggestions(many, 'a', 5).length, 5);
});

test('the brand field no longer relies on <datalist>', () => {
  const html = readFileSync(new URL('../create.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /<datalist/);
  assert.doesNotMatch(html, /id="dev-brand"[^>]*\blist=/);
});
