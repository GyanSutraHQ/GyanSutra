import verseCounts from '../data/gitaVerseCounts.json';
import { verseVisual, visualMotifs } from '../data/gitaVisualSections';

export default function GitaPassageDiagram({ chapter, verse }) {
  const chapterNumber = Number(chapter);
  const verseNumber = Number(verse);
  const total = verseCounts[chapterNumber - 1];
  const model = verseVisual(chapterNumber, verseNumber, total);
  if (!model) return null;
  const step = 500 / (total - 1);
  const offset = (n) => 70 + (n - 1) * step;
  const point = offset(verseNumber);
  return (
    <figure className="gita-passage-diagram" lang="en">
      <svg viewBox="0 0 640 314" aria-hidden="true" focusable="false">
        <circle cx="320" cy="150" r="108" className="gita-passage-diagram__ring" />
        <circle cx="320" cy="150" r="122" className="gita-passage-diagram__ring" />
        <path className="gita-passage-diagram__motif" d={visualMotifs[model.motif]} />
        <line x1="70" x2="570" y1="265" y2="265" className="gita-passage-diagram__track" />
        <line x1={offset(model.start)} x2={offset(model.end)} y1="265" y2="265" className="gita-passage-diagram__section" />
        <circle cx={point} cy="265" r="7" className="gita-passage-diagram__point" />
        <text x="70" y="292" textAnchor="middle">1</text>
        <text x="570" y="292" textAnchor="middle">{total}</text>
      </svg>
      <figcaption>
        <small>Illustrated chapter map · Gita {chapterNumber}.{verseNumber}</small>
        <strong>{model.title}</strong>
        <span>
          {model.start === model.end
            ? `Verse ${verseNumber} of ${total} • Symbolic study illustration`
            : `Verse ${verseNumber} of ${total} • Highlighted passage: ${model.start}–${model.end}`}
        </span>
      </figcaption>
    </figure>
  );
}
