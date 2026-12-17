#!/usr/bin/env python3
"""
Zero-dependency Markdown-to-Web & Editorial README compiler for Ray Paper Reading.

Scans `papers/**/*.md` (ignoring files starting with `_`), compiles LaTeX-safe
bilingual paper entries into `papers-data.js`, generates adaptive light/dark SVG
masthead and inline typographic assets in `assets/`, and refreshes `README.md`
and `TOPICS.md`.

Usage:
    python3 scripts/build.py
"""

from __future__ import annotations

import hashlib
import html
import json
import math
import re
import shutil
from pathlib import Path
from typing import Any
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
PAPERS_DIR = ROOT / "papers"
TAXONOMY_PATH = PAPERS_DIR / "taxonomy.json"
OUT_JS_PATH = ROOT / "papers-data.js"
INDEX_HTML_PATH = ROOT / "index.html"
STYLES_CSS_PATH = ROOT / "styles.css"
APP_JS_PATH = ROOT / "app.js"
README_PATH = ROOT / "README.md"
TOPICS_PATH = ROOT / "TOPICS.md"
ASSETS_DIR = ROOT / "assets"
ASSETS_UI_DIR = ASSETS_DIR / "ui"

SITE_BASE_URL = "https://0917ray.github.io/Ray-Paper-Reading/"
DAILY_PAPERS_URL = "https://0917ray.github.io/Daily-Paper/"
REPO_URL = "https://github.com/0917Ray/Ray-Paper-Reading"


def strip_quotes(val: str) -> str:
    val = val.strip()
    if len(val) >= 2 and ((val[0] == '"' and val[-1] == '"') or (val[0] == "'" and val[-1] == "'")):
        return val[1:-1]
    return val


def parse_frontmatter(fm_text: str) -> dict[str, Any]:
    meta: dict[str, Any] = {}
    current_list_key: str | None = None

    for raw_line in fm_text.splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue

        if line.startswith("- ") and current_list_key:
            meta.setdefault(current_list_key, []).append(strip_quotes(line[2:]))
            continue

        current_list_key = None
        if ":" not in line:
            continue

        key, val = line.split(":", 1)
        key = key.strip()
        val = v_str = val.strip()

        if not v_str:
            current_list_key = key
            meta[key] = []
        elif v_str.startswith("[") and v_str.endswith("]"):
            inner = v_str[1:-1].strip()
            meta[key] = [strip_quotes(x) for x in inner.split(",") if x.strip()] if inner else []
        else:
            meta[key] = strip_quotes(val)

    return meta


class MathSafeInlineRenderer:
    """Protects inline code and LaTeX `$...$` from Markdown emphasis mangling."""

    def __init__(self) -> None:
        self.tokens: list[tuple[str, str]] = []

    def _stash(self, prefix: str, rendered_html: str) -> str:
        token = f"@@{prefix}_{len(self.tokens)}@@"
        self.tokens.append((token, rendered_html))
        return token

    def render(self, text: str) -> str:
        self.tokens.clear()

        text = re.sub(
            r"`([^`\n]+)`",
            lambda m: self._stash("CODE", f"<code>{html.escape(m.group(1), quote=False)}</code>"),
            text,
        )

        text = re.sub(
            r"(?<!\$)\$(?!\$)([^\$\n]+?)(?<!\$)\$(?!\$)",
            lambda m: self._stash("MATH", f"${html.escape(m.group(1), quote=False)}$"),
            text,
        )

        out = html.escape(text, quote=False)

        def _render_link(m: re.Match[str]) -> str:
            label_txt = m.group(1)
            raw_url = m.group(2).strip()
            esc_url = html.escape(raw_url, quote=True)
            if raw_url.startswith("#") or raw_url.startswith("/"):
                return f'<a href="{esc_url}">{label_txt}</a>'
            return f'<a href="{esc_url}" target="_blank" rel="noopener">{label_txt}</a>'

        out = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", _render_link, out)
        out = re.sub(r"\*\*(.+?)\*\*", lambda m: f"<strong>{m.group(1)}</strong>", out)
        out = re.sub(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)", lambda m: f"<em>{m.group(1)}</em>", out)

        for token, val in self.tokens:
            out = out.replace(token, val)

        return out


def convert_markdown_body(md_text: str) -> tuple[str, list[dict[str, str]]]:
    inline = MathSafeInlineRenderer()
    math_blocks: list[tuple[str, str]] = []
    fig_grids: list[tuple[str, str]] = []

    def stash_display_math(match: re.Match[str]) -> str:
        idx = len(math_blocks)
        token = f"@@DISPLAYMATH_{idx}@@"
        escaped_tex = html.escape(match.group(1).strip(), quote=False)
        math_blocks.append((token, f'<div class="math-block">$${escaped_tex}$$</div>'))
        return f"\n\n{token}\n\n"

    def stash_fig_grid(match: re.Match[str]) -> str:
        caption_raw = match.group(1).strip()
        grid_body = match.group(2).strip()
        cells_html: list[str] = []
        for gline in grid_body.splitlines():
            gs = gline.strip()
            m_img = re.match(r"^!\[([^\]]*)\]\(([^)]+)\)$", gs)
            if m_img:
                sub_cap = inline.render(m_img.group(1).strip())
                alt_attr = html.escape(m_img.group(1).strip(), quote=True)
                src_attr = html.escape(m_img.group(2).strip(), quote=True)
                sub_p = f"<p>{sub_cap}</p>" if sub_cap else ""
                cells_html.append(
                    f'<div class="article-figure-cell"><img src="{src_attr}" alt="{alt_attr}" loading="lazy">{sub_p}</div>'
                )
        if not cells_html:
            return ""
        idx = len(fig_grids)
        token = f"@@FIGGRID_{idx}@@"
        cap_html = f"<figcaption>{inline.render(caption_raw)}</figcaption>" if caption_raw else ""
        fig_grids.append(
            (
                token,
                f'<figure class="article-user-figure"><div class="article-figure-grid">{"".join(cells_html)}</div>{cap_html}</figure>',
            )
        )
        return f"\n\n{token}\n\n"

    prepared = re.sub(r"\$\$(.*?)\$\$", stash_display_math, md_text, flags=re.DOTALL)
    prepared = re.sub(
        r"<!--\s*grid:\s*(.*?)\s*-->(.*?)<!--\s*/grid\s*-->",
        stash_fig_grid,
        prepared,
        flags=re.DOTALL,
    )

    toc: list[dict[str, str]] = []
    blocks_out: list[str] = []

    para_buf: list[str] = []
    ul_buf: list[str] = []
    ol_buf: list[str] = []
    quote_buf: list[str] = []

    def flush_all() -> None:
        if para_buf:
            joined = " ".join(para_buf)
            blocks_out.append(f"<p>{inline.render(joined)}</p>")
            para_buf.clear()
        if ul_buf:
            items = "".join(f"<li>{inline.render(item)}</li>" for item in ul_buf)
            blocks_out.append(f"<ul>{items}</ul>")
            ul_buf.clear()
        if ol_buf:
            items = "".join(f"<li>{inline.render(item)}</li>" for item in ol_buf)
            blocks_out.append(f"<ol>{items}</ol>")
            ol_buf.clear()
        if quote_buf:
            joined_q = " ".join(quote_buf)
            blocks_out.append(f'<div class="glaze-callout"><p>{inline.render(joined_q)}</p></div>')
            quote_buf.clear()

    for raw_line in prepared.splitlines():
        stripped = raw_line.strip()

        if not stripped:
            flush_all()
            continue

        if re.match(r"^@@(?:DISPLAYMATH|FIGGRID)_\d+@@$", stripped):
            flush_all()
            blocks_out.append(stripped)
            continue

        h2_match = re.match(r"^##\s+(.+)$", stripped)
        if h2_match:
            flush_all()
            raw_heading = h2_match.group(1).strip()
            plain_label = re.sub(r"[*_`]", "", raw_heading)
            sec_id = f"sec-{len(toc) + 1}"
            toc.append({"id": sec_id, "label": plain_label})
            blocks_out.append(f'<h2 id="{sec_id}">{inline.render(raw_heading)}</h2>')
            continue

        h3_match = re.match(r"^###\s+(.+)$", stripped)
        if h3_match:
            flush_all()
            blocks_out.append(f"<h3>{inline.render(h3_match.group(1).strip())}</h3>")
            continue

        img_match = re.match(r"^!\[([^\]]*)\]\(([^)]+)\)$", stripped)
        if img_match:
            flush_all()
            alt_txt = html.escape(img_match.group(1).strip(), quote=True)
            src_txt = html.escape(img_match.group(2).strip(), quote=True)
            caption_html = f"<figcaption>{alt_txt}</figcaption>" if alt_txt else ""
            blocks_out.append(
                f'<figure class="article-user-figure"><img src="{src_txt}" alt="{alt_txt}" loading="lazy">{caption_html}</figure>'
            )
            continue

        ul_match = re.match(r"^[-*]\s+(.+)$", stripped)
        if ul_match:
            if para_buf or ol_buf or quote_buf:
                flush_all()
            ul_buf.append(ul_match.group(1).strip())
            continue

        ol_match = re.match(r"^\d+\.\s+(.+)$", stripped)
        if ol_match:
            if para_buf or ul_buf or quote_buf:
                flush_all()
            ol_buf.append(ol_match.group(1).strip())
            continue

        if stripped.startswith(">"):
            if para_buf or ul_buf or ol_buf:
                flush_all()
            q_line = stripped[1:].strip()
            if q_line:
                quote_buf.append(q_line)
            continue

        if ul_buf or ol_buf or quote_buf:
            flush_all()
        para_buf.append(stripped)

    flush_all()

    final_html = "\n".join(blocks_out)
    for token, grid_html in fig_grids:
        final_html = final_html.replace(token, grid_html)
    for token, math_html in math_blocks:
        final_html = final_html.replace(token, math_html)

    return final_html, toc


def clean_tex_to_unicode(text: str) -> str:
    """Convert light inline TeX into readable Unicode for HTML <summary> teasers."""
    s = text or ""

    def _replace_math(m: re.Match[str]) -> str:
        expr = m.group(1)
        expr = re.sub(r"\\lVert\s*", "‖", expr)
        expr = re.sub(r"\s*\\rVert_2", "‖₂", expr)
        expr = re.sub(r"\s*\\rVert", "‖", expr)
        expr = re.sub(r"\\boldsymbol\{([^}]+)\}", r"\1", expr)
        expr = re.sub(r"\\mathrm\{([^}]+)\}", r"\1", expr)
        replacements = {
            r"\theta_t": "θ_t",
            r"\theta": "θ",
            r"\rho": "ρ",
            r"\Sigma": "Σ",
            r"\mu": "μ",
            r"\epsilon": "ε",
            r"\alpha": "α",
            "g_t": "g_t",
        }
        for k, v in replacements.items():
            expr = expr.replace(k, v)
        expr = expr.replace("\\", "")
        return expr

    s = re.sub(r"(?<!\$)\$(?!\$)([^\$\n]+?)(?<!\$)\$(?!\$)", _replace_math, s)
    s = re.sub(r"\*\*(.+?)\*\*", r"\1", s)
    s = re.sub(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)", r"\1", s)
    s = re.sub(r"`([^`]+)`", r"\1", s)
    return re.sub(r"\s+", " ", s).strip()


def parse_lang_block(block_text: str, lang_code: str, fm: dict[str, Any]) -> dict[str, Any]:
    inline = MathSafeInlineRenderer()
    margin_notes: list[dict[str, str]] = []

    def collect_margin(match: re.Match[str]) -> str:
        margin_notes.append(
            {
                "title": match.group(1).strip(),
                "body": match.group(2).strip(),
            }
        )
        return ""

    cleaned = re.sub(
        r"<!--\s*margin:\s*(.*?)\s*\|\s*(.*?)\s*-->",
        collect_margin,
        block_text,
        flags=re.DOTALL,
    )

    lines = cleaned.splitlines()
    idx = 0
    local_meta: dict[str, str] = {}

    while idx < len(lines):
        s = lines[idx].strip()
        if not s:
            idx += 1
            continue
        m = re.match(r"^(title|pub_date|institution)\s*:\s*(.+)$", s)
        if m:
            local_meta[m.group(1)] = strip_quotes(m.group(2))
            idx += 1
        else:
            break

    summary_raw = ""
    takeaway_raw = ""
    body_lines: list[str] = []
    in_header_quote = True

    for line in lines[idx:]:
        s = line.strip()
        if in_header_quote and not s:
            continue
        if in_header_quote and s.startswith(">"):
            q_content = s[1:].strip()
            if not q_content:
                continue
            sum_m = re.match(r"^\*\*(?:Summary|简介)\s*[:：]\*\*\s*(.+)$", q_content, flags=re.IGNORECASE)
            take_m = re.match(r"^\*\*(?:Takeaway|核心启发)\s*[:：]\*\*\s*(.+)$", q_content, flags=re.IGNORECASE)
            if sum_m:
                summary_raw = sum_m.group(1).strip()
                continue
            if take_m:
                takeaway_raw = take_m.group(1).strip()
                continue
        in_header_quote = False
        body_lines.append(line)

    sections_html, toc = convert_markdown_body("\n".join(body_lines))

    take_prefix = "<strong>Takeaway:</strong> " if lang_code == "en" else "<strong>Takeaway：</strong> "
    takeaway_html = take_prefix + inline.render(takeaway_raw) if takeaway_raw else ""

    explicit_teaser = str(fm.get(f"teaser_{lang_code}") or fm.get("teaser_en") or "").strip()

    return {
        "pubDate": local_meta.get("pub_date", str(fm.get("pub_date", fm.get("pub_sort", "")))),
        "title": local_meta.get("title", str(fm.get("title", fm.get("slug", "")))),
        "institution": local_meta.get("institution", str(fm.get("institution", ""))),
        "summaryRaw": summary_raw,
        "takeawayRaw": takeaway_raw,
        "teaserPlain": explicit_teaser or clean_tex_to_unicode(takeaway_raw or summary_raw),
        "summaryHtml": inline.render(summary_raw),
        "takeawayHtml": takeaway_html,
        "toc": toc,
        "marginNotes": margin_notes,
        "sectionsHtml": sections_html,
    }


def extract_venue_and_honor(venue_raw: str) -> tuple[str, str]:
    s = (venue_raw or "").strip()
    m = re.match(r"^(.*?)\s+\(?(Oral|Spotlight|Best Paper[^)]*|Notable[^)]*)\)?$", s, flags=re.IGNORECASE)
    if m:
        base = m.group(1).strip()
        honor_raw = m.group(2).strip()
        if honor_raw.lower().startswith("oral"):
            honor = "Oral"
        elif honor_raw.lower().startswith("spotlight"):
            honor = "Spotlight"
        else:
            honor = honor_raw
        return base, honor
    return s, ""


def derive_short_method(fm: dict[str, Any], title_en: str, slug: str) -> str:
    explicit = str(fm.get("method") or "").strip()
    if explicit:
        return explicit
    if ":" in title_en:
        prefix = title_en.split(":", 1)[0].strip()
        if 1 <= len(prefix) <= 20:
            return prefix
    words = [w for w in re.split(r"[^A-Za-z0-9-]+", title_en) if w]
    return " ".join(words[:2]) if words else slug


def parse_paper_file(md_path: Path) -> dict[str, Any]:
    raw = md_path.read_text(encoding="utf-8")
    raw = re.sub(r"<!--(?!\s*===)(?!\s*margin:)(?!\s*/?grid\b).*?-->", "", raw, flags=re.DOTALL)

    fm: dict[str, Any] = {}
    body = raw
    fm_match = re.match(r"^---\s*\n(.*?)\n---\s*\n(.*)$", raw, flags=re.DOTALL)
    if fm_match:
        fm = parse_frontmatter(fm_match.group(1))
        body = fm_match.group(2)

    bibtex = ""
    bib_match = re.search(r"```bibtex\s*\n(.*?)```", body, flags=re.DOTALL | re.IGNORECASE)
    if bib_match:
        bibtex = bib_match.group(1).strip()
        body = body[: bib_match.start()] + body[bib_match.end() :]

    parts = re.split(r"<!--\s*===\s*(EN|ZH)\s*===\s*-->", body, flags=re.IGNORECASE)
    lang_raw: dict[str, str] = {}
    if len(parts) >= 3:
        for i in range(1, len(parts) - 1, 2):
            lang_key = parts[i].strip().lower()
            lang_raw[lang_key] = parts[i + 1]
    else:
        lang_raw["en"] = body
        lang_raw["zh"] = body

    if "en" not in lang_raw and "zh" in lang_raw:
        lang_raw["en"] = lang_raw["zh"]
    if "zh" not in lang_raw and "en" in lang_raw:
        lang_raw["zh"] = lang_raw["en"]

    slug = str(fm.get("slug") or md_path.stem)
    venue = str(fm.get("venue") or "")
    venue_clean, honor_short = extract_venue_and_honor(venue)
    venue_tag = str(fm.get("venue_tag") or (venue_clean.split()[0] if venue_clean else "Paper"))
    pub_sort = str(fm.get("pub_sort") or "")
    year = str(fm.get("year") or (pub_sort[:4] if len(pub_sort) >= 4 else ""))
    read_date = str(fm.get("read_date") or "")

    en_parsed = parse_lang_block(lang_raw["en"], "en", fm)
    zh_parsed = parse_lang_block(lang_raw["zh"], "zh", fm)
    method = derive_short_method(fm, en_parsed["title"], slug)

    rel_folder = md_path.parent.relative_to(PAPERS_DIR).as_posix()
    category_folder = "General" if rel_folder == "." else rel_folder

    return {
        "slug": slug,
        "method": method,
        "categoryFolder": category_folder,
        "relPath": md_path.relative_to(ROOT).as_posix(),
        "venue": venue,
        "venueClean": venue_clean,
        "honorShort": honor_short,
        "venueTag": venue_tag,
        "year": year,
        "pubSort": pub_sort,
        "readDate": read_date,
        "authors": str(fm.get("authors") or ""),
        "paperUrl": str(fm.get("paper_url") or ""),
        "figure": str(fm.get("figure") or ""),
        "topics": list(fm.get("topics") or []),
        "merits": [str(m).lower() for m in (fm.get("merits") or [])],
        "en": en_parsed,
        "zh": zh_parsed,
        "bibtex": bibtex,
    }


# Calibrated 15px/16px SVG text advance widths (per 100px) in SF Pro Text / Segoe UI / Helvetica
CHAR_ADVANCE_500: dict[str, float] = {
    "0": 63.2, "1": 46.5, "2": 60.1, "3": 62.5, "4": 64.3, "5": 61.8, "6": 63.6, "7": 56.6, "8": 64.2, "9": 63.6,
    "A": 67.7, "B": 65.3, "C": 70.8, "D": 71.8, "E": 58.9, "F": 56.5, "G": 73.5, "H": 74.0, "I": 26.9, "J": 54.3,
    "K": 65.9, "L": 56.0, "M": 86.9, "N": 73.5, "O": 76.0, "P": 63.2, "Q": 76.0, "R": 65.1, "S": 63.4, "T": 62.7,
    "U": 72.9, "V": 67.4, "W": 96.6, "X": 68.0, "Y": 65.7, "Z": 65.1, "a": 54.9, "b": 61.0, "c": 55.3, "d": 61.0,
    "e": 56.6, "f": 36.1, "g": 60.5, "h": 58.8, "i": 24.5, "j": 24.5, "k": 54.7, "l": 25.1, "m": 87.5, "n": 58.2,
    "o": 58.4, "p": 60.6, "q": 60.6, "r": 38.3, "s": 52.2, "t": 36.4, "u": 58.2, "v": 54.0, "w": 78.3, "x": 52.7,
    "y": 54.5, "z": 53.2, " ": 25.7, "-": 46.0, "_": 58.2, ".": 29.8, "/": 30.0, ":": 29.8, "&": 70.6, "(": 38.1,
    ")": 38.1, "[": 38.1, "]": 38.1, "'": 24.5, "’": 24.5, "+": 60.0, "↗": 75.9,
}
CHAR_ADVANCE_600: dict[str, float] = {
    "0": 65.1, "1": 48.0, "2": 61.5, "3": 64.0, "4": 65.6, "5": 63.2, "6": 65.2, "7": 57.7, "8": 65.9, "9": 65.2,
    "A": 69.7, "B": 66.6, "C": 71.8, "D": 72.5, "E": 59.8, "F": 57.3, "G": 74.1, "H": 75.4, "I": 28.5, "J": 56.5,
    "K": 67.7, "L": 57.0, "M": 88.0, "N": 74.4, "O": 76.6, "P": 64.5, "Q": 76.6, "R": 66.5, "S": 64.7, "T": 63.5,
    "U": 73.6, "V": 69.0, "W": 98.0, "X": 69.7, "Y": 67.5, "Z": 65.5, "a": 56.1, "b": 62.4, "c": 56.3, "d": 62.4,
    "e": 57.5, "f": 37.7, "g": 61.8, "h": 60.2, "i": 25.8, "j": 25.7, "k": 56.7, "l": 26.6, "m": 89.6, "n": 59.7,
    "o": 59.4, "p": 61.9, "q": 61.9, "r": 40.1, "s": 53.6, "t": 38.0, "u": 59.7, "v": 55.4, "w": 80.7, "x": 54.7,
    "y": 56.4, "z": 54.2, " ": 25.0, "-": 46.5, "_": 59.7, ".": 31.5, "/": 31.3, ":": 31.5, "&": 71.8, "(": 39.8,
    ")": 39.8, "[": 39.8, "]": 39.8, "'": 25.5, "’": 25.5, "+": 61.0, "↗": 77.1,
}


def measure_text_px(text: str, font_size: float, weight: int = 500) -> float:
    table = CHAR_ADVANCE_600 if weight >= 600 else CHAR_ADVANCE_500
    total_100 = sum(table.get(ch, 58.0) for ch in text)
    return (total_100 / 100.0) * font_size


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def encode_rel_path(rel_path: str) -> str:
    return "/".join(quote(seg, safe="") for seg in rel_path.split("/"))


def group_wrap_tokens(label: str) -> list[str]:
    raw = label.split(" ")
    if len(raw) <= 1:
        return [label]
    tokens: list[str] = []
    for part in raw:
        if not part:
            continue
        if tokens and part in {"&", "↗"}:
            tokens[-1] = f"{tokens[-1]} {part}"
        else:
            tokens.append(part)
    return tokens


def build_inline_text_svg(
    label: str,
    *,
    dark: bool,
    role: str = "glaze",
    weight: int = 500,
    font_size: float = 16.0,
    underline: bool = True,
    mono: bool = False,
) -> tuple[str, int, int]:
    if role == "focal":
        fg = "#CC95A1" if dark else "#971B49"
        rule = ""
    else:
        fg = "#35B8BC" if dark else "#02797C"
        rule = "rgba(53,184,188,0.38)" if dark else "rgba(2,121,124,0.32)"

    if mono:
        font_family = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace"
        text_w = len(label) * font_size * 0.61
    else:
        font_family = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif"
        text_w = measure_text_px(label, font_size, weight=weight)

    height = 22
    width = max(10, int(math.ceil(text_w + 1.0)))
    baseline_y = 15.8
    underline_el = (
        f'<line x1="0" y1="19.0" x2="{text_w:.1f}" y2="19.0" stroke="{rule}" stroke-width="1"/>'
        if (underline and rule)
        else ""
    )
    text_esc = html.escape(label, quote=True)
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}" role="img" aria-label="{text_esc}">'
        f'<text x="0" y="{baseline_y}" fill="{fg}" font-family="{font_family}" '
        f'font-size="{font_size}" font-weight="{weight}">{text_esc}</text>'
        f"{underline_el}"
        f"</svg>\n"
    )
    return svg, width, height


class InlineSvgRegistry:
    def __init__(self) -> None:
        self.dims: dict[str, tuple[int, int]] = {}

    def ensure_pair(
        self,
        key: str,
        label: str,
        *,
        role: str = "glaze",
        weight: int = 500,
        font_size: float = 16.0,
        underline: bool = True,
        mono: bool = False,
    ) -> tuple[str, int, int]:
        if key not in self.dims:
            svg_l, width, height = build_inline_text_svg(
                label, dark=False, role=role, weight=weight, font_size=font_size, underline=underline, mono=mono
            )
            svg_d, _, _ = build_inline_text_svg(
                label, dark=True, role=role, weight=weight, font_size=font_size, underline=underline, mono=mono
            )
            (ASSETS_UI_DIR / f"{key}-light.svg").write_text(svg_l, encoding="utf-8")
            (ASSETS_UI_DIR / f"{key}-dark.svg").write_text(svg_d, encoding="utf-8")
            self.dims[key] = (width, height)
        w, h = self.dims[key]
        return key, w, h

    def link(
        self,
        key: str,
        label: str,
        href: str,
        *,
        weight: int = 500,
        font_size: float = 16.0,
        underline: bool = True,
        mono: bool = False,
        wrappable: bool = False,
    ) -> str:
        href_esc = html.escape(href, quote=True)
        tokens = group_wrap_tokens(label) if wrappable else [label]
        parts: list[str] = []
        for idx, tok in enumerate(tokens):
            tok_key = key if len(tokens) == 1 else f"{key}-{idx}"
            k, w, h = self.ensure_pair(
                tok_key, tok, role="glaze", weight=weight, font_size=font_size, underline=underline, mono=mono
            )
            alt = html.escape(tok, quote=True)
            parts.append(
                f"<picture>"
                f'<source media="(prefers-color-scheme: dark)" srcset="assets/ui/{k}-dark.svg">'
                f'<img alt="{alt}" src="assets/ui/{k}-light.svg" width="{w}" height="{h}" align="absmiddle">'
                f"</picture>"
            )
        return f'<a href="{href_esc}">{" ".join(parts)}</a>'

    def honor_text(self, honor_short: str, *, font_size: float = 16.0, parens: bool = True) -> str:
        if not honor_short:
            return ""
        label = f"({honor_short})" if parens else honor_short
        p_tag = "p" if parens else "np"
        key = f"honor-{slugify(honor_short)}-{p_tag}-{int(font_size * 10)}"
        k, w, h = self.ensure_pair(key, label, role="focal", weight=600, font_size=font_size, underline=False)
        alt = html.escape(label, quote=True)
        return (
            f" <picture>"
            f'<source media="(prefers-color-scheme: dark)" srcset="assets/ui/{k}-dark.svg">'
            f'<img alt="{alt}" src="assets/ui/{k}-light.svg" width="{w}" height="{h}" align="absmiddle">'
            f"</picture>"
        )


def build_masthead_svg(papers: list[dict[str, Any]], topics_meta: list[dict[str, str]], dark: bool) -> str:
    if dark:
        bg = "#0C1415"
        hairline = "#1E3133"
        glaze = "#35B8BC"
        glaze_deep = "#68D3D6"
        focal = "#CC95A1"
        ink_strong = "#F0F7F7"
        ink_body = "#BDD0D1"
        ink_muted = "#829D9F"
    else:
        bg = "#FFFFFF"
        hairline = "#E3EDED"
        glaze = "#02797C"
        glaze_deep = "#004E51"
        focal = "#971B49"
        ink_strong = "#0C1B1C"
        ink_body = "#324648"
        ink_muted = "#60787A"

    years = sorted({int(p["year"]) for p in papers if str(p.get("year") or "").isdigit()})
    year_span = f"{years[0]}–{years[-1]}" if len(years) > 1 else (str(years[0]) if years else "")
    count_str = f"{len(papers)} Deep-Dive Paper Notes"
    meta_right = html.escape(f"{count_str}  ·  {year_span}  ·  Bilingual & LaTeX", quote=True)

    active_topics = [
        tm["en"]
        for tm in topics_meta
        if any(tm["id"] in (p.get("topics") or []) for p in papers)
    ]
    shown_topics = list(active_topics)
    while len(shown_topics) > 1 and measure_text_px("   ·   ".join(shown_topics), 12.2, 500) > 760:
        shown_topics.pop()
    topics_line = html.escape("   ·   ".join(shown_topics), quote=True)
    font_stack = "Sora, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif"

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="920" height="212" viewBox="0 0 920 212" role="img" aria-label="Ray Paper Reading">
  <rect width="920" height="212" fill="{bg}"/>
  <rect x="0" y="0" width="920" height="3" fill="{glaze}"/>
  <line x1="0" y1="45" x2="920" y2="45" stroke="{hairline}" stroke-width="1"/>

  <text x="28" y="28" font-family="{font_stack}" font-size="15" font-weight="700" letter-spacing="-0.4">
    <tspan fill="{glaze}">R\\</tspan>
    <tspan dx="6" fill="{ink_strong}" font-weight="600">Paper Reading</tspan>
  </text>

  <text x="892" y="27.5" text-anchor="end" font-family="{font_stack}" font-size="12" font-weight="500" fill="{ink_muted}">
    <tspan fill="{focal}" font-size="9.5" dy="-0.5">●</tspan>
    <tspan dx="5" dy="0.5">{meta_right}</tspan>
  </text>

  <text x="28" y="100" font-family="{font_stack}" font-size="33" font-weight="700" letter-spacing="-0.9" fill="{ink_strong}">Ray Paper Reading</text>
  <text x="28" y="133" font-family="{font_stack}" font-size="14.2" font-weight="400" fill="{ink_body}">Bilingual deep-dive reading notes on machine learning papers, annotated with mathematical derivations and writing merits.</text>

  <line x1="0" y1="164" x2="920" y2="164" stroke="{hairline}" stroke-width="1"/>
  <text x="28" y="191" font-family="{font_stack}" font-size="11" font-weight="700" letter-spacing="1.1" fill="{glaze_deep}">TAXONOMY</text>
  <text x="114" y="191" font-family="{font_stack}" font-size="12.2" font-weight="500" fill="{ink_muted}">{topics_line}</text>

  <rect x="0" y="209" width="920" height="3" fill="{glaze}"/>
</svg>
"""


def prepare_svg_dirs(papers: list[dict[str, Any]], topics_meta: list[dict[str, str]]) -> None:
    if ASSETS_DIR.exists():
        shutil.rmtree(ASSETS_DIR)
    ASSETS_UI_DIR.mkdir(parents=True, exist_ok=True)
    (ASSETS_DIR / "masthead-light.svg").write_text(build_masthead_svg(papers, topics_meta, dark=False), encoding="utf-8")
    (ASSETS_DIR / "masthead-dark.svg").write_text(build_masthead_svg(papers, topics_meta, dark=True), encoding="utf-8")


def generate_readme(
    papers: list[dict[str, Any]],
    topics_meta: list[dict[str, str]],
    merits_meta: list[dict[str, str]],
    ui: InlineSvgRegistry,
) -> str:
    years = sorted({int(p["year"]) for p in papers if str(p.get("year") or "").isdigit()}, reverse=True)
    by_year: dict[int, list[dict[str, Any]]] = {y: [] for y in years}
    for p in papers:
        if str(p.get("year") or "").isdigit():
            by_year[int(p["year"])].append(p)

    # 1. By Topic Table
    topic_rows = []
    for tm in topics_meta:
        tid = tm["id"]
        matched = [p for p in papers if tid in (p.get("topics") or [])]
        if matched:
            anchor = slugify(tid)
            scope = (tm.get("desc") or f"Papers related to {tm['en']}").strip().rstrip(".")
            methods_md = " · ".join(
                ui.link(f"method-{p['slug']}", p["method"], f"#{p['slug']}", weight=500, font_size=16.0)
                for p in matched
            )
            topic_link = ui.link(
                f"topic-{anchor}", tm["en"], f"TOPICS.md#{anchor}", weight=600, font_size=16.0, wrappable=True
            )
            topic_rows.append(f"| {topic_link} | {scope} | {methods_md} |")
    topic_table = "\n".join(topic_rows)

    # 2. By Merit Quick Index
    merit_lines = []
    for mm in merits_meta:
        mid = mm["id"]
        matched = [p for p in papers if mid in (p.get("merits") or [])]
        if matched:
            m_anchor = f"merit-{slugify(mid)}"
            m_link = ui.link(m_anchor, mm["en"], f"TOPICS.md#{m_anchor}", weight=600, font_size=16.0)
            count_label = "1 paper" if len(matched) == 1 else f"{len(matched)} papers"
            p_links = " · ".join(
                ui.link(f"method-{p['slug']}", p["method"], f"#{p['slug']}", weight=500, font_size=16.0)
                for p in matched
            )
            merit_lines.append(f"- {m_link} · *{count_label}* — {p_links}")
    merit_index_md = "\n".join(merit_lines)

    # 3. By Year Quick Index
    year_lines = []
    for y in years:
        method_links = []
        for item in by_year[y]:
            m_link = ui.link(f"method-{item['slug']}", item["method"], f"#{item['slug']}", weight=500, font_size=16.0)
            honor_inline = ui.honor_text(str(item.get("honorShort") or ""), font_size=15.5, parens=False)
            venue_part = f"({item['venueTag']}{honor_inline})" if honor_inline else f"*({item['venueTag']})*"
            method_links.append(f"{m_link} {venue_part}")
        count_label = "1 paper" if len(by_year[y]) == 1 else f"{len(by_year[y])} papers"
        y_link = ui.link(f"year-{y}", str(y), f"#year-{y}", weight=600, font_size=16.0)
        year_lines.append(f"- {y_link} · *{count_label}* — " + " · ".join(method_links))
    year_index_md = "\n".join(year_lines)

    # 4. Papers by Year with Collapsible <details>
    year_sections = []
    for y in years:
        entries_md = []
        for p in by_year[y]:
            honor_inline = ui.honor_text(str(p.get("honorShort") or ""), font_size=16.0)
            topic_chips = " ".join(f"`{tp}`" for tp in (p.get("topics") or []))
            merit_chips = " ".join(f"`✦ {m}`" for m in (p.get("merits") or []))

            web_url = f"{SITE_BASE_URL}#/paper/{p['slug']}"
            md_href = encode_rel_path(str(p["relPath"]))

            links = [
                ui.link("action-web-note", "Web Note", web_url, weight=500, font_size=16.0),
                ui.link("action-markdown", "Markdown", md_href, weight=500, font_size=16.0),
            ]
            if p.get("paperUrl"):
                links.append(ui.link("action-paper", "Paper", str(p["paperUrl"]), weight=500, font_size=16.0))
            links_str = f" · {' · '.join(links)}"

            teaser_plain = p["en"].get("teaserPlain") or p["en"]["title"]
            teaser_html = html.escape(teaser_plain, quote=False)
            authors_escaped = str(p.get("authors") or "").replace("*", r"\*")
            inst_en = str(p["en"].get("institution") or "")
            inst_md = f" *({inst_en})*" if inst_en else ""
            summary_md = str(p["en"].get("summaryRaw") or "")
            takeaway_md = str(p["en"].get("takeawayRaw") or "")

            quote_lines = [f"  > **Authors:** {authors_escaped}{inst_md}"]
            meta_badges = []
            if topic_chips:
                meta_badges.append(f"**Topics:** {topic_chips}")
            if merit_chips:
                meta_badges.append(f"**Merits:** {merit_chips}")
            if p.get("readDate"):
                meta_badges.append(f"**Read:** `{p['readDate']}`")
            if meta_badges:
                quote_lines.extend(["  >", "  > " + " · ".join(meta_badges)])
            if summary_md:
                quote_lines.extend(["  >", f"  > {summary_md}"])
            if takeaway_md:
                quote_lines.extend(["  >", f"  > **Takeaway:** {takeaway_md}"])
            quote_block = "\n".join(quote_lines)

            entry = (
                f'<a id="{p["slug"]}"></a>\n'
                f"- **{p['method']}** · *{p['en']['title']}* · **{p['venueClean']}**{honor_inline}{links_str}\n"
                f"  <details>\n"
                f"  <summary>Details · <i>{teaser_html}</i></summary>\n\n"
                f"{quote_block}\n\n"
                f"  </details>"
            )
            entries_md.append(entry)

        sec = f'<a id="year-{y}"></a>\n\n### {y}\n\n' + "\n\n".join(entries_md)
        year_sections.append(sec)

    papers_by_year_md = "\n\n".join(year_sections)

    nav_bar = " · ".join([
        ui.link("nav-explorer", "Interactive Web Explorer ↗", SITE_BASE_URL, weight=600, font_size=16.0),
        ui.link("nav-daily", "Daily Papers ↗", DAILY_PAPERS_URL, weight=600, font_size=16.0),
        ui.link("nav-cite", "Citation", "#citation", weight=600, font_size=16.0),
        ui.link("nav-topic", "By Topic", "#by-topic", weight=600, font_size=16.0),
        ui.link("nav-merit", "By Merit", "#by-merit", weight=600, font_size=16.0),
        ui.link("nav-year", "By Year", "#by-year", weight=600, font_size=16.0),
        ui.link("nav-papers", "Papers", "#papers-by-year", weight=600, font_size=16.0),
        ui.link("nav-contrib", "Contributing", "#contributing--updating", weight=600, font_size=16.0),
    ])
    explorer_inline = ui.link("inline-explorer", "Ray Paper Reading Web Explorer", SITE_BASE_URL, weight=600, font_size=16.0)
    daily_inline = ui.link("inline-daily-papers", "Daily Papers arXiv Feed", DAILY_PAPERS_URL, weight=600, font_size=16.0)
    topics_doc_inline = ui.link("inline-topics-md", "TOPICS.md", "TOPICS.md", weight=600, font_size=16.0)
    template_inline = ui.link("inline-template-md", "papers/_TEMPLATE.md", "papers/_TEMPLATE.md", weight=500, font_size=14.5, mono=True)
    site_inline = ui.link("inline-website", "interactive reading website", SITE_BASE_URL, weight=500, font_size=16.0)
    guide_inline = ui.link("inline-guide-md", "guide/GUIDE.md", "guide/GUIDE.md", weight=500, font_size=16.0)

    return f"""<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/masthead-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/masthead-light.svg">
  <img alt="Ray Paper Reading" src="assets/masthead-light.svg" width="100%">
</picture>

<br>

[![Interactive Explorer](https://img.shields.io/badge/Interactive_Explorer-Website_%E2%86%97-971B49?style=flat-square&labelColor=0C1B1C)]({SITE_BASE_URL})
[![Daily Papers](https://img.shields.io/badge/Daily_Papers-arXiv_Feed_%E2%86%97-02797C?style=flat-square&labelColor=0C1B1C)]({DAILY_PAPERS_URL})
[![Notes](https://img.shields.io/badge/Notes-Bilingual_%26_LaTeX-02797C?style=flat-square&labelColor=0C1B1C)](#papers-by-year)
[![GitHub stars](https://img.shields.io/github/stars/0917Ray/Ray-Paper-Reading?style=flat-square&label=Stars&labelColor=0C1B1C&color=004E51)]({REPO_URL}/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/0917Ray/Ray-Paper-Reading?style=flat-square&label=Updated&labelColor=0C1B1C&color=324648)]({REPO_URL}/commits/main)
[![Guide](https://img.shields.io/badge/Guide-GUIDE.md-60787A?style=flat-square&labelColor=0C1B1C)](guide/GUIDE.md)

{nav_bar}

</div>

---

## Citation

If these paper derivations or merit annotations help your research, please consider citing:

```bibtex
@misc{{fang2026paperreading,
  title        = {{Ray Paper Reading: Bilingual Deep-Dive Paper Notes with Craft Merits}},
  author       = {{Changrui Fang}},
  year         = {{2026}},
  howpublished = {{\\url{{{REPO_URL}}}}}
}}
```

---

## Browse & Taxonomy

> **Interactive Multi-Axis Filter:** Visit the {explorer_inline} to filter simultaneously across **topics**, **craft merits**, **venues**, and **years**, read full **KaTeX mathematical derivations** with margin notes in **EN / 中文**, and copy verified **BibTeX** in one click — or track new daily arXiv preprints on {daily_inline}.

### By Topic

See {topics_doc_inline} for the complete topic- and merit-grouped index.

| Topic | Focus & Formulation | Papers |
| :--- | :--- | :--- |
{topic_table}

### By Merit

{merit_index_md}

### By Year

{year_index_md}

---

## Papers by Year

{papers_by_year_md}

---

## Contributing & Updating

Each paper note lives as a self-contained bilingual Markdown file copied from {template_inline} into `papers/<Category>/`.
Run `python3 scripts/build.py` locally (or push directly to `main`) to automatically regenerate `README.md`, `TOPICS.md`, SVG typographic assets, and the {site_inline}. See {guide_inline} for the full authoring specification.
"""


def generate_topics_md(
    papers: list[dict[str, Any]],
    topics_meta: list[dict[str, str]],
    merits_meta: list[dict[str, str]],
) -> str:
    topic_sections = []
    for tm in topics_meta:
        tid = tm["id"]
        matched = [p for p in papers if tid in (p.get("topics") or [])]
        if not matched:
            continue
        anchor = slugify(tid)
        items = []
        for p in sorted(matched, key=lambda x: (-int(x.get("year") or 0), x["method"])):
            honor = f", {p['honorShort']}" if p.get("honorShort") else ""
            web_url = f"{SITE_BASE_URL}#/paper/{p['slug']}"
            items.append(
                f"- [**{p['method']}**](README.md#{p['slug']}) (*{p['en']['title']}*, {p['venueClean']}{honor}) — "
                f"{p['en']['teaserPlain']} ([Web Note]({web_url}))"
            )
        sec = (
            f'<a id="{anchor}"></a>\n\n'
            f"## {tm['en']}\n\n"
            f"{tm.get('desc', '')}\n\n"
            + "\n".join(items)
        )
        topic_sections.append(sec)

    merit_sections = []
    for mm in merits_meta:
        mid = mm["id"]
        matched = [p for p in papers if mid in (p.get("merits") or [])]
        if not matched:
            continue
        m_anchor = f"merit-{slugify(mid)}"
        items = []
        for p in sorted(matched, key=lambda x: (-int(x.get("year") or 0), x["method"])):
            honor = f", {p['honorShort']}" if p.get("honorShort") else ""
            web_url = f"{SITE_BASE_URL}#/paper/{p['slug']}"
            items.append(
                f"- [**{p['method']}**](README.md#{p['slug']}) (*{p['en']['title']}*, {p['venueClean']}{honor}) — "
                f"[Web Note]({web_url})"
            )
        sec = (
            f'<a id="{m_anchor}"></a>\n\n'
            f"### ✦ {mm['en']}\n\n"
            f"{mm.get('desc', '')}\n\n"
            + "\n".join(items)
        )
        merit_sections.append(sec)

    topics_body = "\n\n".join(topic_sections)
    merits_body = "\n\n".join(merit_sections)
    return f"""# Topics & Craft Merits in Ray Paper Reading

Generated automatically from `papers/**/*.md` and [`papers/taxonomy.json`](papers/taxonomy.json). Filter across multiple axes interactively on the [Ray Paper Reading Website]({SITE_BASE_URL}), or track daily arXiv preprints on [Daily Papers]({DAILY_PAPERS_URL}).

{topics_body}

---

## Exemplary Craft Merits

{merits_body}
"""


def main() -> None:
    taxonomy = json.loads(TAXONOMY_PATH.read_text(encoding="utf-8"))
    topics_list: list[dict[str, str]] = list(taxonomy.get("topics", []))
    merits_list: list[dict[str, str]] = list(taxonomy.get("merits", []))
    venues_list: list[str] = list(taxonomy.get("venues", []))

    md_files = sorted(
        p
        for p in PAPERS_DIR.rglob("*.md")
        if not p.name.startswith("_") and p.name.lower() != "readme.md"
    )

    papers = [parse_paper_file(p) for p in md_files]
    papers.sort(key=lambda x: (x.get("readDate", ""), x.get("pubSort", ""), x.get("slug", "")), reverse=True)

    known_topics = {t["id"] for t in topics_list}
    known_merits = {m["id"] for m in merits_list}
    for p in papers:
        for t_id in p["topics"]:
            if t_id not in known_topics:
                topics_list.append({"id": t_id, "en": t_id, "zh": t_id, "desc": ""})
                known_topics.add(t_id)
        for m_id in p["merits"]:
            if m_id not in known_merits:
                label = m_id.capitalize()
                merits_list.append({"id": m_id, "en": label, "zh": label, "desc": ""})
                known_merits.add(m_id)

    js_papers = []
    for p in papers:
        item = dict(p)
        item.pop("categoryFolder", None)
        item.pop("relPath", None)
        for lk in ("en", "zh"):
            lang_copy = dict(item[lk])
            lang_copy.pop("summaryRaw", None)
            lang_copy.pop("takeawayRaw", None)
            item[lk] = lang_copy
        js_papers.append(item)

    js_output = (
        "// Auto-generated by scripts/build.py - edit Markdown files under papers/ instead.\n\n"
        f"window.SITE_I18N = {json.dumps(taxonomy['site_i18n'], ensure_ascii=False, indent=2)};\n"
        "window.SITE_I18N.en.showingCount = function (s, t) { return s + ' / ' + t + (t === 1 ? ' paper' : ' papers'); };\n"
        "window.SITE_I18N.zh.showingCount = function (s, t) { return '共展示 ' + s + ' / ' + t + ' 篇论文'; };\n\n"
        f"window.TOPIC_TAXONOMY = {json.dumps(topics_list, ensure_ascii=False, indent=2)};\n\n"
        f"window.MERIT_TAXONOMY = {json.dumps(merits_list, ensure_ascii=False, indent=2)};\n\n"
        f"window.VENUE_TAXONOMY = {json.dumps(venues_list, ensure_ascii=False, indent=2)};\n\n"
        f"window.PAPERS_DATA = {json.dumps(js_papers, ensure_ascii=False, indent=2)};\n"
    )
    OUT_JS_PATH.write_text(js_output, encoding="utf-8")

    prepare_svg_dirs(papers, topics_list)
    ui = InlineSvgRegistry()
    README_PATH.write_text(generate_readme(papers, topics_list, merits_list, ui), encoding="utf-8")
    TOPICS_PATH.write_text(generate_topics_md(papers, topics_list, merits_list), encoding="utf-8")

    hasher = hashlib.sha256()
    hasher.update(js_output.encode("utf-8"))
    if STYLES_CSS_PATH.exists():
        hasher.update(STYLES_CSS_PATH.read_bytes())
    if APP_JS_PATH.exists():
        hasher.update(APP_JS_PATH.read_bytes())
    ver = hasher.hexdigest()[:8]

    if INDEX_HTML_PATH.exists():
        idx_html = INDEX_HTML_PATH.read_text(encoding="utf-8")
        idx_html = re.sub(r'href="\./styles\.css(?:\?v=[^"]*)?"', f'href="./styles.css?v={ver}"', idx_html)
        idx_html = re.sub(r'src="\./papers-data\.js(?:\?v=[^"]*)?"', f'src="./papers-data.js?v={ver}"', idx_html)
        idx_html = re.sub(r'src="\./app\.js(?:\?v=[^"]*)?"', f'src="./app.js?v={ver}"', idx_html)
        INDEX_HTML_PATH.write_text(idx_html, encoding="utf-8")

    print(
        f"Built {len(js_papers)} papers -> {OUT_JS_PATH.name}, README.md, TOPICS.md, "
        f"and {len(ui.dims) * 2 + 2} SVGs (v={ver})."
    )


if __name__ == "__main__":
    main()
