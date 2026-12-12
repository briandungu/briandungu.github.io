# Builds the Word version of the CV from cv/cv.html, using an existing CV .docx for its styles.
# Usage: python cv/to-docx.py cv/cv.html <template.docx> <out.docx>   (needs beautifulsoup4 and python-docx)
import sys, copy
from bs4 import BeautifulSoup
import docx
from docx.shared import Pt, RGBColor, Mm
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT

html, template, out = sys.argv[1:4]
soup = BeautifulSoup(open(html, encoding="utf-8").read(), "html.parser")
d = docx.Document(template)
body = d.element.body
for el in list(body):
    if el.tag.endswith("}p") or el.tag.endswith("}tbl"):
        body.remove(el)

NAVY = RGBColor(0x1F, 0x3A, 0x5F)
sec = d.sections[0]
sec.left_margin = sec.right_margin = Mm(15)
sec.top_margin = Mm(12); sec.bottom_margin = Mm(10)
for name in ("Normal", "List Bullet"):
    st = d.styles[name]
    st.font.size = Pt(9.5)
    st.paragraph_format.space_after = Pt(0)
    st.paragraph_format.line_spacing = 1.0
text_width = sec.page_width - sec.left_margin - sec.right_margin

def para(style="Normal", align=None, before=None, after=None):
    p = d.add_paragraph(style=style)
    if align is not None: p.alignment = align
    if before is not None: p.paragraph_format.space_before = Pt(before)
    if after is not None: p.paragraph_format.space_after = Pt(after)
    return p

def run(p, text, bold=None, italic=None, size=None, color=None):
    r = p.add_run(text)
    r.bold, r.italic = bold, italic
    if size: r.font.size = Pt(size)
    if color: r.font.color.rgb = color
    return r

def clean(el):
    import re
    t = " ".join(el.get_text(" ", strip=True).split())
    return re.sub(r" ([,;:])", r"\1", re.sub(r" \.(?=\s|$)", ".", t))

# Header
hdr = soup.header
run(para(align=WD_ALIGN_PARAGRAPH.CENTER, after=0), "BRIAN NDUNG'U", bold=True, size=20, color=NAVY)
run(para(align=WD_ALIGN_PARAGRAPH.CENTER, after=2), clean(hdr.select_one(".title")), bold=True, size=11.5)
for c in hdr.select(".contact"):
    run(para(align=WD_ALIGN_PARAGRAPH.CENTER, after=0), "  ·  ".join(clean(s) for s in c.find_all("span", recursive=False)), size=9.5)

for h2 in soup.find_all("h2"):
    hp = para(before=8, after=3); hp.paragraph_format.keep_with_next = True
    run(hp, h2.get_text().upper(), bold=True, size=11, color=NAVY)
    el = h2.find_next_sibling()
    while el is not None and el.name != "h2":
        if el.name == "p":
            run(para(after=3), clean(el))
        elif el.name == "dl":
            for dt in el.find_all("dt"):
                p = para(after=1)
                run(p, clean(dt) + ": ", bold=True)
                run(p, clean(dt.find_next_sibling("dd")))
        elif el.name == "div" and "job" in el.get("class", []):
            head = el.select_one(".job-head")
            p = para(before=4, after=0)
            p.paragraph_format.keep_with_next = True
            p.paragraph_format.tab_stops.add_tab_stop(text_width, WD_TAB_ALIGNMENT.RIGHT)
            title = clean(head.strong)
            org = el.select_one(".org")
            run(p, title, bold=True)
            if org: run(p, " — " + clean(org))
            when = head.select_one(".when")
            if when: run(p, "\t" + clean(when), italic=True, size=9.5)
            tech = el.select_one(".tech")
            if tech:
                tp = para(after=1); tp.paragraph_format.keep_with_next = True
                run(tp, clean(tech), italic=True, size=9.5)
            for extra in el.find_all("p", recursive=False):
                if not set(extra.get("class", [])) & {"org", "tech"}:
                    run(para(after=1), clean(extra))
            for li in el.select("li"):
                run(para("List Bullet", after=1), clean(li))
        elif el.name == "ul":
            for li in el.find_all("li"):
                p = para("List Bullet", after=1)
                strong = li.find("strong")
                if strong:
                    run(p, clean(strong) + " ", bold=True)
                    strong.extract()
                run(p, clean(li))
        el = el.find_next_sibling()

d.save(out)
print("saved", out)
