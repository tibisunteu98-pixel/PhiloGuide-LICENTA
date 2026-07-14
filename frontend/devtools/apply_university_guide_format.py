# DEVTOOLS: aplica reguli de redactare din ghidul facultatii pe copia DOCX.
from __future__ import annotations

from copy import deepcopy
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor


ROOT = Path(r"C:\Users\Tibi\Documents\LICENTA")
INPUT = ROOT / "thesis-writing" / "PhiloGuide.docx"
OUTPUT = ROOT / "thesis-writing" / "Licenta_Draft_Master_v2_actualizat_ghid_redactare.docx"


def set_run_font(run, size: int = 12, bold: bool | None = None) -> None:
    run.font.name = "Times New Roman"
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), "Times New Roman")
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), "Times New Roman")
    run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold


def setup_page(doc: Document) -> None:
    for section in doc.sections:
        section.page_width = Cm(21.0)
        section.page_height = Cm(29.7)
        section.top_margin = Cm(2.5)
        section.bottom_margin = Cm(2.5)
        section.right_margin = Cm(2.5)
        section.left_margin = Cm(3.0)


def setup_styles(doc: Document) -> None:
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Times New Roman")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Times New Roman")
    normal.font.size = Pt(12)
    normal.paragraph_format.line_spacing = 1.5
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.first_line_indent = Cm(1.25)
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
        style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT


def add_centered(doc: Document, lines: list[tuple[str, int, bool]], before: int = 0, after: int = 0) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.first_line_indent = None
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    for text, size, bold in lines:
        run = p.add_run(text)
        set_run_font(run, size=size, bold=bold)


def add_front_matter(doc: Document) -> None:
    add_centered(
        doc,
        [
            ("UNIVERSITATEA ROM\u00c2NO-AMERICAN\u0102\n", 14, True),
            ("FACULTATEA DE INFORMATIC\u0102 MANAGERIAL\u0102\n\n", 14, True),
            ("\n\n\nLUCRARE DE LICEN\u021a\u0102\n\n\n\n", 20, True),
        ],
    )
    p = doc.add_paragraph()
    p.paragraph_format.first_line_indent = None
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    set_run_font(p.add_run("Coordonator \u0219tiin\u021bific:\nLect.univ.asoc. POP DRAGO\u0218 PAUL"), 12)

    p = doc.add_paragraph()
    p.paragraph_format.first_line_indent = None
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_run_font(p.add_run("Absolvent:\nBardau N. Tiberiu-Florin"), 12)

    add_centered(doc, [("\n\n\n\n\n\nBUCURE\u0218TI, 2026", 12, False)])
    doc.add_page_break()

    add_centered(
        doc,
        [
            ("UNIVERSITATEA ROM\u00c2NO-AMERICAN\u0102\n", 14, True),
            ("FACULTATEA DE INFORMATIC\u0102 MANAGERIAL\u0102\n\n\n", 14, True),
            ("PHILOGUIDE - APLICA\u021aIE WEB PENTRU MAPAREA SEMANTIC\u0102 A \u00ceNTREB\u0102RILOR FILOSOFICE\n\n\n", 16, True),
        ],
    )
    p = doc.add_paragraph()
    p.paragraph_format.first_line_indent = None
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    set_run_font(p.add_run("Coordonator \u0219tiin\u021bific:\nLect.univ.asoc. POP DRAGO\u0218 PAUL"), 12)

    p = doc.add_paragraph()
    p.paragraph_format.first_line_indent = None
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_run_font(p.add_run("Absolvent:\nBardau N. Tiberiu-Florin"), 12)
    add_centered(doc, [("\n\n\n\nBUCURE\u0218TI, 2026", 12, False)])
    doc.add_page_break()

    p = doc.add_paragraph("CUPRINS")
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.first_line_indent = None
    for run in p.runs:
        set_run_font(run, 14, True)
    p = doc.add_paragraph()
    p.paragraph_format.first_line_indent = None
    add_toc_field(p)
    doc.add_page_break()


def add_toc_field(paragraph) -> None:
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = 'TOC \\o "1-3" \\h \\z \\u'
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "Click dreapta in Word -> Update Field -> Update entire table."
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.append(begin)
    run._r.append(instr)
    run._r.append(separate)
    run._r.append(text)
    run._r.append(end)


def normalize_paragraphs(doc: Document) -> None:
    for p in doc.paragraphs:
        txt = p.text.strip()
        if txt.upper().startswith("TABEL "):
            p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            p.paragraph_format.first_line_indent = None
        elif txt.upper().startswith("FIGURA "):
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.first_line_indent = None
        elif p.style and p.style.name.startswith("Heading"):
            p.paragraph_format.first_line_indent = None
            if p.style.name == "Heading 1":
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        else:
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            p.paragraph_format.first_line_indent = Cm(1.25)
        p.paragraph_format.line_spacing = 1.5
        for run in p.runs:
            set_run_font(run, 12)

    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    p.paragraph_format.first_line_indent = None
                    p.paragraph_format.line_spacing = 1.0
                    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
                    for run in p.runs:
                        set_run_font(run, 10)


def append_body_from_intro(src: Document, dst: Document) -> None:
    body = src._element.body
    elements = list(body)
    start = 0
    for idx, element in enumerate(elements):
        text = "".join(element.itertext()).strip().lower()
        if text.startswith("introducere"):
            start = idx
            break
    dst_body = dst._element.body
    sect_pr = dst_body.sectPr
    for element in elements[start:]:
        if element.tag.endswith("sectPr"):
            continue
        dst_body.insert(-1 if sect_pr is not None else len(dst_body), deepcopy(element))


def main() -> None:
    src = Document(str(INPUT))
    dst = Document()
    setup_page(dst)
    setup_styles(dst)
    add_front_matter(dst)
    append_body_from_intro(src, dst)
    setup_page(dst)
    setup_styles(dst)
    normalize_paragraphs(dst)
    dst.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    main()
