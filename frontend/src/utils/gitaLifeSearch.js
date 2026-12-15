import counts from '../data/gitaVerseCounts.json' with { type: 'json' };
import { lifeTopics } from '../data/gitaLifeTopics.js';

const scripts = ['०१२३४५६७८९', '০১২৩৪৫৬৭৮৯', '౦౧౨౩౪౫౬౭౮౯', '௦௧௨௩௪௫௬௭௮௯'];
const digits = new Map(scripts.flatMap((script) => Array.from(script, (digit, i) => [digit, String(i)])));
const unicodeDigits = (value) => Array.from(String(value).normalize('NFKC'), (c) => digits.get(c) ?? c).join('');

export const scriptureFilters = ['all', 'gita', 'ramayana', 'vishnu'];
export const scopeSearch = (filter) => scriptureFilters.includes(filter) ? filter : 'all';

export function searchUrl(query, filter) {
  const params = new URLSearchParams();
  const value = String(query).trim();
  if (value) params.set('q', value);
  if (scopeSearch(filter) !== 'all') params.set('filter', filter);
  return params.size ? `/search?${params}` : '/search';
}

export function gitaVerseUrl(chapter, verse) {
  if (!Number.isInteger(chapter) || !Number.isInteger(verse) || verse < 1 || verse > (counts[chapter - 1] ?? 0)) return null;
  return `/chapters/chapter_${chapter}?verse=${verse}`;
}

export function exactGitaReference(query) {
  const value = unicodeDigits(query).trim();
  const match = value.match(/^(?:(?:bhagavad\s+)?gita\s+)?(?:(\d{1,2})\s*[.:]\s*(\d{1,2})|chapter\s+(\d{1,2})\s*[,;]?\s*(?:and\s+)?(?:verse|shloka)\s+(\d{1,2}))$/iu);
  if (!match) return null;
  const chapter = Number(match[1] || match[3]);
  const verse = Number(match[2] || match[4]);
  return { chapter, verse, url: gitaVerseUrl(chapter, verse) };
}

export function passageLinks(passage) {
  const match = /^(\d+)\.(\d+)(?:-(\d+))?$/.exec(passage);
  if (!match) return [];
  const chapter = Number(match[1]);
  const first = Number(match[2]);
  const last = Number(match[3] || match[2]);
  if (!gitaVerseUrl(chapter, first) || !gitaVerseUrl(chapter, last) || last < first) return [];
  return Array.from({ length: last - first + 1 }, (_, i) => ({
    label: `${chapter}.${first + i}`,
    url: gitaVerseUrl(chapter, first + i),
  }));
}

const normalize = (text) => text.normalize('NFKC').toLowerCase()
  .replace(/['’]/gu, '')
  .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
  .trim();

const indexed = lifeTopics.map((topic) => ({
  topic,
  phrases: [topic.title, ...topic.aliases].map(normalize),
}));

export function findLifeTopics(query) {
  const normalized = normalize(query);
  if (!normalized) return [];
  const padded = ` ${normalized} `;
  // Safety and high-stakes contexts should not get a prescriptive editorial shortcut.
  // This is only a surfacing exclusion, not a crisis classifier.
  if (/\b(?:kill myself|end my life|want to die|hurt myself|suicide|self harm|stop my medication|partner hit me|abusive partner)\b/u.test(normalized)) return [];
  return indexed.map(({ topic, phrases }, index) => ({
    topic,
    index,
    score: Math.max(0, ...phrases.map((phrase) => {
      if (normalized === phrase) return 1000 + phrase.length;
      if (phrase.includes(' ') && padded.includes(` ${phrase} `)) return phrase.length;
      return 0;
    })),
  })).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 3).map(({ topic }) => topic);
}

const scopes = {
  'bhagavad-gita': 'gita', gita: 'gita',
  'valmiki-ramayana': 'ramayana', ramayana: 'ramayana',
  'vishnu-purana': 'vishnu', vishnu: 'vishnu',
};

export function resultScope(verse) {
  return scopes[verse.source_id] ?? scopes[verse.book] ?? scopes[String(verse.id || '').split('_')[0]] ?? null;
}

export function resultUrl(verse) {
  const source = resultScope(verse);
  if (source === 'gita') {
    return gitaVerseUrl(Number(verse.chapterNumber), Number(verse.verseNumber)) || `/verses/${encodeURIComponent(verse.id)}`;
  }
  if (source === 'vishnu') {
    const part = Number(verse.partNumber || verse.chapterNumber);
    const section = Number(verse.sectionNumber || verse.verseNumber);
    if (part > 0 && section > 0) return `/vishnu-purana/${part}/${section}`;
  }
  return `/verses/${encodeURIComponent(verse.id)}`;
}

// The checked-in corpus already uses the correct spellings. These two narrow
// corrections keep older Firestore records readable until the source is synced.
export function cleanLegacyGitaTranslation(id, text) {
  if (typeof text !== 'string') return text;
  if (id === 'bhagavad-gita_5_27') return text.replace(/\beyrow, ealising\b/gu, 'eyebrows, realising');
  if (id === 'bhagavad-gita_8_7') return text.replace(/\bdoubtessly\b/gu, 'doubtlessly');
  return text;
}
