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
// Text-input suggestions drawn by the page, not by the browser. A <datalist> shows nothing
// on Firefox for Android (Mozilla bug 1535985), so the brand field there had no
// autocomplete at all (issue #7). matchSuggestions is pure (node tests import it);
// attachSuggest wires an ARIA combobox onto an input and touches the DOM only when called.

// Case- and accent-insensitive key: "Gorenje" and "gorénje" compare equal.
function fold(s) {
  return String(s == null ? '' : s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').trim();
}

// Items containing the query: those that start with it first, then those with a word that
// starts with it, then any other substring hit; each group keeps the items' own order.
// Duplicates (by folded key) are dropped. An empty query matches nothing.
export function matchSuggestions(items, query, limit = 20) {
  const q = fold(query);
  if (!q) return [];
  const groups = [[], [], []];
  const seen = new Set();
  for (const item of items || []) {
    const key = fold(item);
    if (!key || seen.has(key)) continue;
    const at = key.indexOf(q);
    if (at < 0) continue;
    seen.add(key);
    groups[at === 0 ? 0 : /[^\p{L}\p{N}]/u.test(key[at - 1]) ? 1 : 2].push(item);
  }
  return groups.flat().slice(0, limit);
}

let _seq = 0;

// Turn `input` into a combobox over the strings getItems() returns at the time of typing, so
// a list that loads late still works. Arrow keys move, Enter or a tap picks, Escape closes.
export function attachSuggest(input, getItems, { limit = 20 } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'suggest-wrap';
  input.parentNode.insertBefore(wrap, input);
  wrap.appendChild(input);
  const list = document.createElement('ul');
  list.className = 'suggest-list';
  list.id = `suggest-${++_seq}`;
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  wrap.appendChild(list);

  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', list.id);
  input.setAttribute('aria-expanded', 'false');

  let shown = [];
  let active = -1;

  function setActive(i) {
    active = i;
    [...list.children].forEach((li, n) => li.setAttribute('aria-selected', String(n === i)));
    if (i >= 0) {
      const li = list.children[i];
      input.setAttribute('aria-activedescendant', li.id);
      li.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }
  function close() {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    shown = [];
    setActive(-1);
  }
  function render() {
    const value = input.value;
    shown = matchSuggestions(getItems(), value, limit);
    // Nothing to offer once the field already holds the only match.
    if (!shown.length || (shown.length === 1 && fold(shown[0]) === fold(value))) { close(); return; }
    list.replaceChildren(...shown.map((text, n) => {
      const li = document.createElement('li');
      li.id = `${list.id}-${n}`;
      li.setAttribute('role', 'option');
      li.textContent = text;
      return li;
    }));
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    setActive(-1);
  }
  function pick(i) {
    input.value = shown[i];
    close();
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  input.addEventListener('input', render);
  input.addEventListener('blur', close);
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      if (list.hidden) { render(); if (list.hidden) return; }
      ev.preventDefault();
      // Cycles through the options and back to the typed text (-1).
      let next = active + (ev.key === 'ArrowDown' ? 1 : -1);
      if (next >= shown.length) next = -1;
      else if (next < -1) next = shown.length - 1;
      setActive(next);
    } else if (ev.key === 'Enter' && !list.hidden && active >= 0) {
      ev.preventDefault();
      pick(active);
    } else if (ev.key === 'Escape' && !list.hidden) {
      ev.preventDefault();
      close();
    }
  });
  // mousedown would move focus off the input (blur closes the list before the click lands).
  list.addEventListener('mousedown', (ev) => ev.preventDefault());
  list.addEventListener('click', (ev) => {
    const li = ev.target.closest('li[role="option"]');
    if (li) pick([...list.children].indexOf(li));
  });
  return { refresh: () => { if (document.activeElement === input) render(); } };
}
