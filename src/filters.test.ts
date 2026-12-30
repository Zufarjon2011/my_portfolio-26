import assert from 'node:assert/strict';
import test from 'node:test';
import { PROJECTS } from './data';
import { filterAndSortProjects, toggleSavedId, validateContactForm } from './filters';

test('filterAndSortProjects filters by keyword and track', () => {
  const bankOnly = filterAndSortProjects(
    PROJECTS,
    { query: 'bank', tracks: [], savedOnly: false, sortCol: 'code', sortDir: 'asc', openId: null },
    [],
    'en'
  );
  assert.equal(bankOnly.length, 1);
  assert.equal(bankOnly[0].id, 'java-bank');

  const botsOnly = filterAndSortProjects(
    PROJECTS,
    { query: '', tracks: ['bots'], savedOnly: false, sortCol: 'title', sortDir: 'asc', openId: null },
    [],
    'en'
  );
  assert.equal(botsOnly.length, 3);
  assert.equal(botsOnly[0].title, 'GGaming Bot');
});

test('toggleSavedId adds and removes bookmarks cleanly', () => {
  const added = toggleSavedId([], 'java-bank');
  assert.deepEqual(added, ['java-bank']);
  const removed = toggleSavedId(added, 'java-bank');
  assert.deepEqual(removed, []);
});

test('validateContactForm rejects empty input and formats valid message', () => {
  const bad = validateContactForm('', 'General', 'hi');
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.message);

  const ok = validateContactForm('Alex', 'Java Backend', 'Would love to collaborate on Spring Boot.');
  assert.equal(ok.valid, true);
  assert.match(ok.formattedMessage, /Hi Zufarjon, I'm Alex\./);
});
