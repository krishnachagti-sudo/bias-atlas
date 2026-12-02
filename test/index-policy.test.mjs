import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeIndexPolicy, applyNoindex } from '../build/index-policy.mjs';

const policy = JSON.parse(readFileSync(new URL('../src/data/index-policy.json', import.meta.url)));
const noindexed = makeIndexPolicy(policy);

test('templated compare and named-by pages are noindexed; hubs and bias pages are not', () => {
  assert.equal(noindexed('compare/backfire-effect-vs-illusory-truth-effect/'), true);
  assert.equal(noindexed('named-by/amos-tversky/'), true);
  assert.equal(noindexed('compare/'), false);
  assert.equal(noindexed('named-by/'), false);
  assert.equal(noindexed('bias/halo-effect/'), false);
  assert.equal(noindexed('wild/'), false);
});

test('compare pages with real search demand stay indexed', () => {
  for (const k of policy.keep) assert.equal(noindexed(k), false, k);
  assert.ok(policy.keep.includes('compare/halo-effect-vs-horn-effect/'));
});

test('applyNoindex swaps the robots directive', () => {
  assert.match(applyNoindex('<meta name="robots" content="index, follow">'), /content="noindex, follow"/);
});
