import os
import re
import pandas as pd
from dateparser.search import search_dates
from core.document_loader import extract_text_from_file

_nlp = None

def get_spacy_model():
    """
    Lazily loads the spaCy model.
    Falls back to a blank English pipeline with a rule-based sentencizer
    if 'en_core_web_sm' is not installed.
    """
    global _nlp
    if _nlp is None:
        import spacy
        try:
            _nlp = spacy.load("en_core_web_sm")
        except OSError:
            print("Warning: spaCy model 'en_core_web_sm' is not installed; falling back to blank English sentencizer.")
            _nlp = spacy.blank("en")
            _nlp.add_pipe("sentencizer")
    return _nlp

deadline_keywords = [
    "boarding",
    "gate closes",
    "reporting",
    "last date",
    "submit",
    "submission",
    "due",
    "closing",
    "expiry",
    "expiration",
    "registration",
    "exam",
    "interview",
    "meeting",
    "renewal",
    "deadline",
    "terminate",
    "termination",
    "notice period",
    "probation",
    "review",
    "audit",
    "compliance",
    "payment",
    "invoice"
]

NON_DEADLINE_PHRASES = [
    "published on",
    "created on",
    "document date",
    "last updated",
    "effective date:",
    "date of issue",
    "prepared on",
]

RELATIVE_PATTERNS = [
    r"\bwithin\s+\d+\s+(?:calendar\s+|business\s+|working\s+)?(?:days?|weeks?|months?|years?|hours?)\b",
    r"\b(?:before|by)\s+the\s+end\s+of\s+(?:the\s+)?(?:month|quarter|year|week)\b",
    r"\b(?:after|upon)\s+(?:approval|signing|execution|receipt|notice|termination|receiving)\b",
    r"\bno\s+later\s+than\s+\d+\s+(?:days?|weeks?|months?|hours?)\b",
    r"\b\d+\s+(?:days?|weeks?|months?|hours?)\s+(?:prior\s+to|before|after)\b",
]

HIGH_PRIORITY_TERMS = [
    "urgent", "immediate", "mandatory", "critical", "final", "penalty",
    "termination", "expiry", "expiration", "compliance", "legal", "overdue", "last date"
]

MEDIUM_PRIORITY_TERMS = [
    "submit", "submission", "review", "renewal", "due", "audit", "approval", "notice"
]

RESPONSIBLE_PATTERNS = [
    (r"\b(human resources|hr|people ops)\b", "HR"),
    (r"\b(finance|accounting|payroll|billing)\b", "Finance"),
    (r"\b(legal|compliance|counsel)\b", "Legal"),
    (r"\b(it|security|infosec|engineering)\b", "IT / Engineering"),
    (r"\b(manager|supervisor|lead|director)\b", "Manager"),
    (r"\b(employee|staff|contractor|vendor|client|applicant)\b", "Employee / Assignee"),
    (r"\b(admin|administration|operations)\b", "Administration"),
]


def _clean_filename(filename: str) -> str:
    if not filename:
        return "Unknown Document"
    base = os.path.basename(filename)
    # Strip one or more leading UUID prefixes like 5136ea3b-66b9-4a83-a015-243dc67b49ca_
    cleaned = re.sub(
        r"^(?:[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}_)+",
        "",
        base,
    )
    return cleaned or base


def _has_explicit_time(matched_string: str) -> bool:
    return bool(re.search(r"\b\d{1,2}:\d{2}\b|\b\d{1,2}\s*(?:am|pm)\b", matched_string, re.IGNORECASE))


def _build_human_description(sentence_text: str) -> str:
    cleaned = re.sub(r"\s+", " ", sentence_text).strip()
    # Remove leading bullet/numbering like "1." or "-"
    cleaned = re.sub(r"^(?:[\d]+[\.\)]\s*|[-•*]\s*)", "", cleaned)
    if len(cleaned) > 220:
        cleaned = cleaned[:217].rstrip() + "..."
    return cleaned


def _detect_priority(text_lower: str) -> str:
    if any(t in text_lower for t in HIGH_PRIORITY_TERMS):
        return "High"
    if any(t in text_lower for t in MEDIUM_PRIORITY_TERMS):
        return "Medium"
    return "Low"


def _detect_responsible(text_lower: str) -> str:
    for pattern, label in RESPONSIBLE_PATTERNS:
        if re.search(pattern, text_lower):
            return label
    return "Unassigned"


def _detect_requirements(sentence_text: str) -> str:
    lower = sentence_text.lower()
    if any(k in lower for k in ["must ", "shall ", "required to ", "needs to ", "mandatory"]):
        return sentence_text[:180] + ("..." if len(sentence_text) > 180 else "")
    return ""


def _extract_page_ref(text: str, char_pos: int) -> str:
    prefix = text[:max(0, char_pos)]
    pages = re.findall(r"\[?\bPage\s+(\d+)\b\]?", prefix, flags=re.IGNORECASE)
    if pages:
        return f"Page {pages[-1]}"
    sections = re.findall(r"\bSection\s+([\d\.]+)\b", prefix, flags=re.IGNORECASE)
    if sections:
        return f"Section {sections[-1]}"
    return "N/A"


def extract_deadlines_from_text(text: str, source_name: str) -> list:
    """
    Parses document text, identifies explicit dates and relative deadlines,
    and builds human-readable descriptions with source references.
    """
    if not text or not text.strip():
        return []

    clean_source = _clean_filename(source_name)
    results = []
    nlp = get_spacy_model()
    doc = nlp(text)

    char_cursor = 0
    for sent in doc.sents:
        sentence_text = sent.text.strip()
        if not sentence_text:
            continue

        sent_pos = text.find(sentence_text, char_cursor)
        if sent_pos != -1:
            char_cursor = sent_pos + len(sentence_text)
        page_ref = _extract_page_ref(text, sent_pos if sent_pos != -1 else char_cursor)
        sent_lower = sentence_text.lower()

        # Skip pure metadata/publication dates
        if any(phrase in sent_lower for phrase in NON_DEADLINE_PHRASES) and not any(
            k in sent_lower for k in ["submit", "due", "deadline", "must", "shall", "required"]
        ):
            continue

        human_desc = _build_human_description(sentence_text)

        # 1. Explicit dates
        dates_found = search_dates(sentence_text, settings={'STRICT_PARSING': True})
        matched_any_explicit = False

        if dates_found:
            for matched_string, datetime_object in dates_found:
                date_start = sentence_text.find(matched_string)
                if date_start == -1:
                    continue
                date_end = date_start + len(matched_string)

                window_size = 80
                context_start = max(0, date_start - window_size)
                context_end = min(len(sentence_text), date_end + window_size)
                context_text = sentence_text[context_start:context_end].lower()

                matching_keyword = None
                for keyword in deadline_keywords:
                    if keyword in context_text or keyword in sent_lower:
                        matching_keyword = keyword
                        break

                if matching_keyword:
                    matched_any_explicit = True
                    has_time = _has_explicit_time(matched_string)
                    results.append({
                        "Document": clean_source,
                        "Deadline": datetime_object,
                        "Event": human_desc,
                        "MatchedString": matched_string,
                        "type": matching_keyword.title(),
                        "context": sentence_text,
                        "priority": _detect_priority(sent_lower),
                        "responsible": _detect_responsible(sent_lower),
                        "requirements": _detect_requirements(sentence_text),
                        "pageRef": page_ref,
                        "hasTime": has_time,
                        "isRelative": False,
                        "isAmbiguous": False,
                        "relativeExpression": "",
                    })

        # 2. Relative / ambiguous deadlines
        if not matched_any_explicit:
            for rel_pat in RELATIVE_PATTERNS:
                rel_match = re.search(rel_pat, sentence_text, flags=re.IGNORECASE)
                if rel_match:
                    rel_expr = rel_match.group(0)
                    matching_keyword = next(
                        (kw for kw in deadline_keywords if kw in sent_lower),
                        "Relative"
                    )
                    results.append({
                        "Document": clean_source,
                        "Deadline": None,
                        "Event": f"{human_desc} (Exact due date depends on reference event: {rel_expr})",
                        "MatchedString": rel_expr,
                        "type": matching_keyword.title(),
                        "context": sentence_text,
                        "priority": _detect_priority(sent_lower),
                        "responsible": _detect_responsible(sent_lower),
                        "requirements": _detect_requirements(sentence_text),
                        "pageRef": page_ref,
                        "hasTime": False,
                        "isRelative": True,
                        "isAmbiguous": True,
                        "relativeExpression": rel_expr,
                    })
                    break

    return results


def consolidate_deadlines(all_deadlines: list) -> list:
    if not all_deadlines:
        return []

    explicit = [d for d in all_deadlines if d.get("Deadline") is not None]
    relative = [d for d in all_deadlines if d.get("Deadline") is None]

    consolidated = []

    if explicit:
        df = pd.DataFrame(explicit)
        df['Deadline'] = pd.to_datetime(df['Deadline'], utc=True)
        df['DateOnly'] = df['Deadline'].dt.date
        df['HasTime'] = df['hasTime'].astype(bool)
        df['MatchedStringLength'] = df['MatchedString'].str.len()

        df = df.sort_values(
            by=['Document', 'DateOnly', 'HasTime', 'MatchedStringLength'],
            ascending=[True, True, True, True]
        )
        df = df.drop_duplicates(subset=['Document', 'DateOnly'], keep='last')
        df = df.sort_values("Deadline")
        df.reset_index(drop=True, inplace=True)

        df['dueDateDisplay'] = df['Deadline'].dt.strftime('%d %b %Y')
        df['dueTimeDisplay'] = df.apply(
            lambda r: r['Deadline'].strftime('%I:%M %p UTC').lstrip('0') if r['HasTime'] else '—',
            axis=1,
        )
        df['Deadline'] = df['Deadline'].dt.strftime('%Y-%m-%d %H:%M:%S')
        df = df.drop(columns=['DateOnly', 'HasTime', 'MatchedStringLength', 'MatchedString'])
        df = df.rename(columns={"Deadline": "date", "Event": "event"})
        consolidated.extend(df.to_dict("records"))

    seen_rel = set()
    for r in relative:
        key = (r["Document"], r["relativeExpression"].lower())
        if key not in seen_rel:
            seen_rel.add(key)
            consolidated.append({
                "Document": r["Document"],
                "date": "Awaiting reference event",
                "dueDateDisplay": "Awaiting reference event",
                "dueTimeDisplay": "—",
                "event": r["Event"],
                "type": r["type"],
                "context": r["context"],
                "priority": r["priority"],
                "responsible": r["responsible"],
                "requirements": r["requirements"],
                "pageRef": r["pageRef"],
                "hasTime": False,
                "isRelative": True,
                "isAmbiguous": True,
                "relativeExpression": r["relativeExpression"],
            })

    return consolidated


def extract_deadlines_from_file(file_path: str, filename: str) -> list:
    text = extract_text_from_file(file_path)
    if not text or not text.strip():
        return []
    deadlines = extract_deadlines_from_text(text, filename)
    return consolidate_deadlines(deadlines)
