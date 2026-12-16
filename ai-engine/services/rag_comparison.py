import json
import re
from difflib import SequenceMatcher
from core.document_loader import extract_text_from_file
from core.llm import ask_groq

MAX_CHARS_PER_DOCUMENT = 18000


def _truncate(text: str) -> str:
    if len(text) <= MAX_CHARS_PER_DOCUMENT:
        return text
    return text[:MAX_CHARS_PER_DOCUMENT] + "\n[Document truncated for analysis]"


def _lexical_similarity(text_a: str, text_b: str) -> float:
    normalized_a = re.sub(r"\s+", " ", text_a.lower()).strip()
    normalized_b = re.sub(r"\s+", " ", text_b.lower()).strip()
    if not normalized_a or not normalized_b:
        return 0.0

    sequence_score = SequenceMatcher(None, normalized_a, normalized_b).ratio()
    words_a = set(re.findall(r"\b[\w$.-]+\b", normalized_a))
    words_b = set(re.findall(r"\b[\w$.-]+\b", normalized_b))
    union = words_a | words_b
    jaccard_score = len(words_a & words_b) / len(union) if union else 0.0
    return round((sequence_score * 0.55 + jaccard_score * 0.45) * 100, 1)


def _normalize_findings(value):
    if not isinstance(value, list):
        return []
    normalized = []
    for item in value:
        if isinstance(item, str):
            normalized.append({"text": item, "document": None, "page": None, "section": None})
        elif isinstance(item, dict):
            normalized.append({
                "text": str(item.get("text") or item.get("finding") or item.get("description") or "").strip(),
                "document": item.get("document") or item.get("source") or None,
                "page": item.get("page") or item.get("page_number") or None,
                "section": item.get("section") or item.get("heading") or None,
            })
    return [item for item in normalized if item["text"]]


def _normalize_report(raw_report: dict, lexical_score: float, filename_a: str, filename_b: str):
    if not isinstance(raw_report, dict):
        raw_report = {}

    try:
        similarity = float(raw_report.get("similarity_score", lexical_score))
    except (TypeError, ValueError):
        similarity = lexical_score
    similarity = round(max(0.0, min(100.0, similarity)), 1)

    return {
        "document_a": filename_a,
        "document_b": filename_b,
        "similarity_score": similarity,
        "executive_summary": str(raw_report.get("executive_summary") or "The documents were compared, but no executive summary was generated.").strip(),
        "similarities": _normalize_findings(raw_report.get("similarities") or raw_report.get("key_similarities")),
        "differences": _normalize_findings(raw_report.get("differences") or raw_report.get("key_differences")),
        "added_content": _normalize_findings(raw_report.get("added_content") or raw_report.get("added")),
        "removed_content": _normalize_findings(raw_report.get("removed_content") or raw_report.get("removed")),
        "modified_content": _normalize_findings(raw_report.get("modified_content") or raw_report.get("modified")),
        "important_findings": _normalize_findings(raw_report.get("important_findings") or raw_report.get("important_changes")),
    }


def compare_documents(file_path_a: str, filename_a: str, file_path_b: str, filename_b: str) -> dict:
    text_a = extract_text_from_file(file_path_a)
    text_b = extract_text_from_file(file_path_b)
    if not text_a.strip():
        raise ValueError(f"Document A is empty or unreadable: {filename_a}")
    if not text_b.strip():
        raise ValueError(f"Document B is empty or unreadable: {filename_b}")

    text_a = _truncate(text_a)
    text_b = _truncate(text_b)
    lexical_score = _lexical_similarity(text_a, text_b)

    prompt = f'''You are an expert document analyst. Compare two different documents without assuming they are versions of the same file.
Only report conclusions supported by the supplied text. Do not invent differences or infer equivalence merely from similar wording.

DOCUMENT A: {filename_a}
{text_a}

DOCUMENT B: {filename_b}
{text_b}

Produce valid JSON only, without Markdown fences. Use this exact structure:
{{
  "similarity_score": number from 0 to 100,
  "executive_summary": "concise executive comparison",
  "similarities": [{{"text":"...","document":"DOCUMENT A or DOCUMENT B or Both","page":"page number if stated","section":"section name if stated"}}],
  "differences": [{{"text":"...","document":"...","page":"...","section":"..."}}],
  "added_content": [{{"text":"content present only in Document B","document":"DOCUMENT B","page":"...","section":"..."}}],
  "removed_content": [{{"text":"content present only in Document A","document":"DOCUMENT A","page":"...","section":"..."}}],
  "modified_content": [{{"text":"state Document A value and Document B value","document":"Both","page":"...","section":"..."}}],
  "important_findings": [{{"text":"important change requiring attention","document":"...","page":"...","section":"..."}}]
}}
Identify genuinely equivalent meaning separately from textual similarity. Include changed dates, financial amounts, names, identifiers, obligations, responsibilities, additions and removals when supported.'''

    response = ask_groq(prompt)
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", response.strip(), flags=re.I)

    try:
        raw_report = json.loads(cleaned)
    except json.JSONDecodeError:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start >= 0 and end > start:
            raw_report = json.loads(cleaned[start:end + 1])
        else:
            raw_report = {"executive_summary": "The AI could not format a structured report. Please compare the source documents directly."}

    report = _normalize_report(raw_report, lexical_score, filename_a, filename_b)
    if raw_report.get("similarity_score") is None:
        report["similarity_score"] = lexical_score
    return report
