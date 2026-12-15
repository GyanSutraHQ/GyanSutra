"""Build a cited glossary from the pinned Gita source's word meanings."""
import json
import hashlib
import re
from pathlib import Path

root = Path(__file__).resolve().parents[2]
source = root / "backend/data/raw/source-audit/gita-verse.json"
audit = json.loads((root / "docs/scripture-source-audit.json").read_text())
assert hashlib.sha256(source.read_bytes()).hexdigest() == audit["gita"]["upstreamSha256"]["verse"]
entries = {}
for row in json.loads(source.read_text()):
    reference = f'{row["chapter_number"]}.{row["verse_number"]}'
    for part in row["word_meanings"].split(";"):
        if "—" not in part:
            continue
        word, meaning = part.strip().split("—", 1)
        word, meaning = word.strip(), meaning.strip()
        if word and meaning:
            key = word, meaning
            entries.setdefault(key, []).append(reference)
# The compiled corpus also supplies Devanagari forms, including 11.19,
# whose upstream word_meanings field contains only a transliteration.
devanagari = {}
for row in json.loads((root / "backend/data/gita.json").read_text()):
    reference = f'{row["chapter_number"]}.{row["verse_number"]}'
    text = re.sub(r"^English Commentary By [^\d]+", "", row.get("word_meanings", ""), flags=re.I)
    text = re.sub(r"^\s*\d+\.\d+\.?\s*", "", text)
    text = re.split(r"\.?\s*Commentary\b", text, flags=re.I)[0]
    for part in text.split("?"):
        match = re.match(r"^([\u0900-\u097f]+)\s+(.+)$", part.strip())
        if match:
            word, meaning = match.groups()
            devanagari.setdefault((word, meaning.strip()), []).append(reference)
result = {
    "source": "gita/gita",
    "revision": audit["gita"]["upstreamRevision"],
    "entries": [{"word": word, "meaning": meaning, "verses": refs}
                for (word, meaning), refs in entries.items()] + [
                    {"word": word, "meaning": meaning, "verses": refs, "compiled": True}
                    for (word, meaning), refs in devanagari.items()]
}
(root / "frontend/src/data/gita/dictionary.json").write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n")
print(len(result["entries"]), "cited entries")
