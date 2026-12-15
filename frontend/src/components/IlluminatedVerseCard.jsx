/**
 * IlluminatedVerseCard - the visual signature of Gyan Sutra.
 *
 * Every verse is shown inside this panel, consistently, across:
 *   - Chapter reader
 *   - Verse detail page
 *   - Search results
 *   - Ask citations
 *   - Recommendations rail
 *
 * Structure:
 *   ┌─────── thin gold hairline border ───────────┐
 *   │  [corner flourish - flame motif, low opacity]│
 *   │                                              │
 *   │  Sanskrit (large, Tiro Devanagari)           │
 *   │  Transliteration (italic, smaller)           │
 *   │  ────────────────────────────────            │
 *   │  [Hindi / English toggle]                    │
 *   │  Translation text                            │
 *   │                                              │
 *   │  Chapter X · Verse Y    [tags...]            │
 *   └──────────────────────────────────────────────┘
 *
 * Props:
 *   verse       {object}  - verse document from Firestore/API
 *   variant     {'full' | 'compact' | 'citation'}  - layout variant
 *   onClick     {function} - optional click handler (for search/citations)
 *   similarity  {number}  - optional similarity score (for citation display)
 *   className   {string}  - additional class names
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReadAloudControls from './ReadAloudControls';
import ReadableText from './ReadableText';
import ReadingAssistant from './ReadingAssistant';
import useLanguage from '../i18n/useLanguage';
import useLocalizedVerse, { GENERATED_LANGUAGES } from '../hooks/useLocalizedVerse';
import { originalMeaning } from '../utils/originalMeanings';
import { scriptureLines } from '../utils/readableText';
import originalMeanings from '../data/originalMeanings.json';
import { cleanLegacyGitaTranslation } from '../utils/gitaLifeSearch';
import { GitaStudyFigure } from './GitaStudy';
import ReaderPreferences from './ReaderPreferences';
import useReaderPreferences from '../hooks/useReaderPreferences';
import { READER_TOOLS_COPY, UNREVIEWED_SOURCE_COPY } from '../utils/readerCopy';

import './IlluminatedVerseCard.css';

const READING_COPY = {
  en: {
    transliteration: 'Transliteration',
    translation: 'Translation',
    translatedBy: 'Translated by',
    compareTranslations: 'Compare translations',
    wordMeaning: 'Word-by-word meaning',
    explanation: 'Explanation',
    explanationFrom: 'Source commentary:',
    translatedExcerpt: 'translated excerpt',
    narrativeContext: 'Narrative context',
    commentaries: 'Traditional commentaries',
    sources: 'Text and source notes',
    sourceSeparation: 'Original text, translation, explanation, and commentary are presented separately.',
    sourceCompiled: 'Named translations and commentaries retain their source attribution; this compiled digital record has not yet received independent critical-edition review.',
    editorialPending: 'This record still requires independent editorial verification.',
    matchedPending: 'The Sanskrit and English records were source-matched; independent editorial verification is still pending.',
    readingHeadings: ['Opening', 'Meaning in context', 'Further understanding', 'Closing insight'],
  },
  hi: {
    transliteration: 'लिप्यंतरण',
    translation: 'अनुवाद',
    translatedBy: 'अनुवादक',
    compareTranslations: 'अन्य अनुवाद देखें',
    wordMeaning: 'शब्दार्थ',
    explanation: 'सरल व्याख्या',
    explanationFrom: 'व्याख्या स्रोत:',
    translatedExcerpt: 'अनूदित अंश',
    narrativeContext: 'प्रसंग',
    commentaries: 'परंपरागत टीकाएँ',
    sources: 'पाठ और स्रोत',
    sourceSeparation: 'मूल पाठ, अनुवाद, व्याख्या और टीका को अलग-अलग प्रस्तुत किया गया है।',
    sourceCompiled: 'नामित अनुवादों और टीकाओं के स्रोत सुरक्षित रखे गए हैं; इस संकलित डिजिटल पाठ की स्वतंत्र समालोचनात्मक-संस्करण समीक्षा अभी शेष है।',
    editorialPending: 'इस प्रविष्टि का स्वतंत्र संपादकीय सत्यापन अभी शेष है।',
    matchedPending: 'संस्कृत और अंग्रेज़ी पाठ का स्रोत-मिलान हुआ है; स्वतंत्र संपादकीय सत्यापन अभी शेष है।',
    readingHeadings: ['आरम्भ', 'प्रसंग का विस्तार', 'आगे की व्याख्या', 'समापन'],
  },
  bn: {
    transliteration: 'লিপ্যন্তর',
    translation: 'অনুবাদ',
    translatedBy: 'অনুবাদক',
    compareTranslations: 'অন্যান্য অনুবাদ দেখুন',
    wordMeaning: 'শব্দে-শব্দে অর্থ',
    explanation: 'ব্যাখ্যা',
    explanationFrom: 'ব্যাখ্যার উৎস:',
    translatedExcerpt: 'অনূদিত অংশ',
    narrativeContext: 'কাহিনির প্রসঙ্গ',
    commentaries: 'ঐতিহ্যগত ভাষ্য',
    sources: 'পাঠ ও উৎসের তথ্য',
    sourceSeparation: 'মূল পাঠ, অনুবাদ, ব্যাখ্যা ও ভাষ্য আলাদা করে দেখানো হয়েছে।',
    sourceCompiled: 'নামযুক্ত অনুবাদ ও ভাষ্যের উৎস উল্লেখ করা হয়েছে; এই সংকলিত ডিজিটাল পাঠের স্বাধীন সমালোচনামূলক-সংস্করণ পর্যালোচনা এখনও হয়নি।',
    editorialPending: 'এই নথির স্বাধীন সম্পাদকীয় যাচাই এখনও বাকি।',
    matchedPending: 'সংস্কৃত ও ইংরেজি নথির উৎস-মিল করা হয়েছে; স্বাধীন সম্পাদকীয় যাচাই এখনও বাকি।',
    translating: 'বাংলা অনুবাদ প্রস্তুত হচ্ছে…',
    machineTranslatedFrom: 'যন্ত্র-সহায়তায় অনূদিত; ভিত্তি:',
    machineReviewPending: 'এই ভাষান্তরটি উৎস পাঠ থেকে যন্ত্র-সহায়তায় তৈরি এবং এখনও মানব সম্পাদক দ্বারা যাচাই করা হয়নি।',
    sourceFallback: 'বাংলা অনুবাদ এখন পাওয়া যাচ্ছে না; নিচে উৎসের ইংরেজি অনুবাদ দেখানো হচ্ছে।',
    readingHeadings: ['সূচনা', 'প্রসঙ্গের বিস্তার', 'আরও ব্যাখ্যা', 'সমাপ্তি'],
  },
  mr: {
    transliteration: 'लिप्यंतरण',
    translation: 'अनुवाद',
    translatedBy: 'अनुवादक',
    compareTranslations: 'इतर अनुवाद पाहा',
    wordMeaning: 'शब्दशः अर्थ',
    explanation: 'स्पष्टीकरण',
    explanationFrom: 'स्पष्टीकरणाचा स्रोत:',
    translatedExcerpt: 'अनुवादित उतारा',
    narrativeContext: 'कथेचा संदर्भ',
    commentaries: 'पारंपरिक भाष्ये',
    sources: 'मूळ पाठ आणि स्रोत',
    sourceSeparation: 'मूळ पाठ, अनुवाद, स्पष्टीकरण आणि भाष्य स्वतंत्रपणे दाखवले आहेत.',
    sourceCompiled: 'नामनिर्दिष्ट अनुवाद व भाष्यांचे स्रोत जतन केले आहेत; या संकलित डिजिटल पाठाचे स्वतंत्र चिकित्सक-संस्करण परीक्षण अद्याप झालेले नाही.',
    editorialPending: 'या नोंदीची स्वतंत्र संपादकीय पडताळणी अद्याप बाकी आहे.',
    matchedPending: 'संस्कृत आणि इंग्रजी नोंदींचे स्रोत-जुळणी झाली आहे; स्वतंत्र संपादकीय पडताळणी अद्याप बाकी आहे.',
    translating: 'मराठी अनुवाद तयार होत आहे…',
    machineTranslatedFrom: 'यंत्र-सहाय्यित अनुवाद; आधार:',
    machineReviewPending: 'हा भाषानुवाद स्रोत पाठावरून यंत्राच्या सहाय्याने तयार केला आहे आणि मानवी संपादकाने अद्याप पडताळलेला नाही.',
    sourceFallback: 'मराठी अनुवाद सध्या उपलब्ध नाही; खाली मूळ इंग्रजी अनुवाद दाखवला आहे.',
    readingHeadings: ['प्रारंभ', 'संदर्भाचा विस्तार', 'पुढील स्पष्टीकरण', 'समारोप'],
  },
  te: {
    transliteration: 'లిప్యంతరీకరణ',
    translation: 'అనువాదం',
    translatedBy: 'అనువాదకుడు',
    compareTranslations: 'ఇతర అనువాదాలు చూడండి',
    wordMeaning: 'పదానికి పదం అర్థం',
    explanation: 'వివరణ',
    explanationFrom: 'వివరణ మూలం:',
    translatedExcerpt: 'అనువదించిన భాగం',
    narrativeContext: 'కథా సందర్భం',
    commentaries: 'సంప్రదాయ వ్యాఖ్యానాలు',
    sources: 'మూల పాఠం మరియు ఆధారాలు',
    sourceSeparation: 'మూల పాఠం, అనువాదం, వివరణ మరియు వ్యాఖ్యానం విడివిడిగా చూపబడుతున్నాయి.',
    sourceCompiled: 'పేర్కొన్న అనువాదాలు, వ్యాఖ్యానాల మూలాలు అలాగే ఉంచబడ్డాయి; ఈ సంకలిత డిజిటల్ పాఠానికి స్వతంత్ర విమర్శాత్మక-సంచిక సమీక్ష ఇంకా జరగలేదు.',
    editorialPending: 'ఈ నమోదుకు స్వతంత్ర సంపాదకీయ ధృవీకరణ ఇంకా అవసరం.',
    matchedPending: 'సంస్కృతం మరియు ఆంగ్ల నమోదులు మూలాలతో సరిపోల్చబడ్డాయి; స్వతంత్ర సంపాదకీయ ధృవీకరణ ఇంకా అవసరం.',
    translating: 'తెలుగు అనువాదం సిద్ధమవుతోంది…',
    machineTranslatedFrom: 'యంత్ర సహాయంతో అనువదించబడింది; ఆధారం:',
    machineReviewPending: 'ఈ భాషానువాదం మూల పాఠం నుంచి యంత్ర సహాయంతో రూపొందించబడింది; మానవ సంపాదకుడు ఇంకా ధృవీకరించలేదు.',
    sourceFallback: 'తెలుగు అనువాదం ప్రస్తుతం అందుబాటులో లేదు; దిగువన మూల ఆంగ్ల అనువాదం చూపబడుతోంది.',
    readingHeadings: ['ప్రారంభం', 'సందర్భ విస్తరణ', 'మరింత వివరణ', 'ముగింపు'],
  },
  ta: {
    transliteration: 'ஒலிபெயர்ப்பு',
    translation: 'மொழிபெயர்ப்பு',
    translatedBy: 'மொழிபெயர்ப்பாளர்',
    compareTranslations: 'மற்ற மொழிபெயர்ப்புகளைப் பார்க்கவும்',
    wordMeaning: 'சொல்லுக்குச் சொல் பொருள்',
    explanation: 'விளக்கம்',
    explanationFrom: 'விளக்கத்தின் ஆதாரம்:',
    translatedExcerpt: 'மொழிபெயர்க்கப்பட்ட பகுதி',
    narrativeContext: 'கதைச் சூழல்',
    commentaries: 'மரபுவழி விளக்கவுரைகள்',
    sources: 'மூலப் பாடமும் ஆதாரங்களும்',
    sourceSeparation: 'மூலப் பாடம், மொழிபெயர்ப்பு, விளக்கம், விளக்கவுரை ஆகியவை தனித்தனியாகக் காட்டப்படுகின்றன.',
    sourceCompiled: 'பெயரிடப்பட்ட மொழிபெயர்ப்புகள் மற்றும் விளக்கவுரைகளின் ஆதாரங்கள் பாதுகாக்கப்பட்டுள்ளன; இந்தத் தொகுக்கப்பட்ட மின்னணுப் பாடம் இன்னும் சுயாதீன விமர்சனப் பதிப்பு ஆய்வைப் பெறவில்லை.',
    editorialPending: 'இந்தப் பதிவுக்கு சுயாதீன ஆசிரியர் சரிபார்ப்பு இன்னும் தேவை.',
    matchedPending: 'சமஸ்கிருத மற்றும் ஆங்கிலப் பதிவுகள் ஆதாரத்துடன் பொருத்தப்பட்டுள்ளன; சுயாதீன ஆசிரியர் சரிபார்ப்பு இன்னும் தேவை.',
    translating: 'தமிழ் மொழிபெயர்ப்பு தயாராகிறது…',
    machineTranslatedFrom: 'இயந்திர உதவியுடன் மொழிபெயர்க்கப்பட்டது; அடிப்படை:',
    machineReviewPending: 'இந்த மொழிபெயர்ப்பு மூலப் பாடத்திலிருந்து இயந்திர உதவியுடன் உருவாக்கப்பட்டது; மனித ஆசிரியரால் இன்னும் சரிபார்க்கப்படவில்லை.',
    sourceFallback: 'தமிழ் மொழிபெயர்ப்பு இப்போது கிடைக்கவில்லை; கீழே மூல ஆங்கில மொழிபெயர்ப்பு காட்டப்படுகிறது.',
    readingHeadings: ['தொடக்கம்', 'சூழலின் விரிவு', 'மேலும் விளக்கம்', 'நிறைவு'],
  },
};

const CONTENT_LANGUAGE_NAMES = {
  en: 'english',
  hi: 'hindi',
  bn: 'bengali',
  mr: 'marathi',
  te: 'telugu',
  ta: 'tamil',
};

function stripReferencePrefix(text) {
  return String(text || '')
    .replace(/^\s*[।|]{0,2}\s*\d+\.\d+\.?\s*[।|]{0,2}\s*/u, '')
    .trim();
}

function cleanWordMeanings(items) {
  if (!Array.isArray(items)) return [];

  const seen = new Set();
  return items.flatMap((item) => {
    const raw = `${item?.word || ''} ${item?.meaning || ''}`
      .replace(/^English Commentary By [^\d]+/i, '')
      .replace(/^\s*\d+\.\d+\.?\s*/u, '')
      .split(/\.?\s*Commentary\b/i)[0]
      .trim();
    const match = raw.match(/^([\u0900-\u097F]+)\s+(.+)$/u);
    if (!match) return [];

    const word = match[1].trim();
    const meaning = match[2].trim().replace(/[.,;:]$/, '');
    const key = `${word}:${meaning}`;
    if (!meaning || seen.has(key)) return [];
    seen.add(key);
    return [{ word, meaning }];
  });
}

function isSubstantiveText(text) {
  const value = String(text || '').trim();
  return value.length > 20 && !/did not comment on this (?:sloka|verse)/i.test(value);
}

// SVG corner flourish - flame and thread motif at low opacity
const CornerFlourish = ({ position = 'top-right', size = 48 }) => (
  <svg
    className={`verse-card__flourish verse-card__flourish--${position}`}
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
  >
    {/* Flame shape */}
    <path
      d="M24 42C24 42 10 30 10 20C10 13.373 16.268 8 24 8C31.732 8 38 13.373 38 20C38 30 24 42 24 42Z"
      fill="currentColor"
      opacity="0.3"
    />
    <path
      d="M24 36C24 36 15 27 15 21C15 17.134 19.134 14 24 14C28.866 14 33 17.134 33 21C33 27 24 36 24 36Z"
      fill="currentColor"
      opacity="0.5"
    />
    {/* Thread lines */}
    <line x1="0" y1="48" x2="48" y2="0" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
    <line x1="8" y1="48" x2="48" y2="8" stroke="currentColor" strokeWidth="0.5" opacity="0.25" />
    <line x1="0" y1="40" x2="40" y2="0" stroke="currentColor" strokeWidth="0.5" opacity="0.25" />
  </svg>
);

export default function IlluminatedVerseCard({
  verse,
  variant = 'full',
  onClick,
  similarity,
  className = '',
}) {
  const { language, t } = useLanguage();
  const labels = READING_COPY[language] || READING_COPY.en;
  const navigate = useNavigate();
  const isFull = variant === 'full';
  const [preferences, updatePreferences] = useReaderPreferences();
  const [listeningOpen, setListeningOpen] = useState(false);
  const toolsCopy = READER_TOOLS_COPY[language] || READER_TOOLS_COPY.en;
  const assistedMeaning = originalMeaning(verse, language, originalMeanings);
  const hasPublishedTranslation = language === 'en' ? Boolean(verse?.translationEnglish) : language === 'hi' ? Boolean(verse?.translationHindi) : false;
  const originalContent = hasPublishedTranslation ? null : assistedMeaning;
  const needsLocalization = GENERATED_LANGUAGES.has(language) && !originalContent;
  const localization = useLocalizedVerse(verse, language, { enabled: isFull && !originalContent });

  if (!verse) return null;

  const {
    id,
    chapterNumber,
    verseNumber,
    sanskrit,
    transliteration,
    translationEnglish,
    translationHindi,
    translationSources,
    additionalTranslations = [],
    explanationEnglish,
    explanationHindi,
    sourceCommentary,
    detailedExplanations = [],
    wordMeanings = [],
    tags = [],
    comments,
    source,
    sourceText,
    verificationStatus,
  } = verse;

  const isClickable = !!onClick || variant === 'compact' || variant === 'citation';
  const isRamayana = verse.book === 'ramayana' || Boolean(verse.kanda);
  const isVishnuPurana = verse.book === 'vishnu-purana' || id?.startsWith('vishnu-purana_');
  const localizedContent = originalContent || localization.content;
  const sourceLanguage = language === 'hi' && translationHindi
    ? 'hindi'
    : translationEnglish ? 'english' : 'hindi';
  const sourceTranslation = sourceLanguage === 'hindi' ? translationHindi : cleanLegacyGitaTranslation(id, translationEnglish);
  const sourceExplanation = sourceLanguage === 'hindi' ? explanationHindi : explanationEnglish;
  const contentLanguage = localizedContent
    ? CONTENT_LANGUAGE_NAMES[language]
    : sourceLanguage;
  const usesDevanagari = ['hindi', 'marathi', 'sanskrit'].includes(contentLanguage);
  const vocabulary = cleanWordMeanings(
    localizedContent?.wordMeanings?.length ? localizedContent.wordMeanings : wordMeanings,
  );
  const translationText = stripReferencePrefix(localizedContent?.translation || sourceTranslation);
  const explanationText = originalContent ? '' : stripReferencePrefix(localizedContent?.explanation || sourceExplanation);
  const contextText = originalContent ? '' : localizedContent?.context || comments;
  const contextLanguage = localizedContent?.context ? contentLanguage : 'english';
  const preferredCommentaryLanguage = needsLocalization ? 'english' : sourceLanguage;
  const commentaries = detailedExplanations
    .filter((item) => isSubstantiveText(item?.explanation))
    .sort((a, b) => {
      const rank = (item) => item.language === preferredCommentaryLanguage
        ? 0
        : item.language === 'sanskrit' ? 1 : 2;
      return rank(a) - rank(b);
    });
  const alternateTranslations = additionalTranslations.filter((item) => (
    !needsLocalization
    && item?.language === sourceLanguage
    && isSubstantiveText(item?.translation)
    && stripReferencePrefix(item.translation) !== translationText
  ));
  const sourceTranslator = localizedContent?.basedOn?.author
    || translationSources?.[sourceLanguage]?.author
    || (isVishnuPurana && sourceLanguage === 'english' ? 'M. N. Dutt' : null)
    || (!isRamayana && !isVishnuPurana && sourceLanguage === 'english' ? 'Swami Sivananda' : null)
    || (!isRamayana && !isVishnuPurana && sourceLanguage === 'hindi' ? 'Swami Tejomayananda' : null)
    || (isRamayana && source?.includes('rahular/itihasa') && sourceLanguage === 'english'
      ? 'M. N. Dutt'
      : null);
  const translationAttribution = originalContent ? toolsCopy.ai : needsLocalization
    ? localizedContent
      ? `${labels.machineTranslatedFrom}${sourceTranslator ? ` ${sourceTranslator}` : ` ${sourceLanguage}`}`
      : sourceTranslator ? `${labels.translatedBy} ${sourceTranslator}` : null
      : sourceTranslator ? `${labels.translatedBy} ${sourceTranslator}` : null;
  const localizationMessage = originalContent ? null : !needsLocalization
    ? null
    : localization.status === 'loading'
      ? labels.translating
      : localizedContent
        ? labels.machineReviewPending
        : labels.sourceFallback;
  const hasExplanation = explanationText && explanationText !== translationText;
  const hasCommentary = commentaries.length > 0 || isSubstantiveText(sourceCommentary);
  const displayedCommentaries = commentaries.length > 0
    ? commentaries
    : hasCommentary
      ? [{ author: labels.commentaries, language: sourceLanguage, explanation: sourceCommentary }]
      : [];
  const sourceDescription = isVishnuPurana
    ? 'Complete English translation: M. N. Dutt (1896), public domain'
    : isRamayana
    ? (source?.includes('rahular/itihasa')
      ? 'Sanskrit: Valmiki Ramayana Dataset · English translation: M. N. Dutt via the Itihāsa corpus'
      : 'Sanskrit and supporting text: Valmiki Ramayana Dataset')
    : (sourceText || 'Bhagavad Gita');
  const unmatchedRamayana = isRamayana && verificationStatus !== 'source-matched' && !source?.includes('rahular/itihasa');
  const unreviewedCopy = UNREVIEWED_SOURCE_COPY[language] || UNREVIEWED_SOURCE_COPY.en;
  const verseReference = isVishnuPurana
    ? `Vishnu Purana, Part ${verse.partNumber || chapterNumber}, Section ${verse.sectionNumber || verseNumber}`
    : isRamayana
      ? `Valmiki Ramayana ${verse.kandaNumber || verse.chapterNumber}.${verse.sarga}.${verse.shlokaNumber} · ${verse.kanda || `Kanda ${verse.kandaNumber}`}, Sarga ${verse.sarga}, Shloka ${verse.shlokaNumber}`
      : `Bhagavad Gita, Chapter ${chapterNumber}, Verse ${verseNumber}`;
  const referenceUrl = isRamayana ? 'https://www.valmikiramayan.net/'
    : `https://www.gitasupersite.iitk.ac.in/srimad?language=dv&field_chapter_value=${chapterNumber}&field_nsutra_value=${verseNumber}&etsiva=1`;

  const handleClick = () => {
    if (onClick) {
      onClick(verse);
    } else if (id) {
      navigate(isVishnuPurana
        ? `/vishnu-purana/${verse.partNumber || chapterNumber}/${verse.sectionNumber || verseNumber}`
        : `/verses/${id}`);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && isClickable) {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <article
      className={`verse-card verse-card--${variant} ${isClickable ? 'verse-card--clickable' : ''} ${className}`}
      style={isFull ? { '--reader-scale': preferences.size } : undefined}
      onClick={isClickable ? handleClick : undefined}
      onKeyDown={isClickable ? handleKeyDown : undefined}
      tabIndex={isClickable ? 0 : undefined}
      role={isClickable ? 'button' : 'article'}
      aria-label={verseReference}
      id={`verse-${id || `${chapterNumber}-${verseNumber}`}`}
    >
      {/* Corner flourishes - the recurring motif */}
      <CornerFlourish position="top-right" size={variant === 'compact' ? 32 : 48} />
      <CornerFlourish position="bottom-left" size={variant === 'compact' ? 32 : 48} />

      {/* Verse reference badge */}
      <div className="verse-card__ref">
        <span className="verse-card__ref-label">
          {isFull
            ? isVishnuPurana ? verseReference
              : isRamayana ? `${t('sarga')} ${verse.sarga} · ${t('shloka')} ${verse.shlokaNumber}`
              : `${t('chapter')} ${chapterNumber} · ${t('verse')} ${verseNumber}`
            : isVishnuPurana
            ? `Vishnu Purana · Part ${verse.partNumber || chapterNumber} · Section ${verse.sectionNumber || verseNumber}`
            : verse.book === 'ramayana' || verse.kanda
            ? `${verse.kanda || `${t('kanda')} ${verse.kandaNumber}`} · ${t('sarga')} ${verse.sarga} · ${t('shloka')} ${verse.shlokaNumber}`
            : `${t('chapter')} ${chapterNumber} · ${t('verse')} ${verseNumber}`}
        </span>
        {similarity !== undefined && (
          <span className="verse-card__similarity" title="Relevance score">
            {similarity >= 0.8 ? 'Strong match' : similarity >= 0.55 ? 'Relevant match' : 'Related passage'}
          </span>
        )}
      </div>

      {isFull && <>
        <ReaderPreferences language={language} preferences={preferences} onChange={updatePreferences} hasSanskrit={Boolean(sanskrit)} />
        <p className="verse-card__reading-guide">{toolsCopy.guide}</p>
        <details className="verse-card__listen verse-card__disclosure" onToggle={(event) => setListeningOpen(event.currentTarget.open)}>
          <summary>{toolsCopy.listen}</summary>
          {listeningOpen && <ReadAloudControls verseKey={id || `${chapterNumber}-${verseNumber}`}
            book={isRamayana ? 'ramayana' : isVishnuPurana ? 'vishnu-purana' : verse.source_id || verse.book || 'bhagavad-gita'}
            chapterNumber={chapterNumber} verseNumber={verseNumber} sanskrit={sanskrit}
            translation={translationText} explanation={explanationText} context={contextText}
            commentaries={displayedCommentaries} language={language} contentLanguage={contentLanguage}
            disabled={needsLocalization && localization.status === 'loading'} />}
        </details>
      </>}

      {/* Sanskrit - always the visual leader */}
      {sanskrit && (!isFull || preferences.sanskrit) && (
        <div className="verse-card__sanskrit devanagari-hero" lang="sa">
          {scriptureLines(sanskrit).map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}
        </div>
      )}

      {isFull && transliteration && (
        <details className="verse-card__disclosure verse-card__transliteration-section">
          <summary>{labels.transliteration}</summary>
          <p className="verse-card__transliteration">{transliteration}</p>
        </details>
      )}

      <div className="verse-card__content-grid">
        {/* Read: a direct translation follows the original text. */}
        <section className="verse-card__section verse-card__translation-area">
          <div className="verse-card__section-heading">
            <h2 className="verse-card__section-title">{unmatchedRamayana ? unreviewedCopy.title : originalContent ? t('meaning') : labels.translation}</h2>
            {translationAttribution && (
              <span className="verse-card__attribution">
                {translationAttribution}
              </span>
            )}
          </div>
          {isFull && isRamayana && <p className="verse-card__provenance-note">{unmatchedRamayana ? unreviewedCopy.note : labels.matchedPending}</p>}
          <ReadableText
            text={translationText || t('translationUnavailable')}
            className={`verse-card__translation ${usesDevanagari ? 'devanagari' : ''}`}
            lang={localizedContent ? language : sourceLanguage === 'hindi' ? 'hi' : 'en'}
          />

          {isFull && <div className="verse-card__assistant-row"><ReadingAssistant language={language} sectionTitle={labels.translation} reference={verseReference} text={translationText} verseId={id} /></div>}
          {isFull && hasPublishedTranslation && assistedMeaning && <details className="verse-card__disclosure verse-card__assisted-meaning">
            <summary>{toolsCopy.ai}</summary>
            <ReadableText text={assistedMeaning.translation} lang={language} />
          </details>}

          {isFull && localizationMessage && (
            <p
              className={`verse-card__localization-note verse-card__localization-note--${localization.status}`}
              role="status"
              aria-live="polite"
            >
              {localizationMessage}
            </p>
          )}

          {isFull && alternateTranslations.length > 0 && (
            <details className="verse-card__disclosure verse-card__alternate-translations">
              <summary>{labels.compareTranslations}</summary>
              <div className="verse-card__alternate-list">
                {alternateTranslations.map((item, index) => (
                  <article className="verse-card__alternate" key={`${item.author}-${index}`}>
                    <h4>{item.author || labels.translation}</h4>
                    <ReadableText text={stripReferencePrefix(item.translation)} className={usesDevanagari ? 'devanagari' : ''} />
                  </article>
                ))}
              </div>
            </details>
          )}
        </section>

        {isFull && (verse.source_id === 'bhagavad-gita' || verse.book === 'bhagavad-gita' || id?.startsWith('bhagavad-gita_')) && (
          <GitaStudyFigure chapter={chapterNumber} verse={verseNumber} />
        )}

        {/* Understand: supporting lexical and explanatory material. */}
        {isFull && vocabulary.length > 0 && (
          <details className="verse-card__disclosure verse-card__word-meanings">
            <summary>{labels.wordMeaning}</summary>
            <dl className="verse-card__word-list">
              {vocabulary.map((item, index) => (
                <div className="verse-card__word-item" key={`${item.word}-${index}`}>
                  <dt className="devanagari">{item.word}</dt>
                  <dd>{item.meaning}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}

        {isFull && hasExplanation && (
          <section className="verse-card__section">
            <div className="verse-card__section-heading">
              <h3 className="verse-card__section-title">{labels.explanation}</h3>
              {localizedContent?.explanationSource && (
                <span className="verse-card__attribution">
                  {labels.explanationFrom} {localizedContent.explanationSource}
                  {localizedContent.explanationIsExcerpt ? ` · ${labels.translatedExcerpt}` : ''}
                </span>
              )}
            </div>
            <ReadableText
              text={explanationText}
              className={`verse-card__explanation ${usesDevanagari ? 'devanagari' : ''}`}
              lang={localizedContent ? language : sourceLanguage === 'hindi' ? 'hi' : 'en'}
            />
            <ReadingAssistant language={language} sectionTitle={labels.explanation} reference={verseReference} text={explanationText} verseId={id} />
          </section>
        )}

        {isFull && isSubstantiveText(contextText) && (
          <section className="verse-card__section verse-card__context">
            <div className="verse-card__section-heading">
              <h3 className="verse-card__section-title">{labels.narrativeContext}</h3>
            </div>
            <ReadableText
              text={contextText}
              className={['hindi', 'marathi', 'sanskrit'].includes(contextLanguage) ? 'devanagari' : ''}
              lang={contextLanguage === 'english' ? 'en' : language}
            />
          </section>
        )}

        {/* Study deeply: source-attributed interpretations remain visible. */}
        {isFull && displayedCommentaries.length > 0 && (
          <details className="verse-card__disclosure verse-card__commentaries">
            <summary>{labels.commentaries}<span>{displayedCommentaries.length} {t('sourceCount')}</span></summary>
            <div className="verse-card__commentary-list">
              {displayedCommentaries.map((item, index) => (
                <details
                  className="verse-card__commentary-source"
                  key={`${item.author}-${index}`}
                >
                  <summary className="verse-card__commentary-heading">
                    <span>{item.author || labels.commentaries}</span>
                    {item.language && <small>{item.language}</small>}
                  </summary>
                  <ReadableText
                    text={item.explanation}
                    className={`${['hindi', 'marathi', 'sanskrit'].includes(item.language) ? 'devanagari ' : ''}commentary-text`}
                    lang={({ english: 'en', hindi: 'hi', sanskrit: 'sa', bengali: 'bn', marathi: 'mr', telugu: 'te', tamil: 'ta' })[item.language]}
                  />
                  <ReadingAssistant language={language} sectionTitle={`${labels.commentaries}: ${item.author}`} reference={verseReference} text={item.explanation} verseId={id} />
                </details>
              ))}
            </div>
          </details>
        )}

        {isFull && (
          <details className="verse-card__disclosure verse-card__source-notes">
            <summary>{labels.sources}</summary>
            <div className="verse-card__source-note-body">
              <p>{sourceDescription}</p>
              <p>{labels.sourceSeparation}</p>
              {!isVishnuPurana && <p><a className="verse-card__reference-link" href={referenceUrl} target="_blank" rel="noopener noreferrer">{toolsCopy.reference} ↗</a></p>}
              {isRamayana && (
                <p className="verse-card__verification-note">
                  {verificationStatus === 'source-matched' || source?.includes('rahular/itihasa')
                    ? labels.matchedPending
                    : unreviewedCopy.note}
                </p>
              )}
              {!isRamayana && (
                <p className="verse-card__verification-note">{labels.sourceCompiled}</p>
              )}
            </div>
          </details>
        )}
      </div>

      {/* Tags */}
      {tags.length > 0 && variant === 'full' && (
        <div className="verse-card__tags">
          {tags.slice(0, variant === 'compact' ? 2 : 5).map(tag => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
      )}
    </article>
  );
}
