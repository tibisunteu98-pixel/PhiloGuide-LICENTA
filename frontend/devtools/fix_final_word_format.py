# DEVTOOLS: curata formatul vizual al documentului final redenumit de utilizator.
from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(r"C:\Users\Tibi\Documents\LICENTA")
INPUT = ROOT / "thesis-writing" / "PhiloGuide Doc.docx"
OUTPUT = ROOT / "thesis-writing" / "PhiloGuide Doc - format verificat.docx"


def set_font(run, size=12, bold=None):
    run.font.name = "Times New Roman"
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), "Times New Roman")
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), "Times New Roman")
    run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold


def delete_paragraph(paragraph):
    element = paragraph._element
    element.getparent().remove(element)
    paragraph._p = paragraph._element = None


def add_toc_field(paragraph):
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = 'TOC \\o "1-3" \\h \\z \\u'
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    placeholder = OxmlElement("w:t")
    placeholder.text = "Cuprins"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.append(begin)
    run._r.append(instr)
    run._r.append(separate)
    run._r.append(placeholder)
    run._r.append(end)


def normalize(doc: Document) -> None:
    for section in doc.sections:
        section.page_width = Cm(21.0)
        section.page_height = Cm(29.7)
        section.top_margin = Cm(2.5)
        section.bottom_margin = Cm(2.5)
        section.left_margin = Cm(3.0)
        section.right_margin = Cm(2.5)

    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Times New Roman")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Times New Roman")
    normal.font.size = Pt(12)
    normal.paragraph_format.line_spacing = 1.5
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    for name, size in [("Heading 1", 14), ("Heading 2", 13), ("Heading 3", 12)]:
        style = doc.styles[name]
        style.font.name = "Times New Roman"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Times New Roman")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Times New Roman")
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor(0, 0, 0)
        style.paragraph_format.line_spacing = 1.5
        style.paragraph_format.first_line_indent = None

    for p in doc.paragraphs:
        text = p.text.strip()
        if not text:
            continue
        if p.style.name.startswith("Heading"):
            p.paragraph_format.first_line_indent = None
            if p.style.name == "Heading 1":
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        elif text in {"CUPRINS"} or text.startswith("UNIVERSITATEA") or text.startswith("Coordonator") or text.startswith("Absolvent") or text.startswith("BUCURE"):
            p.paragraph_format.first_line_indent = None
        else:
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            p.paragraph_format.first_line_indent = Cm(1.25)
        p.paragraph_format.line_spacing = 1.5
        for run in p.runs:
            set_font(run, 12)

    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    p.paragraph_format.first_line_indent = None
                    p.paragraph_format.line_spacing = 1.0
                    for run in p.runs:
                        set_font(run, 10)


def main() -> None:
    doc = Document(str(INPUT))

    # Sterge cuprinsul fals/orientativ. Pastreaza doar titlul CUPRINS si inlocuieste
    # linia de placeholder cu un camp TOC real.
    paragraphs = doc.paragraphs
    to_delete = []
    for i, p in enumerate(paragraphs):
        txt = p.text.strip()
        if txt == "Click dreapta in Word -> Update Field -> Update entire table.":
            p.clear()
            add_toc_field(p)
        if 13 <= i <= 22:
            to_delete.append(p)
    for p in reversed(to_delete):
        delete_paragraph(p)

    # Elimina page break-urile manuale din corpul lucrarii; acestea produceau
    # pagini aproape goale intre capitole. Pastreaza front matter-ul.
    for i, p in enumerate(list(doc.paragraphs)):
        if i <= 12:
            continue
        xml = p._element.xml
        if not p.text.strip() and 'w:type="page"' in xml:
            delete_paragraph(p)

    normalize(doc)
    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    main()
