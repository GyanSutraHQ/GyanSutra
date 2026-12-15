import { Link } from 'react-router-dom';
import { lifeTopics } from '../data/gitaLifeTopics';
import { passageLinks, searchUrl } from '../utils/gitaLifeSearch';

const domains = [...new Set(lifeTopics.map(({ category }) => category))];

function VerseLinks({ passages }) {
  const links = [...new Map(passages.flatMap(passageLinks).map((item) => [item.label, item])).values()];
  return <ul className="life-search__verses">
    {links.map(({ label, url }) => <li key={label}><Link to={url} aria-label={`Read Bhagavad Gita ${label}`}>{label}</Link></li>)}
  </ul>;
}

export function GitaLifeMatches({ matches }) {
  if (!matches.length) return null;
  return <section className="life-search" aria-labelledby="life-matches-heading" lang="en">
    <h2 id="life-matches-heading">Gita passages for daily life</h2>
    <p>These study connections are interpretations. Follow the links to read each passage in context.</p>
    {matches.map((topic) => <article className="life-search__match" key={topic.title}>
      <small>{topic.category}</small>
      <h3>{topic.title}</h3>
      <p>{topic.context}</p>
      <strong>Start here</strong>
      <VerseLinks passages={[topic.primary]} />
      {topic.related.length > 0 && <>
        <strong>Related verses</strong>
        <VerseLinks passages={topic.related} />
      </>}
    </article>)}
  </section>;
}

export function GitaLifeBrowse({ filter }) {
  return <section className="life-search" aria-labelledby="life-topics-heading" lang="en">
    <h2 id="life-topics-heading">Explore the Gita by life situation</h2>
    <p>Start with a situation, then read the verses behind it. Search also recognizes selected Hindi and Hinglish phrases.</p>
    <div className="life-search__domains">
      {domains.map((category) => <details key={category}>
        <summary>{category}</summary>
        <ul>
          {lifeTopics.filter((topic) => topic.category === category).map((topic) => (
            <li key={topic.title}><Link to={searchUrl(topic.title, filter)}>{topic.title}</Link></li>
          ))}
        </ul>
      </details>)}
    </div>
  </section>;
}
