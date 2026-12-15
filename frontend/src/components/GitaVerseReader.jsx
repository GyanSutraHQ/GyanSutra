import { lazy, Suspense, useState } from 'react';
import useLanguage from '../i18n/useLanguage';
import useLocalizedVerse from '../hooks/useLocalizedVerse';
import useReaderPreferences from '../hooks/useReaderPreferences';
import ReaderPreferences from './ReaderPreferences';
import ReadableText from './ReadableText';
import ReadAloudControls from './ReadAloudControls';
import ReadingAssistant from './ReadingAssistant';
import GitaReadingText from './GitaReadingText';
const GitaDictionary = lazy(() => import('./GitaDictionary'));
import { GitaStudyFigure } from './GitaStudy';
import { terms } from '../data/gita/terms';
import { modernizeEnglish } from '../utils/modernEnglish';
import { scriptureLines } from '../utils/readableText';
import './GitaVerseReader.css';

const stripReference = text => String(text || '').replace(/^\s*[।|]*\s*\d+\.\d+\.?\s*[।|]*\s*/u, '').trim();
const substantive = text => text && !/^(?:[\d.\s]*no (?:commentary|translation)|.*did not comment on this sloka)/i.test(text.trim());

export default function GitaVerseReader({ verse }) {
  const { language } = useLanguage();
  const [section, setSection] = useState('read');
  const [mode, setMode] = useState('familiar');
  const [dictionaryQuery, setDictionaryQuery] = useState('');
  const [showPronunciation, setShowPronunciation] = useState(false);
  const [commentaryIndex, setCommentaryIndex] = useState(0);
  const [preferences, updatePreferences] = useReaderPreferences();
  const localization = useLocalizedVerse(verse, language);
  const reference = `${verse.chapterNumber}.${verse.verseNumber}`;
  const isHindi = language === 'hi';
  const generated = !['en', 'hi'].includes(language) && localization.content;
  const text = stripReference(generated?.translation || (isHindi ? verse.translationHindi : verse.translationEnglish));
  const sourceLanguage = generated ? language : isHindi ? 'hi' : 'en';
  const author = verse.translationSources?.[isHindi ? 'hindi' : 'english']?.author ||
    (isHindi ? 'Swami Tejomayananda' : 'Swami Sivananda');
  const familiar = sourceLanguage === 'en' ? modernizeEnglish(text) : text;
  const reading = mode === 'familiar' ? familiar : text;
  const commentaries = (verse.detailedExplanations || []).filter(item => substantive(item.explanation));
  const commentary = commentaries[Math.min(commentaryIndex, commentaries.length - 1)];
  const relatedTerms = terms.filter(([word]) => word.split(' / ').some(term =>
    new RegExp(`\\b${term}\\b`, 'i').test(text)));
  const sourceUrl = `https://www.gitasupersite.iitk.ac.in/srimad?language=dv&field_chapter_value=${verse.chapterNumber}&field_nsutra_value=${verse.verseNumber}&etsiva=1`;
  const openWord = word => { setDictionaryQuery(word.split(' / ')[0]); setSection('words'); };

  return <article className="gita-reader" style={{ '--reader-scale': preferences.size }}>
    <header className="gita-reader__heading">
      <p>Bhagavad Gita · {reference}</p>
      <ReaderPreferences language={language} preferences={preferences} onChange={updatePreferences} hasSanskrit={Boolean(verse.sanskrit)} />
    </header>
    <nav className="gita-reader__sections" aria-label="Verse sections" lang="en">
      {[['read', 'Read & understand'], ['words', 'Dictionary'], ['commentary', 'Commentaries'], ['listen', 'Listen'], ['sources', 'Sources']].map(([value, label]) =>
        <button key={value} type="button" aria-pressed={section === value} onClick={() => setSection(value)}>{label}</button>)}
    </nav>
    <div className="gita-reader__body" key={section}>
      {section === 'read' && <>
        {preferences.sanskrit && verse.sanskrit && <div className="gita-reader__sanskrit" lang="sa">
          {scriptureLines(verse.sanskrit).map((line, index) => <p key={index}>{line}</p>)}
        </div>}
        {verse.transliteration && <div className="gita-reader__pronunciation">
          <button type="button" aria-expanded={showPronunciation} onClick={() => setShowPronunciation(value => !value)}>Pronunciation {showPronunciation ? '−' : '+'}</button>
          {showPronunciation && <p lang="sa-Latn">{verse.transliteration}</p>}
        </div>}
        <section className="gita-reader__meaning">
          <h2>{isHindi ? 'अर्थ' : 'Meaning of the verse'}</h2>
          {sourceLanguage === 'en' && <div className="gita-button-row" aria-label="Reading wording">
            <button type="button" aria-pressed={mode === 'familiar'} onClick={() => setMode('familiar')}>Familiar wording</button>
            <button type="button" aria-pressed={mode === 'source'} onClick={() => setMode('source')}>Source wording</button>
          </div>}
          {sourceLanguage === 'en' ? <GitaReadingText text={reading || 'Translation is unavailable for this verse.'} onWord={openWord} />
            : <ReadableText text={reading || 'Translation is unavailable for this verse.'} lang={sourceLanguage} />}
          <p className="gita-reader__note">{generated
            ? 'AI-assisted translation · editorial review pending'
            : sourceLanguage === 'en' && mode === 'familiar' && familiar !== text
              ? `Reading aid adapted from ${author}. Older pronouns and verb forms have been updated.`
              : `Translation by ${author}`}</p>
          {!['en', 'hi'].includes(language) && !generated && <p role="status">The selected-language translation is {localization.status === 'loading' ? 'loading' : 'unavailable'}. Showing English.</p>}
          {relatedTerms.length > 0 && <aside className="gita-reader__terms" lang="en">
            <h3>Words that may be new</h3>
            <dl>{relatedTerms.map(([word, , meaning]) => <div key={word}>
              <dt><button type="button" onClick={() => openWord(word)}>{word} ↗</button></dt><dd>{meaning}</dd>
            </div>)}</dl>
          </aside>}
          <button type="button" className="gita-reader__dictionary-link" onClick={() => { setDictionaryQuery(''); setSection('words'); }}>Explore the words in this verse →</button>
        </section>
        <GitaStudyFigure chapter={verse.chapterNumber} verse={verse.verseNumber} />
        <ReadingAssistant buttons language={language} sectionTitle="Meaning of the verse" reference={`Bhagavad Gita ${reference}`} text={text} verseId={verse.id} />
      </>}
      {section === 'words' && <Suspense fallback={<p role="status">Opening dictionary…</p>}><GitaDictionary key={reference + dictionaryQuery} reference={reference} initialQuery={dictionaryQuery} /></Suspense>}
      {section === 'commentary' && <section lang="en">
        <h2>Read a teacher’s explanation</h2>
        <div className="gita-commentary-layout">
          <div className="gita-commentary-authors" aria-label="Choose a commentator">
            {commentaries.map((item, index) => <button type="button" key={item.author + index} aria-pressed={commentaryIndex === index} onClick={() => setCommentaryIndex(index)}>
              {item.author}<small>{item.language}</small>
            </button>)}
          </div>
          {commentary ? <article><h3>{commentary.author}</h3>
            <ReadableText text={commentary.explanation} lang={({ english: 'en', hindi: 'hi', sanskrit: 'sa' })[commentary.language]} />
          </article> : <p>No commentary is available for this verse.</p>}
        </div>
      </section>}
      {section === 'listen' && <ReadAloudControls verseKey={verse.id} book="bhagavad-gita"
        chapterNumber={verse.chapterNumber} verseNumber={verse.verseNumber} sanskrit={verse.sanskrit}
        translation={reading} explanation={generated?.explanation || ''} context={verse.comments || ''}
        commentaries={commentaries} language={language} contentLanguage={sourceLanguage === 'hi' ? 'hindi' : sourceLanguage === 'en' ? 'english' : ({ bn: 'bengali', mr: 'marathi', te: 'telugu', ta: 'tamil' })[sourceLanguage]} />}
      {section === 'sources' && <section lang="en">
        <h2>Translation and source</h2><p>Primary translation by {author}.</p>
        <p>This compiled digital edition includes 701 verse records. Chapter 13 includes Arjuna’s opening question as verse 1.</p>
        <p>Sanskrit readings and commentary differences are awaiting independent editorial review. Illustrations and study notes are GyanSutra learning aids.</p>
        <a href={sourceUrl} target="_blank" rel="noreferrer">Compare Gita {reference} at IIT Kanpur ↗</a>
        <h3>Other translations</h3>
        {(verse.additionalTranslations || []).filter(item => substantive(item.translation)).map((item, index) =>
          <article className="gita-reader__alternate" key={item.author + index}><h4>{item.author} · {item.language}</h4>
            <ReadableText text={stripReference(item.translation)} lang={item.language === 'hindi' ? 'hi' : 'en'} /></article>)}
      </section>}
    </div>
  </article>;
}
