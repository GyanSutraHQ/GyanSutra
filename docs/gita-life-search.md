# Gita verse visuals and daily-life search

## How it works

- The Bhagavad Gita landing page links to seven browseable groups: emotions, study, work, relationships, habits, values, and spirituality. Search uses an editorial set of 74 topic cards, including selected English, Hindi, and Hinglish aliases. The headings and study notes are in English in this release; expanding locale coverage requires editorial review with native speakers. Unmatched queries retain the regular scripture search flow, rather than receiving an invented reference.
- Exact references such as `2:47`, `Bhagavad Gita chapter 2 verse 47`, and `२.४७` open the canonical Gita reader route. An invalid precise reference is never redirected to a different verse. Life topics may have several relevant answers: they show a lead passage and related verse links with context, rather than silently opening a single answer. Each verse in a range has its own link. Vishnu Purana and Ramayana remain separate search scopes.
- The visual system retains the three existing image assets and the 2.62–63 sequence. It provides an accessible vector chapter map for all other verses, with 126 curated thematic passages, a verse-specific marker, and selected verse-level focus labels. Diagrams are symbolic editorial aids and reuse motifs; this is not 701 separately commissioned paintings.
- References follow the checked-in 701-verse Gyan Sutra edition. In Chapter 13, 13.1 is Arjuna’s question, so the field teaching starts at 13.2. Several other editions omit this opening question. Use the app’s stable identifiers rather than assuming other edition numbers match. [IIT Kanpur Gita Supersite](https://heritage.iitk.ac.in/SBG) supports comparison with the source text and other translations.
- Gita 5.27 and 8.7 had narrowly scoped spelling errors in older live Firestore text, though the versioned text is already correct. The UI repairs these two legacy strings at display time; it does not update live Firestore or rewrite original sources.
- Sarathi remains available as the existing source-grounded guide. These deterministic search links do not alter the Sarathi RAG ranking, QA bank, or prompts.

## Review and rollout

1. Apply the patch on a feature branch and run `npm ci && npm test && npm run lint && npm run build` in `frontend/`.
2. In `backend/`, run `uv sync --frozen`, `uv run python -m scripts.verify_data`, and `uv run pytest tests/test_api.py tests/test_firestore.py`. Run the full suite against your environment as well.
3. Check search and reader paths in a staging build. Try English study queries, a Hindi natural-language alias, an exact verse in Indic digits, a Chapter 13 reference, an out-of-range reference, and searches under each scripture filter. Confirm Android separately before shipping its native build.
4. Frontend and backend can roll out independently: the frontend double-checks result scope when connected to an older backend. By default, scoped backend search filters up to 20 global candidates before returning the requested number. For true Firestore scoping **before** vector ranking, create a composite vector index for the `verses` collection with ascending `source_id` plus flat `embedding` (384 dimensions). Use the existing database; verify all three scripture corpora have `source_id`. Once the index is ready, enable `SEARCH_SOURCE_VECTOR_INDEX_ENABLED=true` and check staging. Follow the [Firestore prefiltering documentation](https://firebase.google.com/docs/firestore/vector-search#pre-filter_documents). The search route falls back to filtering global candidates if Firestore reports a failed precondition as the index builds. No index creation, data write, or deployment is included here.
5. Review copy with a Gita scholar and locale reviewers. Add small batches of de-identified queries, including negative and ambiguous cases, before expanding topic coverage. Do not log sensitive personal queries by default or route crisis/abuse questions to a verse in place of appropriate support. The editorial shortcut exclusion list is not a crisis detector.

## Known baseline findings (before these changes)

- Live search dropped the selected scripture filter on submit, offered no dedicated Vishnu Purana filter, and ranked Gita 6.26 sixth for “I keep losing focus while studying.” The patch preserves and separates scopes and places 6.26 first as the curated passage for this query.
- The full backend suite against the original checkout produced 104 passes and three failures: the local embedding vectors did not match the JavaScript reference fixture, and two keyword/hybrid tests expected 2.47 but ranked 5.4 first. Those are separate from the curated search changes. Check model provenance and the expected retrieval relevance on staging before changing models or reindexing.

For cache policy, release verification and staging steps, see [Deployment freshness](deployment-freshness.md).
