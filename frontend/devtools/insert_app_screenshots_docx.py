# DEVTOOLS: insereaza capturi reale din aplicatia locala in documentul Word.
from __future__ import annotations

from copy import deepcopy
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Cm, Pt


ROOT = Path(r"C:\Users\Tibi\Documents\LICENTA")
BASE = ROOT / "thesis-writing" / "PhiloGuide Doc - prima pagina verificata.docx"
OUT = ROOT / "thesis-writing" / "PhiloGuide Doc - prima pagina verificata cu screenshots.docx"
SHOT_DIR = ROOT / "frontend" / "devtools" / "docx-audit" / "app-screenshots"


def set_font(run, size=10, italic=False, bold=False):
    run.font.name = "Times New Roman"
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), "Times New Roman")
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), "Times New Roman")
    run.font.size = Pt(size)
    run.italic = italic
    run.bold = bold


def insert_paragraph_after(paragraph, text="", style=None):
    new_p = deepcopy(paragraph._p)
    paragraph._p.addnext(new_p)
    p = paragraph._parent.paragraphs[-1]
    # The line above can point at the wrong proxy after XML insertion in some
    # python-docx versions, so locate the inserted XML explicitly.
    for candidate in paragraph._parent.paragraphs:
        if candidate._p is new_p:
            p = candidate
            break
    p.clear()
    if style:
        p.style = style
    if text:
        p.add_run(text)
    return p


def add_picture_block_after(paragraph, image_path: Path, figure_no: str, explanation: str):
    spacer = insert_paragraph_after(paragraph)
    spacer.paragraph_format.first_line_indent = None
    spacer.paragraph_format.space_after = Pt(2)

    pic_p = insert_paragraph_after(spacer)
    pic_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pic_p.paragraph_format.first_line_indent = None
    run = pic_p.add_run()
    run.add_picture(str(image_path), width=Cm(14.5))

    cap1 = insert_paragraph_after(pic_p, "Captură de ecran din aplicație.")
    cap1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap1.paragraph_format.first_line_indent = None
    cap1.paragraph_format.space_after = Pt(0)
    for r in cap1.runs:
        set_font(r, size=10, italic=True)

    cap2 = insert_paragraph_after(cap1, f"Figura {figure_no}. {explanation}")
    cap2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap2.paragraph_format.first_line_indent = None
    cap2.paragraph_format.space_after = Pt(8)
    for r in cap2.runs:
        set_font(r, size=10, italic=True)


def find_heading(doc: Document, heading_text: str):
    for p in doc.paragraphs:
        if p.text.strip() == heading_text:
            return p
    raise ValueError(f"Nu am gasit heading-ul: {heading_text}")


def main():
    doc = Document(str(BASE))
    insertions = [
        (
            "4.1 Stiva tehnologică",
            SHOT_DIR / "01-pagina-principala.png",
            "4.2",
            "Pagina principală a aplicației PhiloGuide, cu zona de introducere a întrebării și informațiile de rol curent.",
        ),
        (
            "4.6 Clarificarea Da/Nu",
            SHOT_DIR / "10-clarificare-sens.png",
            "4.3",
            "Fluxul de clarificare Da/Nu generat pentru o întrebare despre sens existențial.",
        ),
        (
            "4.8 Recomandările de surse",
            SHOT_DIR / "15-rezultat-analiza-viewport.png",
            "4.4",
            "Rezultatul analizei semantice după confirmarea direcției și afișarea interpretării filosofice.",
        ),
        (
            "4.9 Rapoarte și roluri",
            SHOT_DIR / "17-rapoarte-admin-dashboard.png",
            "4.5",
            "Dashboard-ul administrativ cu rapoarte locale pentru vizite, cereri de analiză, recomandări și indicatori demonstrativi de conversie.",
        ),
    ]

    for heading, image, fig_no, explanation in reversed(insertions):
        if not image.exists():
            raise FileNotFoundError(image)
        add_picture_block_after(find_heading(doc, heading), image, fig_no, explanation)

    doc.save(str(OUT))
    print(OUT)


if __name__ == "__main__":
    main()
