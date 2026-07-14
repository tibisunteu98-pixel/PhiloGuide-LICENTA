# DEVTOOLS - internal DOCX formatting normalizer for PhiloGuide thesis.
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor


BASE = Path(
    r"C:\Users\Tibi\Documents\LICENTA\thesis-writing\PhiloGuide Doc - prima pagina verificata flow pagini fir metodologic.docx"
)
OUT = Path(
    r"C:\Users\Tibi\Documents\LICENTA\thesis-writing\PhiloGuide Doc - prima pagina verificata formatat fir metodologic.docx"
)


FLOW_ROWS = [
    (
        "1. Accesare și rol",
        "Utilizatorul intră în aplicație ca vizitator/guest, utilizator autentificat sau administrator. Rolul stabilește ce zone poate accesa: analiza publică, profilul personal sau rapoartele administrative.",
    ),
    (
        "2. Introducerea întrebării",
        "Utilizatorul formulează o întrebare filosofică în limbaj obișnuit. Această etapă este punctul de pornire al aplicației, deoarece sistemul nu presupune cunoașterea termenilor academici.",
    ),
    (
        "3. Validare și normalizare",
        "Textul este verificat ca input valid și este normalizat pentru a reduce diferențele de formă: diacritice, variații colocviale, spații sau formulări apropiate.",
    ),
    (
        "4. Sistem de mapare semantică",
        "Aplicația identifică semnale, expresii, contexte, concepte și conflicte semantice. Rezultatul este un traseu explicabil, nu doar o etichetă finală.",
    ),
    (
        "5. Scorarea direcțiilor filosofice",
        "Sistemul calculează scoruri pentru direcții precum existențialism și absurd, stoicism, libertate și determinism, deontologie, consecințialism, etica virtuții, scepticism și dreptate socială.",
    ),
    (
        "6. Clarificare Da/Nu",
        "Dacă există ambiguitate sau mai multe direcții eligibile, aplicația poate pune o întrebare scurtă de confirmare. Răspunsul utilizatorului stabilește direcția continuării.",
    ),
    (
        "7. Reformulare controlată",
        "După stabilirea direcției, aplicația poate reformula întrebarea într-un limbaj mai apropiat de tradiția filosofică relevantă, păstrând controlul oferit de maparea semantică.",
    ),
    (
        "8. Recomandări de surse",
        "Aplicația afișează resurse demonstrative asociate direcției identificate. Recomandarea este tratată ca etapă ulterioară interpretării, nu ca punct de plecare.",
    ),
    (
        "9. Rapoarte și valoare B2B",
        "Zona administrativă poate centraliza metrici locale sau simulate: vizite, cereri de analiză, vizualizări de recomandări, clickuri de afiliere și conversii atribuite.",
    ),
    (
        "10. Extensii viitoare",
        "Versiunea completă poate include bază de date, integrare cu parteneri editoriali, catalog extins, retrieval-augmented generation și rapoarte reale, separate de funcționalitatea demonstrativă.",
    ),
]


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=120, start=120, bottom=120, end=120):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, v in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def set_table_borders(table, color="B7C4D6", size="6"):
    tbl_pr = table._tbl.tblPr
    borders = tbl_pr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = f"w:{edge}"
        node = borders.find(qn(tag))
        if node is None:
            node = OxmlElement(tag)
            borders.append(node)
        node.set(qn("w:val"), "single")
        node.set(qn("w:sz"), size)
        node.set(qn("w:space"), "0")
        node.set(qn("w:color"), color)


def set_width(cell, width_cm):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_w = tc_pr.first_child_found_in("w:tcW")
    if tc_w is None:
        tc_w = OxmlElement("w:tcW")
        tc_pr.append(tc_w)
    tc_w.set(qn("w:w"), str(int(Cm(width_cm).twips)))
    tc_w.set(qn("w:type"), "dxa")


def format_paragraph(paragraph, body_started):
    text = paragraph.text.strip()
    style_name = paragraph.style.name if paragraph.style else ""

    if not text:
        paragraph.paragraph_format.space_after = Pt(0)
        return

    # TOC remains compact but uses same family.
    if style_name.startswith("toc"):
        paragraph.paragraph_format.line_spacing = 1.15
        paragraph.paragraph_format.space_after = Pt(0)
        paragraph.paragraph_format.space_before = Pt(0)
        for run in paragraph.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(12)
        return

    if not body_started:
        for run in paragraph.runs:
            run.font.name = "Times New Roman"
        return

    pf = paragraph.paragraph_format
    if style_name == "Heading 1":
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        pf.space_before = Pt(18)
        pf.space_after = Pt(12)
        pf.line_spacing = 1.15
        for run in paragraph.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(14)
            run.font.bold = True
            run.font.color.rgb = RGBColor(0, 0, 0)
    elif style_name == "Heading 2":
        paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
        pf.space_before = Pt(14)
        pf.space_after = Pt(8)
        pf.line_spacing = 1.15
        for run in paragraph.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(12)
            run.font.bold = True
            run.font.color.rgb = RGBColor(0, 0, 0)
    elif style_name == "Heading 3":
        paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
        pf.space_before = Pt(10)
        pf.space_after = Pt(6)
        pf.line_spacing = 1.15
        for run in paragraph.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(12)
            run.font.bold = True
            run.font.italic = True
            run.font.color.rgb = RGBColor(0, 0, 0)
    else:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        pf.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
        pf.space_before = Pt(0)
        pf.space_after = Pt(6)
        for run in paragraph.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(12)
            run.font.color.rgb = RGBColor(0, 0, 0)


def format_table(table):
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    set_table_borders(table)
    col_count = len(table.columns)
    for r_idx, row in enumerate(table.rows):
        for c_idx, cell in enumerate(row.cells):
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cell)
            if r_idx == 0:
                set_cell_shading(cell, "D9EAF7")
            else:
                set_cell_shading(cell, "FFFFFF")
            if col_count == 2:
                set_width(cell, 5.0 if c_idx == 0 else 10.8)
            elif col_count == 3:
                set_width(cell, [4.2, 4.2, 7.2][c_idx])
            elif col_count == 4:
                set_width(cell, [3.8, 5.2, 2.8, 4.0][c_idx])
            for p in cell.paragraphs:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
                p.paragraph_format.line_spacing = 1.15
                p.paragraph_format.space_before = Pt(0)
                p.paragraph_format.space_after = Pt(3)
                for run in p.runs:
                    run.font.name = "Times New Roman"
                    run.font.size = Pt(11)
                    run.font.color.rgb = RGBColor(0, 0, 0)
                    if r_idx == 0:
                        run.font.bold = True


def replace_flow_table(table):
    # remove all rows except header
    while len(table.rows) > 1:
        table._tbl.remove(table.rows[-1]._tr)
    table.rows[0].cells[0].text = "Etapă logică"
    table.rows[0].cells[1].text = "Funcție în aplicație"
    for left, right in FLOW_ROWS:
        cells = table.add_row().cells
        cells[0].text = left
        cells[1].text = right


def main():
    doc = Document(BASE)

    # Page setup according to the university guide already used earlier.
    for section in doc.sections:
        section.top_margin = Cm(2.5)
        section.bottom_margin = Cm(2.5)
        section.right_margin = Cm(2.5)
        section.left_margin = Cm(3.0)

    body_started = False
    for paragraph in doc.paragraphs:
        if paragraph.text.strip() == "Introducere":
            body_started = True
        format_paragraph(paragraph, body_started)

    if doc.tables:
        replace_flow_table(doc.tables[0])
    for table in doc.tables:
        format_table(table)

    doc.save(OUT)
    print(OUT)


if __name__ == "__main__":
    main()
