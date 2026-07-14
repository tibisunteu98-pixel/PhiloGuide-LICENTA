# DEVTOOLS: scoate caption-urile capturilor din cuprins prin normalizarea stilului.
from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt

ROOT = Path(r"C:\Users\Tibi\Documents\LICENTA")
DOCX = ROOT / "thesis-writing" / "PhiloGuide Doc - prima pagina verificata cu screenshots.docx"


def set_body_outline(paragraph):
    ppr = paragraph._p.get_or_add_pPr()
    outline = ppr.find(qn("w:outlineLvl"))
    if outline is not None:
        ppr.remove(outline)
    # Explicit body text outline level, so Word TOC ignores this paragraph.
    outline = OxmlElement("w:outlineLvl")
    outline.set(qn("w:val"), "9")
    ppr.append(outline)


def normalize_caption(paragraph):
    paragraph.style = "Normal"
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.paragraph_format.first_line_indent = None
    paragraph.paragraph_format.line_spacing = 1.0
    paragraph.paragraph_format.space_after = Pt(3)
    set_body_outline(paragraph)
    for run in paragraph.runs:
        run.font.name = "Times New Roman"
        run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), "Times New Roman")
        run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), "Times New Roman")
        run.font.size = Pt(10)
        run.italic = True
        run.bold = False


def main():
    doc = Document(str(DOCX))
    for p in doc.paragraphs:
        text = p.text.strip()
        if text == "Captură de ecran din aplicație." or text.startswith("Figura 4.") or ("drawing" in p._p.xml and not text):
            normalize_caption(p)
    doc.save(str(DOCX))
    print(DOCX)


if __name__ == "__main__":
    main()
