#!/usr/bin/env python3
"""
Zero-dependency Markdown-to-Web compiler for Ray Paper Reading.

Scans `papers/**/*.md` (ignoring files starting with `_`), compiles LaTeX-safe
bilingual paper entries into `papers-data.js`, and refreshes the categorized
index table in `README.md`.

Usage:
    python3 scripts/build.py
"""

from __future__ import annotations

import hashlib
import html
import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
PAPERS_DIR = ROOT / "papers"
TAXONOMY_PATH = PAPERS_DIR / "taxonomy.json"
OUT_JS_PATH = ROOT / "papers-data.js"
INDEX_HTML_PATH = ROOT / "index.html"
STYLES_CSS_PATH = ROOT / "styles.css"
APP_JS_PATH = ROOT / "app.js"
README_PATH = ROOT / "README.md"
SITE_BASE_URL = "https://0917ray.github.io/Ray-Paper-Reading/"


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
        val = val.strip()

        if not val:
            current_list_key = key
            meta[key] = []
        elif val.startswith("[") and val.endswith("]"):
            inner = val[1:-1].strip()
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

        # 1. Protect inline code `...`
        text = re.sub(
            r"`([^`\n]+)`",
            lambda m: self._stash("CODE", f"<code>{html.escape(m.group(1), quote=False)}</code>"),
            text,
        )

        # 2. Protect inline math $...$
        text = re.sub(
            r"(?<!\$)\$(?!\$)([^\$\n]+?)(?<!\$)\$(?!\$)",
            lambda m: self._stash("MATH", f"${html.escape(m.group(1), quote=False)}$"),
            text,
        )

        # 3. Escape remaining HTML entities
        out = html.escape(text, quote=False)

        # 4. Links [label](url)
        def _render_link(m: re.Match[str]) -> str:
            label_txt = m.group(1)
            raw_url = m.group(2).strip()
            esc_url = html.escape(raw_url, quote=True)
            if raw_url.startswith("#") or raw_url.startswith("/"):
                return f'<a href="{esc_url}">{label_txt}</a>'
            return f'<a href="{esc_url}" target="_blank" rel="noopener">{label_txt}</a>'

        out = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", _render_link, out)

        # 5. Bold **...** and Italic *...*
        out = re.sub(r"\*\*(.+?)\*\*", lambda m: f"<strong>{m.group(1)}</strong>", out)
        out = re.sub(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)", lambda m: f"<em>{m.group(1)}</em>", out)

        # 6. Restore stashed tokens verbatim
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


def parse_lang_block(block_text: str, lang_code: str, fm: dict[str, Any]) -> dict[str, Any]:
    inline = MathSafeInlineRenderer()

    # 1. Extract margin notes: <!-- margin: Title | Body -->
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

    # 2. Extract leading title / pub_date / institution lines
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

    # 3. Extract leading > **Summary:** and > **Takeaway:** lines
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

    return {
        "pubDate": local_meta.get("pub_date", str(fm.get("pub_date", fm.get("pub_sort", "")))),
        "title": local_meta.get("title", str(fm.get("title", fm.get("slug", "")))),
        "institution": local_meta.get("institution", str(fm.get("institution", ""))),
        "summaryHtml": inline.render(summary_raw),
        "takeawayHtml": takeaway_html,
        "toc": toc,
        "marginNotes": margin_notes,
        "sectionsHtml": sections_html,
    }


def parse_paper_file(md_path: Path) -> dict[str, Any]:
    raw = md_path.read_text(encoding="utf-8")

    # Strip non-directive HTML comments
    raw = re.sub(r"<!--(?!\s*===)(?!\s*margin:)(?!\s*/?grid\b).*?-->", "", raw, flags=re.DOTALL)

    fm: dict[str, Any] = {}
    body = raw
    fm_match = re.match(r"^---\s*\n(.*?)\n---\s*\n(.*)$", raw, flags=re.DOTALL)
    if fm_match:
        fm = parse_frontmatter(fm_match.group(1))
        body = fm_match.group(2)

    # Extract fenced ```bibtex ... ``` block
    bibtex = ""
    bib_match = re.search(r"```bibtex\s*\n(.*?)```", body, flags=re.DOTALL | re.IGNORECASE)
    if bib_match:
        bibtex = bib_match.group(1).strip()
        body = body[: bib_match.start()] + body[bib_match.end() :]

    # Split EN / ZH blocks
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
    venue_tag = str(fm.get("venue_tag") or (venue.split()[0] if venue else "Paper"))
    pub_sort = str(fm.get("pub_sort") or "")
    year = str(fm.get("year") or (pub_sort[:4] if len(pub_sort) >= 4 else ""))
    read_date = str(fm.get("read_date") or "")

    rel_folder = md_path.parent.relative_to(PAPERS_DIR).as_posix()
    category_folder = "General" if rel_folder == "." else rel_folder

    return {
        "slug": slug,
        "categoryFolder": category_folder,
        "relPath": md_path.relative_to(ROOT).as_posix(),
        "venue": venue,
        "venueTag": venue_tag,
        "year": year,
        "pubSort": pub_sort,
        "readDate": read_date,
        "authors": str(fm.get("authors") or ""),
        "paperUrl": str(fm.get("paper_url") or ""),
        "figure": str(fm.get("figure") or ""),
        "topics": list(fm.get("topics") or []),
        "merits": [str(m).lower() for m in (fm.get("merits") or [])],
        "en": parse_lang_block(lang_raw["en"], "en", fm),
        "zh": parse_lang_block(lang_raw["zh"], "zh", fm),
        "bibtex": bibtex,
    }


def generate_readme(papers: list[dict[str, Any]]) -> str:
    by_folder: dict[str, list[dict[str, Any]]] = {}
    for p in papers:
        by_folder.setdefault(p["categoryFolder"], []).append(p)

    sections: list[str] = []
    for folder in sorted(by_folder.keys()):
        rows = [
            f"### `{folder}`\n",
            "| Title | Venue | Institutions | Topics | Merits | Read |",
            "| :--- | :--- | :--- | :--- | :--- | :--- |",
        ]
        for p in by_folder[folder]:
            title = p["en"]["title"]
            inst = p["en"]["institution"]
            web_link = f"{SITE_BASE_URL}#/paper/{p['slug']}"
            md_link = p["relPath"]
            topics_str = ", ".join(f"`{t}`" for t in p["topics"])
            merits_str = ", ".join(f"`{m}`" for m in p["merits"])
            rows.append(
                f"| [**{title}**]({web_link}) ([.md]({md_link})) | {p['venue']} | {inst} | {topics_str} | {merits_str} | {p['readDate']} |"
            )
        sections.append("\n".join(rows))

    archive_md = "\n\n".join(sections) if sections else "_No papers recorded yet._"

    return f"""# Ray Paper Reading

Papers from my regular reading, each annotated with research topics and specific craft merits worth revisiting.

- **Online Reading Site**: [{SITE_BASE_URL}]({SITE_BASE_URL})
- **Usage & Maintenance Guide**: [`guide/GUIDE.md`](./guide/GUIDE.md)
- **Notes Directory**: [`papers/`](./papers/) (Template: [`papers/_TEMPLATE.md`](./papers/_TEMPLATE.md))
- **Custom Figures**: [`figures/`](./figures/)

## Categorized Paper Archive

{archive_md}

## How to Add a New Paper

1. Copy [`papers/_TEMPLATE.md`](./papers/_TEMPLATE.md) into a category folder such as `papers/TTA/your-paper.md` (any filename not starting with `_`).
2. Fill in the metadata header, write standard Markdown & LaTeX (`$...$` / `$$...$$`), and optionally place custom diagrams in [`figures/`](./figures/).
3. Push to `main` — GitHub Actions automatically runs `python3 scripts/build.py` and deploys the updated site (or run `python3 scripts/build.py` locally to preview).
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

    # Auto-register any newly introduced topic or merit tags
    known_topics = {t["id"] for t in topics_list}
    known_merits = {m["id"] for m in merits_list}
    for p in papers:
        for t_id in p["topics"]:
            if t_id not in known_topics:
                topics_list.append({"id": t_id, "en": t_id, "zh": t_id})
                known_topics.add(t_id)
        for m_id in p["merits"]:
            if m_id not in known_merits:
                label = m_id.capitalize()
                merits_list.append({"id": m_id, "en": label, "zh": label})
                known_merits.add(m_id)

    # Strip internal build-only keys before emitting JS
    js_papers = []
    for p in papers:
        item = dict(p)
        item.pop("categoryFolder", None)
        item.pop("relPath", None)
        js_papers.append(item)

    js_output = (
        "// Auto-generated by scripts/build.py - edit Markdown files under papers/ instead.\n\n"
        f"window.SITE_I18N = {json.dumps(taxonomy['site_i18n'], ensure_ascii=False, indent=2)};\n"
        "window.SITE_I18N.en.showingCount = function (s, t) { return s + ' / ' + t + ' papers'; };\n"
        "window.SITE_I18N.zh.showingCount = function (s, t) { return '共展示 ' + s + ' / ' + t + ' 篇'; };\n\n"
        f"window.TOPIC_TAXONOMY = {json.dumps(topics_list, ensure_ascii=False, indent=2)};\n\n"
        f"window.MERIT_TAXONOMY = {json.dumps(merits_list, ensure_ascii=False, indent=2)};\n\n"
        f"window.VENUE_TAXONOMY = {json.dumps(venues_list, ensure_ascii=False, indent=2)};\n\n"
        f"window.PAPERS_DATA = {json.dumps(js_papers, ensure_ascii=False, indent=2)};\n"
    )
    OUT_JS_PATH.write_text(js_output, encoding="utf-8")

    # Stamp content-hash cache buster (?v=xxxxxxxx) onto local CSS/JS assets in index.html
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

    README_PATH.write_text(generate_readme(papers), encoding="utf-8")
    print(f"Built {len(js_papers)} papers into {OUT_JS_PATH.name} (v={ver}) and updated {README_PATH.name}.")


if __name__ == "__main__":
    main()
