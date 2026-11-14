import json

import pytest

from gyansutra.config import ROOT
from gyansutra.text import (
    classify_guardrail,
    clean_commentary,
    direct_request,
    explicit_references,
    follow_up,
    is_word_gloss,
    modernize,
    rerank,
    unsupported_references,
)

CASES = json.loads((ROOT / "tests/fixtures/legacy_contract.json").read_text())


@pytest.mark.parametrize("case", CASES, ids=lambda c: c["question"])
def test_legacy_routing_parity(case):
    question = case["question"]
    assert explicit_references(question) == case["references"]
    assert follow_up(question) == case["followUp"]
    assert direct_request(question) == case["direct"]
    assert classify_guardrail(question) == case["guardrail"]
    assert classify_guardrail(question, "hi") == case["guardrailHindi"]


def test_citation_checks_and_modern_english():
    assert unsupported_references("Chapter 18 Verse 66 [S1]", ["bhagavad-gita_2_47"], 1)
    assert unsupported_references("Do your duty [S7]", ["bhagavad-gita_2_47"], 1)
    assert unsupported_references("Do your duty", ["bhagavad-gita_2_47"], 1)
    assert not unsupported_references("Gita 2.47 teaches duty [S1]", ["bhagavad-gita_2_47"], 1)
    assert (
        modernize("Thou art responsible for thy effort; thou shalt act.")
        == "You are responsible for your effort; you shall act."
    )


def test_rerank_deduplicates_and_keeps_exact_reference():
    values = [
        {"id": "a", "similarity": 0.9, "translationEnglish": "duty"},
        {"id": "b", "similarity": 1},
        {"id": "a", "similarity": 0.8},
    ]
    assert [v["id"] for v in rerank(values, "duty")] == ["b", "a"]


def test_clean_commentary_strips_gloss_and_repairs_ocr():
    raw_with_commentary = (
        "2.47 कर्मणि in work? ते thy? मा never?।\n"
        "Commentary One controls senses? action and anger? How can he expect? "
        "It brings tranillity, eanimity, and acisition of truth against a coner."
    )
    cleaned = clean_commentary(raw_with_commentary)
    assert "कर्मणि" not in cleaned
    assert "tranquillity" in cleaned
    assert "equanimity" in cleaned
    assert "acquisition" in cleaned
    assert "conquer" in cleaned
    assert "senses, action" in cleaned
    assert "anger? How can he expect?" in cleaned

    assert clean_commentary("2.42-2.43 No Commentary.") == ""
    assert clean_commentary("2.47 कर्मणि in work? ते thy?") == ""


def test_direct_request_excludes_explanations_and_summaries():
    assert direct_request("Quote Bhagavad Gita 2.47") is True
    assert direct_request("Show me the translation of Valmiki Ramayana 3.1.1") is True
    assert direct_request("Explain the translation of Valmiki Ramayana 3.1.1") is False
    assert direct_request("Summarize Valmiki Ramayana 3.1.1 translation") is False
    assert direct_request("What does the translation of Gita 2.47 mean?") is False
    assert direct_request("Explain the text of Gita 2.47") is False
    assert direct_request("गीता 2.47 का अनुवाद समझाओ") is False
    assert (
        direct_request(
            "For Bhagavad Gita 2.47, explain simply (Translation). "
            "Keep literal meaning and interpretation distinct; do not invent details."
        )
        is False
    )


def test_is_word_gloss_detects_devanagari_glosses():
    assert (
        is_word_gloss("आत्मवान् selfpossessed, दुर्धर्षः invincible रामः Rama, महारण्यम् great forest")
        is True
    )
    assert is_word_gloss("तपस्वी ascetic, वाल्मीकि: Valmiki, तप: austerity") is True
    assert (
        is_word_gloss("The invincible and selfpossessed Rama entered the great forest of Dandaka.")
        is False
    )
