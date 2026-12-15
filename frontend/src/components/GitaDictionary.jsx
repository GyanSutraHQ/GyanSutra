import { useState } from 'react';
import { Link } from 'react-router-dom';
import dictionary from '../data/gita/dictionary.json';
import { terms } from '../data/gita/terms';

const searchable = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
const glossary = terms.map(([word, sanskrit, meaning, ref]) => ({
  word, sanskrit, meaning, verses: [ref], editorial: true,
}));
const entries = [...glossary, ...dictionary.entries];

export default function GitaDictionary({ reference, initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [scope, setScope] = useState(initialQuery ? 'all' : 'verse');
  const [limit, setLimit] = useState(30);
  const needle = searchable(query.trim());
  const matches = entries.filter(entry =>
    (scope === 'all' || entry.verses.includes(reference)) &&
    searchable([entry.word, entry.sanskrit, entry.meaning].filter(Boolean).join(' ')).includes(needle));
  const search = value => { setQuery(value); setLimit(30); };
  return <section className="gita-dictionary" lang="en" aria-label="Gita dictionary">
    <h2>Understand the words</h2>
    <p>Search Sanskrit spellings, Roman spellings, or an English meaning. Each definition links to a passage where it is used.</p>
    <label className="gita-search-label">Find a word
      <input type="search" value={query} onChange={event => search(event.target.value)}
        placeholder="Try dharma, आत्मा, action…" />
    </label>
    <div className="gita-button-row" aria-label="Dictionary scope">
      {[['verse', 'This verse'], ['all', 'Whole Gita']].map(([value, label]) =>
        <button type="button" key={value} aria-pressed={scope === value}
          onClick={() => { setScope(value); setLimit(30); }}>{label}</button>)}
      {query && <button type="button" onClick={() => search('')}>Clear search</button>}
    </div>
    <p role="status">{matches.length} {matches.length === 1 ? 'entry' : 'entries'} found</p>
    {!matches.length && <p>Try a shorter spelling or search the whole Gita.</p>}
    <dl className="gita-dictionary__entries">
      {matches.slice(0, limit).map((entry, index) => <div key={entry.word + index}>
        <dt>{entry.word} {entry.sanskrit && <span lang="sa">{entry.sanskrit}</span>}</dt>
        <dd>
          <p>{entry.meaning}</p>
          <small>{entry.editorial ? 'GyanSutra study definition' : entry.compiled ? 'Compiled Sanskrit word meaning · review pending' : 'Source word meaning · gita/gita'}</small>
          <div className="gita-dictionary__references">{entry.verses.slice(0, 8).map(ref => {
            const [chapter, verse] = ref.split('.');
            return <Link key={ref} to={`/chapters/chapter_${chapter}?verse=${verse}`}>Gita {ref}</Link>;
          })}{entry.verses.length > 8 && <span>+{entry.verses.length - 8} other occurrences</span>}</div>
        </dd>
      </div>)}
    </dl>
    {matches.length > limit && <button type="button" onClick={() => setLimit(value => value + 30)}>Show more words</button>}
    <p className="gita-reader__note">Meanings depend on the passage. The glossary includes editorial explanations and the source’s contextual word meanings.</p>
    <a href={`https://github.com/gita/gita/blob/${dictionary.revision}/data/verse.json`} target="_blank" rel="noreferrer">View dictionary source ↗</a>
  </section>;
}
