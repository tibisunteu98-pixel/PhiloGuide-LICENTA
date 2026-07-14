# DEVTOOLS: adauga tabel de flow logic/roluri si numerotare pagini in Word.
from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor


ROOT = Path(r"C:\Users\Tibi\Documents\LICENTA")
BASE = ROOT / "thesis-writing" / "PhiloGuide Doc - prima pagina verificata.docx"
OUT = ROOT / "thesis-writing" / "PhiloGuide Doc - prima pagina verificata flow si pagini.docx"


def set_run_font(run, size=12, bold=False, italic=False):
    run.font.name = "Times New Roman"
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), "Times New Roman")
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), "Times New Roman")
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic


def set_cell_shading(cell, fill: str):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def format_cell(cell, text: str, bold=False):
    cell.text = ""
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.first_line_indent = None
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(text)
    set_run_font(run, size=10, bold=bold)


def find_body_anchor(doc: Document):
    for p in doc.paragraphs:
        if p.text.strip() == "Capitolul 1. Context, problemă și fundamentare conceptuală":
            return p
    raise ValueError("Nu am gasit inceputul Capitolului 1.")


def move_before(anchor, element):
    element.getparent().remove(element)
    anchor._p.addprevious(element)


def add_table_before_chapter_1(doc: Document):
    anchor = find_body_anchor(doc)

    intro = doc.add_paragraph()
    intro.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    intro.paragraph_format.first_line_indent = Cm(1.25)
    intro.paragraph_format.line_spacing = 1.5
    r = intro.add_run(
        "Pentru a face mai clară funcționalitatea completă propusă a aplicației, "
        "tabelul următor sintetizează actorii principali și fluxurile logice asociate "
        "în limbajul folosit în restul lucrării."
    )
    set_run_font(r, 12)

    caption = doc.add_paragraph()
    caption.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    caption.paragraph_format.first_line_indent = None
    caption.paragraph_format.line_spacing = 1.0
    r = caption.add_run("Tabel 1.1. Flow logic propus pentru funcționalitatea completă PhiloGuide")
    set_run_font(r, 11, bold=True)

    table = doc.add_table(rows=1, cols=2)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    headers = ["Categorie logică / rol", "Subcategorii și funcție în aplicație"]
    for i, h in enumerate(headers):
        format_cell(table.rows[0].cells[i], h, bold=True)
        set_cell_shading(table.rows[0].cells[i], "E8EEF5")

    rows = [
        (
            "Roluri utilizator",
            "Vizitator/guest - poate introduce întrebări și vedea analiza demonstrativă; "
            "utilizator autentificat - poate avea profil și funcții extinse; "
            "admin - poate consulta zona de rapoarte și administra conținutul în versiunea extinsă.",
        ),
        (
            "Introducerea întrebării",
            "Utilizatorul formulează o întrebare filosofică în limbaj obișnuit. Textul este validat, "
            "normalizat și trimis către ruta de analiză a aplicației.",
        ),
        (
            "Sistem de mapare semantică",
            "Aplicația identifică semnale, expresii, contexte, concepte și conflicte semantice. "
            "Rezultatul este o categorie principală și un traseu semantic explicabil.",
        ),
        (
            "Direcții filosofice",
            "Sistemul calculează scoruri pentru direcții precum existențialism și absurd, stoicism, "
            "libertate și determinism, deontologie, consecințialism, etica virtuții, scepticism și dreptate socială.",
        ),
        (
            "Clarificare Da/Nu",
            "Când există o direcție eligibilă, aplicația poate pune o întrebare scurtă de confirmare. "
            "Răspunsul utilizatorului stabilizează interpretarea înainte de afișarea rezultatului final.",
        ),
        (
            "Reformulare și recomandări",
            "După stabilirea direcției, aplicația poate genera o reformulare filosofică și poate afișa "
            "surse recomandate din catalogul demonstrativ.",
        ),
        (
            "Rapoarte și valoare B2B",
            "Zona administrativă poate centraliza metrici locale sau simulate: vizite, cereri de analiză, "
            "vizualizări de recomandări, clickuri afiliate și conversii demonstrative.",
        ),
        (
            "Extensii viitoare",
            "În versiunea completă, flow-ul poate include bază de date, integrare cu parteneri editoriali, "
            "catalog extins, retrieval-augmented generation și rapoarte reale pentru parteneri.",
        ),
    ]
    for left, right in rows:
        cells = table.add_row().cells
        format_cell(cells[0], left, bold=True)
        format_cell(cells[1], right)

    after = doc.add_paragraph()
    after.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    after.paragraph_format.first_line_indent = Cm(1.25)
    after.paragraph_format.line_spacing = 1.5
    r = after.add_run(
        "Tabelul delimitează ce aparține fluxului demonstrat în prototip și ce aparține direcției "
        "de dezvoltare completă. Această delimitare ajută la menținerea unei prezentări realiste a aplicației."
    )
    set_run_font(r, 12)

    # Move generated blocks from the end to just before Capitolul 1, preserving order.
    for element in [intro._p, caption._p, table._tbl, after._p]:
        move_before(anchor, element)


def main():
    doc = Document(str(BASE))
    add_table_before_chapter_1(doc)
    doc.save(str(OUT))
    print(OUT)


if __name__ == "__main__":
    main()
