import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { comparePage, NOTE_MIN, noteWords } from '../src/templates/compare.mjs';

const dir = new URL('../src/data/compare-notes/', import.meta.url);
const notes = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => [f, JSON.parse(readFileSync(new URL(f, dir), 'utf8'))]) : [];
const wc = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;

test('every compare note meets the substance bar', () => {
  for (const [f, n] of notes) {
    const aw = wc(n.answer);
    assert.ok(aw >= NOTE_MIN.answer[0] && aw <= NOTE_MIN.answer[1], `${f}: answer ${aw} words`);
    assert.ok(Array.isArray(n.difference) && n.difference.length >= 2, `${f}: 2+ difference paragraphs`);
    assert.ok(wc(n.case) >= NOTE_MIN.case, `${f}: case under ${NOTE_MIN.case} words`);
    assert.ok(n.study && n.study.text && n.study.source, `${f}: study with a source id`);
    assert.ok(n.confusion && n.test && n.test.q && n.test.a, `${f}: confusion and test`);
    assert.ok((n.faqs || []).length >= NOTE_MIN.faqs, `${f}: faqs`);
    assert.ok((n.sources || []).length >= NOTE_MIN.sources, `${f}: sources`);
    for (const s of n.sources) assert.ok(s.id && /^https?:\/\//.test(s.url) && s.text && s.supports && /^\d{4}-\d{2}-\d{2}$/.test(s.checked), `${f}: source ${s.id} incomplete`);
    assert.ok(n.sources.some((s) => s.id === n.study.source), `${f}: study source id not in sources`);
    assert.ok(noteWords(n) >= NOTE_MIN.words, `${f}: ${noteWords(n)} own words, need ${NOTE_MIN.words}`);
    assert.doesNotMatch(JSON.stringify(n), /—/, `${f}: no em dashes`);
  }
});

const A = { slug: 'halo-effect', name: 'Halo effect', statement: 'One good trait colours the rest.', replication: { state: 'replicated' }, category: 'social' };
const B = { slug: 'horn-effect', name: 'Horn effect', statement: 'One bad trait colours the rest.', replication: { state: 'replicated' }, category: 'social' };
const pair = { a: A, b: B, why: ['x'], slug: 'compare/halo-effect-vs-horn-effect/' };

test('a pair without a note says it is quoted only; with a note it leads with the note', () => {
  const plain = comparePage(pair, { base: '/biases/', entries: [A, B] });
  assert.match(plain, /Nothing on this page is written about the pair/);
  assert.doesNotMatch(plain, /cmp-note/);
  const note = { answer: 'w '.repeat(45).trim(), difference: ['p1', 'p2'], case: 'c', study: { text: 'st', source: 's1' }, confusion: 'cf', test: { q: 'Q?', a: 'A.' }, faqs: [{ q: 'F1?', a: 'a1' }, { q: 'F2?', a: 'a2' }], sources: [{ id: 's1', url: 'https://example.com', text: 't', supports: 'x', checked: '2026-12-02' }] };
  const thick = comparePage(pair, { base: '/biases/', entries: [A, B], note });
  assert.match(thick, /class="cmp-note"/);
  assert.match(thick, /Our note on the pair first/);
  assert.match(thick, /href="https:\/\/example.com"/);
  assert.match(thick, /F1\?/);
});
