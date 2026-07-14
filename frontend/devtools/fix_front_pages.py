# DEVTOOLS: redeseneaza prima pagina dupa Anexa 3 din ghidul oficial.
from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml.ns import qn
from docx.shared import Pt

ROOT = Path(r"C:\Users\Tibi\Documents\LICENTA")
DOCX = ROOT / "thesis-writing" / "PhiloGuide Doc - format verificat.docx"
OUTPUT = ROOT / "thesis-writing" / "PhiloGuide Doc - prima pagina verificata.docx"


def set_run(run, size=12, bold=False):
    run.font.name = "Times New Roman"
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), "Times New Roman")
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), "Times New Roman")
    run.font.size = Pt(size)
    run.bold = bold


def format_paragraph(p, alignment=WD_ALIGN_PARAGRAPH.CENTER, before=0, after=0):
    p.alignment = alignment
    p.paragraph_format.first_line_indent = None
    p.paragraph_format.line_spacing = 1.5
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)


def add_before(anchor, text="", alignment=WD_ALIGN_PARAGRAPH.CENTER, size=12, bold=False, before=0, after=0, page_break=False):
    p = anchor.insert_paragraph_before()
    format_paragraph(p, alignment=alignment, before=before, after=after)
    if page_break:
        r = p.add_run()
        r.add_break(WD_BREAK.PAGE)
        return p
    for idx, part in enumerate(text.split("\n")):
        if idx:
            p.add_run().add_break()
        r = p.add_run(part)
        set_run(r, size=size, bold=bold)
    return p


def delete_paragraph(p):
    el = p._element
    el.getparent().remove(el)
    p._p = p._element = None


def main():
    doc = Document(str(DOCX))
    old_front = list(doc.paragraphs[:10])
    anchor = doc.paragraphs[0]

    # Coperta fizica se adauga separat; in Word ramane doar prima pagina a lucrarii.
    items = [
        dict(text="UNIVERSITATEA ROMÂNO-AMERICANĂ", size=14, bold=True, before=18, after=0),
        dict(text="FACULTATEA DE INFORMATICĂ MANAGERIALĂ", size=14, bold=True, before=0, after=0),
        dict(text="PHILOGUIDE - APLICAȚIE WEB PENTRU MAPAREA SEMANTICĂ A ÎNTREBĂRILOR FILOSOFICE", size=16, bold=True, before=180, after=105),
        dict(text="Coordonator științific:\nLect.univ.asoc. POP DRAGOȘ PAUL", alignment=WD_ALIGN_PARAGRAPH.LEFT, size=12, before=0, after=12),
        dict(text="Absolvent:\nBardau N. Tiberiu-Florin", alignment=WD_ALIGN_PARAGRAPH.RIGHT, size=12, before=0, after=0),
        dict(text="BUCUREȘTI, 2026", size=12, before=155, after=0),
        dict(page_break=True),
    ]
    for item in items:
        add_before(anchor, **item)

    for p in old_front:
        delete_paragraph(p)

    doc.save(str(OUTPUT))
    print(OUTPUT)


if __name__ == "__main__":
    main()
