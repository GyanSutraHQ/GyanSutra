import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { lifeTopics } from '../data/gitaLifeTopics.js';
import counts from '../data/gitaVerseCounts.json' with { type: 'json' };
import { verseVisual, visualSections, visualMotifs } from '../data/gitaVisualSections.js';
import {
  cleanLegacyGitaTranslation, exactGitaReference, findLifeTopics, gitaVerseUrl, passageLinks, resultScope, resultUrl, searchUrl,
} from './gitaLifeSearch.js';

test('chapter mapping covers every versioned Gita verse without gaps', () => {
  const corpus = JSON.parse(readFileSync(new URL('../../../backend/data/gita.json', import.meta.url), 'utf8'));
  assert.equal(corpus.length, 701);
  assert.equal(counts.reduce((sum, count) => sum + count, 0), 701);
  const seen = new Set();
  for (const { chapter_number: chapter, verse_number: verse } of corpus) {
    const item = verseVisual(chapter, verse, counts[chapter - 1]);
    assert.ok(item && visualMotifs[item.motif]);
    assert.ok(verse >= item.start && verse <= item.end);
    seen.add(gitaVerseUrl(chapter, verse));
  }
  assert.equal(seen.size, corpus.length);
  for (const [i, sections] of visualSections.entries()) {
    assert.equal(sections[0][0], 1);
    assert.ok(sections.every(([start], n) => start <= counts[i] && (n === 0 || start > sections[n - 1][0])));
  }
});

test('every topic maps to valid edition coordinates and resolves from its title', () => {
  for (const topic of lifeTopics) {
    assert.equal(findLifeTopics(topic.title)[0], topic);
    assert.ok(topic.context.length > 30);
    for (const passage of [topic.primary, ...topic.related]) {
      const links = passageLinks(passage);
      assert.ok(links.length, `${topic.title}: ${passage}`);
      assert.equal(new Set(links.map(({ url }) => url)).size, links.length);
    }
  }
  assert.deepEqual(passageLinks('13.34-35').map(({ label }) => label), ['13.34', '13.35']);
  assert.equal(findLifeTopics('field and knower')[0].primary, '13.2-3');
});

test('direct references route exactly, including supported Indic digit scripts', () => {
  for (const query of ['2:47', '2.47', 'Gita 2.47', 'Bhagavad Gita chapter 2 verse 47', '२.४७', '২.৪৭', '౨.౪౭', '௨.௪௭']) {
    assert.equal(exactGitaReference(query).url, '/chapters/chapter_2?verse=47');
  }
  assert.equal(exactGitaReference('13.36').url, null);
  assert.equal(exactGitaReference('2.00').url, null);
  assert.equal(exactGitaReference('how is 2.47 applied?'), null);
});

test('curated query leads are precise and unsupported phrases do not invent matches', () => {
  for (const [query, passage] of [
    ['I keep losing focus while studying', '6.26'], ['exam ka result', '2.47-48'],
    ['गुस्सा', '2.62-63'], ['i lost my parent', '2.11-13'], ['i lost my job', '2.47'],
    ['mann bhatakta hai', '6.26'], ['पढ़ाई में ध्यान नहीं लगता', '6.26'],
  ]) assert.equal(findLifeTopics(query)[0].primary, passage);
  assert.deepEqual(findLifeTopics('how do i replace my bike tire'), []);
  assert.deepEqual(findLifeTopics('I want to die and I feel overwhelmed'), []);
});

test('search URLs preserve filters and distinguish scripture-specific destinations', () => {
  assert.equal(searchUrl('focus while studying', 'gita'), '/search?q=focus+while+studying&filter=gita');
  assert.equal(searchUrl('', 'vishnu'), '/search?filter=vishnu');
  assert.equal(resultScope({ id: 'valmiki-ramayana_1_1_1' }), 'ramayana');
  assert.equal(resultScope({ id: 'unrecognized_1_1' }), null);
  const verse = { id: 'vishnu-purana_2_7', source_id: 'vishnu-purana', partNumber: 2, sectionNumber: 7 };
  assert.equal(resultScope(verse), 'vishnu');
  assert.equal(resultUrl(verse), '/vishnu-purana/2/7');
});

test('legacy display corrections are limited to the two matching Gita IDs', () => {
  assert.equal(cleanLegacyGitaTranslation('bhagavad-gita_5_27', 'eyrow, ealising'), 'eyebrows, realising');
  assert.equal(cleanLegacyGitaTranslation('bhagavad-gita_8_7', 'doubtessly'), 'doubtlessly');
  assert.equal(cleanLegacyGitaTranslation('bhagavad-gita_8_8', 'doubtessly'), 'doubtessly');
});
