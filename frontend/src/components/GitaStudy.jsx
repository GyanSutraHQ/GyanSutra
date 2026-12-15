import { useState } from 'react';
import { Link } from 'react-router-dom';
import './GitaStudy.css';
import GitaPassageDiagram from './GitaPassageDiagram';
import chapterPassages from '../data/gita/chapterPassages.json';
import { modernizeEnglish } from '../utils/modernEnglish';

const studies = [
  {
    chapter: 2, verse: 58, art: 'tortoise', title: 'The tortoise draws inward',
    alt: 'A tortoise drawing its limbs close to its shell.',
    observation: 'A tortoise can draw its limbs back into its shell.',
    teaching: 'Krishna uses this movement to describe someone who can draw the senses away from their objects. He connects that capacity with steady wisdom.',
    question: 'What is the difference between noticing something attractive and letting it direct your attention?',
  },
  {
    chapter: 5, verse: 10, art: 'lotus-leaf', title: 'Water on a lotus leaf',
    alt: 'A bead of water resting on the green surface of a lotus leaf.',
    observation: 'Water touches the leaf and beads on its surface.',
    teaching: 'The leaf illustrates a person who continues to act, offers those actions to Brahman, and gives up attachment. Krishna says such a person remains untouched by sin.',
    question: 'Which words in the translation tell you that the person is still actively engaged?',
  },
  {
    chapter: 6, verse: 19, art: 'lamp', title: 'A flame in still air',
    alt: 'An upright flame burning in a small clay lamp sheltered from the wind.',
    observation: 'In a sheltered place, the flame burns steadily.',
    teaching: 'The steady flame gives a visible shape to the attention of a yogi whose mind is disciplined in meditation on the Self.',
    question: 'Which quality of the flame is being compared with the meditating mind?',
  },{"chapter": 2, "verse": 22, "art": "clothes", "title": "Changing worn clothes", "alt": "Two folded garments, one worn and one fresh.", "observation": "A person puts aside worn clothes and takes up fresh clothes.", "teaching": "Krishna compares this with the enduring self leaving one body and taking another.", "question": "What remains through the change in this comparison?"},
{"chapter": 2, "verse": 70, "art": "ocean", "title": "Rivers entering the ocean", "alt": "Rivers flowing into a broad, calm ocean.", "observation": "Water continues to enter a vast ocean.", "teaching": "Krishna compares the ocean with a person who receives desires while remaining steady. The comparison describes peace amid experience.", "question": "What does the ocean help you picture about steadiness?"},
{"chapter": 4, "verse": 37, "art": "fire", "title": "The fire of understanding", "alt": "Logs burning down to glowing embers and ash.", "observation": "Fire transforms wood into ash.", "teaching": "Krishna uses fire to describe the power of knowledge to release a person from the binding effects of action.", "question": "What change does the fire represent?"},
{"chapter": 7, "verse": 7, "art": "gems", "title": "Gems held by a thread", "alt": "Gems connected by a visible thread.", "observation": "Each bead is distinct, and a thread holds the strand together.", "teaching": "Krishna compares himself with the thread on which everything is strung.", "question": "What role does the thread play even when you notice the gems first?"},
{"chapter": 9, "verse": 26, "art": "offering", "title": "A simple gift, offered with love", "alt": "A leaf, a flower, a fruit, and a small cup of water on a plate.", "observation": "The gifts are simple and available in everyday life.", "teaching": "Krishna says he accepts a leaf, flower, fruit, or water offered with devotion. The verse emphasizes the care and dedication of the offering.", "question": "Which words describe how the gift is offered?"},
{"chapter": 15, "verse": 1, "art": "tree", "title": "The tree with roots above", "alt": "A symbolic peepul tree with roots above and branches below.", "observation": "This tree reverses the familiar direction of roots and branches.", "teaching": "The verse describes an enduring tree with roots above, branches below, and sacred hymns as leaves. Read 15.2–4 to follow how the image develops.", "question": "Why might the direction of the roots make you pause and ask about the source of life?"},
];

const imagePath = (study) => `${import.meta.env.BASE_URL}images/gita/${study.art}.webp`;

export function GitaStudyGallery() {
  return <section className="gita-study-gallery" lang="en" aria-labelledby="gita-study-title">
    <h2 id="gita-study-title">Read through Krishna’s images</h2>
    <p>Start with a picture, read the verse, then explore the comparison.</p>
    <div className="gita-study-tiles">{studies.map(study =>
      <Link key={study.art} to={`/chapters/chapter_${study.chapter}?verse=${study.verse}`}>
        <img src={imagePath(study)} alt="" width="480" height="490" />
        <span><small>Gita {study.chapter}.{study.verse}</small><strong>{study.title}</strong></span>
      </Link>
    )}</div>
  </section>;
}

export function GitaStudyFigure({ chapter, verse }) {
  if (Number(chapter) === 2 && [62, 63].includes(Number(verse))) {
    return <figure className="gita-sequence" lang="en">
      <figcaption><small>Study diagram · Gita 2.62–63</small><h3>How dwelling on an object can unsettle judgment</h3></figcaption>
      {[
        [62, ['Dwelling on objects', 'Attachment', 'Desire', 'Anger']],
        [63, ['Anger', 'Delusion', 'Loss of memory', 'Loss of discernment', 'Ruin']],
      ].map(([number, steps]) => <div key={number}>
        <Link to={`/chapters/chapter_2?verse=${number}`}>Read 2.{number}</Link>
        <ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
      </div>)}
    </figure>;
  }
  const study = studies.find(item => item.chapter === Number(chapter) && item.verse === Number(verse));
  if (!study) return <ChapterTeaching chapter={chapter} verse={verse} />;
  return <figure className="gita-study-figure" lang="en">
    <img src={imagePath(study)} width="480" height="490" loading="lazy" alt={study.alt} />
    <figcaption>
      <small>Illustrated study note · Gita {chapter}.{verse}</small>
      <h3>{study.title}</h3>
      <dl>
        <dt>In the image</dt><dd>{study.observation}</dd>
        <dt>In the teaching</dt><dd>{study.teaching}</dd>
      </dl>
      <h4>Pause and reflect</h4><p>{study.question}</p>
    </figcaption>
  </figure>;
}

// Each stop points to the numbered verse in the project's 701-verse edition.
const chapterStops = [
  [[1, 'The king asks'], [28, 'Arjuna sees his kin'], [47, 'He sets down his bow']],
  [[7, 'Arjuna asks for guidance'], [47, 'Action and its fruits'], [58, 'The senses drawn inward']],
  [[1, 'Why act?'], [19, 'Act without attachment'], [43, 'Confront desire']],
  [[7, 'When dharma declines'], [34, 'Approach a teacher'], [42, 'Cut through doubt']],
  [[1, 'Action or renunciation?'], [10, 'The lotus leaf'], [29, 'Peace through knowing Krishna']],
  [[10, 'Prepare for meditation'], [19, 'The steady flame'], [26, 'Return the wandering mind']],
  [[4, 'The forms of nature'], [7, 'Gems on a thread'], [19, 'Recognizing Vāsudeva']],
  [[1, 'Arjuna asks about Brahman'], [5, 'Remembrance at death'], [7, 'Remembrance amid action']],
  [[10, 'Nature at work'], [26, 'A small offering'], [34, 'Devotion in practice']],
  [[8, 'The source of beings'], [20, 'The Self in every heart'], [42, 'Sustaining the world']],
  [[3, 'Arjuna asks to see'], [9, 'The form is revealed'], [45, 'Wonder and fear']],
  [[1, 'Two ways of worship'], [8, 'Directing the mind'], [13, 'Compassion toward beings']],
  [[1, 'Arjuna’s question'], [2, 'Field and knower'], [35, 'Discerning the difference']],
  [[5, 'The three qualities'], [17, 'What each gives rise to'], [26, 'Going beyond them']],
  [[1, 'The inverted tree'], [7, 'The embodied self'], [15, 'The source of memory']],
  [[1, 'Divine qualities'], [4, 'Destructive qualities'], [24, 'Guidance for action']],
  [[2, 'Three kinds of faith'], [14, 'Discipline of the body'], [20, 'Giving without return']],
  [[11, 'Relinquishing the fruits'], [63, 'Reflect and choose'], [73, 'Arjuna responds']],
];

export function GitaChapterMap({ chapter, verse, onSelect }) {
  const stops = chapterStops[Number(chapter) - 1];
  if (!stops) return null;
  return <nav className="gita-chapter-map" aria-label="Selected verses in this chapter" lang="en">
    <h2>Follow the chapter in three verses</h2>
    <ol>{stops.map(([number, label]) => <li key={number}>
      <Link to={`/chapters/chapter_${chapter}?verse=${number}`}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onSelect(number);
        }}
        aria-current={Number(verse) === number ? 'location' : undefined}>
        <small>{chapter}.{number}</small><strong>{label}</strong>
      </Link>
    </li>)}</ol>
  </nav>;
}

const chapterQuestions = [
  'How does Arjuna’s view of the battlefield change when he recognizes the people before him?',
  'How does Krishna connect understanding with the way a person acts and responds?',
  'What does it mean to carry out a responsibility without clinging to its reward?',
  'How does learning from a teacher help someone act with understanding?',
  'How can a person continue acting while letting go of attachment?',
  'What helps a wandering mind return to its practice?',
  'What relationship does Krishna describe between himself and the world?',
  'How are remembrance and everyday action connected?',
  'What does sincere devotion look like in ordinary acts?',
  'How do the examples in this chapter help Arjuna recognize Krishna in the world?',
  'How does Arjuna respond to a vision that brings both wonder and fear?',
  'Which qualities of a devotee appear in relationships with other people?',
  'What distinction does the chapter draw between the body and the one who knows it?',
  'How might clarity, restlessness, and inertia affect a person’s choices?',
  'What do the tree and its roots invite you to ask about the source of life?',
  'Which habits support a thoughtful life, and which habits damage it?',
  'How can the intention behind giving or discipline change its character?',
  'How does Arjuna move from uncertainty toward a considered response?',
];

function ChapterTeaching({ chapter, verse }) {
  const [active, setActive] = useState(0);
  const stops = chapterStops[Number(chapter) - 1];
  if (!stops) return null;
  const related = studies.find(item => item.chapter === Number(chapter));
  const [number, label] = stops[active];
  return <section className="gita-chapter-teaching" lang="en">
    <GitaPassageDiagram chapter={chapter} verse={verse} />
    <h3>Explore the chapter’s teaching</h3>
    <p>{chapterQuestions[Number(chapter) - 1]}</p>
    <div className="gita-teaching-path" aria-label="Choose a teaching to explore">
      {stops.map(([verse, title], index) => <button type="button" key={verse}
        aria-pressed={active === index} onClick={() => setActive(index)}>
        <small>{chapter}.{verse}</small><strong>{title}</strong>
      </button>)}
    </div>
    <div className="gita-teaching-excerpt" aria-live="polite"><p>{modernizeEnglish(chapterPassages[`${chapter}.${number}`])}</p><small>Reading aid based on Swami Sivananda’s translation · Gita {chapter}.{number}</small></div>
    <p><Link to={`/chapters/chapter_${chapter}?verse=${number}`}>Read “{label}” in {chapter}.{number} →</Link></p>
    {related && <Link className="gita-related-image" to={`/chapters/chapter_${chapter}?verse=${related.verse}`}>
      <img src={imagePath(related)} alt={related.alt} width="480" height="320" loading="lazy" />
      <span>Illustrated passage in this chapter<strong>{related.title}</strong><small>Gita {chapter}.{related.verse} →</small></span>
    </Link>}
  </section>;
}
