import { Fragment } from 'react';
import { terms } from '../data/gita/terms';
import { readingParagraphs } from '../utils/readableText';

const aliases = terms.flatMap(([label]) => label.split(' / ').map(word => ({ word, label })))
  .sort((a, b) => b.word.length - a.word.length);
const expression = new RegExp(`\\b(${aliases.map(item => item.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi');
const labels = new Map(aliases.map(item => [item.word.toLowerCase(), item.label]));

export default function GitaReadingText({ text, onWord }) {
  return <div className="gita-reading-text" lang="en">
    {readingParagraphs(text).map((paragraph, index) => <p key={index}>
      {paragraph.split(expression).map((part, position) => labels.has(part.toLowerCase())
        ? <button className="gita-inline-word" type="button" key={position}
            aria-label={`Look up ${part}`} onClick={() => onWord(labels.get(part.toLowerCase()))}>{part}</button>
        : <Fragment key={position}>{part}</Fragment>)}
    </p>)}
  </div>;
}
