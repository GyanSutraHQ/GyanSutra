/**
 * ChapterReader - reads all verses in a chapter.
 * Shows one verse at a time with prev/next navigation.
 * Verse URLs preserve the current reading location without refetching the chapter.
 *
 * Additions (non-breaking, UI only):
 *   - Compact chapter strip at the top - quick jump between chapters
 *   - Verse jump dropdown in the nav bar - jump to any verse directly
 *   - Back link navigates to the source (bhagavad-gita) not just /
 */

import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getChapter, getChapterVerses } from '../services/api';
import { GitaChapterMap } from '../components/GitaStudy';
import IlluminatedVerseCard from '../components/IlluminatedVerseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import RecommendationsRail from '../components/RecommendationsRail';
import useLanguage from '../i18n/useLanguage';
import { gitaChapterVerses, readerArrow, verseIndex } from '../utils/reader';
import { RETRY_COPY, READER_INTRO_COPY } from '../utils/readerCopy';

import './ChapterReader.css';

// All 18 chapter numbers for the strip
const CHAPTERS = Array.from({ length: 18 }, (_, i) => i + 1);

const READER_COPY = {
  en: { chapters: 'All Chapters', failed: 'Could not load chapter.', jumpChapter: 'Jump to chapter', loading: 'Loading chapter…', none: 'No verses found for this chapter.', navigation: 'Verse navigation', previous: 'Previous', next: 'Next', jumpVerse: 'Jump to verse', end: 'End of chapter' },
  hi: { chapters: 'सभी अध्याय', failed: 'अध्याय लोड नहीं हो सका।', jumpChapter: 'अध्याय पर जाएँ', loading: 'अध्याय खुल रहा है…', none: 'इस अध्याय में कोई श्लोक नहीं मिला।', navigation: 'श्लोक संचालन', previous: 'पिछला', next: 'अगला', jumpVerse: 'श्लोक पर जाएँ', end: 'अध्याय समाप्त' },
  bn: { chapters: 'সব অধ্যায়', failed: 'অধ্যায় লোড করা যায়নি।', jumpChapter: 'অধ্যায়ে যান', loading: 'অধ্যায় খুলছে…', none: 'এই অধ্যায়ে কোনো শ্লোক পাওয়া যায়নি।', navigation: 'শ্লোক পরিচালনা', previous: 'আগের', next: 'পরের', jumpVerse: 'শ্লোকে যান', end: 'অধ্যায় শেষ' },
  mr: { chapters: 'सर्व अध्याय', failed: 'अध्याय लोड होऊ शकला नाही.', jumpChapter: 'अध्यायावर जा', loading: 'अध्याय उघडत आहे…', none: 'या अध्यायात श्लोक सापडले नाहीत.', navigation: 'श्लोक नेव्हिगेशन', previous: 'मागील', next: 'पुढील', jumpVerse: 'श्लोकावर जा', end: 'अध्याय समाप्त' },
  te: { chapters: 'అన్ని అధ్యాయాలు', failed: 'అధ్యాయాన్ని లోడ్ చేయలేకపోయాం.', jumpChapter: 'అధ్యాయానికి వెళ్లండి', loading: 'అధ్యాయం తెరుచుకుంటోంది…', none: 'ఈ అధ్యాయంలో శ్లోకాలు దొరకలేదు.', navigation: 'శ్లోక నావిగేషన్', previous: 'మునుపటి', next: 'తదుపరి', jumpVerse: 'శ్లోకానికి వెళ్లండి', end: 'అధ్యాయం ముగిసింది' },
  ta: { chapters: 'அனைத்து அத்தியாயங்கள்', failed: 'அத்தியாயத்தை ஏற்ற முடியவில்லை.', jumpChapter: 'அத்தியாயத்திற்குச் செல்லவும்', loading: 'அத்தியாயம் திறக்கப்படுகிறது…', none: 'இந்த அத்தியாயத்தில் சுலோகங்கள் கிடைக்கவில்லை.', navigation: 'சுலோக வழிசெலுத்தல்', previous: 'முந்தையது', next: 'அடுத்தது', jumpVerse: 'சுலோகத்திற்குச் செல்லவும்', end: 'அத்தியாயம் முடிந்தது' },
};

export default function ChapterReader() {
  const { language, t } = useLanguage();
  const labels = READER_COPY[language] || READER_COPY.en;
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedVerse = searchParams.get('verse');
  const [chapter, setChapter]           = useState(null);
  const [verses, setVerses]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [retry, setRetry] = useState(0);
  const currentIndex = verseIndex(verses, requestedVerse);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setVerses([]);
    setError(null);
    Promise.all([getChapter(id), getChapterVerses(id)])
      .then(([ch, versesRes]) => {
        if (!active) return;
        setChapter(ch || null);
        const vs = gitaChapterVerses(versesRes?.verses, ch.number);
        setVerses(vs);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load chapter:", err);
        setError(err?.message || 'Could not load chapter.');
        setLoading(false);
      });
    return () => { active = false; };
  }, [id, retry]);

  const goTo = useCallback((newIndex) => {
    if (loading || !verses[newIndex]) return;
    setSearchParams((params) => { params.set('verse', verses[newIndex].verseNumber); return params; }, { replace: true });
    document.getElementById('reader-passage')?.scrollIntoView({ block: 'start' });
  }, [loading, verses, setSearchParams]);

  const handlePrev = () => { if (currentIndex > 0) goTo(currentIndex - 1); };
  const handleNext = () => {
    if (currentIndex < verses.length - 1) {
      goTo(currentIndex + 1);
    }
  };

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      const direction = readerArrow(e, Boolean(document.querySelector('.sarathi-panel--open')));
      if (direction && !loading && verses[currentIndex + direction]) { e.preventDefault(); goTo(currentIndex + direction); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, verses, goTo, loading]);

  if (!loading && requestedVerse && requestedVerse !== 'last' && verses.length
    && !verses.some((verse) => Number(verse.verseNumber) === Number(requestedVerse))) {
    return <main className="chapter-reader chapter-reader--error" lang="en">
      <p role="status">Verse {requestedVerse} was not found in this chapter.</p>
      <Link to={`/chapters/${id}?verse=${verses[0].verseNumber}`} className="chapter-reader__back">Read verse {verses[0].verseNumber}</Link>
    </main>;
  }

  const isLastVerse   = currentIndex === verses.length - 1;
  const currentVerse  = verses[currentIndex];

  if (error) return (
    <main className="chapter-reader chapter-reader--error">
      <Link to="/bhagavad-gita" className="chapter-reader__back">← {labels.chapters}</Link>
      <p role="alert">{labels.failed}</p>
      <button type="button" className="chapter-reader__nav-btn" onClick={() => setRetry((value) => value + 1)}>↻ {RETRY_COPY[language] || RETRY_COPY.en}</button>
    </main>
  );

  return (
    <main className="chapter-reader">

      {/* ── Chapter header ────────────────────────────────────────── */}
      {chapter && !loading && (
        <header className="chapter-reader__header">
          <Link
            to="/bhagavad-gita"
            className="chapter-reader__back"
            id="back-to-home-link"
          >
            ← {labels.chapters}
          </Link>
          <div className="chapter-reader__title-block gs-cinematic-masthead">
            <img
              src={`${import.meta.env.BASE_URL}images/landing/gita-card.jpg`}
              alt=""
              aria-hidden="true"
              className="gs-cinematic-masthead__bg"
              loading="eager"
              decoding="async"
            />
            <span className="chapter-reader__chapter-num">
              {t('chapter')} {chapter.number}
            </span>
            <h1 className={`chapter-reader__title ${language === 'en' ? '' : 'devanagari'}`} lang={language === 'en' ? 'en' : 'sa'}>
              {language === 'en' ? chapter.titleEnglish : chapter.titleSanskrit}
            </h1>
            {language === 'en' && <p className="chapter-reader__title-en devanagari" lang="sa">{chapter.titleSanskrit}</p>}
            <p className="chapter-reader__summary">{language === 'en' && chapter.summary ? chapter.summary : (READER_INTRO_COPY[language] || READER_INTRO_COPY.en)[Number(chapter.number) === 1 ? 'chapterOne' : 'gita']}</p>
          </div>
        </header>
      )}

      {/* ── One compact chapter control replaces eighteen visual buttons. ── */}
      {!loading && (
        <div className="chapter-picker">
          <label htmlFor="chapter-picker-select">{labels.jumpChapter}</label>
          <select
            id="chapter-picker-select"
            value={chapter?.number || Number(String(id || '').replace('chapter_', '')) || 1}
            onChange={(event) => navigate(`/chapters/chapter_${event.target.value}`)}
          >
            {CHAPTERS.map((num) => (
              <option key={num} value={num}>{t('chapter')} {num}</option>
            ))}
          </select>
        </div>
      )}

      {!loading && currentVerse && language === 'en' && (
        <GitaChapterMap chapter={chapter.number} verse={currentVerse.verseNumber}
          onSelect={(number) => goTo(verses.findIndex(item => Number(item.verseNumber) === number))} />
      )}

      {/* ── Progress bar ──────────────────────────────────────────── */}
      {!loading && verses.length > 0 && (
        <div className="chapter-reader__position">
          <p role="status">{t('verse')} <strong>{currentVerse?.verseNumber}</strong> / {verses.length}</p>
          <div className="chapter-reader__progress">
            <div
              className="chapter-reader__progress-bar"
              style={{ width: `${((currentIndex + 1) / verses.length) * 100}%` }}
              role="progressbar"
              aria-valuenow={currentIndex + 1}
              aria-valuemin="0"
              aria-valuemax={verses.length}
              aria-label={`${t('verse')} ${currentIndex + 1} / ${verses.length}`}
            />
          </div>
        </div>
      )}

      {/* ── Current verse ─────────────────────────────────────────── */}
      <div className="chapter-reader__verse-area" id="reader-passage" aria-busy={loading}>
        {loading ? (
          <LoadingSpinner size="medium" text={labels.loading} />
        ) : currentVerse ? (
          <div key={currentVerse.id}>
            <IlluminatedVerseCard verse={currentVerse} variant="full" />
          </div>
        ) : (
          <p>{labels.none}</p>
        )}
      </div>

      {/* ── Verse navigation: prev / verse-jump select / next ─────── */}
      {!loading && verses.length > 0 && (
        <nav className="chapter-reader__nav" aria-label={labels.navigation}>
          <button type="button"
            className="active-press chapter-reader__nav-btn"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            id="prev-verse-btn"
            aria-label={`${labels.previous} ${t('verse')}`}
          >
            ← {labels.previous}
          </button>

          {/* Verse jump dropdown */}
          <div className="chapter-reader__jump-wrap">
            <label htmlFor="verse-jump-select" className="sr-only">
              {labels.jumpVerse}
            </label>
            <select
              id="verse-jump-select"
              className="chapter-reader__verse-select"
              value={currentIndex}
              onChange={(e) => goTo(Number(e.target.value))}
              aria-label={labels.jumpVerse}
            >
              {verses.map((v, idx) => (
                <option key={v.id} value={idx}>
                  {t('verse')} {v.verseNumber}
                </option>
              ))}
            </select>
            <span className="chapter-reader__verse-total">
              / {verses.length}
            </span>
          </div>

          <button type="button"
            className={`active-press chapter-reader__nav-btn chapter-reader__nav-btn--next${isLastVerse ? ' chapter-reader__nav-btn--finish' : ''}`}
            onClick={handleNext}
            disabled={isLastVerse}
            id="next-verse-btn"
            aria-label={isLastVerse ? labels.end : `${labels.next} ${t('verse')}`}
          >
            {isLastVerse ? labels.end : `${labels.next} →`}
          </button>
        </nav>
      )}

      {/* ── Recommendations - shown at chapter end ─────────────────── */}
      {!loading && isLastVerse && currentVerse && (
        <div className="chapter-reader__recos">
          <RecommendationsRail contentId={currentVerse.id} type="verse" />
        </div>
      )}

      {/* ── Prev / Next chapter links ──────────────────────────────── */}
      {!loading && chapter && (
        <div className="chapter-reader__chapter-links">
          <hr className="gold-rule" />
          <div className="chapter-reader__chapter-links-grid">
            {chapter.number > 1 && (
              <Link
                to={`/chapters/chapter_${chapter.number - 1}`}
                className="chapter-reader__chapter-link"
              >
                ← {t('chapter')} {chapter.number - 1}
              </Link>
            )}
            <Link
              to="/bhagavad-gita"
              className="chapter-reader__chapter-link chapter-reader__chapter-link--home"
            >
              {labels.chapters}
            </Link>
            {chapter.number < 18 && (
              <Link
                to={`/chapters/chapter_${chapter.number + 1}`}
                className="chapter-reader__chapter-link"
              >
                {t('chapter')} {chapter.number + 1} →
              </Link>
            )}
          </div>
        </div>
      )}

    </main>
  );
}
